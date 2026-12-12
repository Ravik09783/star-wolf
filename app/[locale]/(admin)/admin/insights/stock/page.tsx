import { StockView } from '@/components/insights/views/StockView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildStockVM } from '@/lib/insights/views/stock';

export const metadata = { title: 'Stock' };

/** Stock on hand: value by group, items running low or below zero, every item with its last movement. */
export default async function InsightsStockPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <StockView vm={buildStockVM(r.ds, r.q)} />;
}
