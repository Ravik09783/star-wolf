/**
 * Money in and out of cash and bank, from the books: every cash/bank line of every entry that counts,
 * grouped the owner's way ("where money came from / where it went"), plus the forecast from bill due
 * dates, bank reconciliation status and cheques. Pure; memoised per Dataset.
 */
import { round2 } from '@/lib/tally/format';
import type { ISODate, TallyRecord } from '@/lib/tally/types';
import { addDays } from '@/lib/tally/format';
import {
  IN_LABELS,
  OUT_LABELS,
  classify,
  ledgerName,
  moneyCategory,
  paymentMode,
  type MoneyInCategory,
  type MoneyOutCategory,
  type PaymentMode,
} from '../ledgers';
import { daysFrom } from '../periods';
import type { Dataset } from '../types';
import { cached, moneyTotal, payables, receivables } from './core';

type V = TallyRecord<'voucher'>;

export interface Movement {
  voucherId: string;
  date: ISODate;
  /** Cash / bank ledger the money moved through. */
  accountId: string;
  accountKind: 'cash' | 'bank';
  /** + in / − out. */
  amount: number;
  /** Money moved between your own cash and bank accounts (a contra): not real money in or out. */
  transfer: boolean;
  inCat: MoneyInCategory | null;
  outCat: MoneyOutCategory | null;
  /** The other side (party or ledger), when known. */
  counterId: string | null;
  mode: PaymentMode;
}

export const CATEGORY_LABELS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(IN_LABELS).map(([k, v]) => [`in:${k}`, v])),
  ...Object.fromEntries(Object.entries(OUT_LABELS).map(([k, v]) => [`out:${k}`, v])),
  transfer: 'Moved between your own accounts',
};

/** Every cash/bank movement of entries that count, dated from → to, in date order. */
export function movements(ds: Dataset, from: ISODate, to: ISODate): Movement[] {
  return cached(ds, `mov|${from}|${to}`, () => {
    const b = ds.books;
    const c = classify(b);
    const out: Movement[] = [];
    for (const v of b.vouchersIn(from, to)) {
      if (!b.postsToAccounts(v)) continue;
      const legs = v.data.ledgerEntries.filter((e) => c.money.has(e.ledgerId) && Math.abs(e.amount) > 0.004);
      if (!legs.length) continue;
      const transfer = legs.length === v.data.ledgerEntries.filter((e) => Math.abs(e.amount) > 0.004).length;
      for (const e of legs) {
        const cat = transfer ? { counterId: null } : moneyCategory(b, v, e.amount);
        out.push({
          voucherId: v.id,
          date: v.data.date,
          accountId: e.ledgerId,
          accountKind: c.cash.has(e.ledgerId) ? 'cash' : 'bank',
          amount: round2(e.amount),
          transfer,
          inCat: !transfer && e.amount > 0 ? ((cat as { inCat?: MoneyInCategory }).inCat ?? 'other') : null,
          outCat:
            !transfer && e.amount < 0 ? ((cat as { outCat?: MoneyOutCategory }).outCat ?? 'other') : null,
          counterId: cat.counterId ?? null,
          mode: paymentMode(b, v, e.ledgerId),
        });
      }
    }
    return out;
  });
}

export function categoryKey(m: Movement): string {
  if (m.transfer) return 'transfer';
  return m.amount > 0 ? `in:${m.inCat}` : `out:${m.outCat}`;
}

export interface Totals {
  in: number;
  out: number;
  net: number;
}

export function totalsOfMovements(list: readonly Movement[]): Totals {
  let inn = 0;
  let out = 0;
  for (const m of list) {
    if (m.transfer) continue;
    if (m.amount > 0) inn += m.amount;
    else out -= m.amount;
  }
  return { in: round2(inn), out: round2(out), net: round2(inn - out) };
}

/* ------------------------------------------------------------ forecast --- */

export interface ForecastBucket {
  key: 'overdue' | '0-30' | '31-60' | '61-90';
  label: string;
  from: ISODate | null;
  to: ISODate;
  /** Customer bills falling due (money expected in). */
  receipts: number;
  /** Supplier bills falling due (money to pay out). */
  payments: number;
  /** Cash + bank at the end of the bucket if everything due is received and paid. */
  projected: number;
}

