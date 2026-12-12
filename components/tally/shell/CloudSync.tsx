'use client';

/**
 * Cloud-mode pieces around the books (see components/tally/TallyApp.tsx):
 *
 *  BootScreen        before the books show: "Downloading… X of Y", offline / error with
 *                    automatic retry, and "Open now".
 *  AutoSave          runs AutoSync (lib/tally/store/autosync.ts): every change goes to the
 *                    cloud a moment after it is made; downloads on focus, reconnect and a timer.
 *  SignedOutNotice   local mode in a browser that holds cloud books (the sign-in expired):
 *                    offers to sign in instead of silently showing other, local books.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { TALLY_PATH } from '@/lib/tally/access';
import { AutoSync } from '@/lib/tally/store/autosync';
import type { SyncEngine } from '@/lib/tally/store/sync';
import { runAfterSave, useTally } from '../core/app';
import { tallyEvent } from '../core/events';

export type BootState =
  | { step: 'opening' }
  | { step: 'downloading'; catchUp: boolean }
  | { step: 'waiting'; offline: boolean; error: string | null; retryAt: number | null; hasBooks: boolean }
  | { step: 'ready'; caughtUp: boolean };

/** Pull on a timer while the page is visible (focus and reconnect pull too). */
const PULL_EVERY_MS = 60_000;
/** Insights `heartbeat` event while the tab is visible. */
const HEARTBEAT_MS = 10 * 60_000;

/** localStorage: this browser holds the cloud books of {id, name}. Removed on sign-out (lib/tally/signout.ts). */
export const CLOUD_USER_KEY = 'tally-cloud-user';

export function rememberCloudUser(id: string, name: string): void {
  try {
    localStorage.setItem(CLOUD_USER_KEY, JSON.stringify({ id, name }));
  } catch {
    // Storage blocked: the notice is a convenience only.
  }
}

function cloudUser(): { id: string; name: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(CLOUD_USER_KEY) ?? 'null') as {
      id?: unknown;
      name?: unknown;
    } | null;
    return v && typeof v.id === 'string'
      ? { id: v.id, name: typeof v.name === 'string' ? v.name : '' }
      : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ boot screen */

