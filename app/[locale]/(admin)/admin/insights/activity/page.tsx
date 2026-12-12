import { ActivityView } from '@/components/insights/views/ActivityView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildActivityVM } from '@/lib/insights/views/activity';

export const metadata = { title: 'Activity' };

/** What the accountant did in Tally: every change, person, deletion, session and device (section H). */
export default async function ActivityPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, {
    defaultPeriod: 'week',
    historyFull: true,
    withEvents: true,
  });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <ActivityView vm={buildActivityVM(r.ds, r.q)} />;
}
