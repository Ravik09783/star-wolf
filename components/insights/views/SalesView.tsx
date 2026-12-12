'use client';

/**
 * Sales and bills (/admin/insights/sales): every sales bill with who has paid, customers and late payers,
 * products, categories, months, states, returns, discounts, sales below cost, pending orders, delivery
 * notes not billed and credit-limit breaches. Tabs, status chips and the party filter live in the URL.
 */
import type { ReactNode } from 'react';
import {
  AgeingBars,
  Card,
  DataList,
  EmptyState,
  Money,
  RankedBars,
  Shell,
  When,
  type DataColumn,
} from '@/components/insights/ui';
import { num, pct } from '@/lib/insights/format';
import type {
  BelowRowVM,
  CreditLimitRowVM,
  DeliveryRowVM,
  DiscountRowVM,
  GroupRowVM,
  MonthRowVM,
  OrderRowVM,
  PartyRowVM,
  ProductRowVM,
  SalesVM,
} from '@/lib/insights/views/sales';
import { billColumns, ChipsBar, Figures, SentenceList, StatusPill, TabsBar, TextLink } from './b/parts';

export function SalesView({ vm }: { vm: SalesVM }) {
  const now = vm.frame.now;
  const empty = <EmptyState title="Nothing to show here" description={vm.empty} />;
  return (
    <Shell frame={vm.frame}>
      <Figures figures={vm.summary} />
      <TabsBar tabs={vm.tabs} active={vm.tab} label="Sales sections" />
      <TabBody vm={vm} now={now} empty={empty} />
      <SentenceList sentences={vm.sentences} />
    </Shell>
  );
}

function Truncated({ shown, total }: { shown: number; total: number }) {
  if (shown >= total) return null;
  return (
    <p className="mt-3 text-xs text-muted-foreground">
      Showing the first {num(shown)} of {num(total)}. Pick a shorter period to see the rest.
    </p>
  );
}

