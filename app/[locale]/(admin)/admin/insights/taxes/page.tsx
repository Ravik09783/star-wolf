import { TaxesView } from '@/components/insights/views/TaxesView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildTaxesVM } from '@/lib/insights/views/taxes';

export const metadata = { title: 'Taxes' };

/** GST and TDS: what is due next, GST month by month with filing status, TDS deducted vs deposited. */
export default async function InsightsTaxesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <TaxesView vm={buildTaxesVM(r.ds, r.q)} />;
}
