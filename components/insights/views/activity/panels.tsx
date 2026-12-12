'use client';

import Link from 'next/link';
import {
  ActionChip,
  Avatar,
  Card,
  DataList,
  EmptyState,
  Heatmap,
  HEAT_ROWS_SUN,
  Money,
  Notice,
  When,
  cx,
  type DataColumn,
  type HeatCell,
} from '@/components/insights/ui';
import { dayWithWeekday, num, plural, time } from '@/lib/insights/format';
import type {
  ActivityVM,
  ClosedRowVM,
  DatedRowVM,
  DeletedRowVM,
  DeviceRowVM,
  EventRowVM,
  MasterChangeVM,
  NumberingRowVM,
  PersonActivityVM,
  SecurityRowVM,
  SessionRowVM,
} from '@/lib/insights/views/activity';
import type { PersonVM } from '@/lib/insights/views/parts';
import { changeItem, eventItem, PagedTimeline } from './shared';

type Panel<K extends keyof ActivityVM> = { data: NonNullable<ActivityVM[K]>; vm: ActivityVM };

function Person({ p }: { p: PersonVM }) {
  return <Avatar name={p.name} initials={p.initials} />;
}

function Empty({ vm, title }: { vm: ActivityVM; title: string }) {
  return <EmptyState title={title} description={vm.empty} />;
}

function Truncated({ total, shown }: { total: number; shown: number }) {
  return total > shown ? (
    <p className="mt-3 text-xs text-muted-foreground">
      Showing the latest {num(shown)} of {num(total)}. Pick a shorter period to see the rest.
    </p>
  ) : null;
}

/* ------------------------------------------------------------------ people --- */

/** weekday 0 = Sunday (builder) → the kit's 0 = Monday rows. */
function heatCells(p: PersonActivityVM): HeatCell[] {
  const cells: HeatCell[] = [];
  p.heatmap.forEach((hours, wd) =>
    hours.forEach((v, hour) => {
      // The builder counts by weekday from Sunday; the heatmap shows the same rows (HEAT_ROWS_SUN).
      if (v > 0) cells.push({ day: wd, hour, value: v });
    }),
  );
  return cells;
}

function busiest(p: PersonActivityVM): string {
  let best = { wd: 0, h: 0, v: 0 };
  p.heatmap.forEach((hours, wd) =>
    hours.forEach((v, h) => {
      if (v > best.v) best = { wd, h, v };
    }),
  );
  if (!best.v) return 'No saves in this period.';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const h12 = best.h % 12 === 0 ? 12 : best.h % 12;
  return `Busiest hour: ${DAYS[best.wd]}s around ${h12} ${best.h < 12 ? 'am' : 'pm'} (${plural(best.v, 'save')}).`;
}

function Counts({ p, className }: { p: PersonActivityVM; className?: string }) {
  const items: [string, number, string][] = [
    ['create', p.created, 'Created'],
    ['alter', p.altered, 'Changed'],
    ['cancel', p.cancelled, 'Cancelled'],
    ['delete', p.deleted, 'Deleted'],
  ];
  return (
    <ul className={cx('flex flex-wrap gap-2', className)} aria-label="What they did">
      {items.map(([action, n, label]) => (
        <li key={action} className="inline-flex items-center gap-1.5 text-sm">
          <ActionChip action={action} label={label} />
          <span className="font-semibold tabular-nums">{num(n)}</span>
        </li>
      ))}
    </ul>
  );
}

const DAY_COLUMNS: DataColumn<PersonActivityVM['days'][number]>[] = [
  {
    key: 'date',
    header: 'Day',
    cell: (d) => <span className="whitespace-nowrap">{dayWithWeekday(d.date)}</span>,
    sortValue: (d) => d.date,
    mobile: 'title',
  },
  {
    key: 'hours',
    header: 'Worked',
    cell: (d) => <span className="whitespace-nowrap">{`${time(d.first)} – ${time(d.last)}`}</span>,
    mobile: 'subtitle',
    info: 'First and last save of the day (India time).',
  },
  {
    key: 'created',
    header: 'Created',
    cell: (d) => num(d.created),
    sortValue: (d) => d.created,
    align: 'right',
  },
  {
    key: 'altered',
    header: 'Changed',
    cell: (d) => num(d.altered),
    sortValue: (d) => d.altered,
    align: 'right',
  },
  {
    key: 'cancelled',
    header: 'Cancelled',
    cell: (d) => num(d.cancelled),
    sortValue: (d) => d.cancelled,
    align: 'right',
  },
  {
    key: 'deleted',
    header: 'Deleted',
    cell: (d) => (d.deleted ? <span className="font-semibold text-red-700">{num(d.deleted)}</span> : '0'),
    sortValue: (d) => d.deleted,
    align: 'right',
  },
];

