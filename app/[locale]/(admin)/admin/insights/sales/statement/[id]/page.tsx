import { StatementView } from '@/components/insights/views/StatementView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildStatementVM } from '@/lib/insights/views/sales';

export const metadata = { title: 'Statement' };

/** A printable, shareable account statement for one customer or supplier. */
export default async function StatementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawParams>;
}) {
  const { id } = await params;
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  const vm = buildStatementVM(r.ds, r.q, decodeURIComponent(id));
  if (!vm) {
    return (
      <Unavailable message="There is no customer or supplier with this link in the chosen company. Open the person from Sales → Customers instead." />
    );
  }
  return <StatementView vm={vm} />;
}
