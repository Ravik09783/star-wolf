/**
 * Small helpers shared by the red-flag rules (lib/insights/flags/rules/*). Pure.
 */
import type { Books } from '@/lib/tally/engine/books';
import type { Kind, TallyRecord, VoucherBase } from '@/lib/tally/types';
import { personName } from '../dataset';
import { ist } from '../format';
import { createdInfo } from '../history';
import { BILL_BASES, classify, partyOf } from '../ledgers';
import type { Dataset, HistoryRow } from '../types';
import type { FlagContext } from './types';

type V = TallyRecord<'voucher'>;

/** Default fingerprint: the saved version (seq) of every linked record. */
export function fingerprintOf(ds: Dataset, recordIds: readonly string[]): string {
  return recordIds.map((id) => `${id.slice(0, 8)}@${ds.meta.get(id)?.seq ?? 0}`).join(',');
}

/** When a record was first saved and by whom (history; null when unknown). */
export function entryOf(ds: Dataset, recordId: string): { at: string | null; by: string | null } {
  const c = createdInfo(ds, recordId);
  return { at: c.at, by: c.by };
}

/** Cash lines of a voucher (+ in / − out). */
export function cashLines(ctx: FlagContext, v: V): { ledgerId: string; amount: number }[] {
  const c = classify(ctx.books);
  return v.data.ledgerEntries
    .filter((e) => c.cash.has(e.ledgerId))
    .map((e) => ({ ledgerId: e.ledgerId, amount: e.amount }));
}

/** The "other side" of a cash/bank voucher: the party if any, else the biggest non cash/bank line. */
export function counterpartyOf(ctx: FlagContext, v: V): string | null {
  const p = partyOf(ctx.books, v);
  if (p) return p;
  const c = classify(ctx.books);
  const lines = v.data.ledgerEntries
    .filter((e) => !c.money.has(e.ledgerId))
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  return lines[0]?.ledgerId ?? null;
}

/** Group items by a key. */
export function groupBy<T>(items: readonly T[], key: (t: T) => string): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const it of items) {
    const k = key(it);
    const l = m.get(k);
    if (l) l.push(it);
    else m.set(k, [it]);
  }
  return m;
}

/** Whole days between two ISO dates (b − a). */
export function daysBetweenDates(a: string, b: string): number {
  return Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86400000);
}

/* ------------------------------------------------------------ more helpers --- */

/** India-time date of a timestamp. */
export function istDate(ts: string): string {
  return ist(ts).date;
}

/** History rows saved inside the context's period (India time), optionally of some kinds only. */
export function historyIn(ctx: FlagContext, kinds?: readonly Kind[]): HistoryRow[] {
  const set = kinds ? new Set<Kind>(kinds) : null;
  return ctx.ds.history.filter((h) => {
    if (set && !set.has(h.kind)) return false;
    const d = istDate(h.changedAt);
    return d >= ctx.from && d <= ctx.to;
  });
}

/** The content a history row is about: its new data, else its old data (deletes). */
export function dataOf(h: HistoryRow): Record<string, unknown> | null {
  if (h.data && Object.keys(h.data).length) return h.data;
  if (h.oldData && Object.keys(h.oldData).length) return h.oldData;
  return null;
}

/** Base voucher type of raw voucher data (from its voucherTypeId). */
export function baseOfData(
  books: Books,
  data: Record<string, unknown> | null | undefined,
): VoucherBase | null {
  if (!data) return null;
  return books.voucherTypes.get(String(data.voucherTypeId))?.data.base ?? null;
}

/** Money that left cash/bank in a voucher (0 for a contra between own accounts). */
export function moneyOut(books: Books, v: V): number {
  if (books.baseOf(v) === 'Contra') return 0;
  const c = classify(books);
  let out = 0;
  for (const e of v.data.ledgerEntries) if (c.money.has(e.ledgerId) && e.amount < 0) out -= e.amount;
  return round2(out);
}

/** Money that came into cash/bank in a voucher (0 for a contra). */
export function moneyIn(books: Books, v: V): number {
  if (books.baseOf(v) === 'Contra') return 0;
  const c = classify(books);
  let inn = 0;
  for (const e of v.data.ledgerEntries) if (c.money.has(e.ledgerId) && e.amount > 0) inn += e.amount;
  return round2(inn);
}

export interface PaymentRow {
  v: V;
  /** Who was paid (party, else the biggest debit line). */
  to: string;
  amount: number;
  /** Paid in cash (some cash line). */
  cash: boolean;
}

/** Payments (money out of cash/bank, not contras) among `vouchers`. */
export function paymentsOf(ctx: FlagContext, vouchers: readonly V[]): PaymentRow[] {
  const c = classify(ctx.books);
  const out: PaymentRow[] = [];
  for (const v of vouchers) {
    const amount = moneyOut(ctx.books, v);
    if (amount <= 0) continue;
    const to = counterpartyOf(ctx, v);
    if (!to) continue;
    out.push({
      v,
      to,
      amount,
      cash: v.data.ledgerEntries.some((e) => c.cash.has(e.ledgerId) && e.amount < 0),
    });
  }
  return out;
}

/** Vouchers that count in the books, all dates (not only the period). */
export function countedVouchers(ctx: FlagContext): V[] {
  return ctx.books.vouchers.filter((v) => ctx.books.postsToAccounts(v));
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** "Ramesh Kumar" (or "someone" when unknown). */
export function who(ds: Dataset, id: string | null | undefined): string {
  return id ? personName(ds, id) : 'someone';
}

export function isBillBase(base: VoucherBase | null): boolean {
  return Boolean(base && BILL_BASES.has(base));
}
