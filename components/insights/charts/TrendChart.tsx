'use client';

import { lazy, type ReactNode } from 'react';
import type { ValueFormat } from '../ui/chart-theme';
import { ChartFrame } from './ChartFrame';
import type { ChartCompare, ChartPoint, ChartSeries } from './types';

const TrendPlot = lazy(() => import('./TrendPlot'));
const BarsPlot = lazy(() => import('./BarsPlot'));

/**
 * TrendChart — values over time as lines (or soft areas): hover for exact ₹ of every series, click a point
 * to open its list, legend toggles, an optional dashed forecast tail (points with `forecast`), and a
 * "Compare with" switch when `compare` is given. Lazy-loaded with a skeleton; "Show as table" twin.
 * Props: title?, info?, summary, series, points, compare?, format? ('inr'), height? (240), area?, actions?.
 */
export function TrendChart({
  title,
  info,
  summary,
  series,
  points,
  compare,
  format = 'inr',
  height = 240,
  area = false,
  actions,
}: {
  title?: string;
  info?: string;
  summary: string;
  series: ChartSeries[];
  points: ChartPoint[];
  compare?: ChartCompare;
  format?: ValueFormat;
  height?: number;
  area?: boolean;
  actions?: ReactNode;
}) {
  return (
    <ChartFrame
      title={title}
      info={info}
      summary={summary}
      series={series}
      points={points}
      compare={compare}
      format={format}
      height={height}
      actions={actions}
    >
      {(state) => (
        <TrendPlot
          series={series}
          points={points}
          compareSet={
            state.compare === 'previous'
              ? compare?.previous
              : state.compare === 'lastYear'
                ? compare?.lastYear
                : undefined
          }
          state={state}
          format={format}
          height={height}
          area={area}
        />
      )}
    </ChartFrame>
  );
}

/**
 * BarsChart — grouped or stacked columns by month / category (e.g. sales vs purchases vs expenses over 12
 * months): hover for exact ₹, click a bar to open the list filtered to it (`hrefs[seriesKey]` or `href`),
 * legend toggles, "Compare with". Lazy-loaded; "Show as table" twin.
 * Props: title?, info?, summary, series, points, compare?, format? ('inr'), height? (260), stacked?, actions?.
 */
export function BarsChart({
  title,
  info,
  summary,
  series,
  points,
  compare,
  format = 'inr',
  height = 260,
  stacked = false,
  actions,
}: {
  title?: string;
  info?: string;
  summary: string;
  series: ChartSeries[];
  points: ChartPoint[];
  compare?: ChartCompare;
  format?: ValueFormat;
  height?: number;
  stacked?: boolean;
  actions?: ReactNode;
}) {
  return (
    <ChartFrame
      title={title}
      info={info}
      summary={summary}
      series={series}
      points={points}
      compare={compare}
      format={format}
      height={height}
      actions={actions}
    >
      {(state) => (
        <BarsPlot
          series={series}
          points={points}
          compareSet={
            state.compare === 'previous'
              ? compare?.previous
              : state.compare === 'lastYear'
                ? compare?.lastYear
                : undefined
          }
          state={state}
          format={format}
          height={height}
          stacked={stacked}
        />
      )}
    </ChartFrame>
  );
}
