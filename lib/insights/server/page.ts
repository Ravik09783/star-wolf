import 'server-only';

/**
 * Shared start of every /admin/insights page: permission check (`insights`), load the books (cloud, or
 * demo when Supabase is not configured or `?demo=1`), and parse the URL state. Pages then build their
 * view model with lib/insights/views/* and render a client view from components/insights/views/*.
 *
 *   const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
 *   if ('error' in r) return <Unavailable message={r.error} />;
 *   return <MoneyView vm={buildMoneyVM(r.ds, r.q)} />;
 */
import { requirePermission, type SessionUser } from '@/lib/auth/session';
import { parseQuery, type RawParams, toSearchParams } from '../query';
import type { Dataset, InsightsQuery, PeriodKey } from '../types';
import { loadErrorText, loadInsights } from './load';

export interface PageOptions {
  defaultPeriod?: PeriodKey;
  /** Records whose full history must be loaded (record detail). */
  recordIds?: string[];
  withEvents?: boolean;
  /** Load the data of every history row (activity diffs of creates). */
  historyFull?: boolean;
}

export type PageLoad =
  { ds: Dataset; q: InsightsQuery; user: SessionUser } | { error: string; demoHref: string };

export async function insightsPage(searchParams: RawParams, opts: PageOptions = {}): Promise<PageLoad> {
  const user = await requirePermission('insights');
  const sp = toSearchParams(searchParams);
  const demo = sp.get('demo') === '1';
  const first = await loadInsights({
    company: sp.get('company'),
    withEvents: opts.withEvents ?? true,
    historyFull: opts.historyFull,
    recordIds: opts.recordIds,
    demo,
  });
  if (!('ds' in first)) {
    const demoParams = new URLSearchParams(sp);
    demoParams.set('demo', '1');
    return { error: loadErrorText(first), demoHref: `?${demoParams.toString()}` };
  }
  const q = parseQuery(sp, first.ds.today, {
    fyStart: first.ds.books.data.fyStart,
    defaultPeriod: opts.defaultPeriod,
  });
  // `demo=1` must survive every link of the page (it is not one of the shared keys).
  if (demo) q.params.demo = '1';
  return { ds: first.ds, q, user };
}