function PersonCard({ p }: { p: PersonActivityVM }) {
  const recent = p.days.slice(0, 5);
  return (
    <Card
      title={<Avatar name={p.person.name} initials={p.person.initials} size="md" />}
      actions={
        <Link href={p.href} className="text-sm font-medium text-brand-strong hover:underline">
          Open details →
        </Link>
      }
    >
      <p className="text-sm leading-6">{p.sentence}</p>
      <Counts p={p} className="mt-3" />
      {recent.length ? (
        <ul className="mt-4 divide-y divide-border border-t border-border text-sm">
          {recent.map((d) => (
            <li key={d.date}>
              <Link
                href={d.href}
                className="flex items-center justify-between gap-3 py-2 hover:bg-foreground/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0">
                  <span className="font-medium">{dayWithWeekday(d.date)}</span>
                  <span className="block whitespace-nowrap text-xs text-muted-foreground sm:ml-2 sm:inline">
                    {time(d.first)} – {time(d.last)}
                  </span>
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {d.created} new · {d.altered} changed
                  {d.deleted ? (
                    <span className="font-semibold text-red-700"> · {d.deleted} deleted</span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-3 text-sm">
        <Link href={p.timelineHref} className="font-medium text-brand-strong hover:underline">
          See every change by {p.person.name.split(' ')[0]} →
        </Link>
      </p>
    </Card>
  );
}

export function PeoplePanel({ data, vm }: Panel<'people'>) {
  const sel = data.selected;
  if (sel) {
    return (
      <div className="space-y-5">
        <Card
          title={<Avatar name={sel.person.name} initials={sel.person.initials} size="md" />}
          description={sel.person.email ?? undefined}
          actions={
            <Link href={sel.timelineHref} className="text-sm font-medium text-brand-strong hover:underline">
              Open in the timeline →
            </Link>
          }
        >
          <p className="text-sm leading-6">{sel.sentence}</p>
          <Counts p={sel} className="mt-3" />
          {sel.firstAt && sel.lastAt ? (
            <p className="mt-3 text-xs text-muted-foreground">
              First save <When value={sel.firstAt} now={vm.frame.now} showRelative={false} /> · last save{' '}
              <When value={sel.lastAt} now={vm.frame.now} />
            </p>
          ) : null}
        </Card>
        <div className="grid gap-5">
          <Card
            title="Day by day"
            info="What this person did each day. Click a day to see every change of that day."
          >
            <DataList
              rows={sel.days}
              columns={DAY_COLUMNS}
              rowKey={(d) => d.date}
              rowHref={(d) => d.href}
              defaultSort={{ key: 'date', dir: 'desc' }}
              exportName={`Days of ${sel.person.name}`}
              empty={<EmptyState title="No saves" description={vm.empty} />}
            />
          </Card>
          <Card
            title="Working hours"
            info="When this person saves in Tally (India time). Darker = more saves."
          >
            <Heatmap summary={busiest(sel)} cells={heatCells(sel)} rows={HEAT_ROWS_SUN} unit="saves" />
          </Card>
        </div>
        <Card
          title={`Changes by ${sel.person.name}`}
          info="Newest first. Open a change to see before and after."
        >
          <PagedTimeline
            items={sel.timeline.map(changeItem)}
            now={vm.frame.now}
            empty={<EmptyState title="No changes" description={vm.empty} />}
          />
        </Card>
        {sel.events.length ? (
          <Card title="Other actions" info="Opening Tally, printing, exporting, sharing and similar actions.">
            <PagedTimeline items={sel.events.map(eventItem)} now={vm.frame.now} step={10} />
          </Card>
        ) : null}
      </div>
    );
  }
  if (!data.rows.length) return <Card>{<Empty vm={vm} title="Nobody saved anything" />}</Card>;
  return (
    <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
      {data.rows.map((p) => (
        <PersonCard key={p.person.id ?? p.person.name} p={p} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- recycle bin --- */

const DELETED_COLUMNS: DataColumn<DeletedRowVM>[] = [
  {
    key: 'label',
    header: 'What was deleted',
    cell: (r) => r.label,
    sortValue: (r) => r.label,
    mobile: 'title',
  },
  {
    key: 'amount',
    header: 'Amount',
    cell: (r) => (r.amount ? <Money value={r.amount} /> : '—'),
    sortValue: (r) => r.amount ?? 0,
    align: 'right',
    mobile: 'value',
  },
  { key: 'kind', header: 'Kind', cell: (r) => r.kindWord, sortValue: (r) => r.kindWord, mobile: 'subtitle' },
  { key: 'party', header: 'Party', cell: (r) => r.party ?? '—', sortValue: (r) => r.party ?? '' },
  {
    key: 'entryDate',
    header: 'Entry date',
    cell: (r) => (r.entryDate ? dayWithWeekday(r.entryDate) : '—'),
    sortValue: (r) => r.entryDate ?? '',
  },
  {
    key: 'deletedBy',
    header: 'Deleted by',
    cell: (r) => <Person p={r.deletedBy} />,
    sortValue: (r) => r.deletedBy.name,
  },
  {
    key: 'deletedAt',
    header: 'Deleted on',
    cell: (r) => <When value={r.deletedAt} compact />,
    sortValue: (r) => r.deletedAt,
  },
  {
    key: 'madeBy',
    header: 'Made by',
    cell: (r) =>
      r.madeBy ? (
        <span className="text-muted-foreground">
          {r.madeBy.name}
          {r.madeAt ? (
            <>
              {', '}
              <When value={r.madeAt} compact showRelative={false} />
            </>
          ) : null}
        </span>
      ) : (
        '—'
      ),
    sortValue: (r) => r.madeAt ?? '',
  },
];

export function DeletedPanel({ data, vm }: Panel<'deleted'>) {
  return (
    <Card
      title="Recycle bin (read-only)"
      description="Everything deleted in this period, with what it last contained. Open one to see all its versions."
      info="Deleted entries are gone from the books, but every version is kept here so you can see what was removed, by whom and when."
    >
      <DataList
        rows={data.rows}
        columns={DELETED_COLUMNS}
        rowKey={(r) => `${r.recordId}:${r.deletedAt}`}
        rowHref={(r) => r.href}
        defaultSort={{ key: 'deletedAt', dir: 'desc' }}
        searchText={(r) => `${r.label} ${r.party ?? ''} ${r.deletedBy.name} ${r.sentence}`}
        searchPlaceholder="Filter by bill, party or person…"
        chips={[
          { id: 'entries', label: 'Entries', test: (r) => r.kind === 'voucher' },
          { id: 'masters', label: 'Masters', test: (r) => r.kind !== 'voucher' },
          { id: 'big', label: 'Over ₹10,000', test: (r) => (r.amount ?? 0) > 10000 },
        ]}
        exportName="Deleted records"
        urlKey="bin"
        empty={<Empty vm={vm} title="Nothing deleted" />}
      />
      <Truncated total={data.total} shown={data.rows.length} />
    </Card>
  );
}

/* ------------------------------------------------------------- sessions --- */

const SESSION_COLUMNS: DataColumn<SessionRowVM>[] = [
  {
    key: 'date',
    header: 'Day',
    cell: (r) => dayWithWeekday(r.date),
    sortValue: (r) => r.date,
    mobile: 'title',
  },
  {
    key: 'person',
    header: 'Person',
    cell: (r) => <Person p={r.person} />,
    sortValue: (r) => r.person.name,
    mobile: 'subtitle',
  },
  {
    key: 'span',
    header: 'From – to',
    cell: (r) => <span className="whitespace-nowrap">{`${time(r.first)} – ${time(r.last)}`}</span>,
    sortValue: (r) => r.first,
    info: 'First and last thing they did in Tally that day (India time).',
  },
  {
    key: 'minutes',
    header: 'Time',
    cell: (r) => (
      <span className="whitespace-nowrap">
        {r.minutes >= 60 ? `${Math.floor(r.minutes / 60)} h ${r.minutes % 60} min` : `${r.minutes} min`}
      </span>
    ),
    sortValue: (r) => r.minutes,
    align: 'right',
    mobile: 'value',
  },
  { key: 'saves', header: 'Saves', cell: (r) => num(r.saves), sortValue: (r) => r.saves, align: 'right' },
  {
    key: 'events',
    header: 'Actions',
    cell: (r) => num(r.events),
    sortValue: (r) => r.events,
    align: 'right',
  },
  {
    key: 'devices',
    header: 'Device',
    cell: (r) => r.devices.join(', ') || '—',
    sortValue: (r) => r.devices.join(','),
  },
  {
    key: 'ips',
    header: 'IP address',
    cell: (r) => r.ips.join(', ') || '—',
    sortValue: (r) => r.ips.join(','),
  },
];

export function SessionsPanel({ data, vm }: Panel<'sessions'>) {
  return (
    <Card
      title="Working sessions"
      description="When each person started and stopped working each day, and from which computer."
      info="Built from the saves and the actions Tally reports (opening, printing…). A day with saves at odd hours or from an unknown device is worth a look."
    >
      <DataList
        rows={data.rows}
        columns={SESSION_COLUMNS}
        rowKey={(r) => r.key}
        rowHref={(r) => r.href}
        defaultSort={{ key: 'date', dir: 'desc' }}
        searchText={(r) => `${r.person.name} ${r.devices.join(' ')} ${r.ips.join(' ')}`}
        searchPlaceholder="Filter by person, device or IP…"
        exportName="Sessions"
        urlKey="sessions"
        empty={<Empty vm={vm} title="No sessions" />}
      />
      <Truncated total={data.total} shown={data.rows.length} />
    </Card>
  );
}

/* ----------------------------------------------------------------- dates --- */

const DATED_COLUMNS: DataColumn<DatedRowVM>[] = [
  { key: 'label', header: 'Entry', cell: (r) => r.label, sortValue: (r) => r.label, mobile: 'title' },
  {
    key: 'days',
    header: 'Gap',
    cell: (r) => (
      <span
        className={cx(
          'inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold',
          r.direction === 'back'
            ? 'border-amber-300 bg-amber-50 text-amber-900'
            : 'border-sky-200 bg-sky-50 text-sky-900',
        )}
      >
        {r.direction === 'back'
          ? `Typed ${plural(r.days, 'day')} late`
          : `Dated ${plural(r.days, 'day')} ahead`}
      </span>
    ),
    sortValue: (r) => r.days,
    mobile: 'subtitle',
  },
  {
    key: 'entryDate',
    header: 'Date on the entry',
    cell: (r) => dayWithWeekday(r.entryDate),
    sortValue: (r) => r.entryDate,
  },
  {
    key: 'enteredAt',
    header: 'Actually typed in',
    cell: (r) => <When value={r.enteredAt} compact showRelative={false} />,
    sortValue: (r) => r.enteredAt,
  },
  { key: 'person', header: 'By', cell: (r) => <Person p={r.person} />, sortValue: (r) => r.person.name },
  {
    key: 'amount',
    header: 'Amount',
    cell: (r) => (r.amount ? <Money value={r.amount} /> : '—'),
    sortValue: (r) => r.amount ?? 0,
    align: 'right',
    mobile: 'value',
  },
];

export function DatesPanel({ data, vm }: Panel<'dates'>) {
  return (
    <Card
      title="Old and future dates"
      description={`Entries typed in more than ${plural(data.backDays, 'day')} after the date written on them, or dated in the future.`}
      info="A bill typed in weeks after its date can hide a missed sale or a changed amount; a future date can push income or expense into another month."
    >
      <DataList
        rows={data.rows}
        columns={DATED_COLUMNS}
        rowKey={(r) => String(r.historyId)}
        rowHref={(r) => r.href}
        defaultSort={{ key: 'days', dir: 'desc' }}
        searchText={(r) => `${r.label} ${r.person.name} ${r.sentence}`}
        chips={[
          { id: 'back', label: 'Typed late', test: (r) => r.direction === 'back' },
          { id: 'future', label: 'Future date', test: (r) => r.direction === 'future' },
        ]}
        exportName="Back-dated and future-dated entries"
        urlKey="dates"
        empty={<Empty vm={vm} title="All entries typed in on time" />}
      />
      <Truncated total={data.total} shown={data.rows.length} />
    </Card>
  );
}

/* ---------------------------------------------------------------- closed --- */

const CLOSED_COLUMNS: DataColumn<ClosedRowVM>[] = [
  { key: 'label', header: 'Entry', cell: (r) => r.label, sortValue: (r) => r.label, mobile: 'title' },
  {
    key: 'action',
    header: 'What happened',
    cell: (r) => <ActionChip action={r.action} label={r.actionWord} />,
    sortValue: (r) => r.actionWord,
    mobile: 'subtitle',
  },
  {
    key: 'reason',
    header: 'Why it matters',
    cell: (r) => r.reason,
    sortValue: (r) => r.reason,
    className: 'min-w-[16rem]',
  },
  {
    key: 'entryDate',
    header: 'Entry date',
    cell: (r) => dayWithWeekday(r.entryDate),
    sortValue: (r) => r.entryDate,
  },
  { key: 'at', header: 'Changed on', cell: (r) => <When value={r.at} compact />, sortValue: (r) => r.at },
  { key: 'person', header: 'By', cell: (r) => <Person p={r.person} />, sortValue: (r) => r.person.name },
];

export function ClosedPanel({ data, vm }: Panel<'closed'>) {
  return (
    <Card
      title="Changes to closed periods"
      description="Entries made, changed or deleted after their financial year was closed, or after that month's GST return was filed."
      info="Once a year is closed or a GST return is filed, its entries should not change: the filed return or the audited accounts would no longer match the books."
    >
      <DataList
        rows={data.rows}
        columns={CLOSED_COLUMNS}
        rowKey={(r) => String(r.historyId)}
        rowHref={(r) => r.href}
        defaultSort={{ key: 'at', dir: 'desc' }}
        searchText={(r) => `${r.label} ${r.reason} ${r.person.name}`}
        exportName="Changes to closed periods"
        urlKey="closed"
        empty={<Empty vm={vm} title="Closed periods untouched" />}
      />
      <Truncated total={data.total} shown={data.rows.length} />
    </Card>
  );
}

/* --------------------------------------------------------------- masters --- */

const MASTER_TONE: Record<MasterChangeVM['tone'], string> = {
  bad: 'border-red-200 bg-red-50 text-red-800',
  warn: 'border-amber-300 bg-amber-50 text-amber-900',
  neutral: 'border-border bg-muted text-foreground',
};

const MASTER_COLUMNS: DataColumn<MasterChangeVM>[] = [
  {
    key: 'label',
    header: 'Party / account',
    cell: (r) => r.label,
    sortValue: (r) => r.label,
    mobile: 'title',
  },
  {
    key: 'change',
    header: 'Change',
    cell: (r) => (
      <span
        className={cx(
          'inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold',
          MASTER_TONE[r.tone],
        )}
      >
        {r.changeWord}
      </span>
    ),
    sortValue: (r) => r.changeWord,
    mobile: 'subtitle',
  },
  {
    key: 'beforeAfter',
    header: 'Before → after',
    cell: (r) =>
      !r.before && !r.after ? (
        <span className="text-muted-foreground">—</span>
      ) : !r.before ? (
        <span className="text-sm font-medium">{r.after}</span>
      ) : (
        <span className="text-sm">
          <del className="text-muted-foreground decoration-red-400">{r.before}</del>
          <span aria-hidden="true"> → </span>
          <span className="sr-only"> changed to </span>
          <ins className="font-medium no-underline">{r.after || '(blank)'}</ins>
        </span>
      ),
    className: 'min-w-[14rem]',
  },
  { key: 'at', header: 'When', cell: (r) => <When value={r.at} compact />, sortValue: (r) => r.at },
  { key: 'person', header: 'By', cell: (r) => <Person p={r.person} />, sortValue: (r) => r.person.name },
];

export function MastersPanel({ data, vm }: Panel<'masters'>) {
  return (
    <Card
      title="Master changes that matter"
      description="Bank details, GSTIN, credit limits and opening balances of parties and accounts; renames, moves and deletions."
      info="A changed supplier bank account just before a payment is a classic way money is diverted. A changed opening balance silently changes every later balance."
    >
      <DataList
        rows={data.rows}
        columns={MASTER_COLUMNS}
        rowKey={(r) => String(r.historyId)}
        rowHref={(r) => r.href}
        defaultSort={{ key: 'at', dir: 'desc' }}
        searchText={(r) => `${r.label} ${r.changeWord} ${r.before} ${r.after} ${r.person.name}`}
        chips={[
          { id: 'bank', label: 'Bank details', test: (r) => r.change === 'bank' },
          { id: 'gstin', label: 'GSTIN / PAN', test: (r) => r.change === 'gstin' || r.change === 'pan' },
          { id: 'opening', label: 'Opening balance', test: (r) => r.change === 'opening' },
          { id: 'credit', label: 'Credit limit', test: (r) => r.change === 'credit-limit' },
          {
            id: 'renamed',
            label: 'Renamed / moved / deleted',
            test: (r) => ['rename', 'moved', 'deleted'].includes(r.change),
          },
        ]}
        exportName="Master changes"
        urlKey="masters"
        empty={<Empty vm={vm} title="No important master changes" />}
      />
      <Truncated total={data.total} shown={data.rows.length} />
    </Card>
  );
}

/* ------------------------------------------------------------- numbering --- */

const ISSUE_TONE: Record<NumberingRowVM['issue'], string> = {
  gap: 'border-amber-300 bg-amber-50 text-amber-900',
  duplicate: 'border-red-200 bg-red-50 text-red-800',
  reused: 'border-red-200 bg-red-50 text-red-800',
};

const NUMBER_COLUMNS: DataColumn<NumberingRowVM>[] = [
  {
    key: 'type',
    header: 'Bill type',
    cell: (r) => `${r.voucherType} · ${r.fy}`,
    sortValue: (r) => `${r.voucherType} ${r.fy}`,
    mobile: 'title',
  },
  {
    key: 'issue',
    header: 'Problem',
    cell: (r) => (
      <span
        className={cx(
          'inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold',
          ISSUE_TONE[r.issue],
        )}
      >
        {r.issueWord}
      </span>
    ),
    sortValue: (r) => r.issueWord,
    mobile: 'subtitle',
  },
  {
    key: 'numbers',
    header: 'Numbers',
    cell: (r) => r.numbers,
    sortValue: (r) => r.numbers,
    className: 'min-w-[10rem]',
  },
  { key: 'sentence', header: 'In plain words', cell: (r) => r.sentence, className: 'min-w-[16rem]' },
  {
    key: 'links',
    header: 'Open',
    cell: (r) =>
      r.links.length ? (
        <span className="flex flex-wrap gap-x-2 gap-y-1">
          {r.links.slice(0, 4).map((l) => (
            <Link key={l.href} href={l.href} className="text-brand-strong hover:underline">
              {l.label}
            </Link>
          ))}
          {r.links.length > 4 ? <span className="text-muted-foreground">+{r.links.length - 4}</span> : null}
        </span>
      ) : (
        '—'
      ),
  },
];

export function NumberingPanel({ data, vm }: Panel<'numbering'>) {
  return (
    <Card
      title="Missing and repeated bill numbers"
      description="Bills of this financial year: numbers skipped, used twice, or taken from a deleted bill."
      info="Bill numbers should run without gaps. A missing number can mean a bill was deleted; a repeated number can mean a bill was copied or replaced."
    >
      <DataList
        rows={data.rows}
        columns={NUMBER_COLUMNS}
        rowKey={(r) => r.key}
        searchText={(r) => `${r.voucherType} ${r.numbers} ${r.sentence}`}
        chips={[
          { id: 'gap', label: 'Missing numbers', test: (r) => r.issue === 'gap' },
          { id: 'dup', label: 'Used twice / reused', test: (r) => r.issue !== 'gap' },
        ]}
        exportName="Bill number problems"
        urlKey="numbers"
        empty={<Empty vm={vm} title="Numbers run cleanly" />}
      />
    </Card>
  );
}

/* -------------------------------------------------------------- security --- */

export function SecurityPanel({ data, vm }: Panel<'security'>) {
  const items = data.rows.map((r: SecurityRowVM) => ({
    id: r.key,
    person: { name: r.person.name, initials: r.person.initials },
    action: 'security',
    actionLabel: 'Security',
    title: r.href ? 'Open' : r.sentence,
    href: r.href ?? undefined,
    at: r.at,
    sentence: r.sentence,
  }));
  return (
    <Card
      title="Security changes"
      description="Tally users and roles added or changed, passwords and TallyVault switched on or off."
      info="Who can open the books, and with which rights. A new Tally user or a role given more rights should always be something you asked for."
    >
      <PagedTimeline items={items} now={vm.frame.now} empty={<Empty vm={vm} title="No security changes" />} />
    </Card>
  );
}

/* --------------------------------------------------------------- devices --- */

const DEVICE_COLUMNS: DataColumn<DeviceRowVM>[] = [
  {
    key: 'device',
    header: 'Computer / device',
    cell: (r) => r.device,
    sortValue: (r) => r.device,
    mobile: 'title',
  },
  {
    key: 'unsynced',
    header: 'Not yet saved to the cloud',
    cell: (r) =>
      r.unsynced > 0 ? (
        <span className="inline-flex whitespace-nowrap rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
          {plural(r.unsynced, 'entry', 'entries')} waiting
        </span>
      ) : (
        <span className="text-emerald-800">All saved</span>
      ),
    sortValue: (r) => r.unsynced,
    mobile: 'subtitle',
  },
  { key: 'person', header: 'Used by', cell: (r) => <Person p={r.person} />, sortValue: (r) => r.person.name },
  {
    key: 'lastSeen',
    header: 'Last seen',
    cell: (r) => <When value={r.lastSeen} compact />,
    sortValue: (r) => r.lastSeen,
  },
  {
    key: 'lastSync',
    header: 'Last saved to the cloud',
    cell: (r) => <When value={r.lastSyncAt} compact />,
    sortValue: (r) => r.lastSyncAt ?? '',
  },
  { key: 'ip', header: 'IP address', cell: (r) => r.ip || '—', sortValue: (r) => r.ip },
];

export function DevicesPanel({ data, vm }: Panel<'devices'>) {
  return (
    <div className="space-y-4">
      {data.unsyncedDevices ? (
        <Notice tone="warning" title="Entries waiting on a computer">
          {plural(data.unsyncedDevices, 'device holds', 'devices hold')} entries that are not saved to the
          cloud yet, so they do not appear on these pages. Ask the person to press Save (or sign in) in Tally.
        </Notice>
      ) : null}
      <Card
        title="Devices"
        description="Every computer or phone that opened Tally, newest first; those holding unsaved entries come first."
        info="Tally reports each device every few minutes. Entries typed on a device that is offline or not signed in stay on that device until it saves."
      >
        <DataList
          rows={[...data.rows].sort((a, b) => b.unsynced - a.unsynced || (a.lastSeen < b.lastSeen ? 1 : -1))}
          columns={DEVICE_COLUMNS}
          rowKey={(r) => r.key}
          exportName="Devices"
          empty={<Empty vm={vm} title="No device has checked in" />}
        />
      </Card>
    </div>
  );
}

/* ------------------------------------------------------- events / exports --- */

export function EventsPanel({
  rows,
  vm,
  title,
  description,
  info,
}: {
  rows: EventRowVM[];
  vm: ActivityVM;
  title: string;
  description: string;
  info: string;
}) {
  return (
    <Card title={title} description={description} info={info}>
      <PagedTimeline
        items={rows.map(eventItem)}
        now={vm.frame.now}
        empty={<Empty vm={vm} title="Nothing recorded" />}
      />
    </Card>
  );
}
