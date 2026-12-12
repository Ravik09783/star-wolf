import 'server-only';

/**
 * Server loader for the owner pages: reads the cloud copy of the books Tally saves (`tally_records`), its
 * history (`tally_record_history`), events (`tally_events`), the owner's flag reviews and settings, and the
 * names of the people involved — all as the signed-in user (RLS: the `insights` permission) — and builds a
 * Dataset. Without Supabase keys (or with `demo`), it returns the labelled demo company instead.
 *
 * Never throws: a failure comes back as `{ error, kind }` for the page to explain.
 * Memoised per request with React `cache()` (primitive arguments only, so repeated calls share one load).
 */
import { cache } from 'react';
import { isSupabaseConfigured } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';
import type { Kind } from '@/lib/tally/types';
import { NoCompanyError, buildDataset, personFrom, pickCompany } from '../dataset';
import { demoDataset } from '../demo';
import { istToday } from '../format';
import { fyStartOf, shiftYears } from '../periods';
import type {
  CloudRow,
  CompanyRef,
  Dataset,
  EventRow,
  FlagReview,
  HistoryOp,
  HistoryRow,
  InsightsSettings,
  Person,
} from '../types';

export interface LoadOptions {
  company?: string | null;
  /** ISO timestamp: history and events from then on (default: start of the previous financial year). */
  historySince?: string | null;
  /** Load the data of every history row (default: creates come without data, to keep pages light). */
  historyFull?: boolean;
  /** Records whose whole history (with data) is always loaded, whatever `historySince` says. */
  recordIds?: string[];
  withEvents?: boolean;
  demo?: boolean;
}

export type LoadResult =
  { ds: Dataset } | { error: string; kind: 'not-configured' | 'no-company' | 'failed' };

const PAGE = 1000;
/** Safety cap on pages per query (1000 rows each). */
const MAX_PAGES = 400;

/* ------------------------------------------------------------- mapping --- */

type Json = Record<string, unknown>;

export interface DbHistoryRow {
  id: number | string;
  record_id: string;
  company_id: string;
  kind: string;
  op: string;
  seq: number | string;
  data?: unknown;
  old_data?: unknown;
  changed_by: string | null;
  changed_at: string;
}

const asObject = (v: unknown): Json | null =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : null;

/** A `tally_record_history` row → HistoryRow (data / old_data stay `undefined` when not selected). */
export function mapHistoryRow(r: DbHistoryRow): HistoryRow {
  return {
    id: Number(r.id),
    recordId: r.record_id,
    companyId: r.company_id,
    kind: r.kind as Kind,
    op: r.op as HistoryOp,
    seq: Number(r.seq),
    data: 'data' in r ? asObject(r.data) : undefined,
    oldData: 'old_data' in r ? asObject(r.old_data) : undefined,
    changedBy: r.changed_by,
    changedAt: r.changed_at,
  };
}

export interface DbEventRow {
  id: number | string;
  company_id: string | null;
  user_id: string | null;
  event: string;
  detail: unknown;
  user_agent: string | null;
  ip: string | null;
  at: string;
}

export function mapEventRow(r: DbEventRow): EventRow {
  return {
    id: Number(r.id),
    companyId: r.company_id,
    userId: r.user_id,
    event: r.event,
    detail: asObject(r.detail) ?? {},
    userAgent: r.user_agent,
    ip: r.ip,
    at: r.at,
  };
}

export interface DbReviewRow {
  flag_key: string;
  rule_id: string;
  status: string;
  note: string | null;
  fingerprint: string | null;
  reviewed_by: string | null;
  reviewed_at: string;
}

export function mapReviewRow(r: DbReviewRow): FlagReview | null {
  if (r.status !== 'ok' && r.status !== 'action') return null;
  return {
    flagKey: r.flag_key,
    ruleId: r.rule_id,
    status: r.status,
    note: r.note ?? '',
    fingerprint: r.fingerprint ?? '',
    reviewedBy: r.reviewed_by,
    reviewedAt: r.reviewed_at,
  };
}

/** `insights_settings` rows ('flags', 'targets') → settings (bad values are ignored). */
export function mapSettings(rows: { key: string; value: unknown }[]): Partial<InsightsSettings> {
  const out: Partial<InsightsSettings> = {};
  for (const r of rows) {
    const v = asObject(r.value);
    if (!v) continue;
    if (r.key === 'flags') {
      const thresholds: Record<string, number> = {};
      for (const [k, x] of Object.entries(asObject(v.thresholds) ?? {})) {
        if (typeof x === 'number' && Number.isFinite(x)) thresholds[k] = x;
      }
      out.thresholds = thresholds;
      out.disabled = Array.isArray(v.disabled)
        ? v.disabled.filter((x): x is string => typeof x === 'string')
        : [];
    } else if (r.key === 'targets') {
      const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : undefined);
      out.targets = { sales: num(v.sales), collections: num(v.collections) };
    }
  }
  return out;
}

