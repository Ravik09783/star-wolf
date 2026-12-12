'use client';

/** Small pieces shared by the money / profit / taxes / stock views: figures row, tabs, chips, links. */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FilterChips, InfoTip, Money, Tabs, cx } from '@/components/insights/ui';
import { num, pct } from '@/lib/insights/format';
import type { ChipVM, FigureVM, TabVM } from '@/lib/insights/views/parts';

export const linkCls =
  'rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** A link that keeps the cell text style (for names / numbers inside lists). */
export function A({
  href,
  children,
  className,
}: {
  href: string | null | undefined;
  children: ReactNode;
  className?: string;
}) {
  if (!href) return <span className={className}>{children}</span>;
  return (
    <Link href={href} className={cx(linkCls, className)}>
      {children}
    </Link>
  );
}

function figureValue(f: FigureVM) {
  if (f.unit === 'money') return <Money value={f.value} short />;
  if (f.unit === 'percent') return pct(f.value);
  if (f.unit === 'days') return `${num(f.value)} days`;
  return num(f.value);
}

/** The headline numbers of a page: big value, label with ⓘ, one sentence; each links to its list. */
export function Figures({ items, className }: { items: FigureVM[]; className?: string }) {
  if (!items.length) return null;
  return (
    <section
      aria-label="Headline numbers"
      className={cx('mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4', className)}
    >
      {items.map((f) => {
        const body = (
          <>
            <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {f.label}
            </span>
            <span
              className={cx(
                'mt-1.5 block font-sans text-xl font-semibold tabular-nums tracking-tight sm:text-2xl',
                f.tone === 'bad' && 'text-destructive',
                f.tone === 'good' && 'text-success',
              )}
            >
              {figureValue(f)}
            </span>
            {f.sentence ? (
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">{f.sentence}</span>
            ) : null}
          </>
        );
        return (
          <div
            key={f.label}
            className={cx(
              'relative min-w-0 rounded-xl border bg-card p-3 shadow-soft sm:p-4',
              f.tone === 'warn'
                ? 'border-warning/50'
                : f.tone === 'bad'
                  ? 'border-destructive/40'
                  : 'border-border',
            )}
          >
            <span className="absolute right-2 top-2 sm:right-3 sm:top-3">
              <InfoTip text={f.info} />
            </span>
            {f.href ? (
              <Link
                href={f.href}
                className="block rounded-md pr-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {body}
              </Link>
            ) : (
              <div className="pr-6">{body}</div>
            )}
          </div>
        );
      })}
    </section>
  );
}

export function PageTabs({ tabs, label }: { tabs: TabVM[]; label: string }) {
  const active = tabs.find((t) => t.active)?.id ?? tabs[0]?.id ?? '';
  return (
    <Tabs
      className="mb-4"
      ariaLabel={label}
      active={active}
      tabs={tabs.map((t) => ({ id: t.id, label: t.label, href: t.href, count: t.count ?? undefined }))}
    />
  );
}

export function Chips({ chips, label, className }: { chips: ChipVM[]; label: string; className?: string }) {
  if (!chips.length) return null;
  return (
    <FilterChips
      className={cx('mb-3', className)}
      label={label}
      chips={chips.map((c) => ({
        id: c.id,
        label: c.label,
        href: c.href,
        count: c.count ?? undefined,
        active: c.active,
      }))}
    />
  );
}

/** "Showing the first 3,000 of 4,210 — narrow the period to see the rest." */
export function Truncated({ shown, total }: { shown: number; total: number }) {
  return (
    <p className="mt-3 text-xs text-muted-foreground">
      Showing the first {num(shown)} of {num(total)}. Pick a shorter period to see the rest.
    </p>
  );
}

/** The sentences of a page as a short list. */
export function Sentences({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="mb-4 space-y-1.5 text-[0.9375rem] leading-6">
      {items.map((s) => (
        <li key={s} className="flex gap-2">
          <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
          <span>{s}</span>
        </li>
      ))}
    </ul>
  );
}

export type PillTone = 'good' | 'bad' | 'warn' | 'muted';
const PILL: Record<PillTone, string> = {
  good: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  bad: 'border-red-200 bg-red-50 text-red-800',
  warn: 'border-amber-200 bg-amber-50 text-amber-900',
  muted: 'border-border bg-muted text-muted-foreground',
};

/** A small status word ("Filed", "Late", "Low") — the colour repeats the word, never replaces it. */
export function Pill({
  tone,
  children,
  title,
  wrap = false,
}: {
  tone: PillTone;
  children: ReactNode;
  title?: string;
  /** Long sentences may wrap (phones); single words never do. */
  wrap?: boolean;
}) {
  return (
    <span
      title={title}
      className={cx(
        'inline-flex max-w-full items-center border px-2 py-0.5 text-xs font-medium',
        wrap ? 'rounded-xl' : 'whitespace-nowrap rounded-full',
        PILL[tone],
      )}
    >
      {children}
    </span>
  );
}
