'use client';

/** The record detail's tab bodies (VIEWS-B): items, payments, history (versions + snapshot), related, events. */
import { ArrowLeft, History } from 'lucide-react';
import Link from 'next/link';
import {
  AgeingBars,
  Card,
  DataList,
  EmptyState,
  Money,
  Timeline,
  When,
  type DataColumn,
  type TimelineItem,
} from '@/components/insights/ui';
import { day, num, pct } from '@/lib/insights/format';
import type {
  AccountLineVM,
  ItemLineVM,
  MovementVM,
  PaymentLineVM,
  RecordVM,
  SnapshotVM,
} from '@/lib/insights/views/record';
import { diffData, StatusPill, TextLink, type Tone } from '../b/parts';

/* ------------------------------------------------------------------ items --- */

export function itemColumns(): DataColumn<ItemLineVM>[] {
  return [
    { key: 'item', header: 'Item', cell: (r) => r.item, sortValue: (r) => r.item, mobile: 'title' },
    {
      key: 'qty',
      header: 'Qty',
      align: 'right',
      cell: (r) => `${num(r.qty, 2)} ${r.unit}`,
      sortValue: (r) => r.qty,
      exportValue: (r) => r.qty,
      mobile: 'subtitle',
    },
    {
      key: 'rate',
      header: 'Rate',
      align: 'right',
      cell: (r) => <Money value={r.rate} />,
      sortValue: (r) => r.rate,
      exportValue: (r) => r.rate,
      mobile: 'meta',
    },
    {
      key: 'disc',
      header: 'Discount',
      align: 'right',
      cell: (r) => (r.discountPct ? pct(r.discountPct) : '—'),
      sortValue: (r) => r.discountPct,
      exportValue: (r) => r.discountPct,
      mobile: 'meta',
    },
    {
      key: 'gst',
      header: 'GST rate',
      align: 'right',
      cell: (r) => (r.gstRate !== null ? pct(r.gstRate) : '—'),
      sortValue: (r) => r.gstRate ?? -1,
      exportValue: (r) => r.gstRate ?? '',
      mobile: 'meta',
    },
    { key: 'hsn', header: 'HSN', cell: (r) => r.hsn || '—', sortValue: (r) => r.hsn, mobile: 'hidden' },
    {
      key: 'godown',
      header: 'Godown',
      cell: (r) => r.godown || '—',
      sortValue: (r) => r.godown,
      mobile: 'hidden',
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      cell: (r) => <Money value={r.amount} />,
      sortValue: (r) => r.amount,
      exportValue: (r) => r.amount,
      mobile: 'value',
      info: 'Quantity × rate, after the discount and before GST.',
    },
  ];
}

const accountColumns: DataColumn<AccountLineVM>[] = [
  { key: 'ledger', header: 'Account', cell: (r) => r.ledger, sortValue: (r) => r.ledger, mobile: 'title' },
  { key: 'role', header: 'What it is', cell: (r) => r.role, sortValue: (r) => r.role, mobile: 'subtitle' },
  {
    key: 'side',
    header: 'Side',
    cell: (r) => (r.amount > 0 ? 'Debit (Dr)' : 'Credit (Cr)'),
    sortValue: (r) => (r.amount > 0 ? 0 : 1),
    mobile: 'meta',
    info: 'Debit: owed to you or spent (a customer, an expense, cash coming in). Credit: owed by you or earned (a supplier, sales, tax collected, cash going out).',
  },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    cell: (r) => <Money value={Math.abs(r.amount)} />,
    sortValue: (r) => Math.abs(r.amount),
    exportValue: (r) => r.amount,
    mobile: 'value',
  },
  { key: 'bills', header: 'Against bills', cell: (r) => r.bills || '—', mobile: 'hidden' },
];

