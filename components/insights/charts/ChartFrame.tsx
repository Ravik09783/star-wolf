'use client';

import Link from 'next/link';
import { Suspense, useId, useState, type ReactNode } from 'react';
import { cx } from '../ui/cx';
import { Skeleton } from '../ui/feedback';
import { InfoTip } from '../ui/InfoTip';
import { formatValue, seriesColor, type ValueFormat } from '../ui/chart-theme';
import { useChartPalette } from '../ui/chart-mode';
import type { ChartCompare, ChartPoint, ChartSeries, CompareMode } from './types';

const SKELETON_BARS = [40, 65, 50, 80, 60, 75, 45, 70];

export interface PlotState {
  hidden: Set<string>;
  compare: CompareMode;
}

/** LazyChart — Suspense boundary with a skeleton the size of the plot (charts load after the page). Props: height (px), children. */
export function LazyChart({ height, children }: { height: number; children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div role="status" style={{ height }} className="flex w-full items-end gap-2 pb-6">
          <span className="sr-only">Loading chart…</span>
          {SKELETON_BARS.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col justify-end self-stretch">
              <Skeleton className="w-full" style={{ height: `${h}%` }} />
            </div>
          ))}
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

/**
 * ChartFrame — everything around a plot: title + ⓘ, one-line summary, legend toggles (click a series to
 * hide it), the "Compare with" switch (when comparison data is given), and "Show as table" (the
 * screen-reader and keyboard twin of the chart, with every value and link). Internal to the charts.
 * Props: title?, info?, summary, series, points, compare?, format, height, actions?, children(state → plot).
 */
export function ChartFrame({
  title,
  info,
  summary,
  series,
  points,
  compare,
  format,
  height,
  actions,
  children,
}: {
  title?: string;
  info?: string;
  summary: string;
  series: ChartSeries[];
  points: ChartPoint[];
  compare?: ChartCompare;
  format: ValueFormat;
  height: number;
  actions?: ReactNode;
  children: (state: PlotState) => ReactNode;
}) {
  const id = useId();
  const palette = useChartPalette();
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<CompareMode>('none');
  const [table, setTable] = useState(false);
  const compareSet =
    mode === 'previous' ? compare?.previous : mode === 'lastYear' ? compare?.lastYear : undefined;
  const options: { id: CompareMode; label: string }[] = [
    { id: 'none', label: 'Nothing' },
    ...(compare?.previous ? [{ id: 'previous' as const, label: compare.previous.label }] : []),
    ...(compare?.lastYear ? [{ id: 'lastYear' as const, label: compare.lastYear.label }] : []),
  ];

  return (
    <figure className="min-w-0" aria-labelledby={title ? `${id}-t` : undefined}>
      {title || actions ? (
        <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
          {title ? (
            <h3
              id={`${id}-t`}
              className="flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal"
            >
              {title}
              {info ? <InfoTip text={info} /> : null}
            </h3>
          ) : null}
          {actions}
        </div>
      ) : null}
      <figcaption className="text-xs leading-5 text-muted-foreground">{summary}</figcaption>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 print:hidden">
        {series.length > 1 ? (
          <ul aria-label="Show or hide a line" className="flex flex-wrap gap-1.5">
            {series.map((s, i) => {
              const off = hidden.has(s.key);
              return (
                <li key={s.key}>
                  <button
                    type="button"
                    aria-pressed={!off}
                    onClick={() =>
                      setHidden((prev) => {
                        const next = new Set(prev);
                        if (next.has(s.key)) next.delete(s.key);
                        else if (next.size < series.length - 1) next.add(s.key);
                        return next;
                      })
                    }
                    className={cx(
                      'inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors',
                      off
                        ? 'border-dashed border-border text-muted-foreground line-through'
                        : 'border-border bg-card text-foreground',
                    )}
                  >
                    <span
                      className="size-2.5 rounded-sm"
                      style={{ background: seriesColor(s.color, i, palette), opacity: off ? 0.35 : 1 }}
                      aria-hidden="true"
                    />
                    {s.label}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
        {options.length > 1 ? (
          <label className="ml-auto inline-flex items-center gap-2 text-xs text-muted-foreground">
            Compare with
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as CompareMode)}
              className="h-7 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground"
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <div className="mt-2" aria-hidden={table ? undefined : 'true'}>
        <LazyChart height={height}>{children({ hidden, compare: compareSet ? mode : 'none' })}</LazyChart>
      </div>
      {compareSet ? (
        <p className="mt-1 text-xs text-muted-foreground">Fainter lines: {compareSet.label.toLowerCase()}.</p>
      ) : null}

      <div className="mt-2 print:hidden">
        <button
          type="button"
          aria-expanded={table}
          onClick={() => setTable((v) => !v)}
          className="text-xs font-medium text-brand-strong hover:underline"
        >
          {table ? 'Hide the table' : 'Show as table'}
        </button>
      </div>
      {table ? (
        <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-border">
          <table className="w-full text-xs">
            <caption className="sr-only">{title ?? summary}</caption>
            <thead className="sticky top-0 bg-secondary">
              <tr>
                <th scope="col" className="px-2 py-1.5 text-left font-semibold">
                  When
                </th>
                {series.map((s) => (
                  <th key={s.key} scope="col" className="px-2 py-1.5 text-right font-semibold">
                    {s.label}
                  </th>
                ))}
                {compareSet
                  ? series.map((s) => (
                      <th
                        key={`${s.key}-c`}
                        scope="col"
                        className="px-2 py-1.5 text-right font-medium text-muted-foreground"
                      >
                        {s.label} ({compareSet.label.toLowerCase()})
                      </th>
                    ))
                  : null}
              </tr>
            </thead>
            <tbody>
              {points.map((p, i) => (
                <tr key={p.x} className="border-t border-border">
                  <th scope="row" className="px-2 py-1.5 text-left font-medium">
                    {p.href ? (
                      <Link href={p.href} className="text-brand-strong hover:underline">
                        {p.label}
                      </Link>
                    ) : (
                      p.label
                    )}
                    {p.forecast ? <span className="text-muted-foreground"> (forecast)</span> : null}
                  </th>
                  {series.map((s) => (
                    <td key={s.key} className="px-2 py-1.5 text-right tabular-nums">
                      {p.hrefs?.[s.key] ? (
                        <Link href={p.hrefs[s.key]!} className="hover:underline">
                          {formatValue(p.values[s.key], format)}
                        </Link>
                      ) : (
                        formatValue(p.values[s.key], format)
                      )}
                    </td>
                  ))}
                  {compareSet
                    ? series.map((s) => (
                        <td
                          key={`${s.key}-c`}
                          className="px-2 py-1.5 text-right tabular-nums text-muted-foreground"
                        >
                          {formatValue(compareSet.points[i]?.values[s.key], format)}
                        </td>
                      ))
                    : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </figure>
  );
}
