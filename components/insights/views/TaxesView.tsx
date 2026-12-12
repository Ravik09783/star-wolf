'use client';

/**
 * /admin/insights/taxes — "What tax do I owe, and when?": what is due next, GST month by month (collected,
 * claimable, payable, filed or not) and TDS deducted vs deposited. Amounts come from Tally's GST / TDS engines.
 */
import {
  BarsChart,
  Card,
  DataList,
  EmptyState,
  Money,
  Shell,
  type DataColumn,
} from '@/components/insights/ui';
import type {
  FilingVM,
  GstMonthVM,
  TaxDueRowVM,
  TaxLineVM,
  TaxesVM,
  TdsMonthVM,
} from '@/lib/insights/views/taxes';
import { Figures, PageTabs, Pill, Sentences, Truncated, type PillTone } from './home/common';

const FILING_TONE: Record<FilingVM['status'], PillTone> = {
  filed: 'good',
  'filed-late': 'warn',
  late: 'bad',
  soon: 'warn',
  upcoming: 'muted',
  open: 'muted',
};
const DUE_TONE: Record<TaxDueRowVM['status'], PillTone> = {
  filed: 'good',
  late: 'bad',
  soon: 'warn',
  ok: 'muted',
};
const TDS_TONE: Record<TdsMonthVM['status'], PillTone> = {
  paid: 'good',
  late: 'bad',
  soon: 'warn',
  upcoming: 'muted',
  none: 'muted',
};

function Filing({ f }: { f: FilingVM }) {
  const title = f.filedOn
    ? `${f.ret} filed${f.arn ? ` (ARN ${f.arn})` : ''}. Due ${f.dueText}.`
    : `${f.ret} due ${f.dueText}.`;
  return (
    <Pill tone={FILING_TONE[f.status]} title={title}>
      {f.statusText}
    </Pill>
  );
}

function DueTab({ rows }: { rows: TaxDueRowVM[] }) {
  const cols: DataColumn<TaxDueRowVM>[] = [
    {
      key: 'what',
      header: 'What',
      mobile: 'title',
      cell: (r) => r.what,
      sortValue: (r) => r.what,
      info: 'The return to file or the tax to pay.',
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      mobile: 'value',
      cell: (r) => (r.amount ? <Money value={Math.round(r.amount)} /> : '—'),
      sortValue: (r) => r.amount,
    },
    {
      key: 'due',
      header: 'Due on',
      mobile: 'subtitle',
      cell: (r) => r.dueText,
      sortValue: (r) => r.due,
      exportValue: (r) => r.due,
    },
    {
      key: 'left',
      header: 'Days left',
      align: 'right',
      cell: (r) => (r.status === 'filed' ? '—' : r.daysLeft < 0 ? `${-r.daysLeft} late` : String(r.daysLeft)),
      sortValue: (r) => r.daysLeft,
    },
    {
      key: 'status',
      header: 'Status',
      mobile: 'meta',
      cell: (r) => (
        <Pill tone={DUE_TONE[r.status]} title={r.info} wrap>
          {r.statusText}
        </Pill>
      ),
      sortValue: (r) => r.status,
      exportValue: (r) => r.statusText,
    },
  ];
  return (
    <Card
      title="Due next"
      info="Returns and tax payments coming up. A late GST return costs a fee per day; late TDS costs interest every month."
    >
      <DataList
        rows={rows}
        rowKey={(r) => `${r.kind}|${r.due}`}
        rowHref={(r) => r.href}
        columns={cols}
        defaultSort={{ key: 'due', dir: 'asc' }}
        exportName="Taxes due"
        empty={
          <EmptyState
            title="Nothing due"
            description="No GST return or TDS payment is due in the next few weeks."
          />
        }
      />
    </Card>
  );
}

