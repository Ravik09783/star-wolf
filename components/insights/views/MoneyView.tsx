'use client';

/**
 * /admin/insights/money — "How much money do I have?": cash and bank now, money in and out by kind and
 * party, the cash / bank book in sentences, the next 90 days, bank matching, cheques, the owner's money,
 * large amounts and payment modes. Tabs and filters live in the URL (MoneyVM from lib/insights/views/money).
 */
import {
  Card,
  DataList,
  EmptyState,
  RankedBars,
  Shell,
  TrendChart,
  Money,
  cx,
  type DataColumn,
} from '@/components/insights/ui';
import { inrShort, pct } from '@/lib/insights/format';
import type {
  BankRowVM,
  BookRowVM,
  CategoryRowVM,
  ChequeRowVM,
  ForecastRowVM,
  ModeRowVM,
  MoneyVM,
  MoveRowVM,
} from '@/lib/insights/views/money';
import { A, Chips, Figures, PageTabs, Sentences, Truncated } from './home/common';

const signed = (dir: MoveRowVM['dir'], amount: number) => (dir === 'out' ? -amount : amount);

function moveColumns(opts: { showCategory?: boolean } = {}): DataColumn<MoveRowVM>[] {
  const cols: DataColumn<MoveRowVM>[] = [
    {
      key: 'date',
      header: 'Date',
      className: 'whitespace-nowrap',
      mobile: 'subtitle',
      cell: (r) => r.dateText,
      sortValue: (r) => r.date,
    },
    {
      key: 'what',
      header: 'Entry',
      mobile: 'title',
      cell: (r) => r.voucher || 'Entry',
      sortValue: (r) => r.voucher,
    },
    {
      key: 'party',
      header: 'Paid to / received from',
      cell: (r) => <A href={r.partyHref}>{r.party || '—'}</A>,
      sortValue: (r) => r.party,
    },
  ];
  if (opts.showCategory !== false)
    cols.push({ key: 'category', header: 'Kind', cell: (r) => r.category, sortValue: (r) => r.category });
  cols.push(
    { key: 'account', header: 'Account', cell: (r) => r.account, sortValue: (r) => r.account },
    {
      key: 'mode',
      header: 'How',
      cell: (r) => r.mode,
      sortValue: (r) => r.mode,
      className: 'whitespace-nowrap',
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      mobile: 'value',
      info: 'Plus = money came in, minus = money went out.',
      cell: (r) =>
        r.dir === 'transfer' ? (
          <Money value={r.amount} />
        ) : (
          <Money value={signed(r.dir, r.amount)} sign tone={r.dir === 'in' ? 'in' : 'out'} />
        ),
      sortValue: (r) => signed(r.dir, r.amount),
    },
  );
  return cols;
}

function CategoryBars({ title, rows, color }: { title: string; rows: CategoryRowVM[]; color: number }) {
  const total = rows.reduce((s, r) => s + r.amount, 0);
  return (
    <Card>
      <RankedBars
        title={title}
        info="Grouped by the account on the other side of each entry. Click a kind to see its entries."
        summary={
          rows.length
            ? `${inrShort(total)} in all; the biggest is ${rows[0]!.label.toLowerCase()} (${pct(rows[0]!.share)}).`
            : 'Nothing in this period.'
        }
        items={rows.map((r) => ({
          key: r.key,
          label: r.label,
          value: r.amount,
          href: r.href,
          note: `${r.count} ${r.count === 1 ? 'entry' : 'entries'} · ${r.vsPrev.text}`,
        }))}
        color={color}
        emptyText="Nothing in this period."
      />
    </Card>
  );
}

function SummaryTab({ vm }: { vm: MoneyVM }) {
  const d = vm.inOut!;
  const ins = d.categories.filter((c) => c.dir === 'in');
  const outs = d.categories.filter((c) => c.dir === 'out');
  return (
    <>
      <div className="mb-4 grid items-start gap-4 lg:grid-cols-2">
        <CategoryBars title="Where money came from" rows={ins} color={3} />
        <CategoryBars title="Where money went" rows={outs} color={2} />
      </div>
      <AccountsTable vm={vm} />
      <Card
        className="mt-4"
        title="Every entry"
        info="Each payment and receipt in the period. Plus = money in, minus = money out."
      >
        <Chips chips={d.chips} label="Show" />
        {vm.filters.clearHref ? (
          <p className="mb-3 text-sm">
            Filtered. <A href={vm.filters.clearHref}>Show everything</A>
          </p>
        ) : null}
        <DataList
          rows={d.rows}
          rowKey={(r) => r.key}
          rowHref={(r) => r.href}
          columns={moveColumns()}
          defaultSort={{ key: 'date', dir: 'desc' }}
          searchText={(r) => `${r.voucher} ${r.party} ${r.category} ${r.account} ${r.mode}`}
          exportName="Money in and out"
          urlKey="m"
          totals={{ amount: <Money value={d.totals.net} sign tone={d.totals.net >= 0 ? 'in' : 'out'} /> }}
          empty={
            <EmptyState
              title="No money moved"
              description={`${vm.empty} Entries appear here a few seconds after your accountant saves them in Tally (signed-in cloud mode).`}
            />
          }
        />
        {d.truncated ? <Truncated shown={d.rows.length} total={d.total} /> : null}
      </Card>
    </>
  );
}

