import { SearchView } from '@/components/insights/views/SearchView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildSearchVM } from '@/lib/insights/views/search';

export const metadata = { title: 'Search' };

/** One search over bills, parties, items, people, employees, changes and flags (?q=). */
export default async function SearchPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <SearchView vm={buildSearchVM(r.ds, r.q)} />;
}
