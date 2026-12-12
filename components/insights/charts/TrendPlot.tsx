'use client';

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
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

type Row = Record<string, string | number | null | boolean>;
/** The part of recharts' tooltip props the custom tooltip reads (any value / name types). */
type TipProps = { active?: boolean; label?: string | number; payload?: readonly { payload?: unknown }[] };

function TrendTooltip({
  active,
  label,
  payload,
  series,
  points,
  compareSet,
  state,
  format,
}: TipProps & {
  series: ChartSeries[];
  points: ChartPoint[];
  compareSet?: CompareSet;
  state: PlotState;
  format: ValueFormat;
}) {
  const palette = useChartPalette();
  const row = payload?.[0]?.payload as Row | undefined;
  if (!active || !row) return null;
  const i = Number(row.__i);
  const p = points[i];
  if (!p) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lift">
      <p className="text-muted-foreground">
        {String(label ?? p.label)}
        {p.forecast ? ' · forecast' : ''}
      </p>
      <ul className="mt-1.5 space-y-1">
        {series.map((s, si) =>
          state.hidden.has(s.key) ? null : (
            <li key={s.key} className="flex items-center gap-2">
              <span
                className="h-0.5 w-3 rounded-full"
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
      {p.href ? <p className="mt-1.5 text-muted-foreground">Click to open the list</p> : null}
    </div>
  );
}

/** The recharts part of TrendChart (lazy-loaded). Lines (or areas) over time, dashed forecast, faint comparison.
 * Props: series, points, compareSet?, state, format, height, area?. */
export default function TrendPlot({
  series,
  points,
  compareSet,
  state,
  format,
  height,
  area = false,
}: {
  series: ChartSeries[];
  points: ChartPoint[];
  compareSet?: CompareSet;
  state: PlotState;
  format: ValueFormat;
  height: number;
  area?: boolean;
}) {
  const navigate = useNavigate();
  const palette = useChartPalette();
  const lastActual = points.reduce((n, p, i) => (p.forecast ? n : i), -1);
  const hasForecast = points.some((p) => p.forecast);
  const rows: Row[] = points.map((p, i) => {
    const r: Row = { __i: i, label: p.label };
    for (const s of series) {
      const v = p.values[s.key] ?? null;
      r[s.key] = p.forecast ? null : v;
      if (hasForecast) r[`${s.key}__f`] = i >= lastActual ? v : null;
      if (compareSet) r[`${s.key}__c`] = compareSet.points[i]?.values[s.key] ?? null;
    }
    return r;
  });
  const visible = series
    .map((s, i) => ({ s, color: seriesColor(s.color, i, palette) }))
    .filter(({ s }) => !state.hidden.has(s.key));
  const scale = niceScale(
    rows.flatMap((r) => visible.flatMap(({ s }) => [r[s.key], r[`${s.key}__f`], r[`${s.key}__c`]])),
  );

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={rows}
          margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
          onClick={(e) => {
            const i = Number((e as { activeIndex?: number | string | null } | null)?.activeIndex);
            const href = Number.isFinite(i) ? points[i]?.href : undefined;
            if (href) navigate(href);
          }}
          style={{ cursor: points.some((p) => p.href) ? 'pointer' : undefined }}
        >
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis
            dataKey="label"
            {...axisProps(palette)}
            axisLine={{ stroke: palette.axis }}
            interval="preserveStartEnd"
            minTickGap={16}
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
            cursor={{ stroke: palette.axis, strokeWidth: 1 }}
            content={(props) => (
              <TrendTooltip
                {...props}
                series={series}
                points={points}
                compareSet={compareSet}
                state={state}
                format={format}
              />
            )}
          />
          {compareSet
            ? visible.map(({ s, color }) => (
                <Line
                  key={`${s.key}__c`}
                  dataKey={`${s.key}__c`}
                  stroke={color}
                  strokeOpacity={CHART.compareOpacity}
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={false}
                  isAnimationActive={false}
                  connectNulls
                />
              ))
            : null}
          {visible.map(({ s, color }) =>
            area ? (
              <Area
                key={s.key}
                dataKey={s.key}
                stroke={color}
                strokeWidth={CHART.lineWidth}
                fill={color}
                fillOpacity={CHART.areaOpacity}
                dot={false}
                activeDot={{ r: 4, stroke: palette.surface, strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ) : (
              <Line
                key={s.key}
                dataKey={s.key}
                stroke={color}
                strokeWidth={CHART.lineWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={false}
                activeDot={{ r: 4, stroke: palette.surface, strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ),
          )}
          {hasForecast
            ? visible.map(({ s, color }) => (
                <Line
                  key={`${s.key}__f`}
                  dataKey={`${s.key}__f`}
                  stroke={color}
                  strokeWidth={CHART.lineWidth}
                  strokeDasharray="5 4"
                  dot={false}
                  activeDot={{ r: 4, stroke: palette.surface, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))
            : null}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
