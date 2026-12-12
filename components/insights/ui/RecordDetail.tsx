import type { ReactNode } from 'react';
import { cx } from './cx';
import { InfoTip } from './InfoTip';
import { Tabs, type TabItem } from './nav';

export interface RecordBadge {
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}

export interface RecordFact {
  label: string;
  value: ReactNode;
  info?: string;
}

const BADGE_TONE: Record<NonNullable<RecordBadge['tone']>, string> = {
  neutral: 'border-border bg-secondary text-secondary-foreground',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  danger: 'border-red-200 bg-red-50 text-red-800',
  info: 'border-sky-200 bg-sky-50 text-sky-900',
};

/** The universal record tabs, in this order. */
export const RECORD_TABS = ['summary', 'items', 'payments', 'history', 'related', 'events', 'print'] as const;
export type RecordTab = (typeof RECORD_TABS)[number];
export const RECORD_TAB_LABELS: Record<RecordTab, string> = {
  summary: 'Summary',
  items: 'Items',
  payments: 'Payments',
  history: 'History',
  related: 'Related',
  events: 'Events',
  print: 'As printed',
};

/**
 * RecordDetail — the ONE detail layout for a bill, payment, party, item or employee: title, badges, key
 * facts and the tabs Summary · Items · Payments · History · Related · Events (link tabs, `?tab=`; tabs
 * marked hidden or with count 0 are left out, Summary always shows). The active tab's content is `children`.
 * Props: kicker? (e.g. "Sales bill"), title, subtitle?, badges?, facts?, tabs (TabItem[]), activeTab, actions?,
 * headingLevel? (1 when the page frame has `headingInBody`; default 2), children.
 */
export function RecordDetail({
  kicker,
  title,
  subtitle,
  badges,
  facts,
  tabs,
  activeTab,
  actions,
  headingLevel = 2,
  children,
}: {
  kicker?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  badges?: RecordBadge[];
  facts?: RecordFact[];
  tabs: TabItem[];
  activeTab: string;
  actions?: ReactNode;
  headingLevel?: 1 | 2;
  children: ReactNode;
}) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const shownTabs = tabs.map((t) => ({ ...t, hidden: t.hidden || (t.id !== 'summary' && t.count === 0) }));
  return (
    <article className="min-w-0 rounded-xl border border-border bg-card shadow-soft">
      <header className="px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {kicker ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{kicker}</p>
            ) : null}
            <Heading className="mt-0.5 break-words font-sans text-xl font-semibold tracking-tight sm:text-2xl">
              {title}
            </Heading>
            {subtitle ? <p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p> : null}
            {badges?.length ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {badges.map((b) => (
                  <li
                    key={b.label}
                    className={cx(
                      'rounded-full border px-2 text-xs font-medium leading-5',
                      BADGE_TONE[b.tone ?? 'neutral'],
                    )}
                  >
                    {b.label}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2 print:hidden">{actions}</div> : null}
        </div>
        {facts?.length ? (
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]">
            {facts.map((f) => (
              <div key={f.label} className="min-w-0">
                <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                  {f.label}
                  {f.info ? <InfoTip text={f.info} /> : null}
                </dt>
                <dd className="mt-0.5 break-words text-sm font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <Tabs tabs={shownTabs} active={activeTab} ariaLabel="Record details" className="mt-4" />
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </article>
  );
}
