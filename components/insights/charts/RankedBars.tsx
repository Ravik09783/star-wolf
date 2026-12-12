'use client';

import Link from 'next/link';
import { inrShort } from '@/lib/insights/format';
import { InfoTip } from '../ui/InfoTip';
import { formatValue, seriesColor, type ValueFormat } from '../ui/chart-theme';
import { useChartPalette } from '../ui/chart-mode';
import { EmptyState } from '../ui/feedback';
import type { RankedItem } from './types';

/**
 * RankedBars — "top 10" as horizontal bars, largest first, one hue (one measure). Plain HTML (no chart
 * library): every name is a link, name and value on one line with the bar under them (fits a one-third card).
 * Props: title?, info?, summary, items (RankedItem[]), format? ('inr'), color? (slot or hex, default slot 1), limit? (10), emptyText?.
 */
export function RankedBars({
  title,
  info,
  summary,
  items,
  format = 'inr',
  color = 1,
  limit = 10,
  emptyText = 'Nothing to rank in this period.',
}: {
  title?: string;
  info?: string;
  summary: string;
  items: RankedItem[];
  format?: ValueFormat;
  color?: string | number;
  limit?: number;
  emptyText?: string;
}) {
  const list = [...items].sort((a, b) => b.value - a.value).slice(0, limit);
  const max = Math.max(...list.map((i) => Math.abs(i.value)), 1);
  const fill = seriesColor(color, 0, useChartPalette());
  const short = (v: number) => (format === 'inr' ? inrShort(v) : formatValue(v, format));
  return (
    <figure className="min-w-0">
      {title ? (
        <h3 className="mb-1 flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal">
          {title}
          {info ? <InfoTip text={info} /> : null}
        </h3>
      ) : null}
      <figcaption className="text-xs leading-5 text-muted-foreground">{summary}</figcaption>
      {!list.length ? (
        <EmptyState title={emptyText} className="mt-3 py-6" />
      ) : (
        <ol className="mt-3 space-y-3">
          {list.map((it, i) => {
            const w = Math.max(1.5, (Math.abs(it.value) / max) * 100);
            const exact = formatValue(it.value, format);
            return (
              <li key={it.key} className="min-w-0">
                <div className="flex items-start justify-between gap-3 text-sm leading-5">
                  {/* One line for the name (full name on hover), the note on its own line below. */}
                  <span className="flex min-w-0 items-baseline gap-1.5">
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{i + 1}.</span>
                    <span className="min-w-0">
                      {it.href ? (
                        <Link
                          href={it.href}
                          title={it.label}
                          className="block truncate font-medium hover:underline"
                        >
                          {it.label}
                        </Link>
                      ) : (
                        <span title={it.label} className="block truncate font-medium">
                          {it.label}
                        </span>
                      )}
                      {it.note ? (
                        <span title={it.note} className="block truncate text-xs text-muted-foreground">
                          {it.note}
                        </span>
                      ) : null}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums" title={exact}>
                    {short(it.value)}
                    <span className="sr-only"> ({exact})</span>
                  </span>
                </div>
                <span className="mt-1 block h-2.5" aria-hidden="true">
                  <span
                    className="block h-2.5 rounded-r-[4px]"
                    style={{ width: `${w}%`, background: fill }}
                  />
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </figure>
  );
}
