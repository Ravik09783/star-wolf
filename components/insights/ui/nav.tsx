'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { cx } from './cx';

export interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumbs — "Insights › Sales and bills › Sales bill 45". Props: items ({label, href?}[]), className?. */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className={cx('min-w-0 text-sm', className)}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-muted-foreground">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="inline-flex min-w-0 items-center gap-1">
              {c.href && !last ? (
                <Link href={c.href} className="truncate rounded-sm hover:text-foreground hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={cx('truncate', last && 'font-medium text-foreground')}
                >
                  {c.label}
                </span>
              )}
              {!last ? <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface TabItem {
  id: string;
  label: string;
  href: string;
  count?: number | null;
  /** Hidden (e.g. an empty tab on a record). */
  hidden?: boolean;
}

/**
 * Tabs — link tabs (the tab lives in the URL as ?tab=, so Back and shared links keep it).
 * On phones the strip scrolls sideways and the active tab is scrolled into view (the page never jumps);
 * `wrap` lets the tabs wrap onto a second line instead. Props: tabs, active (id), ariaLabel, className?, wrap?.
 */
export function Tabs({
  tabs,
  active,
  ariaLabel,
  className,
  wrap = false,
}: {
  tabs: TabItem[];
  active: string;
  ariaLabel: string;
  className?: string;
  wrap?: boolean;
}) {
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || wrap) return;
    const el = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el) return;
    // Scroll the strip only (scrollIntoView could also scroll the page).
    const n = nav.getBoundingClientRect();
    const e = el.getBoundingClientRect();
    if (e.left < n.left || e.right > n.right) nav.scrollLeft += e.left - n.left - (n.width - e.width) / 2;
  }, [active, wrap]);
  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      className={cx('-mx-1 px-1 print:hidden', wrap ? '' : 'overflow-x-auto', className)}
    >
      <ul className={cx('flex items-center gap-1 border-b border-border', wrap ? 'flex-wrap' : 'min-w-max')}>
        {tabs
          .filter((t) => !t.hidden)
          .map((t) => {
            const on = t.id === active;
            return (
              <li key={t.id}>
                <Link
                  href={t.href}
                  aria-current={on ? 'page' : undefined}
                  className={cx(
                    '-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors',
                    on
                      ? 'border-brand text-foreground'
                      : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
                  )}
                >
                  {t.label}
                  {t.count !== undefined && t.count !== null ? (
                    <span
                      className={cx(
                        'rounded-full px-1.5 text-xs tabular-nums',
                        on ? 'bg-brand-soft text-brand-strong' : 'bg-secondary text-muted-foreground',
                      )}
                    >
                      {t.count}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}

export interface ChipItem {
  id: string;
  label: string;
  href: string;
  count?: number | null;
  active?: boolean;
}

/** FilterChips — quick filters as links (state stays in the URL). Props: chips ({id, label, href, count?, active?}[]), label (group name), className?. */
export function FilterChips({
  chips,
  label,
  className,
}: {
  chips: ChipItem[];
  label: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cx('print:hidden', className)}>
      <ul className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <li key={c.id}>
            <Link
              href={c.href}
              aria-current={c.active ? 'true' : undefined}
              className={cx(
                'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors',
                c.active
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card text-foreground hover:border-foreground/40',
              )}
            >
              {c.label}
              {c.count !== undefined && c.count !== null ? (
                <span
                  className={cx(
                    'text-xs tabular-nums',
                    c.active ? 'text-background/80' : 'text-muted-foreground',
                  )}
                >
                  {c.count}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
