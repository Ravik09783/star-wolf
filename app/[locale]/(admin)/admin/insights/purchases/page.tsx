import { PurchasesView } from '@/components/insights/views/PurchasesView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildPurchasesVM } from '@/lib/insights/views/purchases';

export const metadata = { title: 'Purchases' };

/** Purchases: bills to pay, supplier bills, suppliers, returns and orders (section D). */
export default async function PurchasesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <PurchasesView vm={buildPurchasesVM(r.ds, r.q)} />;
}
