import { ProfitView } from '@/components/insights/views/ProfitView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildProfitVM } from '@/lib/insights/views/profit';

export const metadata = { title: 'Profit' };

/** Tally's Profit & Loss in plain steps, margins, month by month and where the money is spent. */
export default async function InsightsProfitPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'fy' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <ProfitView vm={buildProfitVM(r.ds, r.q)} />;
}
