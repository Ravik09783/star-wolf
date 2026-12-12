'use client';

import Link from 'next/link';
import { InfoTip } from '../ui/InfoTip';
import { useChartPalette } from '../ui/chart-mode';
import type { HeatCell } from './types';

/** Default rows: weeks start on Monday. Pass `rows` when the data starts elsewhere (e.g. Sunday). */
export const HEAT_ROWS_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const HEAT_ROWS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function hourLabel(h: number): string {
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  return h < 12 ? `${h}a` : `${h - 12}p`;
}

/**
 * Heatmap — when work happens: days × hours (India time), darker = more saves, one ramp of the accent
 * hue (`useChartPalette().sequential`). The row
 * labels come with the data (`rows`, default Mon–Sun), so a cell's `day` is an index into them.
 * Plain HTML grid; each busy cell is a link (e.g. to that day's activity); the scale legend and a
 * screen-reader table carry the numbers. Scrolls sideways on phones.
 * Props: title?, info?, summary, cells (HeatCell[]), rows? (row labels), unit? ("saves").
 */
export function Heatmap({
  title,
  info,
  summary,
  cells,
  rows = HEAT_ROWS_MON,
  unit = 'saves',
}: {
  title?: string;
  info?: string;
  summary: string;
  cells: HeatCell[];
  rows?: readonly string[];
  unit?: string;
}) {
  const ramp = useChartPalette().sequential;
  const DAYS = rows;
  const grid = Array.from({ length: rows.length }, () => Array<HeatCell | null>(24).fill(null));
  for (const c of cells)
    if (c.day >= 0 && c.day < rows.length && c.hour >= 0 && c.hour < 24) grid[c.day]![c.hour] = c;
  const max = Math.max(1, ...cells.map((c) => c.value));
  const step = (v: number) =>
    v <= 0 ? 0 : 1 + Math.min(ramp.length - 2, Math.floor((v / max) * (ramp.length - 1)));
  return (
    <figure className="min-w-0">
      {title ? (
        <h3 className="mb-1 flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal">
          {title}
          {info ? <InfoTip text={info} /> : null}
        </h3>
      ) : null}
      <figcaption className="text-xs leading-5 text-muted-foreground">{summary}</figcaption>
      <div className="mt-3 overflow-x-auto pb-1" aria-hidden="true">
        <div className="grid min-w-[34rem] grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-[2px] text-[0.625rem] text-muted-foreground">
          <span />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} className="text-center">
              {h % 3 === 0 ? hourLabel(h) : ''}
            </span>
          ))}
          {grid.map((row, d) => (
            <div key={d} className="contents">
              <span className="flex items-center pr-1 font-medium">{DAYS[d]}</span>
              {row.map((c, h) => {
                const v = c?.value ?? 0;
                const bg = ramp[step(v)];
                const label = `${DAYS[d]} ${hourLabel(h)}: ${v} ${unit}`;
                return c?.href && v > 0 ? (
                  <Link
                    key={h}
                    href={c.href}
                    tabIndex={-1}
                    title={label}
                    className="h-5 rounded-[3px] hover:ring-2 hover:ring-foreground/40 sm:h-6"
                    style={{ background: bg }}
                  />
                ) : (
                  <span
                    key={h}
                    title={label}
                    className="h-5 rounded-[3px] sm:h-6"
                    style={{ background: bg }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground sm:hidden" aria-hidden="true">
        Swipe sideways to see all 24 hours.
      </p>
      <div
        className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        aria-hidden="true"
      >
        Fewer
        {ramp.map((c) => (
          <span key={c} className="size-3 rounded-[3px]" style={{ background: c }} />
        ))}
        More {unit}
      </div>
      <div className="sr-only">
        <table>
          <caption>{title ?? summary}</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Hour</th>
              <th scope="col">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {cells
              .filter((c) => c.value > 0)
              .map((c) => (
                <tr key={`${c.day}-${c.hour}`}>
                  <td>{DAYS[c.day]}</td>
                  <td>{hourLabel(c.hour)}</td>
                  <td>{c.href ? <Link href={c.href}>{c.value}</Link> : c.value}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
