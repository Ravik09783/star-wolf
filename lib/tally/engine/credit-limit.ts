/**
 * Credit limits of Sundry Debtors (TallyPrime: ledger "Credit Limit").
 *
 * A party with a credit limit may not owe more than the limit: a voucher that
 * raises the party's Dr balance above it is stopped on Accept ("Credit limit
 * exceeded"), unless F12 "Allow saving vouchers beyond credit limit" is on, in
 * which case the user is asked. Vouchers that lower the balance (receipts,
 * credit notes) are never stopped, even when the party is still over the limit.
 *
 * Balances are taken as on the voucher date, like the closing balance shown in
 * the voucher; when a voucher is altered, its old version is left out first.
 */
import { round2 } from '../format';
import type { ISODate, TallyRecord, Voucher } from '../types';
import { ACCOUNTING_BASES, type Books } from './books';

/** The party's credit limit (₹), or 0 when it has none. Only Sundry Debtors have one. */
export function creditLimitOf(books: Books, ledgerId: string): number {
  const l = books.ledgers.get(ledgerId);
  const limit = l?.data.creditLimit ?? 0;
  if (!(limit > 0)) return 0;
  return books.ledgerUnder(ledgerId, 'Sundry Debtors') ? round2(limit) : 0;
}

export interface CreditBreach {
  ledgerId: string;
  name: string;
  limit: number;
  /** Balance (+Dr / −Cr) as on the voucher date without this voucher. */
  balance: number;
  /** What this voucher adds to the party (+Dr). */
  amount: number;
  /** Balance after this voucher. */
  newBalance: number;
  /** newBalance − limit. */
  exceededBy: number;
}

/** Sum of a voucher's entries for one ledger (+Dr / −Cr). */
function entriesOf(v: Voucher, ledgerId: string): number {
  let t = 0;
  for (const e of v.ledgerEntries) if (e.ledgerId === ledgerId) t += e.amount;
  return round2(t);
}

/**
 * Parties this voucher would take past their credit limit (empty: fine).
 * `previous` is the saved version of the voucher being altered.
 */
export function creditLimitBreaches(
  books: Books,
  voucher: Voucher,
  previous?: TallyRecord<'voucher'>,
): CreditBreach[] {
  const base = books.voucherTypes.get(voucher.voucherTypeId)?.data.base;
  if (!base || !ACCOUNTING_BASES.has(base) || voucher.isOptional || voucher.isCancelled) return [];
  const prev = previous && books.postsToAccounts(previous) ? previous.data : null;
  const out: CreditBreach[] = [];
  const seen = new Set<string>();
  for (const e of voucher.ledgerEntries) {
    if (seen.has(e.ledgerId)) continue;
    seen.add(e.ledgerId);
    const limit = creditLimitOf(books, e.ledgerId);
    if (!limit) continue;
    const amount = entriesOf(voucher, e.ledgerId);
    const before = prev ? entriesOf(prev, e.ledgerId) : 0;
    // Only a voucher that raises what the party owes can be stopped.
    if (round2(amount - before) <= 0) continue;
    const posted = prev && prev.date <= voucher.date ? before : 0;
    const balance = round2(books.ledgerBalance(e.ledgerId, voucher.date) - posted);
    const newBalance = round2(balance + amount);
    if (newBalance <= limit + 0.005) continue;
    out.push({
      ledgerId: e.ledgerId,
      name: books.ledgers.get(e.ledgerId)?.data.name ?? '',
      limit,
      balance,
      amount,
      newBalance,
      exceededBy: round2(newBalance - limit),
    });
  }
  return out;
}

/* ----------------------------------------------------------------- report */

export interface CreditLimitRow {
  ledgerId: string;
  name: string;
  groupName: string;
  limit: number;
  /** Closing balance as on `asOf` (+Dr / −Cr). */
  balance: number;
  /** Limit − Dr balance (negative when exceeded). */
  available: number;
  exceeded: boolean;
  creditDays?: number;
}

/**
 * Credit Limit report: every Sundry Debtor with a credit limit, its balance as on
 * `asOf`, what is still available and whether the limit is exceeded. `all` adds
 * the debtors without a limit (limit 0, never exceeded).
 */
export function creditLimitRows(books: Books, asOf: ISODate, opts: { all?: boolean } = {}): CreditLimitRow[] {
  const debtors = books.groupByName('Sundry Debtors');
  if (!debtors) return [];
  const out: CreditLimitRow[] = [];
  for (const id of books.ledgersUnder(debtors.id)) {
    const l = books.ledgers.get(id);
    if (!l) continue;
    const limit = creditLimitOf(books, id);
    if (!limit && !opts.all) continue;
    const balance = books.ledgerBalance(id, asOf);
    const used = Math.max(balance, 0);
    out.push({
      ledgerId: id,
      name: l.data.name,
      groupName: books.groups.get(l.data.groupId ?? '')?.data.name ?? '',
      limit,
      balance,
      available: limit ? round2(limit - used) : 0,
      exceeded: limit > 0 && used > limit + 0.005,
      creditDays: l.data.creditPeriodDays,
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