function movementColumns(now: string): DataColumn<MovementVM>[] {
  return [
    { key: 'label', header: 'Entry', cell: (r) => r.label, sortValue: (r) => r.label, mobile: 'title' },
    {
      key: 'date',
      header: 'Date',
      cell: (r) => <When value={r.date} now={now} compact />,
      sortValue: (r) => r.date,
      exportValue: (r) => r.date,
      mobile: 'subtitle',
    },
    { key: 'what', header: 'What happened', cell: (r) => r.sentence, mobile: 'meta' },
    {
      key: 'in',
      header: 'In',
      align: 'right',
      cell: (r) => (r.qtyIn ? num(r.qtyIn, 2) : ''),
      sortValue: (r) => r.qtyIn,
      exportValue: (r) => r.qtyIn,
      mobile: 'meta',
    },
    {
      key: 'out',
      header: 'Out',
      align: 'right',
      cell: (r) => (r.qtyOut ? num(r.qtyOut, 2) : ''),
      sortValue: (r) => r.qtyOut,
      exportValue: (r) => r.qtyOut,
      mobile: 'meta',
    },
    {
      key: 'value',
      header: 'Value',
      align: 'right',
      cell: (r) => <Money value={r.value} />,
      sortValue: (r) => r.value,
      exportValue: (r) => r.value,
      mobile: 'value',
    },
    {
      key: 'balance',
      header: 'Stock after',
      align: 'right',
      cell: (r) => (r.balanceQty !== null ? num(r.balanceQty, 2) : '—'),
      sortValue: (r) => r.balanceQty ?? 0,
      exportValue: (r) => r.balanceQty ?? '',
      mobile: 'hidden',
      info: 'How much of this item was left after the entry.',
    },
  ];
}

