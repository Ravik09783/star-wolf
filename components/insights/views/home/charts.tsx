'use client';

/**
 * Draws a builder ChartVM (lib/insights/analytics/trends) with the kit charts: lines / areas → TrendChart,
 * columns → BarsChart, ranked bars → RankedBars, the ageing split → AgeingBars. Comparison series
 * ("last year", "previous period") become the chart's "Compare with" switch; forecast points continue
 * the main line dashed.
 */
import {
  AgeingBars,
  BarsChart,
  Card,
  EmptyState,
  RankedBars,
  TrendChart,
  type AgeingRow,
  type ChartCompare,
  type ChartPoint,
  type ChartSeries,
  type CompareSet,
  type RankedItem,
  type ValueFormat,
} from '@/components/insights/ui';
import { fmt, type ChartVM, type SeriesVM } from '@/lib/insights/analytics/trends';

export function formatOf(unit: ChartVM['unit']): ValueFormat {
  return unit === 'money' ? 'inr' : unit === 'percent' ? 'percent' : 'count';
}

/** The actual series a comparison series belongs to ("salesLastYear" → "sales"; one actual → that one). */
function targetOf(s: SeriesVM, actual: SeriesVM[]): string | null {
  const byPrefix = actual.find((a) => s.id !== a.id && s.id.toLowerCase().startsWith(a.id.toLowerCase()));
  if (byPrefix) return byPrefix.id;
  return actual.length === 1 ? actual[0]!.id : (actual.find((a) => a.id === 'current')?.id ?? null);
}

/** One-line text summary of the main series (also read by screen readers). */
function summaryOf(chart: ChartVM, actual: SeriesVM[]): string {
  const parts = actual.slice(0, 3).map((s) => {
    const total = s.points.reduce((sum, p) => sum + p.value, 0);
    const last = s.points[s.points.length - 1];
    if (chart.type === 'line' || chart.type === 'area')
      return last ? `${s.label}: ${fmt(last.value, chart.unit)} at ${last.label}` : '';
    return `${s.label}: ${fmt(total, chart.unit)} in all`;
  });
  return parts.filter(Boolean).join(' · ') || chart.info;
}

export function toKit(chart: ChartVM): {
  series: ChartSeries[];
  points: ChartPoint[];
  compare?: ChartCompare;
  summary: string;
} {
  const actual = chart.series.filter((s) => s.kind === 'actual');
  const forecast = chart.series.filter((s) => s.kind === 'forecast');
  const compares = chart.series.filter((s) => s.kind === 'compare');
  const main = actual[0];
  const series: ChartSeries[] = actual.map((s, i) => ({ key: s.id, label: s.label, color: i + 1 }));
  const points: ChartPoint[] = (main?.points ?? []).map((p, i) => {
    const values: Record<string, number | null> = {};
    const hrefs: Record<string, string> = {};
    for (const s of actual) {
      const sp = s.points[i];
      values[s.id] = sp ? sp.value : null;
      if (sp?.href) hrefs[s.id] = sp.href;
    }
    return { x: p.x, label: p.label, values, hrefs, href: p.href };
  });
  // Forecast: continues the main line from its first point (today) on.
  for (const f of forecast) {
    if (!main) break;
    for (const p of f.points) {
      points.push({ x: p.x, label: p.label, values: { [main.id]: p.value }, href: p.href, forecast: true });
    }
  }
  let compare: ChartCompare | undefined;
  for (const c of compares) {
    const target = targetOf(c, actual);
    if (!target) continue;
    const set: CompareSet = {
      label: c.label,
      points: c.points.map((p) => ({ x: p.x, label: p.label, values: { [target]: p.value }, href: p.href })),
    };
    compare ??= {};
    if (/prev/i.test(c.id)) compare.previous = set;
    else compare.lastYear = set;
  }
  return { series, points, compare, summary: summaryOf(chart, actual) };
}

/** A builder chart in a card, with the right kit chart for its type. */
export function ChartCard({ chart, height }: { chart: ChartVM; height?: number }) {
  if (chart.empty) {
    return (
      <Card title={chart.title} info={chart.info}>
        <EmptyState
          title="Nothing to draw yet"
          description={`${chart.empty} Entries appear here a few seconds after your accountant saves them in Tally (signed-in cloud mode).`}
        />
      </Card>
    );
  }
  const format = formatOf(chart.unit);
  if (chart.type === 'hbar') {
    const s = chart.series.find((x) => x.kind === 'actual');
    const prev = chart.series.find((x) => x.kind === 'compare');
    const items: RankedItem[] = (s?.points ?? []).map((p, i) => ({
      key: p.x || `row-${i}`,
      label: p.label,
      value: p.value,
      href: p.href,
      note: prev?.points[i] ? `${prev.label}: ${fmt(prev.points[i]!.value, chart.unit)}` : undefined,
    }));
    return (
      <Card>
        <RankedBars
          title={chart.title}
          info={chart.info}
          summary={summaryOf(chart, s ? [s] : [])}
          items={items}
          format={format}
          emptyText={chart.empty ?? 'Nothing to rank in this period.'}
        />
      </Card>
    );
  }
  if (chart.type === 'stacked-hbar') {
    const buckets = chart.series.filter((x) => x.kind === 'actual').slice(0, 4);
    const first = buckets[0];
    const rows: AgeingRow[] = (first?.points ?? []).map((p, i) => ({
      key: p.x,
      label: p.label.split(' — ')[0] ?? p.label,
      buckets: [0, 1, 2, 3].map((b) => buckets[b]?.points[i]?.value ?? 0) as [number, number, number, number],
      href: p.href,
    }));
    const total = rows.reduce((s, r) => s + r.buckets.reduce((a, b) => a + b, 0), 0);
    return (
      <Card>
        <AgeingBars
          title={chart.title}
          info={chart.info}
          summary={`${rows.length} customers owe ${fmt(total, 'money')} in all; darker parts are older bills.`}
          rows={rows}
          labels={buckets.map((b) => b.label)}
        />
      </Card>
    );
  }
  const kit = toKit(chart);
  const Chart = chart.type === 'line' || chart.type === 'area' ? TrendChart : BarsChart;
  return (
    <Card>
      {Chart === TrendChart ? (
        <TrendChart
          title={chart.title}
          info={chart.info}
          summary={kit.summary}
          series={kit.series}
          points={kit.points}
          compare={kit.compare}
          format={format}
          height={height}
          area={chart.type === 'area'}
        />
      ) : (
        <BarsChart
          title={chart.title}
          info={chart.info}
          summary={kit.summary}
          series={kit.series}
          points={kit.points}
          compare={kit.compare}
          format={format}
          height={height}
          stacked={chart.type === 'stacked-bar'}
        />
      )}
    </Card>
  );
}