function AccountsTable({ vm }: { vm: MoneyVM }) {
  return (
    <Card
      title="Each account"
      info="Opening balance, money in, money out and closing balance of each cash and bank account in the period."
    >
      <DataList
        rows={vm.accounts}
        rowKey={(r) => r.id}
        rowHref={(r) => r.href}
        exportName="Accounts"
        columns={[
          { key: 'name', header: 'Account', mobile: 'title', cell: (r) => r.name, sortValue: (r) => r.name },
          {
            key: 'kind',
            header: 'Type',
            mobile: 'subtitle',
            cell: (r) => (r.kind === 'cash' ? 'Cash' : 'Bank'),
          },
          {
            key: 'opening',
            header: 'At the start',
            align: 'right',
            cell: (r) => <Money value={r.opening} />,
            sortValue: (r) => r.opening,
          },
          {
            key: 'in',
            header: 'In',
            align: 'right',
            cell: (r) => (r.in ? <Money value={r.in} sign tone="in" /> : '—'),
            sortValue: (r) => r.in,
          },
          {
            key: 'out',
            header: 'Out',
            align: 'right',
            cell: (r) => (r.out ? <Money value={-r.out} sign tone="out" /> : '—'),
            sortValue: (r) => r.out,
          },
          {
            key: 'closing',
            header: 'Now',
            align: 'right',
            mobile: 'value',
            cell: (r) => (
              <Money value={r.closing} className={cx('font-semibold', r.closing < 0 && 'text-destructive')} />
            ),
            sortValue: (r) => r.closing,
          },
        ]}
        empty={
          <EmptyState
            title="No cash or bank accounts"
            description="They appear once your accountant creates cash and bank ledgers in Tally."
          />
        }
      />
    </Card>
  );
}

function BookTab({ vm }: { vm: MoneyVM }) {
  const d = vm.book!;
  const cols: DataColumn<BookRowVM>[] = [
    {
      key: 'date',
      header: 'Date',
      mobile: 'subtitle',
      className: 'whitespace-nowrap',
      cell: (r) => r.dateText,
      sortValue: (r) => r.date,
    },
    { key: 'voucher', header: 'Entry', mobile: 'title', cell: (r) => r.voucher, sortValue: (r) => r.voucher },
    {
      key: 'party',
      header: 'With',
      cell: (r) => <A href={r.partyHref}>{r.party || '—'}</A>,
      sortValue: (r) => r.party,
    },
    {
      key: 'narration',
      header: 'What it says',
      cell: (r) => <span className="line-clamp-2">{r.narration || '—'}</span>,
    },
    {
      key: 'in',
      header: 'In',
      align: 'right',
      cell: (r) => (r.in ? <Money value={r.in} sign tone="in" /> : ''),
      sortValue: (r) => r.in,
    },
    {
      key: 'out',
      header: 'Out',
      align: 'right',
      cell: (r) => (r.out ? <Money value={-r.out} sign tone="out" /> : ''),
      sortValue: (r) => r.out,
    },
    {
      key: 'balance',
      header: 'Balance',
      align: 'right',
      mobile: 'value',
      info: 'What was in the account after this entry.',
      cell: (r) => <Money value={r.balance} className={cx(r.balance < 0 && 'text-destructive')} />,
      sortValue: (r) => r.balance,
    },
  ];
  return (
    <>
      <Chips chips={d.chips} label="Account" />
      {d.account ? (
        <>
          <Figures
            items={[
              {
                label: 'At the start',
                value: d.opening,
                unit: 'money',
                href: null,
                info: 'Balance on the first day of the period, before any entry.',
              },
              {
                label: 'Came in',
                value: d.in,
                unit: 'money',
                href: null,
                info: 'Money received into this account in the period.',
                tone: 'good',
              },
              {
                label: 'Went out',
                value: d.out,
                unit: 'money',
                href: null,
                info: 'Money paid from this account in the period.',
              },
              {
                label: 'At the end',
                value: d.closing,
                unit: 'money',
                href: null,
                info: 'Balance after the last entry of the period.',
                tone: d.closing < 0 ? 'bad' : 'neutral',
              },
            ]}
          />
          {d.trend.length > 1 ? (
            <Card className="mb-4">
              <TrendChart
                title={`${d.account.name}: balance day by day`}
                info="The balance at the end of each day in the period."
                summary={`From ${inrShort(d.opening)} to ${inrShort(d.closing)}.`}
                series={[{ key: 'balance', label: 'Balance', color: 1 }]}
                points={d.trend.map((p) => ({
                  x: p.x,
                  label: p.label,
                  values: { balance: p.value },
                  href: p.href,
                }))}
                area
                height={200}
              />
            </Card>
          ) : null}
          <Card
            title={`${d.account.kind === 'cash' ? 'Cash book' : 'Bank book'}: ${d.account.name}`}
            info="Every entry in this account, like a passbook, with the balance after each one."
          >
            <DataList
              rows={d.rows}
              rowKey={(r) => r.key}
              rowHref={(r) => r.href}
              columns={cols}
              defaultSort={{ key: 'date', dir: 'asc' }}
              searchText={(r) => `${r.voucher} ${r.party} ${r.narration}`}
              exportName={d.account.name}
              urlKey="b"
              empty={
                <EmptyState
                  title="No entries"
                  description="Nothing went in or out of this account in the period. Try a longer period."
                />
              }
            />
            {d.truncated ? <Truncated shown={d.rows.length} total={d.total} /> : null}
          </Card>
        </>
      ) : (
        <Card>
          <EmptyState
            title="Pick an account"
            description="Choose a cash or bank account above to see its book."
          />
        </Card>
      )}
    </>
  );
}

