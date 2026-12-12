import { HomeView } from '@/components/insights/views/HomeView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import type { RawParams } from '@/lib/insights/query';
import { saveDashboardLayoutAction, saveInsightsTargetsAction } from '@/lib/insights/server/actions';
import { loadDashboardLayout } from '@/lib/insights/server/layout';
import { insightsPage } from '@/lib/insights/server/page';
import { buildHomeVM } from '@/lib/insights/views/home';

export const metadata = { title: 'Owner view' };

/** Insights home: the owner's questions, KPI strip, red flags, live feed, charts and targets on a customisable board. */
export default async function InsightsHomePage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const r = await insightsPage(await searchParams, { defaultPeriod: 'month' });
  if ('error' in r) return <Unavailable message={r.error} demoHref={r.demoHref} />;
  const layout = await loadDashboardLayout(r.user.id);
  return (
    <HomeView
      vm={buildHomeVM(r.ds, r.q)}
      storageKey={`insights.layout.${r.user.id}`}
      initialLayout={layout}
      onSaveLayout={saveDashboardLayoutAction}
      onSaveTargets={saveInsightsTargetsAction}
    />
  );
}
