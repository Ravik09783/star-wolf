'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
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
 * From md (768px) up the tabs wrap onto more rows so they always fit; on phones the strip scrolls sideways:
 * the active tab is scrolled into view (the page never jumps) and a faded edge with an arrow shows there are
 * more tabs (click it to scroll; keyboard users Tab through). `wrap` wraps on phones too.
 * Props: tabs, active (id), ariaLabel, className?, wrap?.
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
  const [edge, setEdge] = useState({ left: false, right: false });
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || wrap) return;
    const update = () =>
      setEdge({
        left: nav.scrollLeft > 2,
        right: nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 2,
      });
    update();
    nav.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      nav.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [wrap, tabs.length]);
  const nudge = (dir: 1 | -1) =>
    navRef.current?.scrollBy({ left: dir * navRef.current.clientWidth * 0.6, behavior: 'smooth' });
  // Phones scroll the strip sideways (with edge arrows); from md up the tabs wrap so they always fit.
  // Each tab carries its own hairline, and the list a full-width one, so every row reads as a tab bar.
  const edgeCls =
    'absolute inset-y-0 flex w-10 items-center text-muted-foreground hover:text-foreground from-background via-background/90 to-transparent md:hidden';
  return (
    <div className={cx('relative print:hidden', className)}>
      <nav
        ref={navRef}
        aria-label={ariaLabel}
        className={cx('-mx-1 px-1', wrap ? '' : 'overflow-x-auto md:overflow-visible')}
      >
        <ul
          className={cx(
            'relative flex items-stretch after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-border',
            wrap ? 'flex-wrap' : 'min-w-max md:min-w-0 md:flex-wrap',
          )}
        >
          {tabs
            .filter((t) => !t.hidden)
            .map((t) => {
              const on = t.id === active;
              return (
                <li key={t.id} className="flex border-b border-border">
                  <Link
                    href={t.href}
                    aria-current={on ? 'page' : undefined}
                    className={cx(
                      '-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-2.5 py-2.5 text-sm font-medium transition-colors',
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
      {edge.left ? (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => nudge(-1)}
          className={cx(edgeCls, 'left-0 justify-start bg-gradient-to-r')}
        >
          <ChevronLeft className="size-4" />
        </button>
      ) : null}
      {edge.right ? (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => nudge(1)}
          className={cx(edgeCls, 'right-0 justify-end bg-gradient-to-l')}
        >
          <ChevronRight className="size-4" />
        </button>
      ) : null}
    </div>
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