function TabBody({ vm, now, empty }: { vm: SalesVM; now: string; empty: ReactNode }) {
  switch (vm.tab) {
    case 'invoices': {
      const d = vm.invoices;
      if (!d) return null;
      return (
        <Card
          title={d.partyFilter ? `Sales bills of ${d.partyFilter}` : 'Sales bills'}
          description={`${vm.frame.period.label}. Open a bill to see its items, payments and every change made to it.`}
          info="Every sales bill dated in the chosen period, with how much of it is paid."
        >
          <div className="mb-4">
            <ChipsBar chips={d.chips} label="Show bills" />
          </div>
          <DataList
            rows={d.rows}
            columns={billColumns(now)}
            rowKey={(b) => b.id}
            rowHref={(b) => b.href}
            defaultSort={{ key: 'date', dir: 'desc' }}
            searchText={(b) => `${b.number} ${b.party} ${b.reference ?? ''} ${b.total}`}
            searchPlaceholder="Filter by bill number, customer or amount…"
            empty={empty}
            exportName="Sales bills"
            caption="Sales bills"
          />
          <Truncated shown={d.rows.length} total={d.total} />
        </Card>
      );
    }
    case 'customers': {
      const d = vm.customers;
      if (!d) return null;
      const top = [...d.rows]
        .filter((r) => r.balance > 0)
        .sort((a, b) => b.balance - a.balance)
        .slice(0, 10);
      return (
        <>
          <Card
            title="How old is the money customers owe you?"
            info="Each bar splits what a customer owes by how many days the bills are past their due date."
          >
            <AgeingBars
              summary={`Unpaid bills of the ${num(top.length)} customers who owe you the most, split by age. Darker parts are older money, which is harder to collect. Totals count unpaid bills only, so they can differ a little from the balances below.`}
              rows={top.map((r) => ({
                key: r.id,
                label: r.name,
                buckets: [r.ageing.d0_30, r.ageing.d31_60, r.ageing.d61_90, r.ageing.d90],
                href: r.href,
              }))}
              total={{
                key: 'total',
                label: 'All customers',
                buckets: [d.totals.d0_30, d.totals.d31_60, d.totals.d61_90, d.totals.d90],
              }}
            />
          </Card>
          <Card
            title="What each customer owes you"
            info="The balance is what the customer owes you today. Overdue is the part past its due date."
          >
            <DataList
              rows={d.rows}
              columns={partyColumns(now, 'sales')}
              rowKey={(r) => r.id}
              rowHref={(r) => r.href}
              defaultSort={{ key: 'balance', dir: 'desc' }}
              searchText={(r) => `${r.name} ${r.state} ${r.phone}`}
              searchPlaceholder="Filter by customer, state or phone…"
              chips={[
                { id: 'late', label: 'Late', test: (r) => r.overdue > 0.5 },
                { id: 'over', label: 'Over credit limit', test: (r) => r.overLimit > 0.5 },
                { id: 'credit', label: 'You owe them', test: (r) => r.balance < -0.5 },
              ]}
              empty={empty}
              exportName="Customers"
              caption="Customers"
              totals={{
                balance: <Money value={d.totals.balance} />,
                overdue: <Money value={d.totals.overdue} />,
              }}
            />
            <Truncated shown={d.rows.length} total={d.total} />
          </Card>
        </>
      );
    }
    case 'late': {
      const d = vm.late;
      if (!d) return null;
      return (
        <Card
          title="Customers who are late"
          description="Bills past their due date, the most overdue first. Open a customer to send them a statement."
          info="A bill is late (overdue) when its due date — the bill date plus the credit days — has passed and it is not fully paid."
        >
          <DataList
            rows={d.rows}
            columns={partyColumns(now, 'sales', true)}
            rowKey={(r) => r.id}
            rowHref={(r) => r.href}
            defaultSort={{ key: 'overdue', dir: 'desc' }}
            searchText={(r) => `${r.name} ${r.phone}`}
            searchPlaceholder="Filter by customer or phone…"
            chips={[
              { id: '60', label: 'Over 60 days', test: (r) => r.oldestOverdueDays > 60 },
              { id: '90', label: 'Over 90 days', test: (r) => r.oldestOverdueDays > 90 },
            ]}
            empty={<EmptyState title="Nobody is late" description={vm.empty} />}
            exportName="Late customers"
            caption="Late customers"
          />
          <Truncated shown={d.rows.length} total={d.total} />
        </Card>
      );
    }
    case 'products': {
      const d = vm.products;
      if (!d) return null;
      const top = [...d.rows].sort((a, b) => b.value - a.value).slice(0, 10);
      return (
        <>
          <Card
            title="Best-selling items"
            info="The items that brought in the most money in the period (before GST)."
          >
            <RankedBars
              summary={
                top.length ? `${top[0]!.name} sold the most in this period.` : 'No items sold in this period.'
              }
              items={top.map((p) => ({
                key: p.id,
                label: p.name,
                value: p.value,
                href: p.href,
                note: `${num(p.qty, 2)} ${p.unit}`,
              }))}
            />
          </Card>
          <Card
            title="Every item sold"
            info="Quantity and value of each item on sales bills in the period, less returns."
          >
            <DataList
              rows={d.rows}
              columns={productColumns}
              rowKey={(r) => r.id}
              rowHref={(r) => r.href}
              defaultSort={{ key: 'value', dir: 'desc' }}
              searchText={(r) => `${r.name} ${r.group} ${r.category}`}
              searchPlaceholder="Filter by item, group or category…"
              empty={empty}
              exportName="Items sold"
              caption="Items sold"
            />
            <Truncated shown={d.rows.length} total={d.total} />
          </Card>
        </>
      );
    }
    case 'categories': {
      const d = vm.categories;
      if (!d) return null;
      return (
        <div className="grid gap-5 xl:grid-cols-2">
          <Card
            title="By stock group"
            info="Stock groups are the folders your accountant keeps items in (for example Fabric, Shirts)."
          >
            <GroupList rows={d.byGroup} empty={empty} name="Sales by stock group" label="Stock group" />
          </Card>
          <Card
            title="By category"
            info="Categories are a second way of sorting items (for example Summer, Winter)."
          >
            <GroupList rows={d.byCategory} empty={empty} name="Sales by category" label="Category" />
          </Card>
        </div>
      );
    }
    case 'states':
      return vm.states ? (
        <Card
          title="Sales by state"
          info="Where your customers are, by the state on their bill (place of supply)."
        >
          <GroupList rows={vm.states.rows} empty={empty} name="Sales by state" label="State" />
        </Card>
      ) : null;
    case 'months':
      return vm.months ? (
        <Card title="Month by month" info="Sales, returns and money received from customers in each month.">
          <DataList
            rows={vm.months.rows}
            columns={monthColumns}
            rowKey={(r) => r.from}
            rowHref={(r) => r.href}
            defaultSort={{ key: 'month', dir: 'desc' }}
            empty={empty}
            exportName="Sales by month"
            caption="Sales by month"
          />
        </Card>
      ) : null;
    case 'returns': {
      const d = vm.returns;
      if (!d) return null;
      return (
        <Card
          title="Returns and price corrections"
          info="A credit note lowers what a customer owes you: goods they sent back, or a rate you corrected."
        >
          <DataList
            rows={d.rows}
            columns={billColumns(now)}
            rowKey={(b) => b.id}
            rowHref={(b) => b.href}
            defaultSort={{ key: 'date', dir: 'desc' }}
            searchText={(b) => `${b.number} ${b.party}`}
            empty={empty}
            exportName="Sales returns"
            caption="Sales returns"
          />
          <Truncated shown={d.rows.length} total={d.total} />
        </Card>
      );
    }
    case 'discounts': {
      const d = vm.discounts;
      if (!d) return null;
      return (
        <Card
          title="Discounts given"
          info="Money taken off bills, as an item discount or a discount line. Large discounts are also red flags."
        >
          <DataList
            rows={d.rows}
            columns={discountColumns(now)}
            rowKey={(r) => r.bill.id}
            rowHref={(r) => r.bill.href}
            defaultSort={{ key: 'percent', dir: 'desc' }}
            searchText={(r) => `${r.bill.number} ${r.bill.party}`}
            chips={[{ id: 'big', label: '15% or more', test: (r) => r.percent >= 15 }]}
            empty={empty}
            exportName="Discounts"
            caption="Discounts"
          />
          <Truncated shown={d.rows.length} total={d.total} />
        </Card>
      );
    }
    case 'below-cost': {
      const d = vm.belowCost;
      if (!d) return null;
      return (
        <Card
          title="Sold below cost or below the price list"
          info="Lines where the selling rate was lower than what the item cost you on average, or lower than the customer's price list."
        >
          <DataList
            rows={d.rows}
            columns={belowColumns}
            rowKey={(r) => r.key}
            rowHref={(r) => r.bill.href}
            defaultSort={{ key: 'loss', dir: 'desc' }}
            searchText={(r) => `${r.item} ${r.bill.number} ${r.bill.party}`}
            chips={[
              { id: 'cost', label: 'Below cost', test: (r) => r.kind === 'cost' },
              { id: 'price', label: 'Below price list', test: (r) => r.kind === 'price-level' },
            ]}
            empty={<EmptyState title="No sales below cost" description={vm.empty} />}
            exportName="Sales below cost"
            caption="Sales below cost"
          />
          <Truncated shown={d.rows.length} total={d.total} />
        </Card>
      );
    }
    case 'orders': {
      const d = vm.orders;
      if (!d) return null;
      return (
        <Card
          title="Customer orders still pending"
          info="Quantities customers ordered (sales orders) that are not yet delivered or billed."
        >
          <DataList
            rows={d.rows}
            columns={orderColumns(now, 'Customer')}
            rowKey={(r) => r.key}
            rowHref={(r) => r.orderHref}
            defaultSort={{ key: 'due', dir: 'asc' }}
            searchText={(r) => `${r.number} ${r.party} ${r.item}`}
            chips={[{ id: 'late', label: 'Past due date', test: (r) => r.overdueDays > 0 }]}
            empty={<EmptyState title="No pending orders" description={vm.empty} />}
            exportName="Pending sales orders"
            caption="Pending sales orders"
          />
          <Truncated shown={d.rows.length} total={d.total} />
        </Card>
      );
    }
    case 'delivery-notes': {
      const d = vm.deliveryNotes;
      if (!d) return null;
      return (
        <Card
          title="Goods sent but not billed"
          info="Delivery notes (goods sent to a customer) with no sales bill made against them yet."
        >
          <DataList
            rows={d.rows}
            columns={deliveryColumns(now)}
            rowKey={(r) => r.id}
            rowHref={(r) => r.href}
            defaultSort={{ key: 'days', dir: 'desc' }}
            searchText={(r) => `${r.number} ${r.party}`}
            empty={<EmptyState title="Every delivery is billed" description={vm.empty} />}
            exportName="Delivery notes not billed"
            caption="Delivery notes not billed"
          />
          <Truncated shown={d.rows.length} total={d.total} />
        </Card>
      );
    }
    case 'credit-limit':
      return vm.creditLimit ? (
        <Card
          title="Customers over their credit limit"
          info="The credit limit is the most a customer is allowed to owe you. These customers owe more."
        >
          <DataList
            rows={vm.creditLimit.rows}
            columns={creditColumns(now)}
            rowKey={(r) => r.party.id}
            rowHref={(r) => r.party.href}
            defaultSort={{ key: 'over', dir: 'desc' }}
            empty={<EmptyState title="Nobody is over their limit" description={vm.empty} />}
            exportName="Credit limit breaches"
            caption="Credit limit breaches"
          />
        </Card>
      ) : null;
  }
}