function ForecastTab({ vm }: { vm: MoneyVM }) {
  const d = vm.forecast!;
  const cols: DataColumn<ForecastRowVM>[] = [
    { key: 'label', header: 'When', mobile: 'title', cell: (r) => r.label },
    {
      key: 'receipts',
      header: 'Expected in',
      align: 'right',
      info: 'Customer bills falling due in this time.',
      cell: (r) =>
        r.receipts ? (
          <A href={r.receiptsHref}>
            <Money value={r.receipts} sign tone="in" />
          </A>
        ) : (
          '—'
        ),
    },
    {
      key: 'payments',
      header: 'Due to pay',
      align: 'right',
      info: 'Supplier bills falling due in this time.',
      cell: (r) =>
        r.payments ? (
          <A href={r.paymentsHref}>
            <Money value={-r.payments} sign tone="out" />
          </A>
        ) : (
          '—'
        ),
    },
    {
      key: 'projected',
      header: 'Cash and bank after',
      align: 'right',
      mobile: 'value',
      info: 'If every bill is paid on its due date.',
      cell: (r) => (
        <Money value={r.projected} className={cx('font-semibold', r.projected < 0 && 'text-destructive')} />
      ),
    },
  ];
  return (
    <>
      <p className="mb-4 max-w-3xl text-[0.9375rem] leading-6">{d.sentence}</p>
      {d.weekly.length > 1 ? (
        <Card className="mb-4">
          <TrendChart
            title="Cash and bank, week by week ahead"
            info="Today’s balance plus customer bills and minus supplier bills by their due dates. A forecast, not a promise."
            summary={`Starts at ${inrShort(d.start)}; ${inrShort(d.weekly[d.weekly.length - 1]!.value)} after ${d.weekly.length - 1} weeks if bills are paid on time.`}
            series={[{ key: 'balance', label: 'Expected balance', color: 1 }]}
            points={d.weekly.map((p, i) => ({
              x: p.x,
              label: p.label,
              values: { balance: p.value },
              href: p.href,
              forecast: i > 0,
            }))}
            height={220}
          />
        </Card>
      ) : null}
      <Card
        title="Next 30, 60 and 90 days"
        info="Bills already overdue are shown first: they could come in (or have to go out) any day."
      >
        <DataList rows={d.rows} rowKey={(r) => r.key} columns={cols} exportName="Cash forecast" />
      </Card>
    </>
  );
}

