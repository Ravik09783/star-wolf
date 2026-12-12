import { HelpView } from '@/components/insights/views/HelpView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { insightsPage } from '@/lib/insights/server/page';
import { buildHelpVM } from '@/lib/insights/views/help';

export const metadata = { title: 'Help' };

/** Plain-language glossary, entry types and every rule the review flags use, with their thresholds. */
export default async function HelpPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month', withEvents: false });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  return <HelpView vm={buildHelpVM(r.ds, r.q)} />;
}
