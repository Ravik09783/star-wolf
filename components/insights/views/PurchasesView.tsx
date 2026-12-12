'use client';

/**
 * Purchases and bills to pay (/admin/insights/purchases): "Whom do I have to pay?" — supplier bills still
 * to pay (overdue, this week, later), every supplier bill, what you owe each supplier, debit notes and
 * pending purchase orders. Section D of the scope extends this page.
 */
import { Card, DataList, EmptyState, Money, Shell, When, type DataColumn } from '@/components/insights/ui';
import { num } from '@/lib/insights/format';
import type { DueRowVM, PurchasesVM } from '@/lib/insights/views/purchases';
import {
  billColumns,
  ChipsBar,
  Figures,
  SentenceList,
  StatusPill,
  TabsBar,
  TextLink,
  type Tone,
} from './b/parts';
import { orderColumns, partyColumns } from './SalesView';

const WHEN_TONE: Record<DueRowVM['when'], Tone> = {
  overdue: 'bad',
  week: 'warn',
  later: 'neutral',
  'no-date': 'neutral',
};

function dueColumns(now: string): DataColumn<DueRowVM>[] {
  return [
    {
      key: 'bill',
      header: 'Supplier bill',
      cell: (r) => `Bill ${r.bill}`,
      sortValue: (r) => r.bill,
      mobile: 'title',
    },
    {
      key: 'party',
      header: 'Supplier',
      cell: (r) => <TextLink href={r.partyHref}>{r.party}</TextLink>,
      sortValue: (r) => r.party,
      mobile: 'subtitle',
    },
    {
      key: 'billDate',
      header: 'Bill date',
      cell: (r) => <When value={r.billDate} now={now} showRelative={false} compact />,
      sortValue: (r) => r.billDate,
      exportValue: (r) => r.billDate,
    },
    {
      key: 'due',
      header: 'Pay by',
      cell: (r) => (r.dueDate ? <When value={r.dueDate} now={now} showRelative={false} compact /> : '—'),
      sortValue: (r) => r.dueDate ?? '9999',
      exportValue: (r) => r.dueDate ?? '',
      info: 'The bill date plus the credit days the supplier gave you.',
    },
    {
      key: 'when',
      header: 'When',
      cell: (r) => <StatusPill tone={WHEN_TONE[r.when]}>{r.whenText}</StatusPill>,
      sortValue: (r) => r.days,
      exportValue: (r) => r.whenText,
    },
    {
      key: 'amount',
      header: 'To pay',
      cell: (r) => <Money value={r.amount} className="font-semibold" />,
      sortValue: (r) => r.amount,
      align: 'right',
      mobile: 'value',
    },
  ];
}

export function PurchasesView({ vm }: { vm: PurchasesVM }) {
  const now = vm.frame.now;
  const empty = <EmptyState title="Nothing to show here" description={vm.empty} />;
  return (
    <Shell frame={vm.frame}>
      <Figures figures={vm.summary} />
      <TabsBar tabs={vm.tabs} active={vm.tab} label="Purchase sections" />
      {vm.tab === 'due' && vm.due ? (
        <Card
          title="Supplier bills still to pay"
          description="The most urgent first. Open a bill to see what it was for and who entered it."
          info="Every supplier bill that is not fully paid, by the date it must be paid."
        >
          <div className="mb-4">
            <ChipsBar chips={vm.due.chips} label="Show bills due" />
          </div>
          <DataList
            rows={vm.due.rows}
            columns={dueColumns(now)}
            rowKey={(r) => r.key}
            rowHref={(r) => r.href}
            defaultSort={{ key: 'due', dir: 'asc' }}
            searchText={(r) => `${r.bill} ${r.party} ${r.amount}`}
            searchPlaceholder="Filter by bill or supplier…"
            empty={<EmptyState title="Nothing to pay" description={vm.empty} />}
            exportName="Bills to pay"
            caption="Bills to pay"
            totals={{ amount: <Money value={vm.due.rows.reduce((t, r) => t + r.amount, 0)} /> }}
          />
        </Card>
      ) : null}
      {vm.tab === 'bills' && vm.bills ? (
        <Card
          title={vm.bills.partyFilter ? `Bills from ${vm.bills.partyFilter}` : 'Supplier bills'}
          description={vm.frame.period.label}
          info="Every purchase bill dated in the chosen period, with how much of it you have paid."
        >
          <div className="mb-4">
            <ChipsBar chips={vm.bills.chips} label="Show bills" />
          </div>
          <DataList
            rows={vm.bills.rows}
            columns={billColumns(now, { partyLabel: 'Supplier' })}
            rowKey={(b) => b.id}
            rowHref={(b) => b.href}
            defaultSort={{ key: 'date', dir: 'desc' }}
            searchText={(b) => `${b.number} ${b.reference ?? ''} ${b.party} ${b.total}`}
            searchPlaceholder="Filter by bill number, supplier or amount…"
            empty={empty}
            exportName="Supplier bills"
            caption="Supplier bills"
          />
          {vm.bills.truncated ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Showing {num(vm.bills.rows.length)} of {num(vm.bills.total)}. Pick a shorter period to see the
              rest.
            </p>
          ) : null}
        </Card>
      ) : null}
      {vm.tab === 'suppliers' && vm.suppliers ? (
        <Card
          title="What you owe each supplier"
          info="The balance is what you owe the supplier today; overdue is the part past its pay-by date."
        >
          <DataList
            rows={vm.suppliers.rows}
            columns={partyColumns(now, 'purchase')}
            rowKey={(r) => r.id}
            rowHref={(r) => r.href}
            defaultSort={{ key: 'balance', dir: 'desc' }}
            searchText={(r) => `${r.name} ${r.state} ${r.phone}`}
            searchPlaceholder="Filter by supplier, state or phone…"
            chips={[
              { id: 'late', label: 'Overdue', test: (r) => r.overdue > 0.5 },
              { id: 'advance', label: 'They owe you (advance)', test: (r) => r.balance < -0.5 },
            ]}
            empty={empty}
            exportName="Suppliers"
            caption="Suppliers"
          />
        </Card>
      ) : null}
      {vm.tab === 'returns' && vm.returns ? (
        <Card
          title="Goods sent back and price corrections"
          info="A debit note lowers what you owe a supplier: goods you returned, or a rate they corrected."
        >
          <DataList
            rows={vm.returns.rows}
            columns={billColumns(now, { partyLabel: 'Supplier' })}
            rowKey={(b) => b.id}
            rowHref={(b) => b.href}
            defaultSort={{ key: 'date', dir: 'desc' }}
            searchText={(b) => `${b.number} ${b.party}`}
            empty={empty}
            exportName="Purchase returns"
            caption="Purchase returns"
          />
        </Card>
      ) : null}
      {vm.tab === 'orders' && vm.orders ? (
        <Card
          title="Your orders still pending"
          info="Quantities you ordered from suppliers (purchase orders) that have not arrived or been billed yet."
        >
          <DataList
            rows={vm.orders.rows}
            columns={orderColumns(now, 'Supplier')}
            rowKey={(r) => r.key}
            rowHref={(r) => r.orderHref}
            defaultSort={{ key: 'due', dir: 'asc' }}
            searchText={(r) => `${r.number} ${r.party} ${r.item}`}
            empty={<EmptyState title="No pending orders" description={vm.empty} />}
            exportName="Pending purchase orders"
            caption="Pending purchase orders"
          />
        </Card>
      ) : null}
      <SentenceList sentences={vm.sentences} />
    </Shell>
  );
}