export function ItemsTab({ vm }: { vm: RecordVM }) {
  const d = vm.items;
  if (!d) return null;
  const now = vm.frame.now;
  const stock = vm.kind === 'stockItem';
  return (
    <div className="space-y-5">
      {d.rows.length ? (
        <section aria-labelledby="rec-items">
          <h3 id="rec-items" className="mb-2 font-sans text-base font-semibold">
            Items on it
          </h3>
          <DataList
            rows={d.rows}
            columns={itemColumns()}
            rowKey={(r) => r.key}
            rowHref={(r) => r.itemHref}
            defaultSort={{ key: 'amount', dir: 'desc' }}
            searchText={d.rows.length > 8 ? (r) => `${r.item} ${r.hsn} ${r.godown}` : undefined}
            searchPlaceholder="Filter items…"
            exportName={`${vm.title} items`}
            caption="Items"
            totals={
              d.totals ? undefined : { amount: <Money value={d.rows.reduce((t, r) => t + r.amount, 0)} /> }
            }
          />
        </section>
      ) : null}
      {d.totals ? (
        <dl className="ml-auto grid max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-1 rounded-lg border border-border bg-secondary/40 px-4 py-3 text-sm">
          <dt>Before tax</dt>
          <dd className="text-right tabular-nums">
            <Money value={d.totals.taxable} />
          </dd>
          <dt>GST</dt>
          <dd className="text-right tabular-nums">
            <Money value={d.totals.tax} />
          </dd>
          <dt className="font-semibold">Bill total</dt>
          <dd className="text-right font-semibold tabular-nums">
            <Money value={d.totals.total} />
          </dd>
        </dl>
      ) : null}
      {d.movements.length ? (
        <section aria-labelledby="rec-moves">
          <h3 id="rec-moves" className="mb-2 font-sans text-base font-semibold">
            Every time it came in or went out
          </h3>
          <DataList
            rows={d.movements}
            columns={movementColumns(now)}
            rowKey={(r) => r.key}
            rowHref={(r) => r.href}
            defaultSort={{ key: 'date', dir: 'desc' }}
            searchText={d.movements.length > 8 ? (r) => `${r.label} ${r.sentence}` : undefined}
            searchPlaceholder="Filter entries…"
            exportName={`${vm.title} movements`}
            caption="Stock movements"
          />
        </section>
      ) : null}
      {d.lines.length ? (
        <section aria-labelledby="rec-lines">
          <h3 id="rec-lines" className="mb-1 font-sans text-base font-semibold">
            Accounts it touched
          </h3>
          <p className="mb-2 text-sm text-muted-foreground">
            How Tally recorded it in the books. Debits and credits always add up to the same amount.
          </p>
          <DataList
            rows={d.lines}
            columns={accountColumns}
            rowKey={(r) => r.key}
            rowHref={(r) => r.href}
            exportName={`${vm.title} accounts`}
            caption="Account lines"
            totals={{
              side: 'Debits = credits',
              amount: <Money value={d.lines.reduce((t, r) => t + Math.max(0, r.amount), 0)} />,
            }}
          />
        </section>
      ) : null}
      {!d.rows.length && !d.lines.length && !d.movements.length ? (
        <EmptyState
          title={stock ? 'No stock movements in this period' : 'No lines on this record'}
          description={
            stock
              ? 'Nothing came in or went out in the chosen period. Pick a longer period at the top to see older entries.'
              : 'This entry has no item or account lines saved.'
          }
        />
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------- payments --- */

const PAY_TONE: Record<PaymentLineVM['kind'], Tone> = {
  bill: 'neutral',
  payment: 'good',
  return: 'warn',
  adjustment: 'neutral',
};
const PAY_WORD: Record<PaymentLineVM['kind'], string> = {
  bill: 'Bill',
  payment: 'Payment',
  return: 'Return',
  adjustment: 'Adjustment',
};

function paymentColumns(now: string): DataColumn<PaymentLineVM>[] {
  return [
    { key: 'label', header: 'Entry', cell: (r) => r.label, sortValue: (r) => r.label, mobile: 'title' },
    {
      key: 'date',
      header: 'Date',
      cell: (r) => <When value={r.date} now={now} compact />,
      sortValue: (r) => r.date,
      exportValue: (r) => r.date,
      mobile: 'subtitle',
    },
    {
      key: 'kind',
      header: 'Type',
      cell: (r) => <StatusPill tone={PAY_TONE[r.kind]}>{PAY_WORD[r.kind]}</StatusPill>,
      sortValue: (r) => r.kind,
      exportValue: (r) => PAY_WORD[r.kind],
      mobile: 'meta',
    },
    { key: 'what', header: 'What happened', cell: (r) => r.sentence, mobile: 'hidden' },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      cell: (r) => <Money value={r.amount} />,
      sortValue: (r) => r.amount,
      exportValue: (r) => r.amount,
      mobile: 'value',
    },
    {
      key: 'balance',
      header: 'Left after',
      align: 'right',
      cell: (r) => <Money value={r.balance} />,
      sortValue: (r) => r.balance,
      exportValue: (r) => r.balance,
      mobile: 'meta',
      info: 'For a bill: what was still unpaid after this line. For a party: the running balance.',
    },
  ];
}

export function PaymentsTab({ vm }: { vm: RecordVM }) {
  const d = vm.payments;
  if (!d) return null;
  const a = d.ageing;
  const aged = a ? a.d0_30 + a.d31_60 + a.d61_90 + a.d90 : 0;
  const bill = vm.kind === 'voucher';
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
        <p className="col-span-2 text-sm leading-6 sm:col-span-1">{d.sentence}</p>
        <div className="min-w-[9rem] rounded-lg border border-border bg-card px-4 py-2">
          <p className="text-xs text-muted-foreground">{bill ? 'Paid' : 'Paid in this period'}</p>
          <Money value={d.paid} className="text-lg font-semibold" />
        </div>
        <div className="min-w-[9rem] rounded-lg border border-border bg-card px-4 py-2">
          <p className="text-xs text-muted-foreground">{bill ? 'Still unpaid' : 'Balance now'}</p>
          <Money value={d.pending} className="text-lg font-semibold" />
        </div>
      </div>
      {a && aged > 0.5 ? (
        <AgeingBars
          title="How old the unpaid money is"
          info="Unpaid bills grouped by how many days they are past their pay-by date. Older money is harder to collect."
          summary={`Of the unpaid money, ${num(Math.round(((a.d61_90 + a.d90) / aged) * 100))}% is more than 60 days old.`}
          rows={[]}
          total={{ key: 'total', label: vm.title, buckets: [a.d0_30, a.d31_60, a.d61_90, a.d90] }}
        />
      ) : null}
      <DataList
        rows={d.rows}
        columns={paymentColumns(vm.frame.now)}
        rowKey={(r) => r.key}
        rowHref={(r) => r.href}
        defaultSort={{ key: 'date', dir: bill ? 'asc' : 'desc' }}
        searchText={d.rows.length > 8 ? (r) => `${r.label} ${r.sentence}` : undefined}
        searchPlaceholder="Filter payments…"
        empty={
          <EmptyState
            title="No payments yet"
            description="Nothing has been paid or received against this yet. Payments appear here as soon as they are entered in Tally."
          />
        }
        exportName={`${vm.title} payments`}
        caption="Payments"
      />
    </div>
  );
}

/* ---------------------------------------------------------------- history --- */

function Snapshot({ s, latestHref }: { s: SnapshotVM; latestHref: string }) {
  return (
    <Card
      title={s.title}
      description="Exactly what was saved in this version. Compare it with the Summary tab to see today's copy."
      actions={
        <Link
          href={latestHref}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All versions
        </Link>
      }
      className="border-sky-200 bg-sky-50/40"
    >
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        {s.date ? (
          <div>
            <dt className="text-xs text-muted-foreground">Date</dt>
            <dd className="text-sm font-medium">{day(s.date)}</dd>
          </div>
        ) : null}
        {s.number ? (
          <div>
            <dt className="text-xs text-muted-foreground">Number</dt>
            <dd className="text-sm font-medium">{s.number}</dd>
          </div>
        ) : null}
        {s.party ? (
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Party</dt>
            <dd className="break-words text-sm font-medium">{s.party}</dd>
          </div>
        ) : null}
        {s.total !== null ? (
          <div>
            <dt className="text-xs text-muted-foreground">Total</dt>
            <dd className="text-sm font-semibold">
              <Money value={s.total} />
            </dd>
          </div>
        ) : null}
        {s.facts.map((f) => (
          <div key={f.label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{f.label}</dt>
            <dd className="break-words text-sm font-medium">{f.value}</dd>
          </div>
        ))}
      </dl>
      {s.narration ? <p className="mt-3 text-sm text-muted-foreground">Narration: {s.narration}</p> : null}
      {s.items.length ? (
        <div className="mt-4">
          <DataList
            rows={s.items}
            columns={itemColumns()}
            rowKey={(r) => r.key}
            exportName={s.title}
            caption="Items in this version"
          />
        </div>
      ) : null}
      {s.lines.length ? (
        <div className="mt-4">
          <DataList
            rows={s.lines}
            columns={accountColumns}
            rowKey={(r) => r.key}
            exportName={`${s.title} accounts`}
            caption="Account lines in this version"
          />
        </div>
      ) : null}
    </Card>
  );
}

export function HistoryTab({ vm }: { vm: RecordVM }) {
  const h = vm.history;
  if (!h) return null;
  const latestHref = vm.tabs.find((t) => t.id === 'history')?.href ?? '#';
  // Versions saved before the history began have no time: the Timeline lists them under "Time not known".
  const items: TimelineItem[] = h.versions.map((v) => ({
    id: `v${v.n}`,
    person: v.by ? { name: v.by.name, initials: v.by.initials } : { name: 'Someone' },
    action: v.op,
    actionLabel: v.opWord,
    title: v.selected ? `Version ${v.n} (showing above)` : `Version ${v.n} — see it as it was`,
    href: v.href,
    at: v.at,
    sentence: v.summary,
    diff: v.diff ? diffData(v.diff) : null,
    meta:
      v.amount !== null && v.op !== 'create' ? (
        <>
          Bill total then: <Money value={v.amount} />
        </>
      ) : undefined,
  }));
  return (
    <div className="space-y-5">
      {h.snapshot ? <Snapshot s={h.snapshot} latestHref={latestHref} /> : null}
      <p className="text-sm text-muted-foreground">{h.note}</p>
      <Timeline
        items={items}
        now={vm.frame.now}
        empty={
          <EmptyState
            icon={<History className="size-6" aria-hidden="true" />}
            title="No changes recorded yet"
            description="Each time your accountant saves this in Tally (signed in), a new version appears here with what changed."
          />
        }
      />
    </div>
  );
}

/* ---------------------------------------------------------------- related --- */

export function RelatedTab({ vm }: { vm: RecordVM }) {
  const groups = (vm.related?.groups ?? []).filter((g) => g.rows.length);
  if (!groups.length) {
    return (
      <EmptyState
        title="Nothing linked to this"
        description="No other bills, payments or orders point to this record in the chosen period."
      />
    );
  }
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {groups.map((g) => (
        <Card key={g.title} title={g.title} info={g.info}>
          <ul className="-my-2 divide-y divide-border">
            {g.rows.map((r) => (
              <li key={r.key} className="flex items-start justify-between gap-3 py-2">
                <div className="min-w-0">
                  <TextLink href={r.href}>{r.label}</TextLink>
                  <p className="text-sm text-muted-foreground">
                    {r.date ? <When value={r.date} now={vm.frame.now} compact /> : null}
                    {r.date && r.sentence ? ' · ' : null}
                    {r.sentence}
                  </p>
                </div>
                {r.amount !== null ? <Money value={r.amount} className="shrink-0 font-medium" /> : null}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------------- events --- */

export function EventsTab({ vm }: { vm: RecordVM }) {
  const rows = vm.events?.rows ?? [];
  const items: TimelineItem[] = rows.map((e) => ({
    id: String(e.id),
    person: { name: e.person.name, initials: e.person.initials },
    action: e.event,
    actionLabel: e.word,
    title: vm.title,
    at: e.at,
    sentence: e.detail || `${e.word} ${vm.title}.`,
    meta: e.device || undefined,
  }));
  return (
    <Timeline
      items={items}
      now={vm.frame.now}
      empty={
        <EmptyState
          title="Not printed or shared yet"
          description="Prints, PDF exports and shares of this record made in Tally (signed in) show up here."
        />
      }
    />
  );
}
