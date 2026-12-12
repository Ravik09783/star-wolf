'use client';

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
} from 'recharts';
import { useNavigate } from '../ui/navigate';
import {
  axisProps,
  CHART,
  formatTick,
  formatValue,
  niceScale,
  seriesColor,
  type ValueFormat,
} from '../ui/chart-theme';
import { useChartPalette } from '../ui/chart-mode';
import type { PlotState } from './ChartFrame';
import type { ChartPoint, ChartSeries, CompareSet } from './types';

type Row = Record<string, string | number | null>;
/** The part of recharts' tooltip props the custom tooltip reads (any value / name types). */
type TipProps = { active?: boolean; label?: string | number; payload?: readonly { payload?: unknown }[] };

function BarsTooltip({
  active,
  payload,
  series,
  points,
  compareSet,
  state,
  format,
  stacked,
}: TipProps & {
  series: ChartSeries[];
  points: ChartPoint[];
  compareSet?: CompareSet;
  state: PlotState;
  format: ValueFormat;
  stacked: boolean;
}) {
  const palette = useChartPalette();
  const row = payload?.[0]?.payload as Row | undefined;
  if (!active || !row) return null;
  const i = Number(row.__i);
  const p = points[i];
  if (!p) return null;
  const shown = series.filter((s) => !state.hidden.has(s.key));
  const total = shown.reduce((n, s) => n + (p.values[s.key] ?? 0), 0);
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lift">
      <p className="text-muted-foreground">{p.label}</p>
      {stacked && shown.length > 1 ? (
        <p className="mt-0.5 text-sm font-semibold tabular-nums">{formatValue(total, format)}</p>
      ) : null}
      <ul className="mt-1.5 space-y-1">
        {series.map((s, si) =>
          state.hidden.has(s.key) ? null : (
            <li key={s.key} className="flex items-center gap-2">
              <span
                className="size-2 rounded-sm"
                style={{ background: seriesColor(s.color, si, palette) }}
                aria-hidden="true"
              />
              <span className="font-semibold tabular-nums">{formatValue(p.values[s.key], format)}</span>
              <span className="text-muted-foreground">{s.label}</span>
              {compareSet ? (
                <span className="tabular-nums text-muted-foreground">
                  · {compareSet.label.toLowerCase()}:{' '}
                  {formatValue(compareSet.points[i]?.values[s.key], format)}
                </span>
              ) : null}
            </li>
          ),
        )}
      </ul>
      {p.href || p.hrefs ? (
        <p className="mt-1.5 text-muted-foreground">Click a bar to open the list</p>
      ) : null}
    </div>
  );
}

/** The recharts part of BarsChart (lazy-loaded): grouped or stacked columns; comparison as faint lines.
 * Props: series, points, compareSet?, state, format, height, stacked?. */
export default function BarsPlot({
  series,
  points,
  compareSet,
  state,
  format,
  height,
  stacked = false,
}: {
  series: ChartSeries[];
  points: ChartPoint[];
  compareSet?: CompareSet;
  state: PlotState;
  format: ValueFormat;
  height: number;
  stacked?: boolean;
}) {
  const navigate = useNavigate();
  const palette = useChartPalette();
  const visible = series
    .map((s, i) => ({ s, color: seriesColor(s.color, i, palette) }))
    .filter(({ s }) => !state.hidden.has(s.key));
  const rows: Row[] = points.map((p, i) => {
    const r: Row = { __i: i, label: p.label };
    for (const s of series) {
      r[s.key] = p.values[s.key] ?? null;
      if (compareSet) r[`${s.key}__c`] = compareSet.points[i]?.values[s.key] ?? null;
    }
    return r;
  });
  const scale = niceScale(
    rows.flatMap((r) => [
      ...(stacked
        ? [visible.reduce((t, { s }) => t + (Number(r[s.key]) || 0), 0)]
        : visible.map(({ s }) => r[s.key])),
      ...visible.map(({ s }) => r[`${s.key}__c`]),
    ]),
  );
  /** In a stack, only the top-most non-zero segment gets the rounded data-end. */
  const topKey = (i: number): string | undefined => {
    for (let k = visible.length - 1; k >= 0; k--) {
      const v = points[i]?.values[visible[k]!.s.key];
      if (v) return visible[k]!.s.key;
    }
    return undefined;
  };
  const open = (key: string, index: number) => {
    const p = points[index];
    const href = p?.hrefs?.[key] ?? p?.href;
    if (href) navigate(href);
  };
  const clickable = points.some((p) => p.href || p.hrefs);

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={rows}
          margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
          barCategoryGap="24%"
          barGap={2}
        >
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis
            dataKey="label"
            {...axisProps(palette)}
            axisLine={{ stroke: palette.axis }}
            interval="preserveStartEnd"
            minTickGap={12}
          />
          <YAxis
            {...axisProps(palette)}
            width={52}
            axisLine={false}
            domain={scale.domain}
            ticks={scale.ticks}
            interval={0}
            tickFormatter={(v: number) => formatTick(v, format)}
          />
          <Tooltip
            cursor={{ fill: 'rgba(20,22,26,0.04)' }}
            content={(props) => (
              <BarsTooltip
                {...props}
                series={series}
                points={points}
                compareSet={compareSet}
                state={state}
                format={format}
                stacked={stacked}
              />
            )}
          />
          {visible.map(({ s, color }) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              fill={color}
              maxBarSize={CHART.barMax}
              stackId={stacked ? 'stack' : undefined}
              stroke={stacked ? palette.surface : undefined}
              strokeWidth={stacked ? 2 : 0}
              isAnimationActive={false}
              cursor={clickable ? 'pointer' : undefined}
              onClick={(_data: unknown, index: number) => open(s.key, index)}
              shape={(props: BarShapeProps) => {
                const i = Number((props.payload as Row | undefined)?.__i);
                const round = !stacked || topKey(i) === s.key;
                return <Rectangle {...props} radius={round ? [CHART.radius, CHART.radius, 0, 0] : 0} />;
              }}
            />
          ))}
          {compareSet
            ? visible.map(({ s, color }) => (
                <Line
                  key={`${s.key}__c`}
                  dataKey={`${s.key}__c`}
                  stroke={color}
                  strokeOpacity={CHART.compareOpacity + 0.2}
                  strokeWidth={1.5}
                  dot={{ r: 2.5, fill: color, fillOpacity: 0.6, stroke: palette.surface, strokeWidth: 1 }}
                  activeDot={false}
                  isAnimationActive={false}
                />
              ))
            : null}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
