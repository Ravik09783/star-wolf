/**
 * Dashboard ("How is my business doing?"): question tiles, KPI strip with sparklines and comparisons,
 * period table, margins, cash runway, accounts, top customers / products, tax due, red flags, summary
 * sentences, live feed, targets and chart data. Every number links to the page that explains it.
 * Accounting numbers come from the Tally engine (Profit & Loss, ledger balances, bill-wise pending).
 */
import { round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import {
  activityHeatmap,
  changesPerPerson,
  daySummary,
  latestFeed,
  type FeedItem,
} from '../analytics/activity';
import {
  AGE_BUCKETS,
  AGE_LABELS,
  cached,
  expenseHeads,
  figures,
  moneyAccounts,
  moneyTotal,
  payables,
  payableTotal,
  receivables,
  receivableTotal,
  totalsOf,
  type Figures,
} from '../analytics/core';
import { forecast, movements, totalsOfMovements } from '../analytics/money';
import { gstBalance, gstMonth, taxDue, tdsBalance } from '../analytics/tax';
import {
  addDays,
  billedToCustomers,
  collections,
  comparison,
  daysIn,
  fmt,
  fyFlags,
  itemSales,
  monthFigures,
  months,
  monthsLastYear,
  partyAmounts,
  type ChartVM,
  type ComparisonVM,
  type PointVM,
  type SeriesVM,
  type Unit,
  plain,
} from '../analytics/trends';
import { day, dayShort, inrShort, list, num, pct, plural, time } from '../format';
import { buildFrame, type FrameVM } from '../frame';
import { INSIGHTS_PAGES, pageById, recordHref } from '../pages';
import { fyStartOf, monthEnd, monthStart, periodFor, previousPeriod, sameTimeLastYear } from '../periods';
import { hrefWith } from '../query';
import type { Dataset, InsightsQuery, PeriodKey } from '../types';

/* --------------------------------------------------------------- types --- */

export interface TileVM {
  id: string;
  question: string;
  title: string;
  href: string;
  icon: string;
  /** Short live answer under the question ("₹12.4 lakh in cash and bank"). */
  answer: string;
  info: string;
  badge: number | null;
  badgeTone: 'critical' | 'warning' | null;
}

export interface KpiVM {
  id: 'cash' | 'receivables' | 'payables' | 'sales' | 'profit' | 'tax' | 'flags';
  label: string;
  value: number;
  unit: Unit;
  href: string;
  info: string;
  /** Second line ("₹3.1 lakh overdue"), with its own link. */
  sub: { text: string; value: number; href: string } | null;
  /** Up to 12 points, oldest first. */
  spark: PointVM[];
  vsPrev: ComparisonVM | null;
  vsLastYear: ComparisonVM | null;
  tone: 'good' | 'bad' | 'warn' | 'neutral';
}

export type Metric = 'sales' | 'purchases' | 'expenses' | 'profit';

export interface PeriodCellVM {
  metric: Metric;
  label: string;
  value: number;
  prev: number;
  lastYear: number;
  vsPrev: ComparisonVM;
  vsLastYear: ComparisonVM;
  href: string;
  info: string;
}

export interface PeriodRowVM {
  key: PeriodKey;
  label: string;
  from: ISODate;
  to: ISODate;
  href: string;
  cells: PeriodCellVM[];
}

export interface MarginVM {
  id: 'gross' | 'net' | 'expenses';
  label: string;
  /** % of sales (null: no sales in the period). */
  value: number | null;
  href: string;
  info: string;
  vsPrev: ComparisonVM | null;
  vsLastYear: ComparisonVM | null;
}

export interface RunwayVM {
  cash: number;
  monthlyIn: number;
  monthlyOut: number;
  monthlyNet: number;
  /** Months the cash would last with no money coming in (null: nothing going out). */
  months: number | null;
  text: string;
  info: string;
  href: string;
}

export interface AccountVM {
  id: string;
  name: string;
  kind: 'cash' | 'bank';
  balance: number;
  href: string;
  info: string;
  /** Daily balance over the last 30 days. */
  trend: PointVM[];
  vs30Days: ComparisonVM;
}

export interface RankVM {
  id: string;
  name: string;
  value: number;
  /** % of the total. */
  share: number;
  sub: string | null;
  href: string;
  info: string;
  vsPrev: ComparisonVM | null;
}

export interface TaxDueVM {
  kind: 'gstr1' | 'gstr3b' | 'tds';
  what: string;
  amount: number;
  due: ISODate;
  dueText: string;
  daysLeft: number;
  status: 'filed' | 'late' | 'soon' | 'ok';
  statusText: string;
  href: string;
  info: string;
}

export interface FlagCardVM {
  flagKey: string;
  ruleId: string;
  title: string;
  sentence: string;
  severity: 'critical' | 'warning' | 'info';
  amount: number | null;
  date: ISODate | null;
  href: string;
  ruleHref: string;
  info: string;
}

export interface SentenceVM {
  id: string;
  text: string;
  href: string;
  tone: 'good' | 'bad' | 'warn' | 'neutral';
}

export interface TargetVM {
  id: 'sales' | 'collections';
  label: string;
  target: number;
  actual: number;
  /** % of the target reached. */
  pct: number;
  /** Days left in the month after today. */
  daysLeft: number;
  /** ₹ a day still needed, today included. */
  perDayNeeded: number;
  onTrack: boolean;
  text: string;
  href: string;
  info: string;
}

export type HomeChartId =
  | 'monthly'
  | 'cash'
  | 'collections'
  | 'ageing'
  | 'customers'
  | 'suppliers'
  | 'expenses'
  | 'expenseTrend'
  | 'products'
  | 'categories'
  | 'gst'
  | 'stock';

export interface HeatmapVM {
  /** rows Mon..Sun, cols hour 0..23 (India time): saves in Tally. */
  cells: number[][];
  max: number;
  rows: string[];
  from: ISODate;
  to: ISODate;
  href: string;
  info: string;
}

export interface PersonActivityVM {
  id: string | null;
  name: string;
  initials: string;
  created: number;
  altered: number;
  deleted: number;
  cancelled: number;
  total: number;
  last: string | null;
  href: string;
}

export interface WidgetVM {
  id: string;
  title: string;
  info: string;
}

export type PresetId = 'overview' | 'money' | 'sales' | 'audit';

export interface PresetVM {
  id: PresetId;
  label: string;
  widgets: string[];
}

export interface HomeVM {
  frame: FrameVM;
  tiles: TileVM[];
  kpis: KpiVM[];
  periods: PeriodRowVM[];
  margins: MarginVM[];
  runway: RunwayVM;
  accounts: AccountVM[];
  topCustomers: RankVM[];
  topProducts: RankVM[];
  taxDue: TaxDueVM[];
  flags: { open: number; critical: number; warning: number; info: number; href: string; items: FlagCardVM[] };
  sentences: SentenceVM[];
  feed: FeedItem[];
  targets: TargetVM[];
  charts: Record<HomeChartId, ChartVM>;
  activity: { heatmap: HeatmapVM; people: PersonActivityVM[] };
  widgets: WidgetVM[];
  presets: PresetVM[];
  defaultPreset: PresetId;
}

/* ------------------------------------------------------------- helpers --- */

const path = (id: string) => pageById(id).href;
const keepOf = (q: InsightsQuery): Record<string, string> => (q.company ? { company: q.company } : {});
const rec = (q: InsightsQuery, id: string, tab?: string) => recordHref(id, tab, keepOf(q));
const custom = (from: ISODate, to: ISODate) => ({ period: 'custom', from, to });
const toneOf = (c: ComparisonVM | null): KpiVM['tone'] =>
  !c || c.good === null ? 'neutral' : c.good ? 'good' : 'bad';
const NO_PARTY = 'Cash / walk-in (no party)';

function point(x: string, label: string, value: number, unit: Unit, href: string): PointVM {
  return { x, label, value: round2(value), href, tooltip: `${label}: ${fmt(value, unit)}` };
}

function chart(
  id: HomeChartId,
  title: string,
  info: string,
  href: string,
  unit: Unit,
  type: ChartVM['type'],
  series: SeriesVM[],
  emptyText: string,
): ChartVM {
  const any = series.some((s) => s.kind !== 'compare' && s.points.some((p) => Math.abs(p.value) >= 0.5));
  return { id, title, info, href, unit, type, series, empty: any ? null : emptyText };
}

/** Ranked list of map entries with their previous-period values. */
function ranked(
  cur: Map<string, number>,
  prev: Map<string, number>,
  n: number,
  name: (id: string) => string,
): { id: string; name: string; value: number; prev: number; share: number }[] {
  let total = 0;
  for (const v of cur.values()) if (v > 0) total += v;
  return [...cur.entries()]
    .filter(([, v]) => v > 0.5)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([id, value]) => ({
      id,
      name: name(id),
      value,
      prev: prev.get(id) ?? 0,
      share: total ? round2((value / total) * 100) : 0,
    }));
}