export function BootScreen({
  brand,
  boot,
  sync,
  onRetry,
  onSkip,
}: {
  brand: string;
  boot: BootState;
  sync: SyncEngine;
  onRetry: () => void;
  onSkip: () => void;
}) {
  const status = useSyncExternalStore(sync.subscribe, sync.getStatus, sync.getStatus);
  const [now, setNow] = useState(() => Date.now());
  const waiting = boot.step === 'waiting' && boot.retryAt !== null;
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [waiting]);

  const n = (x: number) => x.toLocaleString('en-IN');
  let text: string;
  let detail: string | null = null;
  let progress: number | null = null;
  let skipLabel: string | null = null;
  if (boot.step === 'downloading') {
    text = boot.catchUp ? 'Bringing your books up to date…' : 'Downloading your books to this computer…';
    const total = status.total;
    detail =
      total !== null && total > 0
        ? `${n(Math.min(status.downloaded, total))} of ${n(total)} records`
        : `${n(status.downloaded)} records`;
    if (total) progress = Math.min(1, status.downloaded / total);
    if (boot.catchUp) skipLabel = 'Open now';
  } else if (boot.step === 'waiting') {
    text = boot.offline
      ? 'This computer is offline. Your books will download as soon as it is back online.'
      : `Could not download your books: ${boot.error ?? 'unknown error'}.`;
    if (boot.retryAt !== null) {
      const secs = Math.max(0, Math.ceil((boot.retryAt - now) / 1000));
      detail = `Trying again in ${secs} s…`;
    }
    skipLabel = boot.hasBooks ? 'Open what is on this computer' : 'Continue without them';
  } else {
    text = 'Opening books…';
  }

  return (
    <div className="t-boot" data-testid="t-boot" data-step={boot.step}>
      <div className="t-boot-box">
        <div className="t-boot-title">{brand} · Accounts</div>
        <div className="t-boot-text" data-testid="t-boot-text" role="status" aria-live="polite">
          {text}
        </div>
        {detail ? (
          <div className="t-boot-text" data-testid="t-boot-detail">
            {detail}
          </div>
        ) : null}
        {boot.step === 'waiting' ? null : (
          <div className={progress === null ? 't-boot-bar' : 't-boot-bar is-known'}>
            <span style={progress === null ? undefined : { width: `${Math.round(progress * 100)}%` }} />
          </div>
        )}
        {boot.step === 'waiting' || skipLabel ? (
          <div className="t-boot-actions">
            {boot.step === 'waiting' && !boot.offline ? (
              <button
                type="button"
                className="t-boot-btn is-main"
                onClick={onRetry}
                data-testid="t-boot-retry"
              >
                Try again now
              </button>
            ) : null}
            {skipLabel ? (
              <button type="button" className="t-boot-btn" onClick={onSkip} data-testid="t-boot-skip">
                {skipLabel}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ auto-save */

export function AutoSave({ catchUp }: { catchUp: boolean }) {
  const app = useTally();
  const { sync, store } = app;
  const notify = useRef(app.notify);
  const appRef = useRef(app);
  useEffect(() => {
    notify.current = app.notify;
    appRef.current = app;
  });

  useEffect(() => {
    if (!sync.enabled) return;
    const auto = new AutoSync(sync, store, {
      onSaved: (result) => {
        if (result.conflicts.length) {
          notify.current(
            `${result.conflicts.length} change(s) were made on another computer — review the conflicts.`,
            'error',
          );
        }
        if (result.saved) runAfterSave(store);
      },
      onRejected: (error) => notify.current(error.message, 'error'),
    });
    auto.start({ catchUp });
    const onOnline = () => auto.retryNow();
    const onFocus = () => auto.poke();
    const onVisibility = () => (document.visibilityState === 'hidden' ? auto.flush() : auto.poke());
    const onPageHide = () => auto.flush();
    window.addEventListener('online', onOnline);
    window.addEventListener('focus', onFocus);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') auto.poke();
    }, PULL_EVERY_MS);
    // Insights activity: a heartbeat while the tab is visible (hidden tabs are skipped).
    const heartbeat = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      tallyEvent(appRef.current, 'heartbeat', { unsynced: store.dirtyCount(), online: navigator.onLine });
    }, HEARTBEAT_MS);
    const hook = (window as unknown as { __tally?: { auto?: AutoSync } }).__tally;
    if (process.env.NODE_ENV !== 'production' && hook) hook.auto = auto;
    return () => {
      auto.stop();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(timer);
      clearInterval(heartbeat);
    };
    // catchUp matters only for the first start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sync, store]);
  return null;
}

/* ------------------------------------------------------------- signed-out notice */

export function SignedOutNotice() {
  const app = useTally();
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    const owner = cloudUser();
    if (!owner) return;
    try {
      if (sessionStorage.getItem(CLOUD_USER_KEY)) return;
      sessionStorage.setItem(CLOUD_USER_KEY, '1');
    } catch {
      // ignore
    }
    // Kept short: the standard Accept box is narrow on phones. Local books are shown meanwhile.
    void app
      .confirm('Sign in to open your cloud books?', {
        title: owner.name ? `Signed out · ${owner.name}` : 'Signed out',
        defaultYes: true,
      })
      .then((yes) => {
        if (!yes) return;
        const path = window.location.pathname;
        const at = path.indexOf(TALLY_PATH);
        const prefix = at > 0 ? path.slice(0, at) : '';
        // A full page load (not the router): the sign-in page lives outside this app.
        const login = new URL(`${prefix}/login`, window.location.origin);
        login.searchParams.set('next', path);
        window.location.assign(login);
      });
  }, [app]);
  return null;
}
