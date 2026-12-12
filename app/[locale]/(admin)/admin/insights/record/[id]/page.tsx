import { RecordView } from '@/components/insights/views/RecordView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildRecordVM } from '@/lib/insights/views/record';

export const metadata = { title: 'Record' };

/** Any bill, payment, party, item or employee: summary, items, payments, history, related, events, as printed. */
export default async function RecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawParams>;
}) {
  const id = decodeURIComponent((await params).id);
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month', recordIds: [id] });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <RecordView vm={buildRecordVM(r.ds, r.q, id)} />;
}
