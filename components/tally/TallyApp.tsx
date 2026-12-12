'use client';

/**
 * Root of /admin/tally.
 *
 * Boot: open the local IndexedDB copy (instant). Cloud mode then:
 *  · new device, or a first download that was cut off → "Downloading… X of Y" until the
 *    full copy is here (offline: waits for the network; errors: retries with back-off);
 *  · back after more than STALE_MS → brings the copy up to date first (when online);
 *  · otherwise → opens at once.
 * While open, AutoSave (shell/CloudSync.tsx) uploads every change a moment after it is
 * made and downloads others' changes on focus, reconnect and every minute. Without a
 * network everything keeps working on the local copy and goes up when it is back.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { pendingBills } from '@/lib/tally/engine/bills';
import { getBooks } from '@/lib/tally/engine/books';
import { gstr1, gstr3b } from '@/lib/tally/engine/gst-reports';
import { balanceSheet, profitAndLoss, trialBalance } from '@/lib/tally/engine/statements';
import { createLargeDataset, createSampleCompany } from '@/lib/tally/sample';
import { installEditLog, setEditLogUser } from '@/lib/tally/store/edit-log';
import { supabaseRemote } from '@/lib/tally/store/remote-supabase';
import { RETRY_MS, type AutoSync } from '@/lib/tally/store/autosync';
import { tallyStore, type TallyStore } from '@/lib/tally/store/store';
import { SyncEngine, type TallyRemote } from '@/lib/tally/store/sync';
import { TallyProvider, useNav, useTally, type Nav, type TallyApp as TallyAppApi } from './core/app';
import {
  isOfflineApp,
  recentTallyEvents,
  screenSizeClass,
  useTallyEvents,
  type LoggedTallyEvent,
} from './core/events';
import type { GotoEntry } from './core/screens';
import { SyncConflicts } from './screens/company/SyncConflicts';
import { GOTO_ENTRIES, SCREENS } from './screens/registry';
import { AutoSave, BootScreen, rememberCloudUser, SignedOutNotice, type BootState } from './shell/CloudSync';
import { Shell } from './shell/Shell';

/**
 * Dev/test hook (never in production builds): `window.__tally`.
 *   store, sync                     the live store and sync engine
 *   sample.createSampleCompany()    records of the sample company (store.putMany them)
 *   sample.createLargeDataset(n)    sample masters + exactly n vouchers
 *   app / nav                       the current app context and navigation (once the UI is up)
 *   selectCompany(id)               open a company and go to the Gateway
 *   engine                          getBooks + statements / GST / bills (tests compare screens with it)
 *   screens / goto                  every registered screen id and every Go To entry (smoke tests)
 */
const DEV_ENGINE = { getBooks, trialBalance, balanceSheet, profitAndLoss, gstr1, gstr3b, pendingBills };

export interface TallyDevHook {
  store: TallyStore;
  sync: SyncEngine;
  /** Auto-save scheduler (cloud mode, once the books are open). */
  auto?: AutoSync;
  sample: { createSampleCompany: typeof createSampleCompany; createLargeDataset: typeof createLargeDataset };
  engine?: typeof DEV_ENGINE;
  app?: TallyAppApi;
  nav?: Nav;
  selectCompany?: (id: string | null) => void;
  screens?: string[];
  goto?: GotoEntry[];
  /** The last 50 activity events handed to the Insights logger (core/events.ts), newest last. */
  events?: LoggedTallyEvent[];
}

function devHook(): TallyDevHook | undefined {
  return (window as unknown as { __tally?: TallyDevHook }).__tally;
}

/** Back after this long without a sync: bring the books up to date before showing them. */
const STALE_MS = 12 * 60 * 60_000;

export interface TallyAppProps {
  /** IndexedDB namespace (lib/tally/access.ts → tallyUserKey): user id in cloud mode, `local:<id>` signed in without access, 'local' anonymous. */
  userKey: string;
  mode: 'cloud' | 'local';
  brand: string;
  /** Brand logo for the top bar: Settings → Brand logo, else the site emblem (lib/brand.ts). */
  logo?: string | null;
  user: { name: string; email: string };
  /** Cloud mode's remote; Supabase when left out (tests pass a fake cloud). */
  remote?: TallyRemote;
}

// Edit Log (audit trail): every local write of the books goes through its store hook.
installEditLog(tallyStore);