/* ----------------------------------------------------------------- columns --- */

export function partyColumns(
  now: string,
  side: 'sales' | 'purchase',
  late = false,
): DataColumn<PartyRowVM>[] {
  const owes = side === 'sales' ? 'Owes you' : 'You owe';
  const cols: DataColumn<PartyRowVM>[] = [
    {
      key: 'name',
      header: side === 'sales' ? 'Customer' : 'Supplier',
      cell: (r) => r.name,
      sortValue: (r) => r.name,
      mobile: 'title',
    },
    {
      key: 'balance',
      header: owes,
      cell: (r) => <Money value={r.balance} />,
      sortValue: (r) => r.balance,
      align: 'right',
      mobile: late ? 'meta' : 'value',
      info: side === 'sales' ? 'What this customer owes you today.' : 'What you owe this supplier today.',
    },
    {
      key: 'overdue',
      header: 'Overdue',
      cell: (r) =>
        r.overdue > 0.5 ? (
          <Money value={r.overdue} className="font-semibold text-destructive" />
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
      sortValue: (r) => r.overdue,
      align: 'right',
      mobile: late ? 'value' : 'meta',
      info: 'The part of the balance that is past its due date.',
    },
    {
      key: 'days',
      header: 'Late by',
      cell: (r) =>
        r.oldestOverdueDays > 0
          ? `${num(r.oldestOverdueDays)} ${r.oldestOverdueDays === 1 ? 'day' : 'days'}`
          : '—',
      sortValue: (r) => r.oldestOverdueDays,
      align: 'right',
      mobile: late ? 'subtitle' : 'meta',
      info: 'Days since the oldest unpaid bill fell due.',
    },
    {
      key: 'lastPayment',
      header: 'Last payment',
      cell: (r) =>
        r.lastPaymentDate ? (
          <span className="inline-flex flex-col">
            {r.lastPaymentAmount !== null ? <Money value={r.lastPaymentAmount} /> : null}
            <When
              value={r.lastPaymentDate}
              now={now}
              showTime={false}
              compact
              className="text-xs text-muted-foreground"
            />
          </span>
        ) : (
          <span className="text-muted-foreground">Never</span>
        ),
      sortValue: (r) => r.lastPaymentDate ?? '',
      exportValue: (r) => r.lastPaymentDate ?? '',
    },
    {
      key: 'statement',
      header: 'Statement',
      cell: (r) => <TextLink href={r.statementHref}>Statement</TextLink>,
      exportValue: () => '',
    },
  ];
  if (!late) {
    cols.splice(4, 0, {
      key: 'limit',
      header: 'Credit limit',
      cell: (r) =>
        r.creditLimit ? (
          <span className="inline-flex flex-col items-end">
            <Money value={r.creditLimit} />
            {r.overLimit > 0.5 ? (
              <StatusPill tone="bad">
                Over by <Money value={r.overLimit} short />
              </StatusPill>
            ) : null}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
      sortValue: (r) => r.overLimit || r.creditLimit || 0,
      align: 'right',
      info: 'The most this party is allowed to owe. Set on the ledger in Tally.',
    });
  }
  return cols;
}

const productColumns: DataColumn<ProductRowVM>[] = [
  { key: 'name', header: 'Item', cell: (r) => r.name, sortValue: (r) => r.name, mobile: 'title' },
  {
    key: 'group',
    header: 'Group',
    cell: (r) => r.group || '—',
    sortValue: (r) => r.group,
    mobile: 'subtitle',
  },
  {
    key: 'qty',
    header: 'Quantity',
    cell: (r) => `${num(r.qty, 2)} ${r.unit}`,
    sortValue: (r) => r.qty,
    align: 'right',
  },
  {
    key: 'value',
    header: 'Sales value',
    cell: (r) => <Money value={r.value} />,
    sortValue: (r) => r.value,
    align: 'right',
    mobile: 'value',
    info: 'Value of the item on sales bills, before GST, less returns.',
  },
  {
    key: 'rate',
    header: 'Average rate',
    cell: (r) => <Money value={r.avgRate} />,
    sortValue: (r) => r.avgRate,
    align: 'right',
    info: 'Sales value divided by quantity.',
  },
  {
    key: 'returned',
    header: 'Returned',
    cell: (r) => (r.returnedQty ? `${num(r.returnedQty, 2)} ${r.unit}` : '—'),
    sortValue: (r) => r.returnedQty,
    align: 'right',
  },
  { key: 'bills', header: 'Bills', cell: (r) => num(r.bills), sortValue: (r) => r.bills, align: 'right' },
];

function GroupList({
  rows,
  empty,
  name,
  label,
}: {
  rows: GroupRowVM[];
  empty: ReactNode;
  name: string;
  label: string;
}) {
  const cols: DataColumn<GroupRowVM>[] = [
    { key: 'label', header: label, cell: (r) => r.label, sortValue: (r) => r.label, mobile: 'title' },
    {
      key: 'value',
      header: 'Sales value',
      cell: (r) => <Money value={r.value} />,
      sortValue: (r) => r.value,
      align: 'right',
      mobile: 'value',
    },
    {
      key: 'share',
      header: 'Share',
      cell: (r) => (
        <span className="inline-flex items-center justify-end gap-2">
          <span
            className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-secondary sm:inline-block"
            aria-hidden="true"
          >
            <span
              className="block h-full rounded-full bg-brand"
              style={{ width: `${Math.min(100, Math.max(0, r.share))}%` }}
            />
          </span>
          {pct(r.share)}
        </span>
      ),
      sortValue: (r) => r.share,
      align: 'right',
      mobile: 'subtitle',
      info: 'Part of all sales in the period.',
    },
    { key: 'bills', header: 'Bills', cell: (r) => num(r.bills), sortValue: (r) => r.bills, align: 'right' },
  ];
  return (
    <DataList
      rows={rows}
      columns={cols}
      rowKey={(r) => r.key}
      rowHref={(r) => r.href}
      defaultSort={{ key: 'value', dir: 'desc' }}
      empty={empty}
      exportName={name}
      caption={name}
    />
  );
}

const monthColumns: DataColumn<MonthRowVM>[] = [
  { key: 'month', header: 'Month', cell: (r) => r.label, sortValue: (r) => r.from, mobile: 'title' },
  {
    key: 'sales',
    header: 'Sales',
    cell: (r) => <Money value={r.sales} />,
    sortValue: (r) => r.sales,
    align: 'right',
  },
  {
    key: 'returns',
    header: 'Returns',
    cell: (r) => (r.returns ? <Money value={-r.returns} sign tone="out" /> : '—'),
    sortValue: (r) => r.returns,
    align: 'right',
  },
  {
    key: 'net',
    header: 'Net sales',
    cell: (r) => <Money value={r.net} className="font-semibold" />,
    sortValue: (r) => r.net,
    align: 'right',
    mobile: 'value',
    info: 'Sales minus returns.',
  },
  {
    key: 'received',
    header: 'Money received',
    cell: (r) => <Money value={r.received} sign tone="in" />,
    sortValue: (r) => r.received,
    align: 'right',
    info: 'What customers paid you in the month (any bill).',
  },
  {
    key: 'bills',
    header: 'Bills',
    cell: (r) => num(r.bills),
    sortValue: (r) => r.bills,
    align: 'right',
    mobile: 'subtitle',
  },
];

function discountColumns(now: string): DataColumn<DiscountRowVM>[] {
  return [
    {
      key: 'bill',
      header: 'Bill',
      cell: (r) => `${r.bill.kindWord} ${r.bill.number}`,
      sortValue: (r) => r.bill.number,
      mobile: 'title',
    },
    {
      key: 'date',
      header: 'Date',
      cell: (r) => <When value={r.bill.date} now={now} showRelative={false} compact />,
      sortValue: (r) => r.bill.date,
      exportValue: (r) => r.bill.date,
      mobile: 'subtitle',
    },
    {
      key: 'party',
      header: 'Customer',
      cell: (r) => <TextLink href={r.bill.partyHref}>{r.bill.party}</TextLink>,
      sortValue: (r) => r.bill.party,
    },
    {
      key: 'discount',
      header: 'Discount',
      cell: (r) => <Money value={r.discount} />,
      sortValue: (r) => r.discount,
      align: 'right',
      mobile: 'value',
    },
    {
      key: 'percent',
      header: '% off',
      cell: (r) => (r.percent >= 15 ? <StatusPill tone="warn">{pct(r.percent)}</StatusPill> : pct(r.percent)),
      sortValue: (r) => r.percent,
      exportValue: (r) => r.percent,
      align: 'right',
      info: 'Discount as a share of the bill before the discount.',
    },
    {
      key: 'total',
      header: 'Bill amount',
      cell: (r) => <Money value={r.bill.total} />,
      sortValue: (r) => r.bill.total,
      align: 'right',
    },
    {
      key: 'made',
      header: 'Made by',
      cell: (r) => r.bill.madeBy?.name ?? '—',
      sortValue: (r) => r.bill.madeBy?.name ?? '',
    },
  ];
}

const belowColumns: DataColumn<BelowRowVM>[] = [
  { key: 'item', header: 'Item', cell: (r) => r.item, sortValue: (r) => r.item, mobile: 'title' },
  {
    key: 'bill',
    header: 'Bill',
    cell: (r) => <TextLink href={r.bill.href}>{`${r.bill.kindWord} ${r.bill.number}`}</TextLink>,
    sortValue: (r) => r.bill.number,
    mobile: 'subtitle',
  },
  {
    key: 'party',
    header: 'Customer',
    cell: (r) => <TextLink href={r.bill.partyHref}>{r.bill.party}</TextLink>,
    sortValue: (r) => r.bill.party,
  },
  {
    key: 'qty',
    header: 'Quantity',
    cell: (r) => `${num(r.qty, 2)} ${r.unit}`,
    sortValue: (r) => r.qty,
    align: 'right',
  },
  {
    key: 'rate',
    header: 'Sold at',
    cell: (r) => <Money value={r.rate} />,
    sortValue: (r) => r.rate,
    align: 'right',
  },
  {
    key: 'reference',
    header: 'Should be at least',
    cell: (r) => (
      <span className="inline-flex flex-col items-end">
        <Money value={r.reference} />
        <span className="text-xs text-muted-foreground">
          {r.kind === 'cost' ? 'average cost' : 'price list'}
        </span>
      </span>
    ),
    sortValue: (r) => r.reference,
    align: 'right',
  },
  {
    key: 'loss',
    header: 'Money lost',
    cell: (r) => <Money value={-r.loss} sign tone="out" />,
    sortValue: (r) => r.loss,
    align: 'right',
    mobile: 'value',
    info: '(What it should be − what it was sold at) × quantity.',
  },
];

export function orderColumns(now: string, partyLabel: string): DataColumn<OrderRowVM>[] {
  return [
    {
      key: 'number',
      header: 'Order',
      cell: (r) => `Order ${r.number}`,
      sortValue: (r) => r.number,
      mobile: 'title',
    },
    { key: 'item', header: 'Item', cell: (r) => r.item, sortValue: (r) => r.item, mobile: 'subtitle' },
    {
      key: 'party',
      header: partyLabel,
      cell: (r) => <TextLink href={r.partyHref}>{r.party}</TextLink>,
      sortValue: (r) => r.party,
    },
    {
      key: 'date',
      header: 'Ordered on',
      cell: (r) => <When value={r.date} now={now} showRelative={false} compact />,
      sortValue: (r) => r.date,
      exportValue: (r) => r.date,
    },
    {
      key: 'pending',
      header: 'Still pending',
      cell: (r) => `${num(r.pending, 2)} of ${num(r.ordered, 2)} ${r.unit}`,
      sortValue: (r) => r.pending,
      exportValue: (r) => r.pending,
      align: 'right',
    },
    {
      key: 'due',
      header: 'Due on',
      cell: (r) =>
        r.dueOn ? (
          <span className="inline-flex flex-col">
            <When value={r.dueOn} now={now} showRelative={false} compact />
            {r.overdueDays > 0 ? (
              <span className="text-xs font-medium text-destructive">
                {num(r.overdueDays)} {r.overdueDays === 1 ? 'day' : 'days'} late
              </span>
            ) : null}
          </span>
        ) : (
          '—'
        ),
      sortValue: (r) => r.dueOn ?? '9999',
      exportValue: (r) => r.dueOn ?? '',
    },
    {
      key: 'value',
      header: 'Value pending',
      cell: (r) => <Money value={r.value} />,
      sortValue: (r) => r.value,
      align: 'right',
      mobile: 'value',
    },
  ];
}

function deliveryColumns(now: string): DataColumn<DeliveryRowVM>[] {
  return [
    {
      key: 'number',
      header: 'Delivery note',
      cell: (r) => `Delivery note ${r.number}`,
      sortValue: (r) => r.number,
      mobile: 'title',
    },
    {
      key: 'date',
      header: 'Sent on',
      cell: (r) => <When value={r.date} now={now} showRelative={false} compact />,
      sortValue: (r) => r.date,
      exportValue: (r) => r.date,
      mobile: 'subtitle',
    },
    {
      key: 'party',
      header: 'Customer',
      cell: (r) => <TextLink href={r.partyHref}>{r.party}</TextLink>,
      sortValue: (r) => r.party,
    },
    {
      key: 'items',
      header: 'Item lines',
      cell: (r) => num(r.items),
      sortValue: (r) => r.items,
      align: 'right',
    },
    {
      key: 'value',
      header: 'Value',
      cell: (r) => <Money value={r.value} />,
      sortValue: (r) => r.value,
      align: 'right',
      mobile: 'value',
    },
    {
      key: 'days',
      header: 'Not billed for',
      cell: (r) =>
        r.days > 15 ? <StatusPill tone="warn">{`${num(r.days)} days`}</StatusPill> : `${num(r.days)} days`,
      sortValue: (r) => r.days,
      exportValue: (r) => r.days,
      align: 'right',
    },
  ];
}

function creditColumns(now: string): DataColumn<CreditLimitRowVM>[] {
  return [
    {
      key: 'name',
      header: 'Customer',
      cell: (r) => r.party.name,
      sortValue: (r) => r.party.name,
      mobile: 'title',
    },
    {
      key: 'balance',
      header: 'Owes you',
      cell: (r) => <Money value={r.party.balance} />,
      sortValue: (r) => r.party.balance,
      align: 'right',
    },
    {
      key: 'limit',
      header: 'Credit limit',
      cell: (r) => (r.party.creditLimit ? <Money value={r.party.creditLimit} /> : '—'),
      sortValue: (r) => r.party.creditLimit ?? 0,
      align: 'right',
    },
    {
      key: 'over',
      header: 'Over by',
      cell: (r) => <Money value={r.party.overLimit} className="font-semibold text-destructive" />,
      sortValue: (r) => r.party.overLimit,
      align: 'right',
      mobile: 'value',
    },
    {
      key: 'crossed',
      header: 'Went over with',
      cell: (r) =>
        r.crossedBy ? (
          <span className="inline-flex flex-col">
            <TextLink href={r.crossedBy.href}>{r.crossedBy.label}</TextLink>
            <When
              value={r.crossedBy.date}
              now={now}
              showRelative={false}
              compact
              className="text-xs text-muted-foreground"
            />
          </span>
        ) : (
          '—'
        ),
      exportValue: (r) => r.crossedBy?.label ?? '',
    },
  ];
}
