'use client';

/**
 * /admin/insights — the owner's home: serious red flags pinned on top, then a customisable dashboard
 * (WidgetBoard) of the KPI strip, the ten question tiles, plain sentences, periods, targets, accounts,
 * dues, the live feed and the charts. Presets: Overview / Money / Sales / Audit; layout saved per user.
 */
import { useMemo } from 'react';
import { Shell, WidgetBoard, type WidgetDef, type WidgetLayout } from '@/components/insights/ui';
import type { HomeChartId, HomeVM } from '@/lib/insights/views/home';
import { ChartCard } from './home/charts';
import {
  AccountsCard,
  FeedCard,
  FlagsCard,
  HeatmapCard,
  KpiStrip,
  MarginsCard,
  PeopleCard,
  PeriodsCard,
  PinnedFlags,
  QuestionTiles,
  RankCard,
  RunwayCard,
  SentencesCard,
  TargetsCard,
  TaxDueCard,
} from './home/widgets';

type Result = { ok: boolean; error?: string };

/** Columns each widget spans on wide screens (3 = full width). */
const SPANS: Record<string, 1 | 2 | 3> = {
  kpis: 3,
  tiles: 3,
  sentences: 2,
  periods: 3,
  margins: 1,
  runway: 1,
  accounts: 1,
  'top-customers': 1,
  'top-products': 1,
  'tax-due': 1,
  flags: 2,
  feed: 1,
  targets: 1,
  heatmap: 2,
  people: 1,
  'chart:monthly': 2,
  'chart:cash': 2,
  'chart:collections': 2,
  'chart:ageing': 2,
  'chart:expenseTrend': 2,
  'chart:gst': 2,
};

export function HomeView({
  vm,
  storageKey = 'insights.layout',
  initialLayout,
  onSaveLayout,
  onSaveTargets,
}: {
  vm: HomeVM;
  /** localStorage key of the layout (per user in Next). */
  storageKey?: string;
  initialLayout?: WidgetLayout | null;
  onSaveLayout?: (layout: WidgetLayout) => Promise<unknown>;
  onSaveTargets?: (t: { sales: number; collections: number }) => Promise<Result>;
}) {
  const navHref = (id: string) => vm.frame.nav.find((n) => n.id === id)?.href ?? '/admin/insights';

  const widgets = useMemo<WidgetDef[]>(() => {
    const element = (id: string) => {
      switch (id) {
        case 'kpis':
          return <KpiStrip kpis={vm.kpis} />;
        case 'tiles':
          return <QuestionTiles tiles={vm.tiles} critical={vm.frame.flagCounts.critical} />;
        case 'sentences':
          return <SentencesCard sentences={vm.sentences} />;
        case 'periods':
          return <PeriodsCard rows={vm.periods} />;
        case 'margins':
          return <MarginsCard margins={vm.margins} />;
        case 'runway':
          return <RunwayCard runway={vm.runway} />;
        case 'accounts':
          return <AccountsCard accounts={vm.accounts} />;
        case 'top-customers':
          return (
            <RankCard
              title="Top customers"
              info={`Customers you sold the most to, ${vm.frame.period.phrase}, without GST.`}
              items={vm.topCustomers}
              empty="No sales in this period."
            />
          );
        case 'top-products':
          return (
            <RankCard
              title="Top products"
              info={`Items that brought in the most, ${vm.frame.period.phrase}, without GST.`}
              items={vm.topProducts}
              empty="No items sold in this period."
            />
          );
        case 'tax-due':
          return <TaxDueCard items={vm.taxDue} href={navHref('taxes')} />;
        case 'flags':
          return <FlagsCard flags={vm.flags} />;
        case 'feed':
          return (
            <FeedCard
              feed={vm.feed}
              storageKey={`insights.feed.${vm.frame.companyId}`}
              href={navHref('activity')}
            />
          );
        case 'targets':
          return <TargetsCard targets={vm.targets} onSave={onSaveTargets} />;
        case 'heatmap':
          return <HeatmapCard heatmap={vm.activity.heatmap} />;
        case 'people':
          return <PeopleCard people={vm.activity.people} href={navHref('activity')} />;
        default:
          if (id.startsWith('chart:')) {
            const chart = vm.charts[id.slice(6) as HomeChartId];
            return chart ? <ChartCard chart={chart} /> : null;
          }
          return null;
      }
    };
    return vm.widgets.map((w) => ({
      id: w.id,
      title: w.title,
      description: w.info,
      span: SPANS[w.id] ?? 1,
      element: element(w.id),
    }));
    // The VM is rebuilt on every refresh; widgets follow it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vm, onSaveTargets]);

  return (
    <Shell frame={vm.frame}>
      <PinnedFlags flags={vm.flags} />
      <WidgetBoard
        widgets={widgets}
        presets={vm.presets.map((p) => ({ id: p.id, label: p.label, widgetIds: p.widgets }))}
        storageKey={storageKey}
        defaultPreset={vm.defaultPreset}
        initialLayout={initialLayout}
        onSave={onSaveLayout}
      />
    </Shell>
  );
}
