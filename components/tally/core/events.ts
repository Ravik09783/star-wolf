'use client';

/**
 * Activity events for the owner's Insights pages (/admin/insights → Activity): what the
 * accountant did beyond record changes — opened Tally, loaded a company, printed, exported,
 * imported, backed up, resolved a sync conflict, changed security, device heartbeat.
 *
 * Thin wrapper over lib/insights/events `logTallyEvent`: bound to the app's mode and current
 * company, fire-and-forget. Local mode logs nothing. A failed log never blocks, throws or
 * notifies the user.
 *
 *   const log = useTallyEvents();            // in a component
 *   log('print', { report: 'Trial Balance' });
 *
 *   tallyEvent(app, 'backup', { records: n }); // anywhere `app` (or { mode, companyId }) is at hand
 *
 * Dev / test builds keep the last 50 logged events on `window.__tally.events` (TallyApp.tsx
 * hands the same array to the hook). The harness routes the RPC to its fake cloud with
 * `configureTallyEvents()` (harness/entry.tsx).
 */
import { useCallback } from 'react';
import { logTallyEvent, type LogTallyEventDeps, type TallyEventName } from '@/lib/insights/events';
import type { Books } from '@/lib/tally/engine/books';
import type { TallyRecord } from '@/lib/tally/types';
import { useTally } from './app';

export type TallyEventDetail = Record<string, unknown>;

/** What an event needs from the app: its mode and the company it is about. */
export interface TallyEventSource {
  mode: 'cloud' | 'local';
  companyId: string | null;
}

export interface LoggedTallyEvent {
  at: string;
  event: string;
  companyId: string | null;
  detail: TallyEventDetail;
}

export const RECENT_EVENTS_MAX = 50;

/** The last events handed to the logger (cloud mode only), newest last. Mutated in place. */
export const recentTallyEvents: LoggedTallyEvent[] = [];

let deps: LogTallyEventDeps = {};

/** Harness / tests: replace the Supabase RPC (and count the page as configured). */
export function configureTallyEvents(next: LogTallyEventDeps): void {
  deps = next;
}

/**
 * Log one activity event for `source.companyId` (null = not about one company). Returns at
 * once; the RPC runs in the background and its failure is swallowed.
 */
export function tallyEvent(
  source: TallyEventSource,
  event: TallyEventName,
  detail: TallyEventDetail = {},
): void {
  if (source.mode !== 'cloud') return;
  const companyId = source.companyId ?? null;
  if (process.env.NODE_ENV !== 'production') {
    recentTallyEvents.push({ at: new Date().toISOString(), event, companyId, detail });
    if (recentTallyEvents.length > RECENT_EVENTS_MAX)
      recentTallyEvents.splice(0, recentTallyEvents.length - RECENT_EVENTS_MAX);
  }
  try {
    logTallyEvent({ mode: source.mode, companyId, event, detail }, deps).catch(() => undefined);
  } catch {
    // logTallyEvent never throws; belt and braces so no caller can be broken by logging.
  }
}

/** `log(event, detail?)` bound to the current mode and company. */
export function useTallyEvents(): (event: TallyEventName, detail?: TallyEventDetail) => void {
  const { mode, companyId } = useTally();
  return useCallback(
    (event: TallyEventName, detail?: TallyEventDetail) => tallyEvent({ mode, companyId }, event, detail),
    [mode, companyId],
  );
}

/* ------------------------------------------------------------- detail helpers */

/** 'phone' (the Tally phone layout, ≤ 760 px), 'tablet' (≤ 1024 px) or 'desktop'. */
export function screenSizeClass(width = typeof window === 'undefined' ? 0 : window.innerWidth): string {
  if (width <= 760) return 'phone';
  if (width <= 1024) return 'tablet';
  return 'desktop';
}

/** Opened as the installed / offline app (standalone display or a service worker in control)? */
export function isOfflineApp(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    return standalone || Boolean(navigator.serviceWorker?.controller);
  } catch {
    return false;
  }
}

/** Voucher identity for print / export events: kind, number and date only (no party, no lines). */
export function voucherDetail(books: Books, voucher: TallyRecord<'voucher'>): TallyEventDetail {
  return { voucher: books.voucherTypeName(voucher), number: voucher.data.number, date: voucher.data.date };
}