/* ---------------------------------------------------------------- build --- */

export function buildHomeVM(ds: Dataset, q: InsightsQuery): HomeVM {
  return cached(ds, `home|${JSON.stringify(q)}`, () => plain(build(ds, q)));
}

function build(ds: Dataset, q: InsightsQuery): HomeVM {
  const b = ds.books;
  const today = ds.today;
  const fyStart = b.data.fyStart;
  const frame = buildFrame(ds, q, 'home');
  const P = q.period;
  const prevP = previousPeriod(P, fyStart);
  const lyP = sameTimeLastYear(P);
  const asOf = P.to < today ? P.to : today;
  const prevAsOf = prevP.to < today ? prevP.to : today;
  const lyAsOf = lyP.to;

  const fig = figures(ds, P.from, asOf);
  const figPrev = figures(ds, prevP.from, prevAsOf);
  const figLy = figures(ds, lyP.from, lyP.to);
  const m12 = months(ds, 12);
  const m12Fig = monthFigures(ds, 12);
  const m12Ly = monthsLastYear(m12);
  const m12LyFig = m12Ly.map((m) => figures(ds, m.from, m.to));

  const recv = receivables(ds, asOf);
  const recvT = totalsOf(recv);
  const pay = payables(ds, asOf);
  const payT = totalsOf(pay);
  const cash = moneyTotal(ds, asOf);
  const taxNow = round2(gstBalance(ds, asOf) + tdsBalance(ds, asOf));
  const dues = taxDue(ds);
  const flags = fyFlags(ds);
  const openCritical = flags.filter((f) => f.status === 'open' && f.severity === 'critical');

  const cmpPrev = (cur: number, prev: number, unit: Unit, goodWhenUp: boolean | null = true) =>
    comparison(cur, prev, { phrase: prevP.phrase, unit, goodWhenUp });
  const cmpLy = (cur: number, prev: number, unit: Unit, goodWhenUp: boolean | null = true) =>
    comparison(cur, prev, { phrase: lyP.phrase, unit, goodWhenUp });
  const monthSpark = (values: number[], unit: Unit, href: (m: { from: ISODate; to: ISODate }) => string) =>
    m12.map((m, i) => point(m.from, m.label, values[i] ?? 0, unit, href(m)));

  /* --- KPIs --- */
  const salesHref = hrefWith(path('sales'), q, { tab: 'invoices' });
  const nextDue = dues.find((d) => !d.filed && d.amount > 0.5) ?? null;
  const fyFrom = fyStartOf(today, fyStart);
  const fyMonths = m12.filter((m) => m.to >= fyFrom);
  const kpis: KpiVM[] = [
    {
      id: 'cash',
      label: 'Cash and bank',
      value: cash,
      unit: 'money',
      href: hrefWith(path('money'), q, {}),
      info: `Cash in hand plus every bank account on ${day(asOf)}, from the ledger balances in Tally. An overdraft counts as minus.`,
      sub: null,
      spark: monthSpark(
        m12.map((m) => moneyTotal(ds, m.to)),
        'money',
        (m) => hrefWith(path('money'), q, custom(m.from, m.to)),
      ),
      vsPrev: cmpPrev(cash, moneyTotal(ds, prevAsOf), 'money'),
      vsLastYear: cmpLy(cash, moneyTotal(ds, lyAsOf), 'money'),
      tone: cash < 0 ? 'bad' : 'neutral',
    },
    {
      id: 'receivables',
      label: 'Customers owe you',
      value: recvT.total,
      unit: 'money',
      href: hrefWith(path('sales'), q, { tab: 'customers' }),
      info: `What customers owe you on ${day(asOf)} (their ledger balances in Tally). The overdue part is bills past their due date.`,
      sub: {
        text: `${inrShort(recvT.overdue)} overdue`,
        value: recvT.overdue,
        href: hrefWith(path('sales'), q, { tab: 'late' }),
      },
      spark: monthSpark(
        m12.map((m) => receivableTotal(ds, m.to)),
        'money',
        () => hrefWith(path('sales'), q, { tab: 'customers' }),
      ),
      vsPrev: cmpPrev(recvT.total, receivableTotal(ds, prevAsOf), 'money', false),
      vsLastYear: cmpLy(recvT.total, receivableTotal(ds, lyAsOf), 'money', false),
      tone: recvT.overdue > recvT.total * 0.3 ? 'warn' : 'neutral',
    },
    {
      id: 'payables',
      label: 'You owe suppliers',
      value: payT.total,
      unit: 'money',
      href: hrefWith(path('purchases'), q, { tab: 'due' }),
      info: `What you owe suppliers on ${day(asOf)} (their ledger balances in Tally). The overdue part is bills past their due date.`,
      sub: {
        text: `${inrShort(payT.overdue)} overdue`,
        value: payT.overdue,
        href: hrefWith(path('purchases'), q, { tab: 'due' }),
      },
      spark: monthSpark(
        m12.map((m) => payableTotal(ds, m.to)),
        'money',
        () => hrefWith(path('purchases'), q, { tab: 'suppliers' }),
      ),
      vsPrev: cmpPrev(payT.total, payableTotal(ds, prevAsOf), 'money', null),
      vsLastYear: cmpLy(payT.total, payableTotal(ds, lyAsOf), 'money', null),
      tone: payT.overdue > 0.5 ? 'warn' : 'neutral',
    },
    {
      id: 'sales',
      label: `Sales ${P.phrase}`,
      value: fig.sales,
      unit: 'money',
      href: salesHref,
      info: `Sales ${P.phrase} without GST, after returns: the Sales Accounts figure of Tally's Profit & Loss.`,
      sub: null,
      spark: monthSpark(
        m12Fig.map((f) => f.sales),
        'money',
        (m) => hrefWith(path('sales'), q, { tab: 'invoices', ...custom(m.from, m.to) }),
      ),
      vsPrev: cmpPrev(fig.sales, figPrev.sales, 'money'),
      vsLastYear: cmpLy(fig.sales, figLy.sales, 'money'),
      tone: toneOf(cmpPrev(fig.sales, figPrev.sales, 'money')),
    },
    {
      id: 'profit',
      label: `Profit ${P.phrase}`,
      value: fig.netProfit,
      unit: 'money',
      href: hrefWith(path('profit'), q, {}),
      info: `Net profit ${P.phrase} from Tally's Profit & Loss: sales and other income, minus purchases, expenses and the change in stock.`,
      sub: null,
      spark: monthSpark(
        m12Fig.map((f) => f.netProfit),
        'money',
        (m) => hrefWith(path('profit'), q, custom(m.from, m.to)),
      ),
      vsPrev: cmpPrev(fig.netProfit, figPrev.netProfit, 'money'),
      vsLastYear: cmpLy(fig.netProfit, figLy.netProfit, 'money'),
      tone: fig.netProfit < 0 ? 'bad' : toneOf(cmpPrev(fig.netProfit, figPrev.netProfit, 'money')),
    },
    {
      id: 'tax',
      label: 'GST + TDS payable',
      value: taxNow,
      unit: 'money',
      href: hrefWith(path('taxes'), q, {}),
      info: `GST collected minus GST you can claim back, plus TDS deducted and not yet paid, on ${day(asOf)} (tax ledger balances). Minus means a credit with the government.`,
      sub: nextDue
        ? {
            text: `Next: ${inrShort(nextDue.amount)} by ${dayShort(nextDue.due)}`,
            value: nextDue.amount,
            href: hrefWith(path('taxes'), q, {
              tab: nextDue.kind === 'tds' ? 'tds' : 'gst',
              month: nextDue.month,
            }),
          }
        : null,
      spark: monthSpark(
        m12.map((m) => gstBalance(ds, m.to) + tdsBalance(ds, m.to)),
        'money',
        (m) => hrefWith(path('taxes'), q, { tab: 'gst', month: m.from }),
      ),
      vsPrev: cmpPrev(taxNow, gstBalance(ds, prevAsOf) + tdsBalance(ds, prevAsOf), 'money', null),
      vsLastYear: cmpLy(taxNow, gstBalance(ds, lyAsOf) + tdsBalance(ds, lyAsOf), 'money', null),
      tone: nextDue && nextDue.daysLeft < 0 ? 'bad' : nextDue && nextDue.daysLeft <= 5 ? 'warn' : 'neutral',
    },
    {
      id: 'flags',
      label: 'Serious red flags',
      value: frame.flagCounts.critical,
      unit: 'count',
      href: hrefWith(path('flags'), q, { severity: 'critical' }),
      info: 'Serious red flags this financial year that you have not marked as checked. Each one links to the entries behind it.',
      sub: frame.flagCounts.open
        ? {
            text: `${num(frame.flagCounts.open)} open in all`,
            value: frame.flagCounts.open,
            href: hrefWith(path('flags'), q, {}),
          }
        : null,
      spark: fyMonths.map((m) =>
        point(
          m.from,
          m.label,
          flags.filter((f) => f.severity === 'critical' && f.date && f.date >= m.from && f.date <= m.to)
            .length,
          'count',
          hrefWith(path('flags'), q, { severity: 'critical', ...custom(m.from, m.to) }),
        ),
      ),
      vsPrev: null,
      vsLastYear: null,
      tone: frame.flagCounts.critical ? 'bad' : 'good',
    },
  ];

  /* --- period table --- */
  const METRICS: {
    metric: Metric;
    label: string;
    goodWhenUp: boolean | null;
    pick: (f: Figures) => number;
  }[] = [
    { metric: 'sales', label: 'Sales', goodWhenUp: true, pick: (f) => f.sales },
    { metric: 'purchases', label: 'Purchases', goodWhenUp: null, pick: (f) => f.purchases },
    { metric: 'expenses', label: 'Expenses', goodWhenUp: false, pick: (f) => f.expenses },
    { metric: 'profit', label: 'Profit', goodWhenUp: true, pick: (f) => f.netProfit },
  ];
  const periods: PeriodRowVM[] = (['today', 'week', 'month', 'fy'] as PeriodKey[]).map((key) => {
    const p = periodFor(key, today, { fyStart });
    const pp = previousPeriod(p, fyStart);
    const ly = sameTimeLastYear(p);
    const f = figures(ds, p.from, p.to);
    const fp = figures(ds, pp.from, pp.to);
    const fl = figures(ds, ly.from, ly.to);
    const at = { period: key, from: null, to: null };
    const hrefFor: Record<Metric, string> = {
      sales: hrefWith(path('sales'), q, { tab: 'invoices', ...at }),
      purchases: hrefWith(path('purchases'), q, { tab: 'bills', ...at }),
      expenses: hrefWith(path('profit'), q, at) + '#expenses',
      profit: hrefWith(path('profit'), q, at),
    };
    return {
      key,
      label: p.label,
      from: p.from,
      to: p.to,
      href: hrefWith(path('home'), q, at),
      cells: METRICS.map((m) => {
        const value = m.pick(f);
        return {
          metric: m.metric,
          label: m.label,
          value,
          prev: m.pick(fp),
          lastYear: m.pick(fl),
          vsPrev: comparison(value, m.pick(fp), {
            phrase: pp.phrase,
            unit: 'money',
            goodWhenUp: m.goodWhenUp,
          }),
          vsLastYear: comparison(value, m.pick(fl), {
            phrase: ly.phrase,
            unit: 'money',
            goodWhenUp: m.goodWhenUp,
          }),
          href: hrefFor[m.metric],
          info: `${m.label} ${p.phrase} (${day(p.from)} to ${day(p.to)}), from Tally's Profit & Loss.`,
        };
      }),
    };
  });

  /* --- margins --- */
  const marginOf = (f: Figures, k: MarginVM['id']) =>
    f.sales > 0.5
      ? round2(((k === 'gross' ? f.grossProfit : k === 'net' ? f.netProfit : f.expenses) / f.sales) * 100)
      : null;
  const MARGIN_INFO: Record<MarginVM['id'], [string, string, boolean]> = {
    gross: [
      'Gross margin',
      'Gross profit as a share of sales: what is left after the cost of the goods sold (purchases, direct expenses and the change in stock).',
      true,
    ],
    net: ['Net margin', 'Net profit as a share of sales: what is left after every expense.', true],
    expenses: [
      'Expenses to sales',
      'Direct and indirect expenses (not purchases) as a share of sales. Lower is better.',
      false,
    ],
  };
  const margins: MarginVM[] = (['gross', 'net', 'expenses'] as const).map((id) => {
    const v = marginOf(fig, id);
    const vp = marginOf(figPrev, id);
    const vl = marginOf(figLy, id);
    const [label, info, up] = MARGIN_INFO[id];
    return {
      id,
      label,
      value: v,
      href: hrefWith(path('profit'), q, {}),
      info: `${info} ${P.phrase[0]!.toUpperCase()}${P.phrase.slice(1)}.`,
      vsPrev: v !== null && vp !== null ? cmpPrev(v, vp, 'percent', up) : null,
      vsLastYear: v !== null && vl !== null ? cmpLy(v, vl, 'percent', up) : null,
    };
  });

  /* --- runway --- */
  const mv = totalsOfMovements(movements(ds, addDays(today, -89), today));
  const nowCash = moneyTotal(ds, today);
  const monthlyIn = round2(mv.in / 3);
  const monthlyOut = round2(mv.out / 3);
  const runMonths = monthlyOut > 0.5 && nowCash > 0 ? round2(nowCash / monthlyOut) : null;
  const runway: RunwayVM = {
    cash: nowCash,
    monthlyIn,
    monthlyOut,
    monthlyNet: round2(monthlyIn - monthlyOut),
    months: runMonths,
    text:
      runMonths === null
        ? nowCash <= 0
          ? 'Cash and bank are at or below zero.'
          : 'No money went out in the last 3 months.'
        : `In the last 3 months about ${inrShort(monthlyOut)} went out and ${inrShort(monthlyIn)} came in each month. With nothing coming in, today's ${inrShort(nowCash)} would last about ${num(runMonths, 1)} months.`,
    info: 'Money in and out of cash and bank over the last 90 days (transfers between your own accounts left out), divided by 3.',
    href: hrefWith(path('money'), q, { tab: 'forecast' }),
  };

  /* --- accounts --- */
  const days30 = Array.from({ length: 30 }, (_, i) => addDays(today, i - 29));
  const accounts: AccountVM[] = moneyAccounts(ds, today).map((a) => {
    const book = (from: ISODate, to: ISODate) =>
      hrefWith(path('money'), q, { tab: 'book', account: a.id, ...custom(from, to) });
    const trend = days30.map((d) => point(d, dayShort(d), b.ledgerBalance(a.id, d), 'money', book(d, d)));
    const before = b.ledgerBalance(a.id, addDays(today, -30));
    return {
      id: a.id,
      name: a.name,
      kind: a.kind,
      balance: a.balance,
      href: book(monthStart(today), today),
      info: `${a.kind === 'cash' ? 'Cash' : 'Bank'} balance today from the ledger in Tally${a.kind === 'bank' ? ' (your books, not the bank statement)' : ''}.`,
      trend,
      vs30Days: comparison(a.balance, before, { phrase: '30 days ago', unit: 'money' }),
    };
  });

  /* --- top customers / products --- */
  const partyName = (id: string) => (id ? (b.ledgers.get(id)?.data.name ?? 'Unknown') : NO_PARTY);
  const custCur = partyAmounts(ds, P.from, asOf, 'sales');
  const custPrev = partyAmounts(ds, prevP.from, prevAsOf, 'sales');
  const topCustomers: RankVM[] = ranked(custCur, custPrev, 5, partyName).map((r) => ({
    ...r,
    sub: `${pct(r.share)} of sales`,
    href: r.id ? rec(q, r.id) : salesHref,
    info: `Sales to ${r.name} ${P.phrase}, without GST and after returns.`,
    vsPrev: cmpPrev(r.value, r.prev, 'money'),
  }));
  const items = itemSales(ds, P.from, asOf);
  const itemsPrev = new Map(itemSales(ds, prevP.from, prevAsOf).map((i) => [i.id, i.amount]));
  const itemMap = new Map(items.map((i) => [i.id, i]));
  const topProducts: RankVM[] = ranked(
    new Map(items.map((i) => [i.id, i.amount])),
    itemsPrev,
    5,
    (id) => itemMap.get(id)?.name ?? '',
  ).map((r) => {
    const it = itemMap.get(r.id)!;
    return {
      ...r,
      sub: `${num(it.qty)} ${it.unit}`.trim(),
      href: rec(q, r.id),
      info: `Value of ${r.name} sold ${P.phrase} on sales bills, less returns, without GST.`,
      vsPrev: cmpPrev(r.value, r.prev, 'money'),
    };
  });

  /* --- tax due --- */
  const taxDueVM: TaxDueVM[] = dues.map((d) => {
    const status: TaxDueVM['status'] = d.filed
      ? 'filed'
      : d.daysLeft < 0
        ? 'late'
        : d.daysLeft <= 5
          ? 'soon'
          : 'ok';
    return {
      kind: d.kind,
      what: d.what,
      amount: d.amount,
      due: d.due,
      dueText: day(d.due),
      daysLeft: d.daysLeft,
      status,
      statusText:
        status === 'filed'
          ? 'Filed'
          : status === 'late'
            ? `${plural(-d.daysLeft, 'day')} late`
            : d.daysLeft === 0
              ? 'Due today'
              : `Due in ${plural(d.daysLeft, 'day')}`,
      href: hrefWith(path('taxes'), q, { tab: d.kind === 'tds' ? 'tds' : 'gst', month: d.month }),
      info:
        d.kind === 'gstr1'
          ? 'GSTR-1 lists last month’s sales bills; it is due on the 11th (CGST Act s.37).'
          : d.kind === 'gstr3b'
            ? 'GSTR-3B is the monthly GST return and payment: GST collected minus GST you can claim back, due on the 20th (CGST Act s.39).'
            : 'TDS deducted must be deposited by the 7th of the next month (30 April for March); late deposit costs 1.5% interest a month.',
    };
  });

  /* --- flags --- */
  const flagCards: FlagCardVM[] = openCritical.slice(0, 5).map((f) => ({
    flagKey: f.flagKey,
    ruleId: f.ruleId,
    title: f.title,
    sentence: f.sentence,
    severity: f.severity,
    amount: f.amount,
    date: f.date,
    href: f.recordIds[0] ? rec(q, f.recordIds[0]) : hrefWith(path('flags'), q, { rule: f.ruleId }),
    ruleHref: hrefWith(path('flags'), q, { rule: f.ruleId }),
    info: f.why,
  }));

  /* --- targets --- */
  const monthFrom = monthStart(today);
  const daysLeft = daysIn(today, monthEnd(today)) - 1;
  const elapsed = daysIn(monthFrom, today) / daysIn(monthFrom, monthEnd(today));
  const monthSales = figures(ds, monthFrom, today).sales;
  const monthCollected = collections(ds, monthFrom, today);
  const targets: TargetVM[] = [];
  const tg = ds.settings.targets ?? {};
  for (const [id, label, target, actual, href] of [
    [
      'sales',
      'Sales target',
      tg.sales,
      monthSales,
      hrefWith(path('sales'), q, { tab: 'invoices', period: 'month' }),
    ],
    [
      'collections',
      'Collection target',
      tg.collections,
      monthCollected,
      hrefWith(path('money'), q, { dir: 'in', cat: 'customers', period: 'month' }),
    ],
  ] as const) {
    if (!target) continue;
    const p = round2((actual / target) * 100);
    const need = Math.max(0, target - actual);
    const perDay = round2(need / (daysLeft + 1));
    targets.push({
      id,
      label,
      target,
      actual,
      pct: p,
      daysLeft,
      perDayNeeded: perDay,
      onTrack: actual / target >= elapsed,
      text:
        need <= 0
          ? `Reached: ${inrShort(actual)} of ${inrShort(target)}.`
          : `${inrShort(actual)} of ${inrShort(target)} (${pct(p)}). ${plural(daysLeft, 'day')} left: about ${inrShort(perDay)} a day needed.`,
      href,
      info:
        id === 'sales'
          ? 'Your monthly sales target (set in Settings) against sales this month, without GST.'
          : 'Your monthly collection target against money received from customers this month.',
    });
  }

  /* --- sentences --- */
  const sentences: SentenceVM[] = [];
  const salesCmp = cmpPrev(fig.sales, figPrev.sales, 'money');
  sentences.push({
    id: 'sales',
    text: `You sold ${inrShort(fig.sales)} ${P.phrase}${salesCmp.pct === null ? '' : `, ${pct(Math.abs(salesCmp.pct))} ${salesCmp.pct >= 0 ? 'more' : 'less'} than ${prevP.phrase}`}.`,
    href: salesHref,
    tone: toneOf(salesCmp),
  });
  const netM = marginOf(fig, 'net');
  sentences.push({
    id: 'profit',
    text:
      fig.netProfit >= 0
        ? `Profit ${P.phrase} is ${inrShort(fig.netProfit)}${netM !== null ? ` (${pct(netM)} of sales)` : ''}.`
        : `You made a loss of ${inrShort(-fig.netProfit)} ${P.phrase}.`,
    href: hrefWith(path('profit'), q, {}),
    tone: fig.netProfit >= 0 ? 'good' : 'bad',
  });
  sentences.push({
    id: 'cash',
    text: `You have ${inrShort(nowCash)} in cash and bank${runMonths !== null ? `, about ${num(runMonths, 1)} months of spending` : ''}.`,
    href: hrefWith(path('money'), q, {}),
    tone: nowCash < 0 ? 'bad' : 'neutral',
  });
  const recvNow = asOf === today ? recv : receivables(ds, today);
  const recvNowT = totalsOf(recvNow);
  const biggestLate = [...recvNow].sort((a, b2) => b2.overdue - a.overdue)[0];
  sentences.push({
    id: 'receivables',
    text:
      recvNowT.overdue > 0.5
        ? `Customers owe you ${inrShort(recvNowT.total)}; ${inrShort(recvNowT.overdue)} of it is late, from ${plural(recvNowT.overdueParties, 'customer')}${biggestLate && biggestLate.overdue > 0.5 ? ` (most from ${biggestLate.name}: ${inrShort(biggestLate.overdue)})` : ''}.`
        : `Customers owe you ${inrShort(recvNowT.total)}; nothing is late.`,
    href: hrefWith(path('sales'), q, { tab: recvNowT.overdue > 0.5 ? 'late' : 'customers' }),
    tone: recvNowT.overdue > 0.5 ? 'warn' : 'good',
  });
  const payNowT = asOf === today ? payT : totalsOf(payables(ds, today));
  sentences.push({
    id: 'payables',
    text: `You owe suppliers ${inrShort(payNowT.total)}${payNowT.overdue > 0.5 ? `; ${inrShort(payNowT.overdue)} is past its due date` : ''}.`,
    href: hrefWith(path('purchases'), q, { tab: 'due' }),
    tone: payNowT.overdue > 0.5 ? 'warn' : 'neutral',
  });
  if (nextDue) {
    sentences.push({
      id: 'tax',
      text: `${nextDue.what}: ${inrShort(nextDue.amount)} to pay by ${day(nextDue.due)}${nextDue.daysLeft < 0 ? ' — already late' : nextDue.daysLeft === 0 ? ' — today' : ` (${plural(nextDue.daysLeft, 'day')} left)`}.`,
      href: hrefWith(path('taxes'), q, { tab: nextDue.kind === 'tds' ? 'tds' : 'gst', month: nextDue.month }),
      tone: nextDue.daysLeft < 0 ? 'bad' : nextDue.daysLeft <= 5 ? 'warn' : 'neutral',
    });
  }
  sentences.push({
    id: 'flags',
    text: frame.flagCounts.open
      ? `${plural(frame.flagCounts.open, 'red flag')} to look at${frame.flagCounts.critical ? `, ${num(frame.flagCounts.critical)} of them serious` : ''}.`
      : 'No open red flags.',
    href: hrefWith(path('flags'), q, {}),
    tone: frame.flagCounts.critical ? 'bad' : frame.flagCounts.open ? 'warn' : 'good',
  });
  const todayDone = daySummary(ds, today);
  const doneCount = todayDone.created + todayDone.altered + todayDone.deleted + todayDone.cancelled;
  sentences.push({
    id: 'activity',
    text: doneCount
      ? `Today ${list(todayDone.people.map((p) => `${p.name} (${num(p.count)})`))} saved ${plural(doneCount, 'change')} in Tally${todayDone.last ? `, the last at ${time(todayDone.last)}` : ''}.`
      : 'Nothing has been saved in Tally today yet.',
    href: hrefWith(path('activity'), q, { tab: 'timeline', period: 'today', from: null, to: null }),
    tone: 'neutral',
  });

  /* --- charts --- */
  const monthHref = (page: string, m: { from: ISODate; to: ISODate }, extra: Record<string, string> = {}) =>
    hrefWith(path(page), q, { ...extra, ...custom(m.from, m.to) });
  const series = (
    id: string,
    label: string,
    kind: SeriesVM['kind'],
    values: number[],
    unit: Unit,
    href: (m: { from: ISODate; to: ISODate }, i: number) => string,
  ): SeriesVM => ({
    id,
    label,
    kind,
    points: m12.map((m, i) =>
      point(m.from, kind === 'compare' ? `${m.label} last year` : m.label, values[i] ?? 0, unit, href(m, i)),
    ),
  });
  const lyHref =
    (page: string, extra: Record<string, string> = {}) =>
    (_m: unknown, i: number) =>
      monthHref(page, m12Ly[i]!, extra);

  const fc = forecast(ds);
  const cashActual = m12.map((m) => moneyTotal(ds, m.to));
  const ageingTop = [...(asOf === today ? recv : recvNow)]
    .filter((p) => p.balance > 0.5)
    .sort((a, b2) => b2.balance - a.balance)
    .slice(0, 10);
  const suppCur = partyAmounts(ds, P.from, asOf, 'purchase');
  const suppPrev = partyAmounts(ds, prevP.from, prevAsOf, 'purchase');
  const expCur = expenseHeads(ds, P.from, asOf);
  const expPrev = new Map(expenseHeads(ds, prevP.from, prevAsOf).map((e) => [e.id, e.amount]));
  const groupSales = new Map<string, number>();
  const groupPrev = new Map<string, number>();
  for (const i of items) groupSales.set(i.groupId ?? '', (groupSales.get(i.groupId ?? '') ?? 0) + i.amount);
  for (const i of itemSales(ds, prevP.from, prevAsOf))
    groupPrev.set(i.groupId ?? '', (groupPrev.get(i.groupId ?? '') ?? 0) + i.amount);
  const gst12 = m12.map((m) => gstMonth(ds, m.from, m.to));
  const gstLy = m12Ly.map((m) => gstMonth(ds, m.from, m.to));
  const inventoryOn = Boolean(b.company.data.features.inventory);

  const hbar = (
    id: HomeChartId,
    title: string,
    info: string,
    href: string,
    rows: { id: string; name: string; value: number; prev: number }[],
    rowHref: (id: string) => string,
    emptyText: string,
  ) =>
    chart(
      id,
      title,
      info,
      href,
      'money',
      'hbar',
      [
        {
          id: 'current',
          label: P.label,
          kind: 'actual',
          points: rows.map((r) => point(r.id, r.name, r.value, 'money', rowHref(r.id))),
        },
        {
          id: 'previous',
          label: prevP.phrase,
          kind: 'compare',
          points: rows.map((r) => point(r.id, `${r.name} (${prevP.phrase})`, r.prev, 'money', rowHref(r.id))),
        },
      ],
      emptyText,
    );

  const charts: Record<HomeChartId, ChartVM> = {
    monthly: chart(
      'monthly',
      'Sales, purchases and expenses by month',
      'Each month’s totals from Tally’s Profit & Loss, without GST. The light line is sales in the same month last year.',
      hrefWith(path('sales'), q, { tab: 'months' }),
      'money',
      'bar',
      [
        series(
          'sales',
          'Sales',
          'actual',
          m12Fig.map((f) => f.sales),
          'money',
          (m) => monthHref('sales', m, { tab: 'invoices' }),
        ),
        series(
          'purchases',
          'Purchases',
          'actual',
          m12Fig.map((f) => f.purchases),
          'money',
          (m) => monthHref('purchases', m, { tab: 'bills' }),
        ),
        series(
          'expenses',
          'Expenses',
          'actual',
          m12Fig.map((f) => f.expenses),
          'money',
          (m) => monthHref('profit', m),
        ),
        series(
          'salesLastYear',
          'Sales last year',
          'compare',
          m12LyFig.map((f) => f.sales),
          'money',
          lyHref('sales', { tab: 'invoices' }),
        ),
      ],
      'No sales, purchases or expenses in the last 12 months.',
    ),
    cash: chart(
      'cash',
      'Cash and bank: last 12 months and the next 90 days',
      'Month-end cash + bank from the ledgers. The forecast adds customer bills and subtracts supplier bills by their due dates; the light line is last year.',
      hrefWith(path('money'), q, { tab: 'forecast' }),
      'money',
      'line',
      [
        series('actual', 'Cash and bank', 'actual', cashActual, 'money', (m) => monthHref('money', m)),
        {
          id: 'forecast',
          label: 'Forecast',
          kind: 'forecast',
          points: [
            point(today, 'Today', fc.start, 'money', hrefWith(path('money'), q, { tab: 'forecast' })),
            ...fc.buckets
              .filter((x) => x.key !== 'overdue')
              .map((x) =>
                point(
                  x.to,
                  `${x.label} (if all due bills are paid on time)`,
                  x.projected,
                  'money',
                  hrefWith(path('money'), q, { tab: 'forecast' }),
                ),
              ),
          ],
        },
        series(
          'lastYear',
          'Last year',
          'compare',
          m12Ly.map((m) => moneyTotal(ds, m.to)),
          'money',
          lyHref('money'),
        ),
      ],
      'No cash or bank accounts yet.',
    ),
    collections: chart(
      'collections',
      'Billed vs collected from customers',
      'Bills raised to customers (with GST, less returns) against money received from customers into cash and bank, by month.',
      hrefWith(path('sales'), q, { tab: 'customers' }),
      'money',
      'bar',
      [
        series(
          'billed',
          'Billed',
          'actual',
          m12.map((m) => billedToCustomers(ds, m.from, m.to)),
          'money',
          (m) => monthHref('sales', m, { tab: 'invoices' }),
        ),
        series(
          'collected',
          'Collected',
          'actual',
          m12.map((m) => collections(ds, m.from, m.to)),
          'money',
          (m) => monthHref('money', m, { dir: 'in', cat: 'customers' }),
        ),
      ],
      'No customer bills or receipts in the last 12 months.',
    ),
    ageing: chart(
      'ageing',
      'Who owes you, and for how long',
      'Top 10 customers by what they owe, split by the age of the pending bills (days since the bill date), from bill-wise details in Tally.',
      hrefWith(path('sales'), q, { tab: 'late' }),
      'money',
      'stacked-hbar',
      AGE_BUCKETS.map((k) => ({
        id: k,
        label: AGE_LABELS[k],
        kind: 'actual' as const,
        points: ageingTop.map((p) =>
          point(p.id, `${p.name} — ${AGE_LABELS[k]}`, p.ageing[k], 'money', rec(q, p.id)),
        ),
      })),
      'No customer owes you money.',
    ),
    customers: hbar(
      'customers',
      'Top 10 customers',
      `Sales ${P.phrase} by customer, without GST, after returns; the light bar is ${prevP.phrase}.`,
      hrefWith(path('sales'), q, { tab: 'customers' }),
      ranked(custCur, custPrev, 10, partyName),
      (id) => (id ? rec(q, id) : salesHref),
      `No sales ${P.phrase}.`,
    ),
    suppliers: hbar(
      'suppliers',
      'Top 10 suppliers',
      `Purchases ${P.phrase} by supplier, without GST, after returns; the light bar is ${prevP.phrase}.`,
      hrefWith(path('purchases'), q, { tab: 'suppliers' }),
      ranked(suppCur, suppPrev, 10, partyName),
      (id) => (id ? rec(q, id) : hrefWith(path('purchases'), q, { tab: 'bills' })),
      `No purchases ${P.phrase}.`,
    ),
    expenses: hbar(
      'expenses',
      'Where the money is spent',
      `Expense ledgers ${P.phrase} (direct and indirect), biggest first; the light bar is ${prevP.phrase}.`,
      hrefWith(path('profit'), q, {}) + '#expenses',
      ranked(
        new Map(expCur.map((e) => [e.id, e.amount])),
        expPrev,
        10,
        (id) => b.ledgers.get(id)?.data.name ?? '',
      ),
      (id) => rec(q, id),
      `No expenses ${P.phrase}.`,
    ),
    expenseTrend: chart(
      'expenseTrend',
      'Expenses by month',
      'Direct and indirect expenses each month (purchases not included); the light line is the same month last year.',
      hrefWith(path('profit'), q, {}) + '#expenses',
      'money',
      'line',
      [
        series(
          'expenses',
          'Expenses',
          'actual',
          m12Fig.map((f) => f.expenses),
          'money',
          (m) => monthHref('profit', m),
        ),
        series(
          'lastYear',
          'Last year',
          'compare',
          m12LyFig.map((f) => f.expenses),
          'money',
          lyHref('profit'),
        ),
      ],
      'No expenses in the last 12 months.',
    ),
    products: hbar(
      'products',
      'Top 10 products',
      `Value of each item sold ${P.phrase} (sales bills less returns, without GST); the light bar is ${prevP.phrase}.`,
      hrefWith(path('sales'), q, { tab: 'products' }),
      ranked(new Map(items.map((i) => [i.id, i.amount])), itemsPrev, 10, (id) => itemMap.get(id)?.name ?? ''),
      (id) => rec(q, id),
      `No items sold ${P.phrase}.`,
    ),
    categories: hbar(
      'categories',
      'Sales by stock group',
      `Value of items sold ${P.phrase} by stock group; the light bar is ${prevP.phrase}.`,
      hrefWith(path('sales'), q, { tab: 'categories' }),
      ranked(groupSales, groupPrev, 10, (id) =>
        id ? (b.stockGroups.get(id)?.data.name ?? 'Other') : 'No group',
      ),
      (id) => (id ? rec(q, id) : hrefWith(path('sales'), q, { tab: 'categories' })),
      `No items sold ${P.phrase}.`,
    ),
    gst: chart(
      'gst',
      'GST by month',
      'GST collected on sales, GST paid on purchases (claimable), and the difference you pay; the light line is last year’s net.',
      hrefWith(path('taxes'), q, { tab: 'gst' }),
      'money',
      'bar',
      [
        series(
          'output',
          'GST collected',
          'actual',
          gst12.map((g) => g.output),
          'money',
          (m) => hrefWith(path('taxes'), q, { tab: 'gst', month: m.from }),
        ),
        series(
          'input',
          'GST paid (claimable)',
          'actual',
          gst12.map((g) => g.input),
          'money',
          (m) => hrefWith(path('taxes'), q, { tab: 'gst', month: m.from }),
        ),
        series(
          'net',
          'To pay',
          'actual',
          gst12.map((g) => g.net),
          'money',
          (m) => hrefWith(path('taxes'), q, { tab: 'gst', month: m.from }),
        ),
        series(
          'netLastYear',
          'To pay last year',
          'compare',
          gstLy.map((g) => g.net),
          'money',
          (_m, i) => hrefWith(path('taxes'), q, { tab: 'gst', month: m12Ly[i]!.from }),
        ),
      ],
      'No GST in the last 12 months.',
    ),
    stock: chart(
      'stock',
      'Stock value at month end',
      'Value of all stock at the end of each month, by Tally’s stock valuation; the light line is last year.',
      hrefWith(path('stock'), q, {}),
      'money',
      'line',
      inventoryOn
        ? [
            series(
              'value',
              'Stock value',
              'actual',
              m12.map((m) => b.stockValue(m.to)),
              'money',
              () => hrefWith(path('stock'), q, {}),
            ),
            series(
              'lastYear',
              'Last year',
              'compare',
              m12Ly.map((m) => b.stockValue(m.to)),
              'money',
              () => hrefWith(path('stock'), q, {}),
            ),
          ]
        : [],
      inventoryOn ? 'No stock yet.' : 'Inventory is switched off for this company in Tally.',
    ),
  };

  /* --- activity --- */
  const hm = activityHeatmap(ds, 90);
  const activity = {
    heatmap: {
      cells: hm.cells,
      max: hm.max,
      rows: hm.days,
      from: hm.from,
      to: hm.to,
      href: hrefWith(path('activity'), q, { tab: 'timeline' }),
      info: 'When entries were saved in Tally over the last 90 days (India time): darker means more saves.',
    },
    people: changesPerPerson(ds, 30).map((p) => ({
      ...p,
      href: hrefWith(path('activity'), q, { tab: 'people', person: p.id ?? '' }),
    })),
  };

  /* --- tiles --- */
  const lowStock = inventoryOn ? lowStockCount(ds) : 0;
  const tileAnswer: Record<string, string> = {
    money: `${inrShort(nowCash)} in cash and bank`,
    sales: `${inrShort(fig.sales)} sold ${P.phrase} · ${inrShort(recvT.total)} owed to you`,
    purchases: `${inrShort(payT.total)} to pay${payT.overdue > 0.5 ? ` · ${inrShort(payT.overdue)} overdue` : ''}`,
    profit:
      fig.netProfit >= 0
        ? `${inrShort(fig.netProfit)} profit ${P.phrase}`
        : `${inrShort(-fig.netProfit)} loss ${P.phrase}`,
    activity: doneCount ? `${plural(doneCount, 'change')} today` : 'Nothing saved today yet',
    flags: frame.flagCounts.open ? `${num(frame.flagCounts.open)} to check` : 'Nothing to check',
    taxes: nextDue ? `${inrShort(nextDue.amount)} by ${dayShort(nextDue.due)}` : 'Nothing due',
    stock: inventoryOn
      ? `${inrShort(b.stockValue(today))} of stock${lowStock ? ` · ${plural(lowStock, 'item')} low` : ''}`
      : 'Inventory is off',
    search: 'Any bill, party, item or amount',
    help: 'What these words mean',
  };
  const tiles: TileVM[] = INSIGHTS_PAGES.filter((p) => p.id in tileAnswer).map((p) => {
    const nav = frame.nav.find((n) => n.id === p.id);
    return {
      id: p.id,
      question: p.question,
      title: p.title,
      href: nav?.href ?? hrefWith(p.href, q, {}),
      icon: p.icon,
      answer: tileAnswer[p.id]!,
      info: p.description,
      badge: p.id === 'flags' ? frame.flagCounts.open || null : (nav?.badge ?? null),
      badgeTone:
        p.id === 'flags'
          ? frame.flagCounts.critical
            ? 'critical'
            : frame.flagCounts.open
              ? 'warning'
              : null
          : (nav?.badgeTone ?? null),
    };
  });

  const widgets: WidgetVM[] = [
    { id: 'tiles', title: 'Questions', info: 'The ten questions, each with a live answer.' },
    { id: 'kpis', title: 'Key numbers', info: 'Cash, dues, sales, profit, tax and red flags, with trends.' },
    { id: 'sentences', title: 'In short', info: 'The business in a few sentences.' },
    {
      id: 'periods',
      title: 'Today, this week, month and year',
      info: 'Sales, purchases, expenses and profit compared.',
    },
    { id: 'margins', title: 'Margins', info: 'Gross and net margin, and expenses as a share of sales.' },
    { id: 'runway', title: 'Cash runway', info: 'How long cash would last at the recent rate of spending.' },
    { id: 'accounts', title: 'Cash and bank accounts', info: 'Each account with its 30-day trend.' },
    { id: 'top-customers', title: 'Top customers', info: 'Biggest customers in the period.' },
    { id: 'top-products', title: 'Top products', info: 'Best-selling items in the period.' },
    { id: 'tax-due', title: 'Tax due', info: 'GST returns and TDS with their due dates.' },
    { id: 'flags', title: 'Serious red flags', info: 'The most serious open red flags.' },
    { id: 'feed', title: 'Latest changes', info: 'The last 15 entries saved in Tally.' },
    { id: 'targets', title: 'Targets', info: 'Monthly sales and collection targets.' },
    ...Object.values(charts).map((c) => ({ id: `chart:${c.id}`, title: c.title, info: c.info })),
    { id: 'heatmap', title: 'When entries are made', info: activity.heatmap.info },
    { id: 'people', title: 'Who is entering', info: 'Changes per person in the last 30 days.' },
  ];
  const presets: PresetVM[] = [
    {
      id: 'overview',
      label: 'Overview',
      // Spans on a 3-column board: sentences, flags, heatmap and the wide charts take 2; kpis, tiles, periods 3.
      widgets: [
        'kpis',
        'tiles',
        'sentences',
        'targets',
        'chart:monthly',
        'tax-due',
        'chart:cash',
        'accounts',
        'periods',
        'chart:ageing',
        'feed',
      ],
    },
    {
      id: 'money',
      label: 'Money',
      widgets: [
        'kpis',
        'chart:cash',
        'accounts',
        'chart:collections',
        'runway',
        'chart:ageing',
        'tax-due',
        'chart:suppliers',
        'chart:expenseTrend',
      ],
    },
    {
      id: 'sales',
      label: 'Sales',
      widgets: [
        'kpis',
        'chart:monthly',
        'targets',
        'chart:customers',
        'chart:products',
        'chart:categories',
        'margins',
        'chart:collections',
      ],
    },
    {
      id: 'audit',
      label: 'Audit',
      widgets: [
        'flags',
        'feed',
        'heatmap',
        'people',
        'chart:gst',
        'chart:expenses',
        'sentences',
        'chart:stock',
      ],
    },
  ];

  return {
    frame,
    tiles,
    kpis,
    periods,
    margins,
    runway,
    accounts,
    topCustomers,
    topProducts,
    taxDue: taxDueVM,
    flags: {
      open: frame.flagCounts.open,
      critical: frame.flagCounts.critical,
      warning: frame.flagCounts.warning,
      info: frame.flagCounts.info,
      href: hrefWith(path('flags'), q, {}),
      items: flagCards,
    },
    sentences: sentences.slice(0, 8),
    feed: latestFeed(ds, 15),
    targets,
    charts,
    activity,
    widgets,
    presets,
    defaultPreset: 'overview',
  };
}

/** Items at or below their reorder level, or below zero, today. */
export function lowStockCount(ds: Dataset): number {
  return cached(ds, 'lowstock', () => {
    let n = 0;
    for (const it of ds.books.stockItems.values()) {
      const qty = ds.books.stockBalance(it.id, ds.today).qty;
      if (qty < -0.0005 || (it.data.reorderLevel && qty <= it.data.reorderLevel)) n++;
    }
    return n;
  });
}
