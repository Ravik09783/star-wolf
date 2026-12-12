'use client';

import Link from 'next/link';
import { inr, inrShort } from '@/lib/insights/format';
import { InfoTip } from '../ui/InfoTip';
import { useChartPalette } from '../ui/chart-mode';
import { EmptyState } from '../ui/feedback';
import type { AgeingRow } from './types';

export const AGEING_LABELS = ['0–30 days', '31–60 days', '61–90 days', 'Over 90 days'] as const;

/**
 * AgeingBars — how late the money is: one stacked bar per party (and a total bar), split 0–30 / 31–60 /
 * 61–90 / 90+ days in one ramp of the accent hue (darker = older; `useChartPalette().ordinal`). Plain
 * HTML: each part is a link to that party's
 * bills in that bucket; hover shows the exact amount; a table of all amounts follows for screen readers.
 * Props: title?, info?, summary, rows (AgeingRow[]), total? (AgeingRow), labels? (4 bucket names).
 */
export function AgeingBars({
  title,
  info,
  summary,
  rows,
  total,
  labels = AGEING_LABELS,
}: {
  title?: string;
  info?: string;
  summary: string;
  rows: AgeingRow[];
  total?: AgeingRow;
  labels?: readonly string[];
}) {
  const ramp = useChartPalette().ordinal;
  const all = total ? [total, ...rows] : rows;
  const max = Math.max(...all.map((r) => r.buckets.reduce((a, b) => a + Math.max(0, b), 0)), 1);
  return (
    <figure className="min-w-0">
      {title ? (
        <h3 className="mb-1 flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal">
          {title}
          {info ? <InfoTip text={info} /> : null}
        </h3>
      ) : null}
      <figcaption className="text-xs leading-5 text-muted-foreground">{summary}</figcaption>
      <ul aria-label="Legend" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {labels.map((l, i) => (
          <li key={l} className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: ramp[i] }} aria-hidden="true" />
            {l}
          </li>
        ))}
      </ul>
      {!all.length ? (
        <EmptyState title="Nobody owes anything" className="mt-3 py-6" />
      ) : (
        <ol className="mt-3 space-y-3" aria-hidden="true">
          {all.map((r, ri) => {
            const sum = r.buckets.reduce((a, b) => a + Math.max(0, b), 0);
            return (
              <li key={r.key} className={ri === 0 && total ? 'border-b border-border pb-3' : undefined}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  {r.href ? (
                    <Link
                      href={r.href}
                      tabIndex={-1}
                      className="min-w-0 truncate font-medium hover:underline"
                    >
                      {r.label}
                    </Link>
                  ) : (
                    <span className="min-w-0 truncate font-medium">{r.label}</span>
                  )}
                  <span className="shrink-0 font-semibold tabular-nums" title={inr(sum)}>
                    {inrShort(sum)}
                  </span>
                </div>
                <div
                  className="mt-1 flex h-3.5 gap-[2px]"
                  style={{ width: `${Math.max(2, (sum / max) * 100)}%` }}
                >
                  {r.buckets.map((b, bi) =>
                    b > 0 ? (
                      <Link
                        key={bi}
                        href={r.bucketHrefs?.[bi] ?? r.href ?? '#'}
                        tabIndex={-1}
                        title={`${r.label} · ${labels[bi]}: ${inr(b)}`}
                        className="h-full first:rounded-l-[3px] last:rounded-r-[4px] hover:opacity-80"
                        style={{ flexGrow: b, flexBasis: 0, background: ramp[bi] }}
                      />
                    ) : null,
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {all.length ? (
        <div className="sr-only">
          <table>
            <caption>{title ?? summary}</caption>
            <thead>
              <tr>
                <th scope="col">Who</th>
                {labels.map((l) => (
                  <th key={l} scope="col">
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {all.map((r) => (
                <tr key={r.key}>
                  <th scope="row">{r.href ? <Link href={r.href}>{r.label}</Link> : r.label}</th>
                  {r.buckets.map((b, bi) => (
                    <td key={bi}>
                      {r.bucketHrefs?.[bi] && b > 0 ? (
                        <Link href={r.bucketHrefs[bi]!}>{inr(b)}</Link>
                      ) : (
                        inr(b)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </figure>
  );
}
