/**
 * The shared URL state of every insights page: company, period (+ custom from/to), tab, search text,
 * page number, sort and page-specific filters. Everything lives in the query string, so Back, refresh
 * and shared links keep the view. Pure (server pages and the harness both parse with it).
 */
import type { ISODate } from '@/lib/tally/types';
import { isPeriodKey, periodFor } from './periods';
import type { InsightsQuery, PeriodKey } from './types';

export type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

/** Query keys shared by every page (kept when moving between pages). */
export const SHARED_KEYS = ['company', 'period', 'from', 'to'] as const;

function get(params: RawParams, key: string): string | null {
  if (params instanceof URLSearchParams) return params.get(key);
  const v = params[key];
  return (Array.isArray(v) ? v[0] : v) ?? null;
}

export function toSearchParams(params: RawParams): URLSearchParams {
  if (params instanceof URLSearchParams) return new URLSearchParams(params);
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (Array.isArray(v)) {
      if (v[0] !== undefined) out.set(k, v[0]);
    } else if (v !== undefined) out.set(k, v);
  }
  return out;
}

/** Parse the URL. `defaultPeriod` differs per page (home: month; activity: week; flags: fy). */
export function parseQuery(
  params: RawParams,
  today: ISODate,
  opts: { fyStart?: ISODate; defaultPeriod?: PeriodKey } = {},
): InsightsQuery {
  const rawPeriod = get(params, 'period');
  const key: PeriodKey = isPeriodKey(rawPeriod) ? rawPeriod : (opts.defaultPeriod ?? 'month');
  const page = Math.max(1, Math.min(10_000, Number(get(params, 'page')) || 1));
  const rest: Record<string, string> = {};
  for (const [k, v] of toSearchParams(params)) {
    if (!['company', 'period', 'from', 'to', 'tab', 'q', 'page', 'sort'].includes(k))
      rest[k] = v.slice(0, 200);
  }
  return {
    company: get(params, 'company')?.slice(0, 64) || null,
    period: periodFor(key, today, {
      fyStart: opts.fyStart,
      from: get(params, 'from'),
      to: get(params, 'to'),
    }),
    periodExplicit: isPeriodKey(rawPeriod),
    tab: get(params, 'tab')?.slice(0, 40) || null,
    q: (get(params, 'q') ?? '').slice(0, 200).trim(),
    page,
    sort: get(params, 'sort')?.slice(0, 40) || null,
    params: rest,
  };
}

/** The query string of the shared keys (company + period) of `q`, for links to other pages. */
export function sharedParams(q: InsightsQuery, defaultPeriod: PeriodKey = 'month'): URLSearchParams {
  const p = new URLSearchParams();
  if (q.company) p.set('company', q.company);
  // A period the owner picked travels with every link; otherwise each page opens on its own default
  // (home: this month, activity: this week, red flags: this financial year).
  if (q.periodExplicit || (q.periodExplicit === undefined && q.period.key !== defaultPeriod))
    p.set('period', q.period.key);
  if (q.period.key === 'custom') {
    p.set('from', q.period.from);
    p.set('to', q.period.to);
  }
  // "See how it looks with demo data" (cloud mode with no books yet) must survive every link.
  if (q.params.demo === '1') p.set('demo', '1');
  return p;
}

/**
 * Link to `path` keeping company + period, with `patch` applied (null / '' removes a key).
 * hrefWith('/admin/insights/sales', q, { tab: 'late' }) → "/admin/insights/sales?company=…&tab=late"
 */
export function hrefWith(
  path: string,
  q: InsightsQuery | null,
  patch: Record<string, string | number | null | undefined> = {},
): string {
  const p = q ? sharedParams(q) : new URLSearchParams();
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined || v === '') p.delete(k);
    else p.set(k, String(v));
  }
  const qs = p.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Same page, same query, with `patch` applied (tabs, filters, sort, paging). */
export function selfHref(
  path: string,
  q: InsightsQuery,
  patch: Record<string, string | number | null | undefined> = {},
): string {
  const p = sharedParams(q);
  if (q.tab) p.set('tab', q.tab);
  if (q.q) p.set('q', q.q);
  if (q.sort) p.set('sort', q.sort);
  for (const [k, v] of Object.entries(q.params)) p.set(k, v);
  p.delete('page');
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined || v === '') p.delete(k);
    else p.set(k, String(v));
  }
  const qs = p.toString();
  return qs ? `${path}?${qs}` : path;
}
