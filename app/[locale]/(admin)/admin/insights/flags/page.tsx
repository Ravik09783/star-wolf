import { FlagsView } from '@/components/insights/views/FlagsView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { clearFlagReviewAction, saveFlagReviewAction } from '@/lib/insights/server/actions';
import { insightsPage } from '@/lib/insights/server/page';
import { buildFlagsVM } from '@/lib/insights/views/flags';

export const metadata = { title: 'Red flags' };

/** The red-flags inbox with the owner's "Checked – OK" / "Needs action" reviews (section I). */
export default async function FlagsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'fy', withEvents: true });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return (
    <FlagsView
      vm={buildFlagsVM(r.ds, r.q)}
      saveReview={saveFlagReviewAction}
      clearReview={clearFlagReviewAction}
    />
  );
}