function LinesCard({
  title,
  info,
  lines,
  outLabel,
  inLabel,
}: {
  title: string;
  info: string;
  lines: { rows: TaxLineVM[]; total: number; truncated: boolean };
  outLabel: string;
  inLabel: string;
}) {
  const cols: DataColumn<TaxLineVM>[] = [
    { key: 'voucher', header: 'Entry', mobile: 'title', cell: (r) => r.voucher, sortValue: (r) => r.voucher },
    {
      key: 'date',
      header: 'Date',
      mobile: 'subtitle',
      cell: (r) => r.dateText,
      sortValue: (r) => r.date,
      exportValue: (r) => r.date,
    },
    { key: 'party', header: 'Party', cell: (r) => r.party || '—', sortValue: (r) => r.party },
    {
      key: 'out',
      header: outLabel,
      align: 'right',
      mobile: 'value',
      cell: (r) => (r.out ? <Money value={r.out} /> : '—'),
      sortValue: (r) => r.out,
    },
    {
      key: 'in',
      header: inLabel,
      align: 'right',
      cell: (r) => (r.in ? <Money value={r.in} /> : '—'),
      sortValue: (r) => r.in,
    },
  ];
  return (
    <Card title={title} info={info} className="mt-4">
      <DataList
        rows={lines.rows}
        rowKey={(r) => r.key}
        rowHref={(r) => r.href}
        columns={cols}
        defaultSort={{ key: 'date', dir: 'asc' }}
        searchText={(r) => `${r.voucher} ${r.party}`}
        searchPlaceholder="Search entry or party"
        exportName={title}
        urlKey="l"
        empty={<EmptyState title="No entries" description="No tax was charged on any entry in this month." />}
      />
      {lines.truncated ? <Truncated shown={lines.rows.length} total={lines.total} /> : null}
    </Card>
  );
}

function GstTab({ gst }: { gst: NonNullable<TaxesVM['gst']> }) {
  const cols: DataColumn<GstMonthVM>[] = [
    {
      key: 'label',
      header: 'Month',
      mobile: 'title',
      cell: (r) => r.label,
      sortValue: (r) => r.from,
      exportValue: (r) => r.label,
    },
    {
      key: 'output',
      header: 'Collected',
      align: 'right',
      info: 'GST you charged on sales (output tax).',
      cell: (r) => <Money value={Math.round(r.output)} />,
      sortValue: (r) => r.output,
    },
    {
      key: 'input',
      header: 'Claim back',
      align: 'right',
      info: 'GST paid on purchases that you can set off (input tax credit).',
      cell: (r) => <Money value={Math.round(r.input)} />,
      sortValue: (r) => r.input,
    },
    {
      key: 'net',
      header: 'To pay',
      align: 'right',
      mobile: 'value',
      info: 'Collected minus claim back. Below zero means credit carried forward.',
      cell: (r) => <Money value={Math.round(r.net)} className="font-semibold" />,
      sortValue: (r) => r.net,
    },
    {
      key: 'paid',
      header: 'Paid',
      align: 'right',
      info: 'GST paid to the government for this month (cash ledger).',
      cell: (r) => (r.paid ? <Money value={Math.round(r.paid)} /> : '—'),
      sortValue: (r) => r.paid,
    },
    {
      key: 'g1',
      header: 'GSTR-1',
      info: 'The return of your sales invoices.',
      cell: (r) => <Filing f={r.gstr1} />,
      sortValue: (r) => r.gstr1.status,
      exportValue: (r) => r.gstr1.statusText,
    },
    {
      key: 'g3',
      header: 'GSTR-3B',
      mobile: 'meta',
      info: 'The monthly summary return where the tax is paid.',
      cell: (r) => <Filing f={r.gstr3b} />,
      sortValue: (r) => r.gstr3b.status,
      exportValue: (r) => r.gstr3b.statusText,
    },
  ];
  const owing = gst.months.filter((m) => m.net > 0.5).length;
  return (
    <>
      {gst.months.length ? (
        <Card className="mb-4">
          <BarsChart
            title="GST month by month"
            info="GST collected on sales against GST you can claim back on purchases. Click a month to see its entries."
            summary={`${owing} of ${gst.months.length} months had GST to pay after claiming credit.`}
            series={[
              { key: 'output', label: 'Collected', color: 1 },
              { key: 'input', label: 'Claim back', color: 2 },
            ]}
            points={[...gst.months]
              .sort((a, b) => a.from.localeCompare(b.from))
              .map((m) => ({
                x: m.from,
                label: m.label,
                values: { output: m.output, input: m.input },
                href: m.href,
              }))}
            height={220}
          />
        </Card>
      ) : null}
      <Card title="Each month" info="Click a month to list the sales and purchases that carry GST.">
        <DataList
          rows={gst.months}
          rowKey={(r) => r.from}
          rowHref={(r) => r.href}
          columns={cols}
          defaultSort={{ key: 'label', dir: 'desc' }}
          exportName="GST by month"
          empty={
            <EmptyState
              title="No GST in this period"
              description="No sale or purchase with GST was saved in this period."
            />
          }
        />
      </Card>
      {gst.month && gst.lines ? (
        <LinesCard
          title={`GST entries in ${gst.month.label}`}
          info="Each sale and purchase with GST in the month: tax charged and tax you can claim."
          lines={gst.lines}
          outLabel="GST charged"
          inLabel="GST to claim"
        />
      ) : null}
    </>
  );
}