export function TallyApp({ userKey, mode, brand, logo = null, user, remote }: TallyAppProps) {
  const [boot, setBoot] = useState<BootState>({ step: 'opening' });
  const bootControl = useRef({ retry: () => undefined as void, skip: () => undefined as void });
  const sync = useMemo(
    () => new SyncEngine(tallyStore, mode === 'cloud' ? (remote ?? supabaseRemote()) : null),
    [mode, remote],
  );
  // Edit Log user: the signed-in user in cloud mode, 'Guest' in local mode (Security Control's login overrides).
  useLayoutEffect(() => {
    setEditLogUser(mode === 'cloud' ? user.name || user.email : 'Guest');
  }, [mode, user.name, user.email]);
  // Remember that this browser holds cloud books: an expired sign-in then offers to sign in
  // instead of quietly showing the (different) local-mode books.
  useEffect(() => {
    if (mode === 'cloud') rememberCloudUser(userKey, user.name);
  }, [mode, userKey, user.name]);

  useEffect(() => {
    let cancelled = false;
    let skipped = false;
    // Ends a wait early: "Try again now", "Open now" and the browser's online event.
    let wake: (() => void) | null = null;
    let onSkip: (() => void) | null = null;
    const skipSignal = new Promise<'skip'>((resolve) => {
      onSkip = () => resolve('skip');
    });
    const pause = (ms: number | null) =>
      new Promise<void>((resolve) => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        const done = () => {
          if (timer !== null) clearTimeout(timer);
          window.removeEventListener('online', done);
          wake = null;
          resolve();
        };
        if (ms !== null) timer = setTimeout(done, ms);
        window.addEventListener('online', done);
        wake = done;
      });
    bootControl.current = {
      retry: () => wake?.(),
      skip: () => {
        skipped = true;
        onSkip?.();
        wake?.();
      },
    };

    /**
     * Cloud mode, before the books show. First visit on this device (or a download that was cut
     * off): download everything, retrying until it is done or the user opens without it. Back
     * after a long time: bring the copy up to date first when online (one try; if it fails the
     * books open and auto-sync keeps trying). Returns whether the copy is up to date.
     */
    const download = async (): Promise<boolean> => {
      const must = !tallyStore.complete;
      const last = tallyStore.lastSyncAt ? Date.parse(tallyStore.lastSyncAt) : 0;
      if (!must && !(Date.now() - last > STALE_MS && navigator.onLine)) return false;
      for (let attempt = 0; !cancelled && !skipped; attempt++) {
        const hasBooks = tallyStore.size() > 0;
        if (!navigator.onLine) {
          if (!must) return false;
          setBoot({ step: 'waiting', offline: true, error: null, retryAt: null, hasBooks });
          await Promise.race([pause(null), skipSignal]);
          continue;
        }
        setBoot({ step: 'downloading', catchUp: hasBooks });
        try {
          const done = sync.pull({ count: true }).then(() => 'done' as const);
          // "Open now": the download goes on in the background.
          if ((await Promise.race([done, skipSignal])) === 'skip') {
            done.catch(() => undefined);
            return false;
          }
          return true;
        } catch (error) {
          if (!must) return false;
          const wait = RETRY_MS[Math.min(attempt, RETRY_MS.length - 1)]!;
          setBoot({
            step: 'waiting',
            offline: !navigator.onLine,
            error: error instanceof Error ? error.message : String(error),
            retryAt: Date.now() + wait,
            hasBooks: tallyStore.size() > 0,
          });
          await Promise.race([pause(wait), skipSignal]);
        }
      }
      return false;
    };

    void tallyStore.open(userKey).then(async () => {
      if (cancelled) return;
      const caughtUp = sync.enabled ? await download() : true;
      if (cancelled) return;
      setBoot({ step: 'ready', caughtUp });
      if (process.env.NODE_ENV !== 'production') {
        // Test/dev hook: e2e tests seed books through this (window.__tally.store.putMany(...)).
        const hook: TallyDevHook = {
          store: tallyStore,
          sync,
          sample: { createSampleCompany, createLargeDataset },
          engine: DEV_ENGINE,
          screens: Object.keys(SCREENS),
          goto: GOTO_ENTRIES,
          events: recentTallyEvents,
        };
        (window as unknown as { __tally?: TallyDevHook }).__tally = hook;
      }
    });
    return () => {
      cancelled = true;
      skipped = true;
      onSkip?.();
      wake?.();
    };
  }, [userKey, sync]);

  // Warn before leaving with changes that are not in the cloud yet.
  useEffect(() => {
    if (mode !== 'cloud') return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (tallyStore.dirtyCount() > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [mode]);

  if (boot.step !== 'ready') {
    return (
      <BootScreen
        brand={brand}
        boot={boot}
        sync={sync}
        onRetry={() => bootControl.current.retry()}
        onSkip={() => bootControl.current.skip()}
      />
    );
  }

  return (
    <TallyProvider store={tallyStore} sync={sync} mode={mode} brand={brand} logo={logo} user={user}>
      <Shell />
      <SyncConflicts />
      <OpenEvent />
      {sync.enabled ? <AutoSave catchUp={!boot.caughtUp} /> : null}
      {mode === 'local' && userKey === 'local' ? <SignedOutNotice /> : null}
      {process.env.NODE_ENV !== 'production' ? <DevHookBridge /> : null}
    </TallyProvider>
  );
}

/** Insights activity: one `open` event per page load (cloud mode; core/events.ts drops local mode). */
let openLogged = false;
function OpenEvent() {
  const log = useTallyEvents();
  useEffect(() => {
    if (openLogged) return;
    openLogged = true;
    log('open', {
      screen: screenSizeClass(),
      width: window.innerWidth,
      height: window.innerHeight,
      offlineApp: isOfflineApp(),
      online: navigator.onLine,
    });
    // Once per page load only; the company it opened with is read when the effect runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

/** Exposes the app context and navigation on window.__tally (dev/test only). */
function DevHookBridge() {
  const app = useTally();
  const nav = useNav();
  const latest = useRef({ app, nav });
  useLayoutEffect(() => {
    latest.current = { app, nav };
    const hook = devHook();
    if (!hook) return;
    hook.app = app;
    hook.nav = nav;
    hook.selectCompany ??= (id) => {
      latest.current.app.selectCompany(id);
      latest.current.nav.home();
    };
  });
  return null;
}
