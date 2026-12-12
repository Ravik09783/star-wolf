'use client';

/**
 * /admin/insights/profit — "Am I making a profit?": the Profit & Loss in plain steps (what you sold, what
 * it cost, what you spent, what is left), margins, month by month, and where the money is spent.
 * Every amount equals Tally's Profit & Loss (lib/tally/engine/statements.profitAndLoss).
 */
import {
  BarsChart,
  Card,
  DataList,
  EmptyState,
  InfoTip,
  Money,
  RankedBars,
  Shell,
  cx,
  type DataColumn,
} from '@/components/insights/ui';
import { inrShort, pct } from '@/lib/insights/format';
import type { ProfitExpenseVM, ProfitMonthVM, ProfitStepVM, ProfitVM } from '@/lib/insights/views/profit';
import { A, Figures, Sentences } from './home/common';

function Step({ s }: { s: ProfitStepVM }) {
  const total = s.effect === 'total';
  const sign = s.effect === 'add' ? '+' : s.effect === 'less' ? '−' : '=';
  return (
    <li
      className={cx(
        'grid grid-cols-[1.5rem_1fr_auto] items-start gap-x-3 gap-y-1 py-3',
        total && 'rounded-lg bg-muted/60 px-3 font-semibold',
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'mt-0.5 text-center text-lg tabular-nums leading-6',
          s.effect === 'add' && 'text-success',
          s.effect === 'less' && 'text-destructive',
        )}
      >
        {sign}
      </span>
      <div className="min-w-0">
        <span className="flex items-center gap-1.5">
          <A href={s.href} className={cx(!total && 'font-medium')}>
            {s.label}
          </A>
          <InfoTip
            text={`${s.info}${s.tallyName && s.tallyName !== s.label ? ` (In Tally: ${s.tallyName}.)` : ''}`}
          />
        </span>
        <span className="block text-xs font-normal text-muted-foreground" title={s.vsPrev.tooltip}>
          {s.vsPrev.text} · <span title={s.vsLastYear.tooltip}>{s.vsLastYear.text}</span>
        </span>
        {s.parts.length > 1 ? (
          <details className="mt-1 text-sm font-normal">
            <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
              {s.parts.length} accounts inside
            </summary>
            <ul className="mt-1 space-y-1">
              {s.parts.slice(0, 20).map((p) => (
                <li key={p.id} className="flex justify-between gap-3">
                  <A href={p.href} className="font-normal">
                    {p.name}
                  </A>
                  <Money value={p.amount} />
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
      <span className={cx('text-right tabular-nums', total && s.amount < 0 && 'text-destructive')}>
        <span className="sr-only">
          {s.effect === 'add' ? 'plus' : s.effect === 'less' ? 'minus' : 'equals'}{' '}
        </span>
        <Money value={s.amount} short />
      </span>
    </li>
  );
}

export function ProfitView({ vm }: { vm: ProfitVM }) {
  const monthCols: DataColumn<ProfitMonthVM>[] = [
    { key: 'label', header: 'Month', mobile: 'title', cell: (r) => r.label, sortValue: (r) => r.from },
    {
      key: 'sales',
      header: 'Sales',
      align: 'right',
      cell: (r) => <Money value={r.sales} short toggle />,
      sortValue: (r) => r.sales,
    },
    {
      key: 'gross',
      header: 'Gross profit',
      align: 'right',
      info: 'Sales minus the cost of the goods sold.',
      cell: (r) => <Money value={r.grossProfit} short toggle />,
      sortValue: (r) => r.grossProfit,
    },
    {
      key: 'net',
      header: 'Profit',
      align: 'right',
      mobile: 'value',
      info: 'What is left after all costs and expenses.',
      cell: (r) => (
        <Money
          value={r.netProfit}
          short
          toggle
          className={cx('font-semibold', r.netProfit < 0 && 'text-destructive')}
        />
      ),
      sortValue: (r) => r.netProfit,
    },
    {
      key: 'margin',
      header: 'Margin',
      align: 'right',
      info: 'Profit as a share of sales.',
      cell: (r) => (r.margin === null ? '—' : pct(r.margin)),
      sortValue: (r) => r.margin ?? -999,
    },
  ];
  const expCols: DataColumn<ProfitExpenseVM>[] = [
    { key: 'name', header: 'Expense', mobile: 'title', cell: (r) => r.name, sortValue: (r) => r.name },
    {
      key: 'amount',
      header: 'Spent',
      align: 'right',
      mobile: 'value',
      cell: (r) => <Money value={Math.round(r.amount)} />,
      sortValue: (r) => r.amount,
    },
    { key: 'share', header: 'Share', align: 'right', cell: (r) => pct(r.share), sortValue: (r) => r.share },
    {
      key: 'vs',
      header: `vs ${vm.compare.prevLabel}`,
      cell: (r) => (
        <span
          className={cx(
            'text-xs',
            r.vsPrev.good === false && 'text-destructive',
            r.vsPrev.good === true && 'text-success',
          )}
          title={r.vsPrev.tooltip}
        >
          {r.vsPrev.text.replace(/ vs .*/, '')}
        </span>
      ),
      sortValue: (r) => r.vsPrev.pct ?? 0,
    },
  ];

  return (
    <Shell frame={vm.frame}>
      <Figures items={vm.summary} />
      {vm.empty ? (
        <Card>
          <EmptyState
            title="No sales or expenses in this period"
            description={`${vm.empty} Pick a longer period above, or check back after your accountant saves bills in Tally (signed-in cloud mode).`}
          />
        </Card>
      ) : (
        <>
          <Sentences items={vm.sentences} />
          <div className="grid items-start gap-4 xl:grid-cols-[3fr_2fr]">
            <Card
              id="steps"
              title="How the profit is worked out"
              info="Tally’s Profit & Loss, step by step: start with sales, take away what the goods cost and the running expenses."
            >
              <ol className="divide-y divide-border">
                {vm.steps.map((s) => (
                  <Step key={s.id} s={s} />
                ))}
              </ol>
            </Card>
            <div className="space-y-4">
              <Card title="Margins" info="How much of every ₹100 of sales is left.">
                <ul className="space-y-3">
                  {vm.margins.map((m) => (
                    <li key={m.id} className="flex items-start justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-sm">
                        {m.label}
                        <InfoTip text={m.info} />
                      </span>
                      <span className="text-right">
                        <span className="block font-sans text-xl font-semibold tabular-nums">
                          {m.value === null ? '—' : pct(m.value)}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {vm.compare.prevLabel}: {m.prev === null ? '—' : pct(m.prev)} · last year:{' '}
                          {m.lastYear === null ? '—' : pct(m.lastYear)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card id="expenses">
                <RankedBars
                  title="Where the money is spent"
                  info="Expense accounts in the period, biggest first (purchases of goods not included)."
                  summary={
                    vm.expenses.length
                      ? `Biggest: ${vm.expenses[0]!.name} (${inrShort(vm.expenses[0]!.amount)}).`
                      : 'No expenses in this period.'
                  }
                  items={vm.expenses.map((e) => ({
                    key: e.id,
                    label: e.name,
                    value: e.amount,
                    href: e.href,
                    note: e.vsPrev.text,
                  }))}
                  color={2}
                  limit={8}
                />
              </Card>
            </div>
          </div>
          {vm.monthsChart.length ? (
            <Card className="mt-4">
              <BarsChart
                title="Profit month by month"
                info="Profit (or loss) of each month, from Tally’s Profit & Loss for that month."
                summary={`${vm.months.filter((m) => m.netProfit < 0).length} of ${vm.months.length} months made a loss.`}
                series={[{ key: 'profit', label: 'Profit', color: 1 }]}
                points={vm.monthsChart.map((p) => ({
                  x: p.x,
                  label: p.label,
                  values: { profit: p.value },
                  href: p.href,
                }))}
                height={220}
              />
            </Card>
          ) : null}
          <div className="mt-4 grid items-start gap-4 2xl:grid-cols-2">
            <Card title="Each month" info="Sales, gross profit, profit and margin of each month.">
              <DataList
                rows={vm.months}
                rowKey={(r) => r.from}
                rowHref={(r) => r.href}
                columns={monthCols}
                defaultSort={{ key: 'label', dir: 'desc' }}
                exportName="Profit by month"
              />
            </Card>
            <Card
              title="Every expense account"
              info="Each expense account in the period with its change from before."
            >
              <DataList
                rows={vm.expenses}
                rowKey={(r) => r.id}
                rowHref={(r) => r.href}
                columns={expCols}
                defaultSort={{ key: 'amount', dir: 'desc' }}
                exportName="Expenses"
                empty={<EmptyState title="No expenses" description="No expense entries in this period." />}
              />
            </Card>
          </div>
        </>
      )}
    </Shell>
  );
}
