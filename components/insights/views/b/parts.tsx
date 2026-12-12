'use client';

/**
 * Pieces shared by the sales, purchases, record, search and help views (VIEWS-B): figure tiles, tab and
 * chip bars from view-model parts, the bill status pill and the standard bill-list columns.
 */
import { CheckCircle2, CircleAlert, CircleDashed, CircleX, Clock } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  Avatar,
  Card,
  cx,
  FilterChips,
  KpiTile,
  Money,
  Tabs,
  When,
  type DataColumn,
  type DiffData,
} from '@/components/insights/ui';
import type { BillRowVM } from '@/lib/insights/views/sales';
import type { ChipVM, DiffVM, FigureVM, PersonVM, TabVM } from '@/lib/insights/views/parts';

export type Tone = 'good' | 'warn' | 'bad' | 'neutral';

/** View-model tone → RecordDetail badge tone. */
export const BADGE_TONE: Record<Tone, 'success' | 'warning' | 'danger' | 'neutral'> = {
  good: 'success',
  warn: 'warning',
  bad: 'danger',
  neutral: 'neutral',
};

const PILL: Record<Tone, string> = {
  good: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warn: 'border-amber-200 bg-amber-50 text-amber-950',
  bad: 'border-red-200 bg-red-50 text-red-800',
  neutral: 'border-border bg-secondary text-secondary-foreground',
};

const PILL_ICON: Record<Tone, typeof CheckCircle2> = {
  good: CheckCircle2,
  warn: Clock,
  bad: CircleAlert,
  neutral: CircleDashed,
};

/** A status pill: icon + words (never colour alone). */
export function StatusPill({
  tone,
  children,
  title,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  title?: string;
  className?: string;
}) {
  const Icon = children === 'Deleted' || children === 'Cancelled' ? CircleX : PILL_ICON[tone];
  return (
    <span
      title={title}
      className={cx(
        'inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium leading-5',
        PILL[tone],
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{children}</span>
    </span>
  );
}

/** Figure tiles (number + ⓘ + drill-down link + one sentence). */
export function Figures({ figures, className }: { figures: FigureVM[]; className?: string }) {
  if (!figures.length) return null;
  return (
    <div
      className={cx(
        'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))]',
        className,
      )}
    >
      {figures.map((f) => (
        <KpiTile
          key={f.label}
          label={f.label}
          value={f.value}
          format={f.unit === 'money' ? 'inr' : f.unit === 'percent' ? 'percent' : 'count'}
          href={f.href ?? undefined}
          info={f.info}
          note={
            f.sentence ? (
              <span
                className={cx(f.tone === 'bad' && 'text-destructive', f.tone === 'good' && 'text-success')}
              >
                {f.sentence}
              </span>
            ) : f.unit === 'days' ? (
              'days'
            ) : undefined
          }
        />
      ))}
    </div>
  );
}

/** Plain sentences about the page ("Sales are 12% higher than last month"). */
export function SentenceList({
  sentences,
  title = 'In plain words',
}: {
  sentences: string[];
  title?: string;
}) {
  if (!sentences.length) return null;
  return (
    <Card title={title} info="A short summary written from the numbers on this page.">
      <ul className="space-y-1.5 text-sm leading-6">
        {sentences.map((s) => (
          <li key={s} className="flex gap-2">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function TabsBar({ tabs, active, label }: { tabs: TabVM[]; active: string; label: string }) {
  return (
    <Tabs
      tabs={tabs.map((t) => ({ id: t.id, label: t.label, href: t.href, count: t.count }))}
      active={active}
      ariaLabel={label}
    />
  );
}

export function ChipsBar({ chips, label }: { chips: ChipVM[]; label: string }) {
  if (!chips.length) return null;
  return (
    <FilterChips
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

/** DiffVM (nulls) → DiffView data (optional strings). */
export function diffData(d: DiffVM): DiffData {
  const line = (l: DiffVM['items'][number]) => ({
    type: l.type,
    name: l.name,
    before: l.before ?? undefined,
    after: l.after ?? undefined,
  });
  return {
    fields: d.fields,
    items: d.items.map(line),
    lines: d.lines.map(line),
    amountBefore: d.amountBefore,
    amountAfter: d.amountAfter,
    same: d.same,
  };
}

export function PersonLine({ person, at, now }: { person: PersonVM | null; at: string | null; now: string }) {
  if (!person && !at) return <span className="text-muted-foreground">—</span>;
  return (
    <span className="inline-flex min-w-0 flex-col gap-0.5">
      {person ? <Avatar name={person.name} initials={person.initials} /> : null}
      {at ? <When value={at} now={now} compact className="text-xs text-muted-foreground" /> : null}
    </span>
  );
}

export function TextLink({ href, children }: { href: string | null | undefined; children: ReactNode }) {
  if (!href) return <>{children}</>;
  return (
    <Link href={href} className="font-medium text-brand-strong underline-offset-2 hover:underline">
      {children}
    </Link>
  );
}

/** Standard columns of a bill list (sales, purchases, returns). */
export function billColumns(
  now: string,
  opts: { partyLabel?: string; showMadeBy?: boolean } = {},
): DataColumn<BillRowVM>[] {
  const cols: DataColumn<BillRowVM>[] = [
    {
      key: 'bill',
      header: 'Bill',
      cell: (b) => `${b.kindWord} ${b.number}`,
      sortValue: (b) => b.number,
      mobile: 'title',
    },
    {
      key: 'date',
      header: 'Date',
      cell: (b) => <When value={b.date} now={now} showRelative={false} compact />,
      sortValue: (b) => b.date,
      exportValue: (b) => b.date,
      mobile: 'subtitle',
    },
    {
      key: 'party',
      header: opts.partyLabel ?? 'Customer',
      cell: (b) => <TextLink href={b.partyHref}>{b.party || '—'}</TextLink>,
      sortValue: (b) => b.party,
    },
    {
      key: 'total',
      header: 'Bill amount',
      cell: (b) => <Money value={b.total} />,
      sortValue: (b) => b.total,
      align: 'right',
      mobile: 'value',
      info: 'The full bill amount, including GST.',
    },
    {
      key: 'pending',
      header: 'Still to pay',
      cell: (b) =>
        b.pending > 0.004 ? <Money value={b.pending} /> : <span className="text-muted-foreground">—</span>,
      sortValue: (b) => b.pending,
      align: 'right',
      info: 'What is still not paid on this bill.',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (b) => (
        <span className="inline-flex flex-wrap items-center gap-1">
          <StatusPill tone={b.tone} title={b.statusInfo}>
            {b.statusText || b.statusWord}
          </StatusPill>
          {b.badges
            .filter((x) => !(b.statusText || b.statusWord).toLowerCase().startsWith(x.label.toLowerCase()))
            .map((x) => (
              <StatusPill key={x.label} tone={x.tone}>
                {x.label}
              </StatusPill>
            ))}
        </span>
      ),
      sortValue: (b) => (b.status === 'overdue' ? 10000 + b.overdueDays : b.pending),
      exportValue: (b) => b.statusText || b.statusWord,
    },
  ];
  if (opts.showMadeBy !== false) {
    cols.push({
      key: 'made',
      header: 'Made by',
      cell: (b) => <PersonLine person={b.madeBy} at={b.madeAt} now={now} />,
      sortValue: (b) => b.madeAt ?? '',
      exportValue: (b) => b.madeBy?.name ?? '',
      info: 'Who first saved this bill in Tally, and when.',
    });
  }
  return cols;
}
