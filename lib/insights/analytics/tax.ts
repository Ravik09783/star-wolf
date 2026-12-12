/**
 * GST and TDS in plain numbers, per month, from the books' tax ledger lines.
 *
 * GST (regular taxpayer):
 *   · output GST = GST on sales bills, less GST on sales returns (credit notes);
 *   · input credit = GST on purchase bills, less GST on purchase returns (debit notes);
 *   · payable for the month = output − input (a negative result is credit carried forward).
 *   Due dates: GSTR-1 by the 11th of the next month (CGST Act s.37(1), CGST Rules r.59) and GSTR-3B with the
 *   tax paid by the 20th of the next month (CGST Act s.39(1)/(7), CGST Rules r.61). Quarterly (QRMP) filers
 *   have other dates; this page shows the monthly ones.
 *   Filed status comes from the returns marked filed in Tally (company.gstFilings).
 * TDS: deducted = credits to TDS/TCS ledgers outside payment entries; deposited = payments debiting them.
 *   Payment due: 7th of the next month, 30 April for March (Income-tax Rules r.30(1)(b) — lib/tally/engine/tds
 *   paymentDueDate). Late deposit costs interest at 1.5% a month or part of a month from the date of
 *   deduction (Income-tax Act 1961 s.201(1A)(ii); same rule carried into the Income-tax Act, 2025).
 */
