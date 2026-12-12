import { MoneyView } from '@/components/insights/views/MoneyView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildMoneyVM } from '@/lib/insights/views/money';

export const metadata = { title: 'Money in and out' };

/** Where money came from and went, each account's book, the cash forecast, bank, cheques, owner's drawings. */
export default async function InsightsMoneyPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <MoneyView vm={buildMoneyVM(r.ds, r.q)} />;
}