export function mapPeople(rows: unknown[]): Person[] {
  const out: Person[] = [];
  for (const raw of rows) {
    const r = asObject(raw);
    if (!r || typeof r.id !== 'string') continue;
    out.push(
      personFrom({
        id: r.id,
        full_name: typeof r.full_name === 'string' ? r.full_name : null,
        email: typeof r.email === 'string' ? r.email : null,
        role: typeof r.role === 'string' ? r.role : null,
      }),
    );
  }
  return out;
}

/** Default history window: from the start of the previous financial year. */
export function defaultHistorySince(today: string, fyStart?: string): string {
  return `${shiftYears(fyStartOf(today, fyStart), -1)}T00:00:00+05:30`;
}

/* ---------------------------------------------------------------- load --- */

type Client = Awaited<ReturnType<typeof createClient>>;

async function pages<T extends { id: number | string } | { seq: number | string }>(
  fetchPage: (after: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  cursor: (row: T) => number,
): Promise<T[]> {
  const out: T[] = [];
  let after = 0;
  for (let i = 0; i < MAX_PAGES; i++) {
    const { data, error } = await fetchPage(after);
    if (error) throw new Error(error.message);
    const rows = data ?? [];
    out.push(...rows);
    if (rows.length < PAGE) break;
    after = cursor(rows[rows.length - 1]!);
  }
  return out;
}

async function loadCloud(opts: LoadOptions): Promise<LoadResult> {
  const supabase: Client = await createClient();

  // Companies (names only — a company row can carry a large Tally XML envelope).
  const { data: companyRows, error: cErr } = await supabase
    .from('tally_records')
    .select('id, name:data->>name, fyStart:data->>fyStart, ct:data->>ct, seq, updated_at')
    .eq('kind', 'company')
    .eq('deleted', false);
  if (cErr) return { error: cErr.message, kind: 'failed' };
  type CompanyHead = {
    id: string;
    name: string | null;
    fyStart: string | null;
    ct: string | null;
    seq: number;
    updated_at: string;
  };
  const companies: (CompanyRef & { fyStart: string | null; seq: number; updatedAt: string })[] = [];
  for (const c of (companyRows ?? []) as unknown as CompanyHead[]) {
    if (c.ct && !c.name) continue; // locked with TallyVault: unreadable here

    const { count } = await supabase
      .from('tally_records')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', c.id)
      .eq('kind', 'voucher')
      .eq('deleted', false);
    companies.push({
      id: c.id,
      name: c.name ?? 'Company',
      vouchers: count ?? 0,
      fyStart: c.fyStart,
      seq: Number(c.seq),
      updatedAt: c.updated_at,
    });
  }
  const chosen = pickCompany(companies, opts.company);
  if (!chosen) return { error: 'No company has been saved to the cloud from Tally yet.', kind: 'no-company' };
  const companyId = chosen.id;
  const fyStart = companies.find((c) => c.id === companyId)?.fyStart ?? undefined;

  const rows = await pages<CloudRow>(
    (after) =>
      supabase
        .from('tally_records')
        .select('id, company_id, kind, data, deleted, seq, updated_at, updated_by, created_at')
        .or(`company_id.eq.${companyId},id.eq.${companyId}`)
        .gt('seq', after)
        .order('seq', { ascending: true })
        .limit(PAGE) as unknown as PromiseLike<{
        data: CloudRow[] | null;
        error: { message: string } | null;
      }>,
    (r) => Number(r.seq),
  );
  for (const r of rows) r.seq = Number(r.seq);
  // The other companies, by name only (for the company picker).
  for (const c of companies) {
    if (c.id === companyId) continue;
    rows.push({
      id: c.id,
      company_id: c.id,
      kind: 'company',
      data: { name: c.name },
      deleted: false,
      seq: c.seq,
      updated_at: c.updatedAt,
    });
  }

  const since = opts.historySince ?? defaultHistorySince(istToday(), fyStart);
  const warn = (what: string, err: unknown) =>
    console.warn(`[insights] could not load ${what}:`, err instanceof Error ? err.message : err);

  const LIGHT = 'id, record_id, company_id, kind, op, seq, changed_by, changed_at';
  const FULL = `${LIGHT}, data, old_data`;
  let history: HistoryRow[] = [];
  try {
    const fetch = (cols: string, ops: 'create' | 'other' | 'all') =>
      pages<DbHistoryRow>(
        (after) => {
          let q = supabase
            .from('tally_record_history')
            .select(cols)
            .eq('company_id', companyId)
            .gte('changed_at', since)
            .gt('id', after)
            .order('id', { ascending: true })
            .limit(PAGE);
          if (ops === 'create') q = q.eq('op', 'create');
          if (ops === 'other') q = q.neq('op', 'create');
          return q as unknown as PromiseLike<{
            data: DbHistoryRow[] | null;
            error: { message: string } | null;
          }>;
        },
        (r) => Number(r.id),
      );
    const parts = opts.historyFull
      ? [await fetch(FULL, 'all')]
      : await Promise.all([fetch(LIGHT, 'create'), fetch(FULL, 'other')]);
    const byId = new Map<number, HistoryRow>();
    for (const list of parts) for (const r of list) byId.set(Number(r.id), mapHistoryRow(r));
    const ids = [...new Set(opts.recordIds ?? [])].slice(0, 200);
    if (ids.length) {
      const { data, error } = await supabase
        .from('tally_record_history')
        .select(FULL)
        .in('record_id', ids)
        .order('id', { ascending: true })
        .limit(5000);
      if (error) throw new Error(error.message);
      for (const r of (data ?? []) as unknown as DbHistoryRow[]) byId.set(Number(r.id), mapHistoryRow(r));
    }
    history = [...byId.values()];
  } catch (err) {
    warn('history', err);
  }

  let events: EventRow[] = [];
  if (opts.withEvents) {
    try {
      const list = await pages<DbEventRow>(
        (after) =>
          supabase
            .from('tally_events')
            .select('id, company_id, user_id, event, detail, user_agent, ip, at')
            .or(`company_id.eq.${companyId},company_id.is.null`)
            .gte('at', since)
            .gt('id', after)
            .order('id', { ascending: true })
            .limit(PAGE) as unknown as PromiseLike<{
            data: DbEventRow[] | null;
            error: { message: string } | null;
          }>,
        (r) => Number(r.id),
      );
      events = list.map(mapEventRow);
    } catch (err) {
      warn('events', err);
    }
  }

  let reviews: FlagReview[] = [];
  try {
    const { data, error } = await supabase
      .from('insights_flag_reviews')
      .select('flag_key, rule_id, status, note, fingerprint, reviewed_by, reviewed_at')
      .eq('company_id', companyId);
    if (error) throw new Error(error.message);
    reviews = ((data ?? []) as DbReviewRow[]).map(mapReviewRow).filter((r): r is FlagReview => Boolean(r));
  } catch (err) {
    warn('flag reviews', err);
  }

  let settings: Partial<InsightsSettings> = {};
  try {
    const { data, error } = await supabase
      .from('insights_settings')
      .select('key, value')
      .in('key', ['flags', 'targets']);
    if (error) throw new Error(error.message);
    settings = mapSettings((data ?? []) as { key: string; value: unknown }[]);
  } catch (err) {
    warn('settings', err);
  }

  let people: Person[] = [];
  const ids = new Set<string>();
  for (const h of history) if (h.changedBy) ids.add(h.changedBy);
  for (const r of rows) if (r.updated_by) ids.add(r.updated_by);
  for (const e of events) if (e.userId) ids.add(e.userId);
  for (const r of reviews) if (r.reviewedBy) ids.add(r.reviewedBy);
  try {
    const list = [...ids];
    for (let i = 0; i < list.length; i += 500) {
      const { data, error } = await supabase.rpc('insights_people', { p_ids: list.slice(i, i + 500) });
      if (error) throw new Error(error.message);
      people = people.concat(mapPeople((data ?? []) as unknown[]));
    }
  } catch (err) {
    warn('people', err);
  }

  try {
    const ds = buildDataset({
      source: 'cloud',
      rows,
      companyId,
      // The other companies' voucher counts come from the head queries above (their rows are not loaded).
      companies: companies.map((c) => ({ id: c.id, name: c.name, vouchers: c.vouchers })),
      history,
      historyFrom: since,
      events,
      people,
      reviews,
      settings,
    });
    return { ds };
  } catch (err) {
    if (err instanceof NoCompanyError) return { error: err.message, kind: 'no-company' };
    throw err;
  }
}

const load = cache(
  async (
    company: string | null,
    historySince: string | null,
    historyFull: boolean,
    recordIdsKey: string,
    withEvents: boolean,
    demo: boolean,
  ): Promise<LoadResult> => {
    try {
      if (demo || !isSupabaseConfigured) return { ds: demoDataset({ companyId: company }) };
      return await loadCloud({
        company,
        historySince,
        historyFull,
        recordIds: recordIdsKey ? recordIdsKey.split(',') : [],
        withEvents,
      });
    } catch (err) {
      console.error('[insights] load failed', err);
      return { error: err instanceof Error ? err.message : 'Could not load the books.', kind: 'failed' };
    }
  },
);

/** Load one company's books, history and people for an insights page. */
export function loadInsights(opts: LoadOptions = {}): Promise<LoadResult> {
  return load(
    opts.company ?? null,
    opts.historySince ?? null,
    Boolean(opts.historyFull),
    [...(opts.recordIds ?? [])].sort().join(','),
    Boolean(opts.withEvents),
    Boolean(opts.demo),
  );
}

/** Plain-language message for a failed load. */
export function loadErrorText(r: Exclude<LoadResult, { ds: Dataset }>): string {
  if (r.kind === 'no-company')
    return 'No books have been saved to the cloud yet. Ask your accountant to open Tally while signed in (cloud mode) and save; the books appear here a few seconds later.';
  if (r.kind === 'not-configured') return 'The database is not connected, so only demo data can be shown.';
  return `The books could not be loaded right now (${r.error}). Try again in a minute.`;
}