function BankTab({ vm }: { vm: MoneyVM }) {
  const cols: DataColumn<BankRowVM>[] = [
    { key: 'name', header: 'Bank', mobile: 'title', cell: (r) => r.name, sortValue: (r) => r.name },
    {
      key: 'status',
      header: 'Status',
      mobile: 'subtitle',
      cell: (r) => (
        <span
          className={cx(
            'text-sm',
            r.status === 'bad' && 'text-destructive',
            r.status === 'warn' && 'text-warning',
            r.status === 'ok' && 'text-success',
          )}
        >
          {r.text}
        </span>
      ),
    },
    {
      key: 'unmatched',
      header: 'Not matched',
      align: 'right',
      info: 'Entries in Tally not yet ticked against the bank statement.',
      cell: (r) => r.unmatched,
      sortValue: (r) => r.unmatched,
    },
    {
      key: 'in',
      header: 'Not matched in',
      align: 'right',
      cell: (r) => <Money value={r.unmatchedIn} />,
      sortValue: (r) => r.unmatchedIn,
    },
    {
      key: 'out',
      header: 'Not matched out',
      align: 'right',
      cell: (r) => <Money value={r.unmatchedOut} />,
      sortValue: (r) => r.unmatchedOut,
    },
    {
      key: 'oldest',
      header: 'Oldest waiting',
      cell: (r) => (r.oldestDays === null ? '—' : `${r.oldestDays} days`),
      sortValue: (r) => r.oldestDays ?? -1,
    },
    {
      key: 'balance',
      header: 'Balance in books',
      align: 'right',
      mobile: 'value',
      cell: (r) => <Money value={r.balance} />,
      sortValue: (r) => r.balance,
    },
  ];
  return (
    <Card
      title="Bank matching"
      info="Your accountant should tick each bank entry against the bank statement (bank reconciliation). Entries waiting long can hide mistakes or bounced cheques."
    >
      <DataList
        rows={vm.bank!.rows}
        rowKey={(r) => r.id}
        rowHref={(r) => r.href}
        columns={cols}
        exportName="Bank matching"
        empty={
          <EmptyState
            title="No bank accounts"
            description="Bank ledgers appear here once your accountant creates them in Tally."
          />
        }
      />
    </Card>
  );
}

function ChequesTab({ vm }: { vm: MoneyVM }) {
  const d = vm.cheques!;
  const cols: DataColumn<ChequeRowVM>[] = [
    {
      key: 'date',
      header: 'Date',
      mobile: 'subtitle',
      className: 'whitespace-nowrap',
      cell: (r) => r.dateText,
      sortValue: (r) => r.date,
    },
    {
      key: 'number',
      header: 'Cheque',
      mobile: 'title',
      cell: (r) =>
        `${r.dir === 'received' ? 'Received' : 'Issued'} ${r.number ? `no. ${r.number}` : '(no number)'}`,
      sortValue: (r) => r.number,
    },
    {
      key: 'party',
      header: 'Party',
      cell: (r) => <A href={r.partyHref}>{r.party || '—'}</A>,
      sortValue: (r) => r.party,
    },
    { key: 'account', header: 'Bank', cell: (r) => r.account },
    {
      key: 'status',
      header: 'Status',
      cell: (r) => (
        <span
          className={cx(
            r.status === 'bounced' && 'font-medium text-destructive',
            r.status === 'cleared' && 'text-success',
          )}
        >
          {r.statusText}
        </span>
      ),
      sortValue: (r) => r.status,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      mobile: 'value',
      cell: (r) => (
        <Money
          value={r.dir === 'received' ? r.amount : -r.amount}
          sign
          tone={r.dir === 'received' ? 'in' : 'out'}
        />
      ),
      sortValue: (r) => r.amount,
    },
  ];
  return (
    <Card
      title="Cheques"
      info="Cheques received and issued in the period. Waiting = not yet seen on the bank statement; bounced = returned unpaid."
    >
      <Chips chips={d.chips} label="Status" />
      <DataList
        rows={d.rows}
        rowKey={(r) => r.key}
        rowHref={(r) => r.href}
        columns={cols}
        defaultSort={{ key: 'date', dir: 'desc' }}
        exportName="Cheques"
        empty={
          <EmptyState
            title="No cheques"
            description="No cheque entries in this period. Cheques show here when the accountant fills the cheque number or type in Tally."
          />
        }
      />
      {d.truncated ? <Truncated shown={d.rows.length} total={d.total} /> : null}
    </Card>
  );
}

function MovesTab({
  title,
  info,
  rows,
  truncated,
  total,
  exportName,
  empty,
}: {
  title: string;
  info: string;
  rows: MoveRowVM[];
  truncated: boolean;
  total: number;
  exportName: string;
  empty: string;
}) {
  return (
    <Card title={title} info={info}>
      <DataList
        rows={rows}
        rowKey={(r) => r.key}
        rowHref={(r) => r.href}
        columns={moveColumns()}
        defaultSort={{ key: 'amount', dir: 'desc' }}
        searchText={(r) => `${r.voucher} ${r.party} ${r.category}`}
        exportName={exportName}
        empty={<EmptyState title="Nothing here" description={empty} />}
      />
      {truncated ? <Truncated shown={rows.length} total={total} /> : null}
    </Card>
  );
}

