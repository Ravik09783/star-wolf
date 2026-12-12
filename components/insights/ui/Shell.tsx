'use client';

import { Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import type { FrameVM } from '@/lib/insights/frame';
import { cx } from './cx';
import { Notice } from './feedback';
import { InfoTip } from './InfoTip';
import { Breadcrumbs } from './nav';
import {
  AutoRefresh,
  CompanyPicker,
  ExportMenu,
  NavEntry,
  PeriodPicker,
  PrintButton,
  SearchBar,
  SectionsMenu,
} from './toolbar';

/**
 * Shell — the frame of every insights page: the side rail of the owner's questions (≥1280px; a "Sections"
 * menu below that), a sticky toolbar (search · company · period), breadcrumbs, the page title with Export
 * and Print top-right, the "last saved in Tally" line with auto-refresh, notices, then the page.
 * Props: frame (FrameVM from lib/insights/frame), children, actions? (extra buttons next to Export), autoRefresh? (default true),
 * freshness? (default true; false on a page that shows no books data, like Help: no "Demo data" badge, no
 * "last saved" line, no data notices, no auto-refresh).
 *
 * Sticky offsets: `--insights-top` is the height of whatever sits above (the admin header, 3.5rem; the
 * harness sets 0). Lists and timelines stick their headers under the toolbar via `--insights-sticky`.
 */
export function Shell({
  frame,
  children,
  actions,
  autoRefresh = true,
  freshness = true,
}: {
  frame: FrameVM;
  children: ReactNode;
  actions?: ReactNode;
  autoRefresh?: boolean;
  freshness?: boolean;
}) {
  return (
    <div className="insights-shell [--insights-sticky:var(--insights-top,3.5rem)] md:[--insights-sticky:calc(var(--insights-top,3.5rem)+4rem)]">
      {autoRefresh && freshness ? <AutoRefresh /> : null}
      <div className="relative z-20 -mx-4 border-b border-border bg-paper-200/95 px-4 py-2 backdrop-blur supports-[backdrop-filter]:bg-paper-200/80 md:sticky md:top-[var(--insights-top,3.5rem)] lg:-mx-8 lg:px-8 print:hidden">
        <div className="flex flex-wrap items-center gap-2 md:h-12 md:flex-nowrap">
          <div className="xl:hidden">
            <SectionsMenu frame={frame} />
          </div>
          <SearchBar
            frame={frame}
            className="order-last w-full md:order-none md:w-auto md:max-w-xl md:flex-1"
          />
          <div className="ml-auto flex min-w-0 items-center gap-2">
            <CompanyPicker frame={frame} />
            <PeriodPicker frame={frame} />
          </div>
        </div>
      </div>

      <div className="mt-5 xl:grid xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-7">
        <aside className="hidden xl:block print:hidden" aria-label="Insights sections">
          <nav className="sticky top-[calc(var(--insights-sticky)+1rem)] max-h-[calc(100dvh-var(--insights-sticky)-2rem)] overflow-y-auto pb-4">
            <p className="px-2.5 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {frame.companyName}
            </p>
            <ul className="space-y-0.5">
              {frame.nav.map((item) => (
                <li key={item.id}>
                  <NavEntry item={item} />
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0">
          <header className="mb-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
            <div className="min-w-0">
              <Breadcrumbs items={frame.breadcrumbs} className="print:hidden" />
              {/* A record page titles itself in its card (the demo banner below still says "Demo data"). */}
              {frame.headingInBody ? null : (
                <h1 className="mt-1.5 flex flex-wrap items-center gap-2 font-sans text-2xl font-semibold tracking-tight">
                  {frame.title}
                  {freshness && frame.source === 'demo' ? (
                    <span className="rounded-full border border-sky-200 bg-sky-50 px-2 text-xs font-semibold leading-6 tracking-normal text-sky-900">
                      Demo data
                    </span>
                  ) : null}
                </h1>
              )}
              {!frame.headingInBody && frame.question && frame.question !== frame.title ? (
                <p className="mt-0.5 text-sm text-muted-foreground">{frame.question}</p>
              ) : null}
              <p className="mt-1 hidden text-sm text-muted-foreground print:block">
                {frame.companyName} · {frame.period.label}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              {actions}
              <ExportMenu frame={frame} />
              <PrintButton />
            </div>
          </header>

          {freshness ? (
            <p className="-mt-2 mb-4 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>{frame.lastSavedText}.</span>
              <span>This page refreshes every minute.</span>
              <InfoTip text="Entries show up here a few seconds after your accountant saves them in Tally while signed in (cloud mode). Work done in Tally without signing in stays on that computer." />
            </p>
          ) : null}

          {freshness && frame.notices.length ? (
            <div className="mb-5 space-y-2">
              {frame.notices.map((n, i) => (
                <Notice key={i} tone={n.tone}>
                  {n.text}
                </Notice>
              ))}
            </div>
          ) : null}

          <div className={cx('min-w-0 space-y-5')}>{children}</div>
        </div>
      </div>
    </div>
  );
}
