import { SalesView } from '@/components/insights/views/SalesView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildSalesVM } from '@/lib/insights/views/sales';

export const metadata = { title: 'Sales' };

/** Sales: bills, customers, late payers, products, months, returns, discounts and orders (section C). */
export default async function SalesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <SalesView vm={buildSalesVM(r.ds, r.q)} />;
}
