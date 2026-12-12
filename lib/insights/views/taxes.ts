/**
 * Taxes ("What tax do I have to pay, and by when?"): what is due next, GST month by month (collected,
 * claimable, to pay, returns filed and due dates) and TDS (deducted vs deposited, still to pay, due date
 * and the interest risk at 1.5% a month). ?tab=due|gst|tds, ?month=YYYY-MM-01 opens one month's entries.
 */
import { round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { cached } from '../analytics/core';
import { plain } from '../analytics/trends';
import { gstBalance, gstMonth, taxDue, tdsBalance, tdsMonths, type GstMonth } from '../analytics/tax';
import { buildFrame, type FrameVM } from '../frame';
import { day, dayShort, inrShort, monthLabel, plural } from '../format';
import { classify, partyOf, voucherLabel } from '../ledgers';
import { pageById, recordHref } from '../pages';
import { lastMonths, monthEnd, monthStart } from '../periods';
import { selfHref } from '../query';
import type { Dataset, InsightsQuery } from '../types';
import { capped, matches, type FigureVM, type TabVM } from './parts';

export const TAX_TABS = ['due', 'gst', 'tds'] as const;
export type TaxTab = (typeof TAX_TABS)[number];

const TAB_LABELS: Record<TaxTab, string> = { due: 'Due next', gst: 'GST by month', tds: 'TDS' };
const TAB_INFO: Record<TaxTab, string> = {
  due: 'Returns and tax payments coming up, with their due dates.',
  gst: 'GST collected on sales, GST you can claim back on purchases, and what is left to pay, month by month.',
  tds: 'Tax deducted from payments (TDS): how much was deducted, deposited and is still to pay.',
};

export type FilingStatus = 'filed' | 'filed-late' | 'late' | 'soon' | 'upcoming' | 'open';

export interface FilingVM {
  ret: 'GSTR-1' | 'GSTR-3B';
  due: ISODate;
  dueText: string;
  filedOn: ISODate | null;
  arn: string | null;
  status: FilingStatus;
  statusText: string;
}

export interface GstMonthVM {
  from: ISODate;
  label: string;
  output: number;
  input: number;
  net: number;
  paid: number;
  gstr1: FilingVM;
  gstr3b: FilingVM;
  href: string;
  active: boolean;
}

export interface TdsMonthVM {
  from: ISODate;
  label: string;
  deducted: number;
  deposited: number;
  pending: number;
  due: ISODate;
  dueText: string;
  late: boolean;
  interestIfPaidToday: number;
  status: 'paid' | 'late' | 'soon' | 'upcoming' | 'none';
  statusText: string;
  href: string;
  active: boolean;
}

export interface TaxLineVM {
  key: string;
  voucherId: string;
  date: ISODate;
  dateText: string;
  voucher: string;
  party: string;
  /** GST collected / TDS deducted. */
  out: number;
  /** GST claimable / TDS deposited. */
  in: number;
  href: string;
}

export interface TaxDueRowVM {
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

export interface TaxesVM {
  frame: FrameVM;
  tab: TaxTab;
  tabs: TabVM[];
  summary: FigureVM[];
  sentences: string[];
  due?: { rows: TaxDueRowVM[] };
  gst?: {
    months: GstMonthVM[];
    month: GstMonthVM | null;
    lines: { rows: TaxLineVM[]; total: number; truncated: boolean } | null;
  };
  tds?: {
    months: TdsMonthVM[];
    pending: number;
    interest: number;
    month: TdsMonthVM | null;
    lines: { rows: TaxLineVM[]; total: number; truncated: boolean } | null;
  };
  empty: string;
}

const PATH = pageById('taxes').href;

function filing(
  ret: FilingVM['ret'],
  due: ISODate,
  filed: GstMonth['gstr1Filed'],
  monthOver: boolean,
  today: ISODate,
): FilingVM {
  const days = Math.round((Date.parse(due) - Date.parse(today)) / 86400000);
  let status: FilingStatus;
  if (filed) status = filed.filedOn > due ? 'filed-late' : 'filed';
  else if (!monthOver) status = 'open';
  else if (days < 0) status = 'late';
  else if (days <= 5) status = 'soon';
  else status = 'upcoming';
  const statusText: Record<FilingStatus, string> = {
    filed: `Filed ${filed ? dayShort(filed.filedOn) : ''}`.trim(),
    'filed-late': `Filed late, ${filed ? dayShort(filed.filedOn) : ''}`.trim(),
    late: `Not filed — ${plural(-days, 'day')} late`,
    soon: days === 0 ? 'Due today' : `Due in ${plural(days, 'day')}`,
    upcoming: `Due ${dayShort(due)}`,
    open: 'Month not over',
  };
  return {
    ret,
    due,
    dueText: day(due),
    filedOn: filed?.filedOn ?? null,
    arn: filed?.arn ?? null,
    status,
    statusText: statusText[status],
  };
}

export function buildTaxesVM(ds: Dataset, q: InsightsQuery): TaxesVM {
  return cached(ds, `taxes|${JSON.stringify(q)}`, () => plain(build(ds, q)));
}

function build(ds: Dataset, q: InsightsQuery): TaxesVM {
  const b = ds.books;
  const c = classify(b);
  const today = ds.today;
  const tab: TaxTab = (TAX_TABS as readonly string[]).includes(q.tab ?? '') ? (q.tab as TaxTab) : 'due';
  const monthParam = /^\d{4}-\d{2}-01$/.test(q.params.month ?? '') ? q.params.month! : null;
  const keep: Record<string, string> = q.company ? { company: q.company } : {};
  const frame = buildFrame(ds, q, 'taxes', {
    breadcrumbs: tab === 'due' ? [] : [{ label: TAB_LABELS[tab] }],
  });
  const months12 = lastMonths(today, 12).reverse();
  const thisMonth = monthStart(today);

  const gstMonths: GstMonthVM[] = months12.map((m) => {
    const g = gstMonth(ds, m.from);
    const over = m.from < thisMonth;
    return {
      from: m.from,
      label: monthLabel(m.from),
      output: g.output,
      input: g.input,
      net: g.net,
      paid: g.paid,
      gstr1: filing('GSTR-1', g.gstr1Due, g.gstr1Filed, over, today),
      gstr3b: filing('GSTR-3B', g.gstr3bDue, g.gstr3bFiled, over, today),
      href: selfHref(PATH, q, { tab: 'gst', month: m.from }),
      active: monthParam === m.from,
    };
  });
  const tdsList: TdsMonthVM[] = tdsMonths(ds, months12[months12.length - 1]!.from, today)
    .slice()
    .reverse()
    .map((t) => {
      const days = Math.round((Date.parse(t.due) - Date.parse(today)) / 86400000);
      const status: TdsMonthVM['status'] =
        t.deducted <= 0.5
          ? 'none'
          : t.pending <= 0.5
            ? 'paid'
            : days < 0
              ? 'late'
              : days <= 5
                ? 'soon'
                : 'upcoming';
      return {
        from: t.from,
        label: monthLabel(t.from),
        deducted: t.deducted,
        deposited: t.deposited,
        pending: t.pending,
        due: t.due,
        dueText: day(t.due),
        late: t.late,
        interestIfPaidToday: t.interestIfPaidToday,
        status,
        statusText:
          status === 'none'
            ? 'Nothing deducted'
            : status === 'paid'
              ? 'Deposited'
              : status === 'late'
                ? `${plural(-days, 'day')} late — about ${inrShort(t.interestIfPaidToday)} interest if paid today`
                : status === 'soon'
                  ? days === 0
                    ? 'Due today'
                    : `Due in ${plural(days, 'day')}`
                  : `Due ${dayShort(t.due)}`,
        href: selfHref(PATH, q, { tab: 'tds', month: t.from }),
        active: monthParam === t.from,
      };
    });
  const tdsPending = round2(tdsList.reduce((s, t) => s + t.pending, 0));
  const tdsInterest = round2(tdsList.reduce((s, t) => s + t.interestIfPaidToday, 0));

  const dues: TaxDueRowVM[] = taxDue(ds).map((d) => {
    const status: TaxDueRowVM['status'] = d.filed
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
      href: selfHref(PATH, q, { tab: d.kind === 'tds' ? 'tds' : 'gst', month: d.month }),
      info:
        d.kind === 'gstr1'
          ? 'GSTR-1 lists your sales bills of the month; due on the 11th of the next month (CGST Act s.37, rule 59).'
          : d.kind === 'gstr3b'
            ? 'GSTR-3B is the monthly GST return with the payment: GST collected minus GST you can claim back, due on the 20th (CGST Act s.39, rule 61).'
            : 'TDS must be deposited by the 7th of the next month (30 April for March, Income-tax Rules r.30). Late deposit costs 1.5% interest a month or part of a month (s.201(1A)).',
    };
  });

  const gstNow = gstBalance(ds, today);
  const tdsNow = tdsBalance(ds, today);
  const lastMonth = gstMonths[1];
  const next =
    dues.find((d) => d.status !== 'filed' && d.amount > 0.5) ??
    dues.find((d) => d.status !== 'filed') ??
    null;
  const summary: FigureVM[] = [
    {
      label: 'GST to pay (books)',
      value: gstNow,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'gst', month: null }),
      info: 'Balance of the GST ledgers today: GST collected minus GST you can claim back and GST already paid. Minus means credit with the government.',
      tone: gstNow > 0.5 ? 'warn' : 'neutral',
    },
    {
      label: 'TDS to deposit',
      value: tdsPending,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'tds', month: null }),
      info: `TDS deducted and not yet deposited (oldest first). The TDS ledgers show ${inrShort(tdsNow)} today.`,
      tone: tdsInterest > 0.5 ? 'bad' : tdsPending > 0.5 ? 'warn' : 'good',
    },
    {
      label: 'Interest risk on late TDS',
      value: tdsInterest,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'tds', month: null }),
      info: 'Interest if the late TDS is deposited today: 1.5% a month or part of a month (Income-tax Act s.201(1A)). An estimate.',
      tone: tdsInterest > 0.5 ? 'bad' : 'good',
    },
  ];
  if (next) {
    summary.unshift({
      label: `Next: ${next.what}`,
      value: next.amount,
      unit: 'money',
      href: next.href,
      info: next.info,
      sentence: `${next.statusText} (${next.dueText})`,
      tone: next.status === 'late' ? 'bad' : next.status === 'soon' ? 'warn' : 'neutral',
    });
  }

  const sentences: string[] = [];
  if (lastMonth) {
    sentences.push(
      `In ${lastMonth.label} you collected ${inrShort(lastMonth.output)} GST on sales and can claim back ${inrShort(lastMonth.input)} on purchases, so ${lastMonth.net >= 0 ? `${inrShort(lastMonth.net)} is to pay` : `${inrShort(-lastMonth.net)} is carried forward as credit`}. GSTR-3B: ${lastMonth.gstr3b.statusText}.`,
    );
  }
  const lateFilings = gstMonths.filter((m) => m.gstr1.status === 'late' || m.gstr3b.status === 'late');
  if (lateFilings.length)
    sentences.push(
      `${plural(lateFilings.length, 'month')} with a GST return not marked filed after its due date: ${lateFilings.map((m) => m.label).join(', ')}.`,
    );
  sentences.push(
    tdsPending > 0.5
      ? `${inrShort(tdsPending)} of TDS is still to be deposited${tdsInterest > 0.5 ? `; paying it today would cost about ${inrShort(tdsInterest)} interest` : ''}.`
      : 'All TDS deducted has been deposited.',
  );

  const vm: TaxesVM = {
    frame,
    tab,
    tabs: TAX_TABS.map((t) => ({
      id: t,
      label: TAB_LABELS[t],
      count: t === 'due' ? dues.filter((d) => d.status !== 'filed').length : null,
      href: selfHref(PATH, q, { tab: t === 'due' ? null : t, month: null }),
      active: t === tab,
      info: TAB_INFO[t],
    })),
    summary,
    sentences,
    empty: '',
  };

  const lines = (from: ISODate, set: ReadonlySet<string>, kind: 'gst' | 'tds') => {
    const rows: TaxLineVM[] = [];
    for (const v of b.vouchersIn(from, monthEnd(from))) {
      if (!b.postsToAccounts(v)) continue;
      const base = b.baseOf(v);
      let out = 0;
      let inn = 0;
      for (const e of v.data.ledgerEntries) {
        if (!set.has(e.ledgerId)) continue;
        if (kind === 'gst') {
          if (base === 'Sales' || base === 'Credit Note') out -= e.amount;
          else if (base === 'Purchase' || base === 'Debit Note') inn += e.amount;
        } else if (base === 'Payment' && e.amount > 0) inn += e.amount;
        else out -= e.amount;
      }
      if (Math.abs(out) < 0.005 && Math.abs(inn) < 0.005) continue;
      const party = partyOf(b, v);
      rows.push({
        key: v.id,
        voucherId: v.id,
        date: v.data.date,
        dateText: day(v.data.date),
        voucher: voucherLabel(b, v),
        party: party ? (b.ledgers.get(party)?.data.name ?? '') : '',
        out: round2(out),
        in: round2(inn),
        href: recordHref(v.id, undefined, keep),
      });
    }
    return capped(rows.filter((r) => matches(q.q, r.party, r.voucher)));
  };

  switch (tab) {
    case 'due':
      vm.due = { rows: dues };
      vm.empty = dues.length ? '' : 'No tax is due: no GST or TDS in the last two months.';
      break;
    case 'gst': {
      const month = gstMonths.find((m) => m.from === monthParam) ?? null;
      vm.gst = { months: gstMonths, month, lines: month ? lines(month.from, c.gst, 'gst') : null };
      vm.empty = gstMonths.some((m) => Math.abs(m.output) + Math.abs(m.input) > 0.5)
        ? ''
        : c.gst.size
          ? 'No GST in the last 12 months.'
          : 'There are no GST ledgers in the books.';
      break;
    }
    case 'tds': {
      const month = tdsList.find((m) => m.from === monthParam) ?? null;
      vm.tds = {
        months: tdsList,
        pending: tdsPending,
        interest: tdsInterest,
        month,
        lines: month ? lines(month.from, c.tds, 'tds') : null,
      };
      vm.empty = tdsList.some((m) => m.deducted > 0.5)
        ? ''
        : c.tds.size
          ? 'No TDS in the last 12 months.'
          : 'There are no TDS ledgers in the books.';
      break;
    }
  }
  return vm;
}