function TdsTab({ tds }: { tds: NonNullable<TaxesVM['tds']> }) {
  const cols: DataColumn<TdsMonthVM>[] = [
    {
      key: 'label',
      header: 'Month',
      mobile: 'title',
      cell: (r) => r.label,
      sortValue: (r) => r.from,
      exportValue: (r) => r.label,
    },
    {
      key: 'deducted',
      header: 'Deducted',
      align: 'right',
      info: 'Tax cut from payments to contractors, rent, professionals and staff.',
      cell: (r) => <Money value={r.deducted} />,
      sortValue: (r) => r.deducted,
    },
    {
      key: 'deposited',
      header: 'Deposited',
      align: 'right',
      info: 'TDS paid to the government (challan) in this month — usually the tax deducted in the month before.',
      cell: (r) => <Money value={r.deposited} />,
      sortValue: (r) => r.deposited,
    },
    {
      key: 'pending',
      header: 'Still to pay',
      align: 'right',
      mobile: 'value',
      cell: (r) => (
        <Money
          value={r.pending}
          className={r.pending > 0.5 && r.late ? 'font-semibold text-destructive' : 'font-semibold'}
        />
      ),
      sortValue: (r) => r.pending,
    },
    {
      key: 'due',
      header: 'Due on',
      cell: (r) => r.dueText,
      sortValue: (r) => r.due,
      exportValue: (r) => r.due,
    },
    {
      key: 'interest',
      header: 'Interest if paid today',
      align: 'right',
      info: 'Late TDS costs 1.5% a month (or part of a month) from the date of deduction.',
      cell: (r) => (r.interestIfPaidToday ? <Money value={r.interestIfPaidToday} /> : '—'),
      sortValue: (r) => r.interestIfPaidToday,
    },
    {
      key: 'status',
      header: 'Status',
      mobile: 'meta',
      cell: (r) => (
        <Pill tone={TDS_TONE[r.status]} wrap>
          {r.statusText}
        </Pill>
      ),
      sortValue: (r) => r.status,
      exportValue: (r) => r.statusText,
    },
  ];
  return (
    <>
      {tds.pending > 0.5 ? (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          <strong className="font-semibold">
            <Money value={tds.pending} /> of TDS is still to be deposited.
          </strong>{' '}
          {tds.interest > 0.5 ? (
            <>
              Paying today adds about <Money value={tds.interest} /> interest.
            </>
          ) : (
            'Deposit it by the 7th of next month to avoid interest.'
          )}
        </p>
      ) : null}
      <Card
        title="TDS month by month"
        info="TDS deducted from payments each month, what has been deposited and what is still to pay."
      >
        <DataList
          rows={tds.months.filter((m) => m.deducted > 0.5 || m.deposited > 0.5 || m.pending > 0.5)}
          rowKey={(r) => r.from}
          rowHref={(r) => r.href}
          columns={cols}
          defaultSort={{ key: 'label', dir: 'desc' }}
          exportName="TDS by month"
          empty={
            <EmptyState
              title="No TDS in this period"
              description="No payment in this period had tax deducted (TDS)."
            />
          }
        />
      </Card>
      {tds.month && tds.lines ? (
        <LinesCard
          title={`TDS entries in ${tds.month.label}`}
          info="Each payment with TDS in the month and each deposit (challan)."
          lines={tds.lines}
          outLabel="Deducted"
          inLabel="Deposited"
        />
      ) : null}
    </>
  );
}

export function TaxesView({ vm }: { vm: TaxesVM }) {
  return (
    <Shell frame={vm.frame}>
      <Figures items={vm.summary} />
      <Sentences items={vm.sentences} />
      <PageTabs tabs={vm.tabs} label="Tax views" />
      {vm.empty ? (
        <Card>
          <EmptyState title="No tax entries yet" description={vm.empty} />
        </Card>
      ) : vm.tab === 'due' && vm.due ? (
        <DueTab rows={vm.due.rows} />
      ) : vm.tab === 'gst' && vm.gst ? (
        <GstTab gst={vm.gst} />
      ) : vm.tab === 'tds' && vm.tds ? (
        <TdsTab tds={vm.tds} />
      ) : null}
    </Shell>
  );
}
