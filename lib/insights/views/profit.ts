/**
 * Profit ("Am I making a profit?"): Tally's Profit & Loss A/c told in plain words, step by step, with
 * margins, the previous period and the same time last year, month by month, and where the money is spent.
 * Every amount is a line of `statements.profitAndLoss`, so the page always agrees with Tally.
 */
import { profitAndLoss, type Line } from '@/lib/tally/engine/statements';
import { round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { cached, expenseHeads, figures } from '../analytics/core';
import { comparison, monthFigures, type ComparisonVM, type PointVM, plain } from '../analytics/trends';
import { buildFrame, type FrameVM } from '../frame';
import { day, inrShort, pct } from '../format';
import { pageById, recordHref } from '../pages';
import { previousPeriod, sameTimeLastYear } from '../periods';
import { hrefWith } from '../query';
import type { Dataset, InsightsQuery } from '../types';
import type { FigureVM } from './parts';

export interface ProfitPartVM {
  id: string;
  name: string;
  amount: number;
  href: string;
}

export interface ProfitStepVM {
  /** Group id, 'opening-stock', 'closing-stock', 'gross' or 'net'. */
  id: string;
  /** Plain words ("Purchases"). */
  label: string;
  /** Tally's name ("Purchase Accounts"). */
  tallyName: string;
  /** add: adds to profit; less: takes away; total: a subtotal (gross / net profit). */
  effect: 'add' | 'less' | 'total';
  /** As Tally prints it (positive). For totals: the profit (negative = loss). */
  amount: number;
  prev: number;
  lastYear: number;
  vsPrev: ComparisonVM;
  vsLastYear: ComparisonVM;
  href: string;
  info: string;
  parts: ProfitPartVM[];
}

export interface ProfitMonthVM {
  from: ISODate;
  to: ISODate;
  label: string;
  sales: number;
  grossProfit: number;
  netProfit: number;
  /** Net margin % (null: no sales). */
  margin: number | null;
  href: string;
}

export interface ProfitExpenseVM {
  id: string;
  name: string;
  amount: number;
  share: number;
  prev: number;
  vsPrev: ComparisonVM;
  href: string;
}

export interface ProfitMarginVM {
  id: 'gross' | 'net';
  label: string;
  value: number | null;
  prev: number | null;
  lastYear: number | null;
  info: string;
}

export interface ProfitVM {
  frame: FrameVM;
  summary: FigureVM[];
  /** The P&L in a few plain sentences. */
  sentences: string[];
  steps: ProfitStepVM[];
  grossProfit: number;
  netProfit: number;
  margins: ProfitMarginVM[];
  months: ProfitMonthVM[];
  monthsChart: PointVM[];
  expenses: ProfitExpenseVM[];
  compare: { prevLabel: string; lastYearLabel: string };
  empty: string | null;
}

const WORDS: Record<string, [string, string]> = {
  'Sales Accounts': ['Sales', 'What you sold, after returns, without GST.'],
  'Direct Incomes': [
    'Other income from the business',
    'Income linked to making or selling (scrap sales, job work charges received…).',
  ],
  'Closing Stock': [
    'Stock still in hand at the end',
    'Goods bought but not yet sold are not a cost yet, so their value is added back.',
  ],
  'Opening Stock': [
    'Stock in hand at the start',
    'Goods carried in from before the period: they are part of the cost of what you sold.',
  ],
  'Purchase Accounts': ['Purchases', 'Goods and fabric bought, after returns, without GST.'],
  'Direct Expenses': [
    'Making costs',
    'Costs of making the goods: wages, job work, freight in, power for the machines…',
  ],
  'Indirect Expenses': [
    'Running costs',
    'Costs of running the business: rent, salaries, electricity, phone, travel, bank charges…',
  ],
  'Indirect Incomes': [
    'Other income',
    'Income not from selling goods: interest, discount received, commission…',
  ],
};

const lineKey = (l: Line) =>
  l.kind === 'stock'
    ? l.name.startsWith('Opening')
      ? 'opening-stock'
      : 'closing-stock'
    : (l.refId ?? l.key);

function sideLines(pl: ReturnType<typeof profitAndLoss>): { line: Line; effect: 'add' | 'less' }[] {
  const keep = (l: Line) => l.kind !== 'gross' && l.kind !== 'net';
  return [
    ...pl.tradingCr
      .filter(keep)
      .filter((l) => l.kind !== 'stock')
      .map((line) => ({ line, effect: 'add' as const })),
    ...pl.tradingDr.filter(keep).map((line) => ({ line, effect: 'less' as const })),
    ...pl.tradingCr.filter((l) => l.kind === 'stock').map((line) => ({ line, effect: 'add' as const })),
    ...pl.plDr.filter(keep).map((line) => ({ line, effect: 'less' as const })),
    ...pl.plCr.filter(keep).map((line) => ({ line, effect: 'add' as const })),
  ];
}

export function buildProfitVM(ds: Dataset, q: InsightsQuery): ProfitVM {
  return cached(ds, `profit|${JSON.stringify(q)}`, () => plain(build(ds, q)));
}

function build(ds: Dataset, q: InsightsQuery): ProfitVM {
  const b = ds.books;
  const today = ds.today;
  const P = q.period;
  const to = P.to < today ? P.to : today;
  const prevP = previousPeriod(P, b.data.fyStart);
  const prevTo = prevP.to < today ? prevP.to : today;
  const lyP = sameTimeLastYear({ from: P.from, to });
  const keep: Record<string, string> = q.company ? { company: q.company } : {};
  const frame = buildFrame(ds, q, 'profit');

  const pl = profitAndLoss(b, P.from, to);
  const plPrev = profitAndLoss(b, prevP.from, prevTo);
  const plLy = profitAndLoss(b, lyP.from, lyP.to);
  const amountsOf = (x: ReturnType<typeof profitAndLoss>) =>
    new Map(sideLines(x).map(({ line }) => [lineKey(line), line.display]));
  const prevMap = amountsOf(plPrev);
  const lyMap = amountsOf(plLy);
  const cmp = (cur: number, prev: number, phrase: string, goodWhenUp: boolean | null) =>
    comparison(cur, prev, { phrase, unit: 'money', goodWhenUp });

  const step = (line: Line, effect: 'add' | 'less'): ProfitStepVM => {
    const id = lineKey(line);
    const [label, info] = WORDS[line.name] ?? [line.name, `${line.name} in Tally’s Profit & Loss.`];
    const good = line.kind === 'stock' ? null : effect === 'add';
    const prev = prevMap.get(id) ?? 0;
    const lastYear = lyMap.get(id) ?? 0;
    const parts = (line.children ?? [])
      .filter((c) => Math.abs(c.display) >= 0.5)
      .sort((a, b2) => b2.display - a.display)
      .slice(0, 10)
      .map((c) => ({
        id: c.refId ?? c.key,
        name: c.name,
        amount: round2(c.display),
        href: c.refId ? recordHref(c.refId, undefined, keep) : '',
      }));
    return {
      id,
      label,
      tallyName: line.name,
      effect,
      amount: round2(line.display),
      prev,
      lastYear,
      vsPrev: cmp(line.display, prev, prevP.phrase, good),
      vsLastYear: cmp(line.display, lastYear, lyP.phrase, good),
      href:
        line.kind === 'stock'
          ? hrefWith(pageById('stock').href, q, {})
          : line.refId
            ? recordHref(line.refId, undefined, keep)
            : hrefWith(pageById('profit').href, q, {}),
      info,
      parts,
    };
  };

  const lines = sideLines(pl);
  const trading = lines.filter(({ line }) => pl.tradingCr.includes(line) || pl.tradingDr.includes(line));
  const rest = lines.filter((x) => !trading.includes(x));
  // Order: sales and direct incomes, opening stock, purchases, direct expenses, closing stock → gross; then P&L part.
  const orderTrading = (x: { line: Line; effect: 'add' | 'less' }) =>
    x.line.name === 'Sales Accounts'
      ? 0
      : x.effect === 'add' && x.line.kind !== 'stock'
        ? 1
        : lineKey(x.line) === 'opening-stock'
          ? 2
          : x.line.kind === 'stock'
            ? 9
            : 5;
  const total = (id: 'gross' | 'net', amount: number, prev: number, lastYear: number): ProfitStepVM => ({
    id,
    label:
      id === 'gross'
        ? amount >= 0
          ? 'Gross profit'
          : 'Gross loss'
        : amount >= 0
          ? 'Net profit'
          : 'Net loss',
    tallyName: id === 'gross' ? 'Gross Profit' : 'Nett Profit',
    effect: 'total',
    amount,
    prev,
    lastYear,
    vsPrev: cmp(amount, prev, prevP.phrase, true),
    vsLastYear: cmp(amount, lastYear, lyP.phrase, true),
    href: hrefWith(pageById('profit').href, q, {}),
    info:
      id === 'gross'
        ? 'What is left from sales after the cost of the goods sold (purchases, making costs and the change in stock).'
        : 'What is left after every cost: the profit of the business before income tax.',
    parts: [],
  });
  const steps: ProfitStepVM[] = [
    ...[...trading].sort((a, b2) => orderTrading(a) - orderTrading(b2)).map((x) => step(x.line, x.effect)),
    total('gross', pl.grossProfit, plPrev.grossProfit, plLy.grossProfit),
    ...rest.map((x) => step(x.line, x.effect)),
    total('net', pl.netProfit, plPrev.netProfit, plLy.netProfit),
  ];

  const f = figures(ds, P.from, to);
  const fPrev = figures(ds, prevP.from, prevTo);
  const fLy = figures(ds, lyP.from, lyP.to);
  const margin = (x: { sales: number }, p: number) => (x.sales > 0.5 ? round2((p / x.sales) * 100) : null);
  const margins: ProfitMarginVM[] = [
    {
      id: 'gross',
      label: 'Gross margin',
      value: margin(f, pl.grossProfit),
      prev: margin(fPrev, plPrev.grossProfit),
      lastYear: margin(fLy, plLy.grossProfit),
      info: 'Gross profit as a share of sales: out of every ₹100 sold, what is left after the cost of the goods.',
    },
    {
      id: 'net',
      label: 'Net margin',
      value: margin(f, pl.netProfit),
      prev: margin(fPrev, plPrev.netProfit),
      lastYear: margin(fLy, plLy.netProfit),
      info: 'Net profit as a share of sales: out of every ₹100 sold, what is left after every cost.',
    },
  ];

  const monthList = monthFigures(ds, 12);
  const months: ProfitMonthVM[] = monthList.map((m) => ({
    from: m.from,
    to: m.to,
    label: m.label,
    sales: m.sales,
    grossProfit: m.grossProfit,
    netProfit: m.netProfit,
    margin: margin(m, m.netProfit),
    href: hrefWith(pageById('profit').href, q, { period: 'custom', from: m.from, to: m.to }),
  }));
  const monthsChart: PointVM[] = months.map((m) => ({
    x: m.from,
    label: m.label,
    value: m.netProfit,
    href: m.href,
    tooltip: `${m.label}: ${m.netProfit >= 0 ? 'profit' : 'loss'} ${inrShort(Math.abs(m.netProfit))}`,
  }));

  const exp = expenseHeads(ds, P.from, to);
  const expPrev = new Map(expenseHeads(ds, prevP.from, prevTo).map((e) => [e.id, e.amount]));
  const expTotal = exp.reduce((s, e) => s + Math.max(0, e.amount), 0);
  const expenses: ProfitExpenseVM[] = exp.map((e) => ({
    id: e.id,
    name: e.name,
    amount: e.amount,
    share: expTotal ? round2((e.amount / expTotal) * 100) : 0,
    prev: expPrev.get(e.id) ?? 0,
    vsPrev: cmp(e.amount, expPrev.get(e.id) ?? 0, prevP.phrase, false),
    href: recordHref(e.id, undefined, keep),
  }));

  const salesStep = steps.find((s) => s.tallyName === 'Sales Accounts');
  const sales = salesStep?.amount ?? 0;
  const cogs = round2(
    sales +
      steps
        .filter((s) => s.effect === 'add' && s.tallyName === 'Direct Incomes')
        .reduce((t, s) => t + s.amount, 0) -
      pl.grossProfit,
  );
  const indirect = steps.filter((s) => s.tallyName === 'Indirect Expenses').reduce((t, s) => t + s.amount, 0);
  const gm = margins[0]!.value;
  const nm = margins[1]!.value;
  const netCmp = cmp(pl.netProfit, plPrev.netProfit, prevP.phrase, true);
  const sentences = [
    `${P.phrase[0]!.toUpperCase()}${P.phrase.slice(1)} you sold ${inrShort(sales)} (without GST).`,
    `The goods you sold cost about ${inrShort(cogs)} (purchases and making costs, adjusted for stock), leaving a gross ${pl.grossProfit >= 0 ? 'profit' : 'loss'} of ${inrShort(Math.abs(pl.grossProfit))}${gm !== null ? ` — ${pct(gm)} of sales` : ''}.`,
    `Running costs were ${inrShort(indirect)}.`,
    pl.netProfit >= 0
      ? `So the business made a net profit of ${inrShort(pl.netProfit)}${nm !== null ? ` (${pct(nm)} of sales)` : ''}; ${netCmp.text.toLowerCase()}.`
      : `So the business made a net loss of ${inrShort(-pl.netProfit)}; ${netCmp.text.toLowerCase()}.`,
  ];
  if (exp[0]) sentences.push(`The biggest expense was ${exp[0].name}: ${inrShort(exp[0].amount)}.`);

  const summary: FigureVM[] = [
    {
      label: 'Sales',
      value: sales,
      unit: 'money',
      href: hrefWith(pageById('sales').href, q, { tab: 'invoices' }),
      info: 'Sales Accounts in Tally’s Profit & Loss: sales after returns, without GST.',
      sentence: salesStep?.vsPrev.text,
    },
    {
      label: pl.grossProfit >= 0 ? 'Gross profit' : 'Gross loss',
      value: pl.grossProfit,
      unit: 'money',
      href: `${hrefWith(pageById('profit').href, q, {})}#steps`,
      info: 'Sales minus the cost of the goods sold, as in Tally’s Trading Account.',
      tone: pl.grossProfit >= 0 ? 'good' : 'bad',
    },
    {
      label: 'Running costs',
      value: round2(indirect),
      unit: 'money',
      href: `${hrefWith(pageById('profit').href, q, {})}#expenses`,
      info: 'Indirect expenses in Tally’s Profit & Loss.',
    },
    {
      label: pl.netProfit >= 0 ? 'Net profit' : 'Net loss',
      value: pl.netProfit,
      unit: 'money',
      href: `${hrefWith(pageById('profit').href, q, {})}#steps`,
      info: `Nett Profit in Tally’s Profit & Loss for ${day(P.from)} to ${day(to)}.`,
      sentence: netCmp.text,
      tone: pl.netProfit >= 0 ? 'good' : 'bad',
    },
  ];

  return {
    frame,
    summary,
    sentences,
    steps,
    grossProfit: pl.grossProfit,
    netProfit: pl.netProfit,
    margins,
    months,
    monthsChart,
    expenses,
    compare: { prevLabel: prevP.phrase, lastYearLabel: lyP.phrase },
    empty: lines.length ? null : `Nothing in the Profit & Loss ${P.phrase}.`,
  };
}
