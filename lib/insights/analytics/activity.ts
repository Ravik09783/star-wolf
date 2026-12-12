/**
 * Who did what in the books, from `tally_record_history`: the live feed, today's summary, the
 * day × hour heatmap and changes per person. Pure; memoised per Dataset.
 */
import type { ISODate } from '@/lib/tally/types';
import { personOf } from '../dataset';
import { dateTime, ist, relative } from '../format';
import { OP_LABELS, NOISE_KINDS, describeChange, displayOp } from '../history';
import { recordHref } from '../pages';
import type { Dataset, HistoryRow } from '../types';
import { cached } from './core';

export type FeedOp = ReturnType<typeof displayOp>;

export interface FeedItem {
  id: number;
  recordId: string;
  kind: string;
  op: FeedOp;
  actionLabel: string;
  sentence: string;
  personId: string | null;
  personName: string;
  initials: string;
  at: string;
  atText: string;
  relative: string;
  href: string;
}

/** History rows that are business records (not Tally's own edit log / portal data), newest first. */
export function businessHistory(ds: Dataset): HistoryRow[] {
  return cached(ds, 'bizhist', () =>
    ds.history
      .filter((h) => !NOISE_KINDS.has(h.kind))
      .slice()
      .reverse(),
  );
}

export function feedItem(ds: Dataset, h: HistoryRow): FeedItem {
  const p = personOf(ds, h.changedBy);
  const op = displayOp(h);
  return {
    id: h.id,
    recordId: h.recordId,
    kind: h.kind,
    op,
    actionLabel: OP_LABELS[op],
    sentence: describeChange(ds, h),
    personId: h.changedBy,
    personName: p.name,
    initials: p.initials,
    at: h.changedAt,
    atText: dateTime(h.changedAt),
    relative: relative(h.changedAt, ds.now),
    href: recordHref(h.recordId, 'history'),
  };
}

/** The latest `n` changes. */
export function latestFeed(ds: Dataset, n = 15): FeedItem[] {
  return businessHistory(ds)
    .slice(0, n)
    .map((h) => feedItem(ds, h));
}

export interface DaySummary {
  date: ISODate;
  created: number;
  altered: number;
  deleted: number;
  cancelled: number;
  people: { id: string | null; name: string; count: number; last: string }[];
  last: string | null;
}

/** What was done on one day (India time). */
export function daySummary(ds: Dataset, date: ISODate): DaySummary {
  return cached(ds, `day|${date}`, () => {
    const s: DaySummary = { date, created: 0, altered: 0, deleted: 0, cancelled: 0, people: [], last: null };
    const byPerson = new Map<string, { id: string | null; name: string; count: number; last: string }>();
    for (const h of businessHistory(ds)) {
      if (ist(h.changedAt).date !== date) continue;
      const op = displayOp(h);
      if (op === 'create') s.created++;
      else if (op === 'delete' || op === 'purge') s.deleted++;
      else if (op === 'cancel') s.cancelled++;
      else s.altered++;
      if (!s.last || h.changedAt > s.last) s.last = h.changedAt;
      const k = h.changedBy ?? '-';
      const e = byPerson.get(k) ?? {
        id: h.changedBy,
        name: personOf(ds, h.changedBy).name,
        count: 0,
        last: h.changedAt,
      };
      e.count++;
      if (h.changedAt > e.last) e.last = h.changedAt;
      byPerson.set(k, e);
    }
    s.people = [...byPerson.values()].sort((a, b) => b.count - a.count);
    return s;
  });
}

export interface Heatmap {
  /** rows: Mon..Sun (0 = Monday), cols: hour 0..23; values = number of saves. */
  cells: number[][];
  max: number;
  days: string[];
  from: ISODate;
  to: ISODate;
}

/** Saves by weekday × hour over the last `days` days (India time). */
export function activityHeatmap(ds: Dataset, days = 90): Heatmap {
  return cached(ds, `heat|${days}`, () => {
    const cells = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
    const since = Date.parse(ds.now) - days * 86400000;
    let max = 0;
    for (const h of businessHistory(ds)) {
      if (Date.parse(h.changedAt) < since) break;
      const t = ist(h.changedAt);
      const row = (t.weekday + 6) % 7;
      cells[row]![t.hour]!++;
      max = Math.max(max, cells[row]![t.hour]!);
    }
    const from = ist(new Date(since)).date;
    return { cells, max, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], from, to: ds.today };
  });
}

export interface PersonCount {
  id: string | null;
  name: string;
  initials: string;
  created: number;
  altered: number;
  deleted: number;
  cancelled: number;
  total: number;
  last: string | null;
}

/** Changes per person over the last `days` days. */
export function changesPerPerson(ds: Dataset, days = 30): PersonCount[] {
  return cached(ds, `pp|${days}`, () => {
    const since = Date.parse(ds.now) - days * 86400000;
    const m = new Map<string, PersonCount>();
    for (const h of businessHistory(ds)) {
      if (Date.parse(h.changedAt) < since) break;
      const k = h.changedBy ?? '-';
      const p = personOf(ds, h.changedBy);
      const e = m.get(k) ?? {
        id: h.changedBy,
        name: p.name,
        initials: p.initials,
        created: 0,
        altered: 0,
        deleted: 0,
        cancelled: 0,
        total: 0,
        last: null,
      };
      const op = displayOp(h);
      if (op === 'create') e.created++;
      else if (op === 'delete' || op === 'purge') e.deleted++;
      else if (op === 'cancel') e.cancelled++;
      else e.altered++;
      e.total++;
      if (!e.last || h.changedAt > e.last) e.last = h.changedAt;
      m.set(k, e);
    }
    return [...m.values()].sort((a, b) => b.total - a.total);
  });
}
