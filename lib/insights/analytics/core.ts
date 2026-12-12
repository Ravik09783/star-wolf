/**
 * Shared, pure computations over a Dataset (memoised per Dataset). Every accounting number comes from the
 * Tally engine (Books, statements, bills), so the insights pages always agree with Tally:
 *
 *   figures        sales / purchases / expenses / profit for any period (= the P&L's group lines)
 *   moneyAccounts  cash and bank accounts with balances
 *   receivables / payables   party balances, overdue part and ageing from bill-wise details
 *
 * Used by lib/insights/views/* (BUILDERS-1 and BUILDERS-2).
 */
import { pendingBills } from '@/lib/tally/engine/bills';
import { round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { classify } from '../ledgers';
import { daysFrom } from '../periods';
import type { Dataset } from '../types';

/* ---------------------------------------------------------------- memo --- */

const memo = new WeakMap<Dataset, Map<string, unknown>>();

/** Memoise `fn` per Dataset under `key`. */
export function cached<T>(ds: Dataset, key: string, fn: () => T): T {
  let m = memo.get(ds);
  if (!m) {
    m = new Map();
    memo.set(ds, m);
  }
  if (m.has(key)) return m.get(key) as T;
  const v = fn();
  m.set(key, v);
  return v;
}

/* ------------------------------------------------------------- figures --- */

export interface Figures {
  /** Net sales (Sales Accounts group, after returns). */
  sales: number;
  /** Net purchases (Purchase Accounts group). */
  purchases: number;
  directExpenses: number;
  indirectExpenses: number;
  /** direct + indirect expenses (purchases not included). */
  expenses: number;
  /** Direct + indirect incomes other than sales. */
  otherIncome: number;
  openingStock: number;
  closingStock: number;
  /** Sales − cost of goods sold (opening stock + purchases + direct expenses − closing stock) + direct incomes. */
  grossProfit: number;
  /** The P&L's Nett Profit (negative = loss). */
  netProfit: number;
}

function groupId(ds: Dataset, name: string): string | null {
  return ds.books.groupByName(name)?.id ?? null;
}

/** Signed closing of a group for a period, oriented like the P&L line (+ = the group's natural side). */
function groupAmount(ds: Dataset, name: string, orient: 1 | -1, from: ISODate, to: ISODate): number {
  const id = groupId(ds, name);
  if (!id || !ds.books.ledgersUnder(id).length) return 0;
  return round2(ds.books.groupPeriod(id, from, to).closing * orient);
}

/** Sales, purchases, expenses and profit for a period — the same numbers as Tally's Profit & Loss A/c. */
export function figures(ds: Dataset, from: ISODate, to: ISODate): Figures {
  return cached(ds, `fig|${from}|${to}`, () => {
    if (to < from) {
      return {
        sales: 0,
        purchases: 0,
        directExpenses: 0,
        indirectExpenses: 0,
        expenses: 0,
        otherIncome: 0,
        openingStock: 0,
        closingStock: 0,
        grossProfit: 0,
        netProfit: 0,
      };
    }
    const pl = ds.books.profitAndLoss(from, to);
    const sales = groupAmount(ds, 'Sales Accounts', -1, from, to);
    const purchases = groupAmount(ds, 'Purchase Accounts', 1, from, to);
    const directExpenses = groupAmount(ds, 'Direct Expenses', 1, from, to);
    const indirectExpenses = groupAmount(ds, 'Indirect Expenses', 1, from, to);
    const otherIncome = round2(
      groupAmount(ds, 'Direct Incomes', -1, from, to) + groupAmount(ds, 'Indirect Incomes', -1, from, to),
    );
    return {
      sales,
      purchases,
      directExpenses,
      indirectExpenses,
      expenses: round2(directExpenses + indirectExpenses),
      otherIncome,
      openingStock: pl.openingStock,
      closingStock: pl.closingStock,
      grossProfit: pl.grossProfit,
      netProfit: pl.netProfit,
    };
  });
}

/** Expense ledgers (direct + indirect) with their net spend in a period, biggest first. */
export function expenseHeads(
  ds: Dataset,
  from: ISODate,
  to: ISODate,
): { id: string; name: string; amount: number }[] {
  return cached(ds, `exp|${from}|${to}`, () => {
    const c = classify(ds.books);
    const out: { id: string; name: string; amount: number }[] = [];
    for (const id of [...c.directExpenses, ...c.indirectExpenses]) {
      const p = ds.books.ledgerPeriod(id, from, to);
      const amount = round2(p.debit - p.credit);
      if (Math.abs(amount) < 0.5) continue;
      out.push({ id, name: ds.books.ledgers.get(id)?.data.name ?? '', amount });
    }
    return out.sort((a, b) => b.amount - a.amount);
  });
}

/* --------------------------------------------------------------- money --- */

export interface MoneyAccount {
  id: string;
  name: string;
  kind: 'cash' | 'bank';
  balance: number;
}

/** Cash and bank accounts with their balance on `date` (cash first, then banks by name). */
export function moneyAccounts(ds: Dataset, date: ISODate): MoneyAccount[] {
  return cached(ds, `acc|${date}`, () => {
    const c = classify(ds.books);
    const out: MoneyAccount[] = [];
    for (const id of c.money) {
      const l = ds.books.ledgers.get(id);
      if (!l) continue;
      out.push({
        id,
        name: l.data.name,
        kind: c.cash.has(id) ? 'cash' : 'bank',
        balance: ds.books.ledgerBalance(id, date),
      });
    }
    return out.sort((a, b) =>
      a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'cash' ? -1 : 1,
    );
  });
}

/** Cash + bank on `date` (an overdraft counts negative). */
export function moneyTotal(ds: Dataset, date: ISODate): number {
  return round2(moneyAccounts(ds, date).reduce((s, a) => s + a.balance, 0));
}

/* ------------------------------------------------------------- parties --- */

export type AgeBucket = '0-30' | '31-60' | '61-90' | '90+';
export const AGE_BUCKETS: AgeBucket[] = ['0-30', '31-60', '61-90', '90+'];
export const AGE_LABELS: Record<AgeBucket, string> = {
  '0-30': 'Up to 30 days',
  '31-60': '31–60 days',
  '61-90': '61–90 days',
  '90+': 'Over 90 days',
};

export function ageBucket(days: number): AgeBucket {
  if (days <= 30) return '0-30';
  if (days <= 60) return '31-60';
  if (days <= 90) return '61-90';
  return '90+';
}

export interface PendingBillInfo {
  name: string;
  date: ISODate;
  dueDate: ISODate | null;
  /** Amount still to be paid (always positive). */
  amount: number;
  voucherId: string | null;
  /** Days past the due date (0 when not due yet or no due date). */
  overdueDays: number;
  /** Days since the bill date. */
  ageDays: number;
}

export interface PartyPosition {
  id: string;
  name: string;
  /** What they owe you (customers) / what you owe them (suppliers); negative = an advance the other way. */
  balance: number;
  /** Part of the balance that is past its due date. */
  overdue: number;
  /** Most days any pending bill is late. */
  maxOverdueDays: number;
  /** Pending bills, oldest first. */
  bills: PendingBillInfo[];
  /** Pending amount by age of the bill (days since the bill date). */
  ageing: Record<AgeBucket, number>;
  creditLimit: number | null;
}

function positionsOf(ds: Dataset, ids: Iterable<string>, sign: 1 | -1, asOf: ISODate): PartyPosition[] {
  const out: PartyPosition[] = [];
  for (const id of ids) {
    const l = ds.books.ledgers.get(id);
    if (!l) continue;
    const balance = round2(ds.books.ledgerBalance(id, asOf) * sign);
    const bills: PendingBillInfo[] = [];
    const ageing: Record<AgeBucket, number> = { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 };
    let overdue = 0;
    let maxOverdueDays = 0;
    if (l.data.billWise) {
      for (const b of pendingBills(ds.books, id, asOf)) {
        const amount = round2(b.amount * sign);
        if (amount <= 0.5) continue;
        const overdueDays = b.dueDate && b.dueDate < asOf ? daysFrom(b.dueDate, asOf) : 0;
        const ageDays = Math.max(0, daysFrom(b.date, asOf));
        bills.push({
          name: b.name,
          date: b.date,
          dueDate: b.dueDate,
          amount,
          voucherId: b.voucherId,
          overdueDays,
          ageDays,
        });
        if (overdueDays > 0) overdue += amount;
        maxOverdueDays = Math.max(maxOverdueDays, overdueDays);
        ageing[ageBucket(ageDays)] += amount;
      }
    }
    if (Math.abs(balance) < 0.5 && !bills.length) continue;
    // Bills can add up to more than the balance (on-account money not matched to bills): cap the overdue part.
    const cap = Math.max(0, balance);
    out.push({
      id,
      name: l.data.name,
      balance,
      overdue: round2(Math.min(overdue, cap)),
      maxOverdueDays,
      bills,
      ageing: {
        '0-30': round2(ageing['0-30']),
        '31-60': round2(ageing['31-60']),
        '61-90': round2(ageing['61-90']),
        '90+': round2(ageing['90+']),
      },
      creditLimit: l.data.creditLimit ?? null,
    });
  }
  return out.sort((a, b) => b.balance - a.balance);
}

/** Customers with what they owe on `asOf` (Sundry Debtors). */
export function receivables(ds: Dataset, asOf: ISODate): PartyPosition[] {
  return cached(ds, `rec|${asOf}`, () => positionsOf(ds, classify(ds.books).customers, 1, asOf));
}

/** Suppliers with what you owe them on `asOf` (Sundry Creditors). */
export function payables(ds: Dataset, asOf: ISODate): PartyPosition[] {
  return cached(ds, `pay|${asOf}`, () => positionsOf(ds, classify(ds.books).suppliers, -1, asOf));
}

export interface PartyTotals {
  total: number;
  overdue: number;
  parties: number;
  overdueParties: number;
}

export function totalsOf(list: readonly PartyPosition[]): PartyTotals {
  let total = 0;
  let overdue = 0;
  let overdueParties = 0;
  let parties = 0;
  for (const p of list) {
    if (p.balance > 0) {
      total += p.balance;
      parties++;
    }
    if (p.overdue > 0) {
      overdue += p.overdue;
      overdueParties++;
    }
  }
  return { total: round2(total), overdue: round2(overdue), parties, overdueParties };
}

/** Σ positive customer balances on a date (cheap: no bill-wise work). */
export function receivableTotal(ds: Dataset, date: ISODate): number {
  return cached(ds, `rt|${date}`, () => {
    let t = 0;
    for (const id of classify(ds.books).customers) {
      const b = ds.books.ledgerBalance(id, date);
      if (b > 0) t += b;
    }
    return round2(t);
  });
}

/** Σ what you owe suppliers on a date (cheap). */
export function payableTotal(ds: Dataset, date: ISODate): number {
  return cached(ds, `pt|${date}`, () => {
    let t = 0;
    for (const id of classify(ds.books).suppliers) {
      const b = -ds.books.ledgerBalance(id, date);
      if (b > 0) t += b;
    }
    return round2(t);
  });
}