/** 30/60/90-day forecast from bill due dates (bills without a due date count from their bill date). */
export function forecast(ds: Dataset): {
  start: number;
  buckets: ForecastBucket[];
  weekly: { date: ISODate; balance: number }[];
} {
  return cached(ds, 'forecast', () => {
    const today = ds.today;
    const start = moneyTotal(ds, today);
    const buckets: ForecastBucket[] = [
      {
        key: 'overdue',
        label: 'Already late',
        from: null,
        to: addDays(today, -1),
        receipts: 0,
        payments: 0,
        projected: 0,
      },
      {
        key: '0-30',
        label: 'Next 30 days',
        from: today,
        to: addDays(today, 30),
        receipts: 0,
        payments: 0,
        projected: 0,
      },
      {
        key: '31-60',
        label: '31–60 days',
        from: addDays(today, 31),
        to: addDays(today, 60),
        receipts: 0,
        payments: 0,
        projected: 0,
      },
      {
        key: '61-90',
        label: '61–90 days',
        from: addDays(today, 61),
        to: addDays(today, 90),
        receipts: 0,
        payments: 0,
        projected: 0,
      },
    ];
    const byDay = new Map<ISODate, number>();
    const add = (due: ISODate, amount: number, kind: 'receipts' | 'payments') => {
      const d = due < today ? today : due;
      const bucket = due < today ? buckets[0]! : buckets.find((x) => x.from && due >= x.from && due <= x.to);
      if (!bucket) return;
      bucket[kind] += amount;
      byDay.set(d, (byDay.get(d) ?? 0) + (kind === 'receipts' ? amount : -amount));
    };
    for (const p of receivables(ds, today))
      for (const bill of p.bills) add(bill.dueDate ?? bill.date, bill.amount, 'receipts');
    for (const p of payables(ds, today))
      for (const bill of p.bills) add(bill.dueDate ?? bill.date, bill.amount, 'payments');
    let running = start;
    for (const bkt of buckets) {
      bkt.receipts = round2(bkt.receipts);
      bkt.payments = round2(bkt.payments);
      running = round2(running + bkt.receipts - bkt.payments);
      bkt.projected = running;
    }
    const weekly: { date: ISODate; balance: number }[] = [];
    let bal = start;
    const days = [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
    let i = 0;
    for (let w = 0; w <= 13; w++) {
      const date = addDays(today, w * 7);
      while (i < days.length && days[i]![0] <= date) bal += days[i++]![1];
      weekly.push({ date, balance: round2(bal) });
    }
    return { start, buckets, weekly };
  });
}

/* -------------------------------------------------------- reconciliation --- */

export interface BankRecon {
  id: string;
  name: string;
  balance: number;
  /** Lines not yet ticked as cleared in the bank statement (no bank date). */
  unreconciledCount: number;
  unreconciledIn: number;
  unreconciledOut: number;
  oldestUnreconciled: ISODate | null;
  lastReconciled: ISODate | null;
  /** Days since the oldest unreconciled line. */
  oldestDays: number | null;
}

export function bankRecon(ds: Dataset): BankRecon[] {
  return cached(ds, 'recon', () => {
    const b = ds.books;
    const c = classify(b);
    const out: BankRecon[] = [];
    for (const id of c.bank) {
      let count = 0;
      let inn = 0;
      let outAmt = 0;
      let oldest: ISODate | null = null;
      let last: ISODate | null = null;
      for (const p of b.ledgerPostings(id, undefined, ds.today)) {
        const v = b.voucherById.get(p.voucherId);
        if (!v) continue;
        for (const e of v.data.ledgerEntries) {
          if (e.ledgerId !== id) continue;
          if (e.bankDate) {
            if (!last || e.bankDate > last) last = e.bankDate;
          } else {
            count++;
            if (e.amount > 0) inn += e.amount;
            else outAmt -= e.amount;
            if (!oldest || v.data.date < oldest) oldest = v.data.date;
          }
        }
      }
      out.push({
        id,
        name: ledgerName(b, id),
        balance: b.ledgerBalance(id, ds.today),
        unreconciledCount: count,
        unreconciledIn: round2(inn),
        unreconciledOut: round2(outAmt),
        oldestUnreconciled: oldest,
        lastReconciled: last,
        oldestDays: oldest ? daysFrom(oldest, ds.today) : null,
      });
    }
    return out;
  });
}

/* --------------------------------------------------------------- cheques --- */

export interface ChequeRow {
  voucherId: string;
  date: ISODate;
  accountId: string;
  /** + received / − issued */
  amount: number;
  instrumentNo: string;
  instrumentDate: ISODate | null;
  cleared: ISODate | null;
  postDated: boolean;
  bounced: boolean;
  counterId: string | null;
}

const BOUNCE_RE = /bounce|dishono(u)?r|cheque return|returned unpaid|chq return/i;

export function cheques(ds: Dataset, from: ISODate, to: ISODate): ChequeRow[] {
  return cached(ds, `chq|${from}|${to}`, () => {
    const b = ds.books;
    const c = classify(b);
    const rows: ChequeRow[] = [];
    const byInstrument = new Map<string, ChequeRow[]>();
    for (const v of b.vouchers) {
      if (v.data.date < from || v.data.date > to || v.data.isCancelled || v.data.isOptional) continue;
      for (const e of v.data.ledgerEntries) {
        if (!c.bank.has(e.ledgerId)) continue;
        const isCheque = e.transactionType === 'cheque' || (Boolean(e.instrumentNo) && !e.transactionType);
        if (!isCheque && !v.data.isPostDated) continue;
        const other = v.data.ledgerEntries.find(
          (x) => x.ledgerId !== e.ledgerId && Math.sign(x.amount) !== Math.sign(e.amount),
        );
        const row: ChequeRow = {
          voucherId: v.id,
          date: v.data.date,
          accountId: e.ledgerId,
          amount: round2(e.amount),
          instrumentNo: e.instrumentNo ?? '',
          instrumentDate: e.instrumentDate ?? null,
          cleared: e.bankDate ?? null,
          postDated: Boolean(v.data.isPostDated),
          bounced: BOUNCE_RE.test(`${v.data.narration ?? ''} ${e.narration ?? ''}`),
          counterId: other?.ledgerId ?? null,
        };
        rows.push(row);
        if (row.instrumentNo) {
          const k = `${e.ledgerId}|${row.instrumentNo}`;
          byInstrument.set(k, [...(byInstrument.get(k) ?? []), row]);
        }
      }
    }
    // A cheque entered and then reversed with the same number: both count as bounced.
    for (const list of byInstrument.values()) {
      if (list.length < 2) continue;
      const pos = list.filter((r) => r.amount > 0);
      const neg = list.filter((r) => r.amount < 0);
      for (const p of pos) {
        const match = neg.find((n) => Math.abs(n.amount + p.amount) < 0.01);
        if (match) {
          p.bounced = true;
          match.bounced = true;
        }
      }
    }
    return rows.sort((a, b2) => (a.date < b2.date ? 1 : a.date > b2.date ? -1 : 0));
  });
}

/** Voucher of a movement (convenience). */
export function voucherOf(ds: Dataset, id: string): V | undefined {
  return ds.books.voucherById.get(id);
}