function ModesTab({ vm }: { vm: MoneyVM }) {
  const d = vm.modes!;
  const cols: DataColumn<ModeRowVM>[] = [
    { key: 'label', header: 'How', mobile: 'title', cell: (r) => r.label },
    { key: 'count', header: 'Entries', align: 'right', cell: (r) => r.count, sortValue: (r) => r.count },
    {
      key: 'in',
      header: 'Came in',
      align: 'right',
      cell: (r) => (r.in ? <Money value={r.in} sign tone="in" /> : '—'),
      sortValue: (r) => r.in,
    },
    {
      key: 'out',
      header: 'Went out',
      align: 'right',
      cell: (r) => (r.out ? <Money value={-r.out} sign tone="out" /> : '—'),
      sortValue: (r) => r.out,
    },
    {
      key: 'share',
      header: 'Share',
      align: 'right',
      mobile: 'value',
      cell: (r) => pct(r.share),
      sortValue: (r) => r.share,
    },
  ];
  return (
    <>
      <p className="mb-4 text-[0.9375rem]">
        {pct(d.cashShare)} of all money moved in cash. Large cash amounts are risky and limited by income-tax
        rules.
      </p>
      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <Card
          title="By payment mode"
          info="Cash, UPI, cheque or bank transfer, from how each entry was made in Tally."
        >
          <DataList
            rows={d.rows}
            rowKey={(r) => r.mode}
            rowHref={(r) => r.href}
            columns={cols}
            exportName="Payment modes"
          />
        </Card>
        <Card>
          <RankedBars
            title="Share of money moved"
            summary="In and out together, by mode."
            items={d.rows.map((r) => ({ key: r.mode, label: r.label, value: r.in + r.out, href: r.href }))}
          />
        </Card>
      </div>
    </>
  );
}

export function MoneyView({ vm }: { vm: MoneyVM }) {
  return (
    <Shell frame={vm.frame}>
      <Figures items={vm.summary} />
      <Sentences items={vm.sentences} />
      <PageTabs tabs={vm.tabs} label="Money views" />
      {vm.tab === 'summary' && vm.inOut ? <SummaryTab vm={vm} /> : null}
      {vm.tab === 'book' && vm.book ? <BookTab vm={vm} /> : null}
      {vm.tab === 'forecast' && vm.forecast ? <ForecastTab vm={vm} /> : null}
      {vm.tab === 'bank' && vm.bank ? <BankTab vm={vm} /> : null}
      {vm.tab === 'cheques' && vm.cheques ? <ChequesTab vm={vm} /> : null}
      {vm.tab === 'owner' && vm.owner ? (
        <>
          <Figures
            items={[
              {
                label: 'Put in',
                value: vm.owner.putIn,
                unit: 'money',
                href: null,
                info: 'Money the owner or partners brought into the business (capital).',
                tone: 'good',
              },
              {
                label: 'Took out',
                value: vm.owner.tookOut,
                unit: 'money',
                href: null,
                info: 'Money the owner or partners took for themselves (drawings).',
              },
              {
                label: 'Net',
                value: vm.owner.net,
                unit: 'money',
                href: null,
                info: 'Put in minus took out.',
                tone: vm.owner.net >= 0 ? 'good' : 'bad',
              },
            ]}
            className="lg:grid-cols-3"
          />
          <MovesTab
            title="Owner, loans and cash withdrawals"
            info="Capital put in, drawings, loans taken and given, and cash taken out of the bank."
            rows={vm.owner.rows}
            truncated={vm.owner.truncated}
            total={vm.owner.total}
            exportName="Owner money"
            empty="No owner money, loans or cash withdrawals in this period."
          />
        </>
      ) : null}
      {vm.tab === 'large' && vm.large ? (
        <>
          <Chips chips={vm.large.chips} label="At least" />
          <MovesTab
            title={`Payments and receipts of ${inrShort(vm.large.min)} or more`}
            info="Single entries above the amount you pick. Big amounts deserve a second look."
            rows={vm.large.rows}
            truncated={vm.large.truncated}
            total={vm.large.total}
            exportName="Large amounts"
            empty={`No single payment or receipt of ${inrShort(vm.large.min)} or more in this period.`}
          />
        </>
      ) : null}
      {vm.tab === 'modes' && vm.modes ? <ModesTab vm={vm} /> : null}
    </Shell>
  );
}