import { interestMonths, paymentDueDate, statInterest } from '@/lib/tally/engine/tds';
import { round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { classify } from '../ledgers';
import { monthEnd, monthStart, shiftMonths } from '../periods';
import type { Dataset } from '../types';
import { cached } from './core';

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Day `day` of the month after the month holding `date`. */
export function nextMonthDay(date: ISODate, day: number): ISODate {
  const n = shiftMonths(monthStart(date), 1);
  return iso(Number(n.slice(0, 4)), Number(n.slice(5, 7)), day);
}

export const gstr1Due = (monthDate: ISODate) => nextMonthDay(monthDate, 11);
export const gstr3bDue = (monthDate: ISODate) => nextMonthDay(monthDate, 20);

export interface GstMonth {
  from: ISODate;
  to: ISODate;
  /** GST collected on sales (after returns). */
  output: number;
  /** GST paid on purchases you can claim back (after returns). */
  input: number;
  /** output − input (negative: credit carried forward). */
  net: number;
  /** GST paid to the government by payment entries in the month. */
  paid: number;
  gstr1Due: ISODate;
  gstr3bDue: ISODate;
  gstr1Filed: { arn: string; filedOn: ISODate } | null;
  gstr3bFiled: { arn: string; filedOn: ISODate } | null;
}

function filingFor(ds: Dataset, ret: 'GSTR-1' | 'GSTR-3B', monthFrom: ISODate) {
  const period = `${monthFrom.slice(5, 7)}${monthFrom.slice(0, 4)}`;
  const f = (ds.books.company.data.gstFilings ?? []).find(
    (x) =>
      x.ret === ret && (x.period === period || (x.from && x.to && monthFrom >= x.from && monthFrom <= x.to)),
  );
  return f ? { arn: f.arn, filedOn: f.filedOn } : null;
}

/** GST of one month (or any range: due dates use the month of `from`). */
export function gstMonth(ds: Dataset, from: ISODate, to: ISODate = monthEnd(from)): GstMonth {
  return cached(ds, `gst|${from}|${to}`, () => {
    const b = ds.books;
    const c = classify(b);
    let output = 0;
    let input = 0;
    let paid = 0;
    for (const v of b.vouchersIn(from, to)) {
      if (!b.postsToAccounts(v)) continue;
      const base = b.baseOf(v);
      for (const e of v.data.ledgerEntries) {
        if (!c.gst.has(e.ledgerId)) continue;
        if (base === 'Sales' || base === 'Credit Note') output -= e.amount;
        else if (base === 'Purchase' || base === 'Debit Note') input += e.amount;
        else if (base === 'Payment' && e.amount > 0) paid += e.amount;
      }
    }
    return {
      from,
      to,
      output: round2(output),
      input: round2(input),
      net: round2(output - input),
      paid: round2(paid),
      gstr1Due: gstr1Due(from),
      gstr3bDue: gstr3bDue(from),
      gstr1Filed: filingFor(ds, 'GSTR-1', monthStart(from)),
      gstr3bFiled: filingFor(ds, 'GSTR-3B', monthStart(from)),
    };
  });
}

/** GST ledgers' balance now: + you owe the government, − credit with the government. */
export function gstBalance(ds: Dataset, date: ISODate): number {
  return cached(ds, `gstbal|${date}`, () => {
    let t = 0;
    for (const id of classify(ds.books).gst) t += ds.books.ledgerBalance(id, date);
    return round2(-t);
  });
}

export interface TdsMonth {
  from: ISODate;
  to: ISODate;
  deducted: number;
  deposited: number;
  /** Deducted in the month and not yet deposited (as of today, FIFO by month). */
  pending: number;
  due: ISODate;
  late: boolean;
  /** Interest if deposited today (1.5% a month or part, from the end of the month — an estimate). */
  interestIfPaidToday: number;
}

/** TDS/TCS per month for the months from → to; `pending` is worked out oldest first up to today. */
export function tdsMonths(ds: Dataset, from: ISODate, to: ISODate): TdsMonth[] {
  return cached(ds, `tds|${from}|${to}`, () => {
    const b = ds.books;
    const c = classify(b);
    if (!c.tds.size) return [];
    const months: TdsMonth[] = [];
    // Work from the books' start so deposits settle the oldest deductions first.
    let m = monthStart(b.booksFrom);
    const last = monthStart(to > ds.today ? ds.today : to);
    const all: TdsMonth[] = [];
    while (m <= last) {
      let deducted = 0;
      let deposited = 0;
      for (const v of b.vouchersIn(m, monthEnd(m))) {
        if (!b.postsToAccounts(v)) continue;
        const pay = b.baseOf(v) === 'Payment';
        for (const e of v.data.ledgerEntries) {
          if (!c.tds.has(e.ledgerId)) continue;
          if (pay && e.amount > 0) deposited += e.amount;
          else deducted -= e.amount;
        }
      }
      all.push({
        from: m,
        to: monthEnd(m),
        deducted: round2(deducted),
        deposited: round2(deposited),
        pending: round2(deducted),
        due: paymentDueDate('TDS', m),
        late: false,
        interestIfPaidToday: 0,
      });
      m = shiftMonths(m, 1);
    }
    let pool = all.reduce((s, x) => s + x.deposited, 0);
    for (const x of all) {
      const use = Math.min(pool, Math.max(0, x.deducted));
      x.pending = round2(Math.max(0, x.deducted) - use);
      pool -= use;
      x.late = x.pending > 0.5 && x.due < ds.today;
      x.interestIfPaidToday = x.late ? statInterest(x.pending, 1.5, interestMonths(x.from, ds.today)) : 0;
    }
    for (const x of all) if (x.from >= monthStart(from) && x.from <= last) months.push(x);
    return months;
  });
}

/** TDS/TCS ledgers' balance now: + you owe the government. */
export function tdsBalance(ds: Dataset, date: ISODate): number {
  return cached(ds, `tdsbal|${date}`, () => {
    let t = 0;
    for (const id of classify(ds.books).tds) t += ds.books.ledgerBalance(id, date);
    return round2(-t);
  });
}

export interface TaxDue {
  kind: 'gstr1' | 'gstr3b' | 'tds';
  what: string;
  /** First day of the month the tax / return is for. */
  month: ISODate;
  /** Tax to pay (0 for GSTR-1, a return with no payment). */
  amount: number;
  due: ISODate;
  /** Days left (negative: late). */
  daysLeft: number;
  filed: boolean;
}

/**
 * What tax is due next: last month's GSTR-1 (11th) and GSTR-3B with its GST (20th) unless marked filed,
 * this month's GST so far, and TDS deducted and not yet deposited (7th of the next month; 30 April for March).
 */
export function taxDue(ds: Dataset): TaxDue[] {
  return cached(ds, 'taxdue', () => {
    const today = ds.today;
    const out: TaxDue[] = [];
    const days = (d: ISODate) => Math.round((Date.parse(d) - Date.parse(today)) / 86400000);
    const MONTHS = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const monthName = (d: ISODate) => MONTHS[Number(d.slice(5, 7)) - 1];
    for (const mFrom of [shiftMonths(monthStart(today), -1), monthStart(today)]) {
      const g = gstMonth(ds, mFrom);
      if (g.output === 0 && g.input === 0) continue;
      const current = mFrom === monthStart(today);
      if (!current && (!g.gstr1Filed || g.gstr1Due >= today)) {
        out.push({
          kind: 'gstr1',
          what: `GSTR-1 (sales return) for ${monthName(mFrom)}`,
          month: mFrom,
          amount: 0,
          due: g.gstr1Due,
          daysLeft: days(g.gstr1Due),
          filed: Boolean(g.gstr1Filed),
        });
      }
      out.push({
        kind: 'gstr3b',
        what: `GST for ${monthName(mFrom)}${current ? ' (so far)' : ''}`,
        month: mFrom,
        amount: Math.max(0, g.net),
        due: g.gstr3bDue,
        daysLeft: days(g.gstr3bDue),
        filed: Boolean(g.gstr3bFiled),
      });
    }
    for (const t of tdsMonths(ds, shiftMonths(monthStart(today), -3), today)) {
      if (t.pending <= 0.5) continue;
      out.push({
        kind: 'tds',
        what: `TDS deducted in ${monthName(t.from)}`,
        month: t.from,
        amount: t.pending,
        due: t.due,
        daysLeft: days(t.due),
        filed: false,
      });
    }
    return out;
  });
}
