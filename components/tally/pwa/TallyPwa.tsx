'use client';

import { useEffect } from 'react';
import { TALLY_SW_URL, tallyScope } from '@/lib/tally/pwa';

/**
 * Offline app for /admin/tally: registers the service worker (public/tally-sw.js) so the page
 * itself opens without a network once it has been opened online on this browser. The books
 * are already on the device (IndexedDB, lib/tally/store).
 *
 *  · The first visit loads before the worker controls the page, so the page URL and every file
 *    it has loaded so far are handed to the worker ('tally-warm') to cache.
 *  · In idle time the modules the app imports lazily (PDF, Excel, zip, voucher extras) are
 *    imported once too, so their chunks are cached before they are needed offline.
 *  · Always asks the browser to keep this site's storage (navigator.storage.persist), so the
 *    books are not evicted when the disk runs low.
 *
 * Renders nothing and never throws. Off in development (`next dev` serves unhashed chunks).
 */
export function TallyPwa({ enabled = process.env.NODE_ENV === 'production' }: { enabled?: boolean }) {
  useEffect(() => {
    keepStorage();
    if (!enabled) return;
    const run = { stopped: false };
    void start(run).catch(() => {
      // No service worker (private mode, insecure origin, blocked): the page still works online.
    });
    return () => {
      run.stopped = true;
    };
  }, [enabled]);
  return null;
}

/** The same modules the app loads with import() (keep in step with those call sites). */
const LAZY_MODULES: (() => Promise<unknown>)[] = [
  () => import('pdf-lib'),
  () => import('@/lib/pdf/layout'),
  () => import('@/lib/tally/export/xlsx'),
  () => import('@/lib/tally/export/pdf'),
  () => import('@/lib/tally/export/zip'),
  () => import('@/components/tally/screens/vouchers/extras'),
  () => import('@/components/tally/screens/export-tools/render'),
  () => import('@/components/tally/screens/export-tools/voucherPdf'),
];

/** Data requests are never app files. */
const NOT_FILES = new Set(['fetch', 'xmlhttprequest', 'beacon']);

let storageAsked = false;

function keepStorage(): void {
  if (storageAsked) return;
  storageAsked = true;
  try {
    const storage = typeof navigator === 'undefined' ? undefined : navigator.storage;
    if (!storage?.persisted || !storage.persist) return;
    void storage
      .persisted()
      .then((kept) => kept || storage.persist())
      .catch(() => {});
  } catch {
    // Storage API unavailable.
  }
}

async function start(run: { stopped: boolean }): Promise<void> {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const sw = navigator.serviceWorker;
  await sw.register(TALLY_SW_URL, { scope: tallyScope(location.pathname) });
  const reg = await sw.ready;
  if (run.stopped) return;
  const page = location.origin + location.pathname;
  warm(reg, [page, ...loadedFiles()]);

  await idle();
  if (run.stopped) return;
  await Promise.allSettled(LAZY_MODULES.map((load) => load()));
  // Chunks fetched before the worker took control are sent again; cached ones are skipped.
  if (!run.stopped) warm(reg, loadedFiles());
}

function warm(reg: ServiceWorkerRegistration, urls: string[]): void {
  (navigator.serviceWorker.controller ?? reg.active)?.postMessage({ type: 'tally-warm', urls });
}

/** Same-origin files this page has loaded (scripts, styles, fonts, images, manifest). */
function loadedFiles(): string[] {
  const urls = new Set<string>();
  for (const e of performance.getEntriesByType('resource') as PerformanceResourceTiming[]) {
    if (NOT_FILES.has(e.initiatorType)) continue;
    try {
      const url = new URL(e.name);
      if (url.origin !== location.origin) continue;
      url.hash = '';
      urls.add(url.href);
    } catch {
      // Not a URL.
    }
  }
  for (const link of document.querySelectorAll<HTMLLinkElement>(
    'link[rel="manifest"], link[rel~="icon"], link[rel="apple-touch-icon"]',
  )) {
    if (link.href.startsWith(location.origin + '/')) urls.add(link.href);
  }
  return [...urls];
}

function idle(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(() => resolve(), { timeout: 10_000 });
    else setTimeout(resolve, 3000);
  });
}
