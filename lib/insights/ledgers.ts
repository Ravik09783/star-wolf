/**
 * What each Tally ledger and voucher IS, in the owner's words. Built once per `Books` (WeakMap cache):
 *
 *   cash / bank          money you hold (Cash-in-Hand, Bank Accounts; Bank OD counts as bank too)
 *   customers / suppliers  parties under Sundry Debtors / Sundry Creditors
 *   capital, loansTaken, loansGiven, gst, tds, suspense, fixedAssets, expenses, incomes …
 *
 * and how one cash/bank movement is grouped on the Money page ("where money came from / went").
 */
import { round2 } from '@/lib/tally/format';
import type { Books } from '@/lib/tally/engine/books';
import type { TallyRecord, VoucherBase } from '@/lib/tally/types';

type V = TallyRecord<'voucher'>;

export interface LedgerClass {
  cash: Set<string>;
  bank: Set<string>;
  /** cash ∪ bank */
  money: Set<string>;
  customers: Set<string>;
  suppliers: Set<string>;
  capital: Set<string>;
  loansTaken: Set<string>;
  loansGiven: Set<string>;
  gst: Set<string>;
  tds: Set<string>;
  /** Duties & Taxes ledgers that are neither GST nor TDS/TCS (PF, ESI, PT, other taxes). */
  otherTax: Set<string>;
  suspense: Set<string>;
  fixedAssets: Set<string>;
  sales: Set<string>;
  purchases: Set<string>;
  directExpenses: Set<string>;
  indirectExpenses: Set<string>;
  incomes: Set<string>;
  salary: Set<string>;
  rent: Set<string>;
  drawings: Set<string>;
  discount: Set<string>;
  roundOff: Set<string>;
  /** Stock written off / shortage / damage expense ledgers (by name). */
  writeOff: Set<string>;
}

const cache = new WeakMap<Books, LedgerClass>();

const SALARY_RE = /salar|wage|stipend|bonus|payroll|remunerat|ex[- ]?gratia/i;
const RENT_RE = /\brent\b|lease|godown rent|shop rent/i;
const DRAWINGS_RE = /drawing|withdrawal by (owner|partner|proprietor)|personal/i;
const DISCOUNT_RE = /discount/i;
const WRITE_OFF_RE = /writ(e|ten)[ -]?off|bad debt|shortage|damage|wastage|obsolete|loss of stock/i;

export function classify(books: Books): LedgerClass {
  const hit = cache.get(books);
  if (hit) return hit;
  const c: LedgerClass = {
    cash: new Set(),
    bank: new Set(),
    money: new Set(),
    customers: new Set(),
    suppliers: new Set(),
    capital: new Set(),
    loansTaken: new Set(),
    loansGiven: new Set(),
    gst: new Set(),
    tds: new Set(),
    otherTax: new Set(),
    suspense: new Set(),
    fixedAssets: new Set(),
    sales: new Set(),
    purchases: new Set(),
    directExpenses: new Set(),
    indirectExpenses: new Set(),
    incomes: new Set(),
    salary: new Set(),
    rent: new Set(),
    drawings: new Set(),
    discount: new Set(),
    roundOff: new Set(),
    writeOff: new Set(),
  };
  for (const l of books.ledgers.values()) {
    const id = l.id;
    const g = l.data.groupId;
    const name = l.data.name;
    const under = (n: string) => books.isUnder(g, n);
    if (l.data.special === 'cash' || under('Cash-in-Hand')) c.cash.add(id);
    else if (under('Bank Accounts') || under('Bank OD A/c')) c.bank.add(id);
    else if (under('Sundry Debtors')) c.customers.add(id);
    else if (under('Sundry Creditors')) c.suppliers.add(id);
    else if (under('Capital Account')) {
      c.capital.add(id);
      if (DRAWINGS_RE.test(name)) c.drawings.add(id);
    } else if (under('Loans (Liability)')) c.loansTaken.add(id);
    else if (under('Loans & Advances (Asset)')) c.loansGiven.add(id);
    else if (under('Duties & Taxes')) {
      if (l.data.taxType === 'gst' || /\b(c|s|i|u)gst\b|\bgst\b|cess/i.test(name)) c.gst.add(id);
      else if (l.data.taxType === 'tds' || l.data.taxType === 'tcs' || /\bt[dc]s\b/i.test(name))
        c.tds.add(id);
      else c.otherTax.add(id);
    } else if (under('Suspense A/c')) c.suspense.add(id);
    else if (under('Fixed Assets')) c.fixedAssets.add(id);
    else if (under('Sales Accounts')) c.sales.add(id);
    else if (under('Purchase Accounts')) c.purchases.add(id);
    else if (under('Direct Expenses')) c.directExpenses.add(id);
    else if (under('Indirect Expenses')) c.indirectExpenses.add(id);
    else if (under('Direct Incomes') || under('Indirect Incomes')) c.incomes.add(id);
    if (c.directExpenses.has(id) || c.indirectExpenses.has(id) || c.loansGiven.has(id)) {
      if (SALARY_RE.test(name)) c.salary.add(id);
      if (RENT_RE.test(name)) c.rent.add(id);
    }
    if (DISCOUNT_RE.test(name) || l.data.ledgerKind === 'discount') c.discount.add(id);
    if (l.data.ledgerKind === 'round-off' || /round(ing)?[ -]?off/i.test(name)) c.roundOff.add(id);
    if (WRITE_OFF_RE.test(name) && !c.customers.has(id) && !c.suppliers.has(id)) c.writeOff.add(id);
  }
  for (const id of c.cash) c.money.add(id);
  for (const id of c.bank) c.money.add(id);
  cache.set(books, c);
  return c;
}

export function ledgerName(books: Books, id: string | null | undefined): string {
  if (!id) return '';
  return books.ledgers.get(id)?.data.name ?? 'a deleted ledger';
}

export function isParty(books: Books, id: string | null | undefined): boolean {
  if (!id) return false;
  const c = classify(books);
  return c.customers.has(id) || c.suppliers.has(id);
}

/** The party (customer / supplier) of a voucher: its party ledger, else the first party line. */
export function partyOf(books: Books, v: V): string | null {
  const c = classify(books);
  const p = v.data.partyLedgerId;
  if (p && (c.customers.has(p) || c.suppliers.has(p))) return p;
  for (const e of v.data.ledgerEntries) {
    if (c.customers.has(e.ledgerId) || c.suppliers.has(e.ledgerId)) return e.ledgerId;
  }
  return p && !c.money.has(p) ? p : null;
}

/* --------------------------------------------------------------- vouchers --- */

/** What a voucher is called in plain words, by its base type. */
export const BASE_WORDS: Record<VoucherBase, string> = {
  Sales: 'Sales bill',
  Purchase: 'Purchase bill',
  'Credit Note': 'Sales return (credit note)',
  'Debit Note': 'Purchase return (debit note)',
  Payment: 'Payment',
  Receipt: 'Receipt',
  Contra: 'Cash/bank transfer',
  Journal: 'Journal entry',
  'Reversing Journal': 'Reversing journal entry',
  Memorandum: 'Memo entry',
  'Stock Journal': 'Stock transfer',
  'Manufacturing Journal': 'Production entry',
  'Physical Stock': 'Stock count',
  'Delivery Note': 'Delivery note',
  'Receipt Note': 'Goods received note',
  'Rejections In': 'Goods returned by customer',
  'Rejections Out': 'Goods returned to supplier',
  'Sales Order': 'Sales order',
  'Purchase Order': 'Purchase order',
  'Material In': 'Material in (job work)',
  'Material Out': 'Material out (job work)',
  'Job Work In Order': 'Job work in order',
  'Job Work Out Order': 'Job work out order',
  Attendance: 'Attendance entry',
  Payroll: 'Salary entry',
};

/** Plain explanation of each voucher type (for the help page and info tips). */
export const BASE_HELP: Partial<Record<VoucherBase, string>> = {
  Sales: 'A bill you gave a customer for goods or services you sold.',
  Purchase: 'A bill a supplier gave you for goods or services you bought.',
  'Credit Note': 'Reduces what a customer owes — usually goods returned or a rate correction.',
  'Debit Note': 'Reduces what you owe a supplier — usually goods you sent back.',
  Payment: 'Money that went out of your cash or bank.',
  Receipt: 'Money that came into your cash or bank.',
  Contra: 'Money moved between your own cash and bank accounts (cash deposit or withdrawal).',
  Journal: 'An adjustment between accounts with no cash or bank involved (for example a write-off).',
  'Physical Stock': 'A stock count: the quantity actually found in the godown.',
  'Stock Journal': 'Stock moved between godowns or turned into other items.',
};

export function baseOf(books: Books, v: V): VoucherBase {
  return books.baseOf(v);
}

/** "Sales bill 45" / "Payment 12" — the voucher's plain name and number. */
export function voucherLabel(books: Books, v: V): string {
  const word = BASE_WORDS[books.baseOf(v)] ?? books.voucherTypeName(v);
  const typeName = books.voucherTypeName(v);
  // A custom voucher type ("Export Sales") keeps its own name in brackets.
  const custom = typeName && typeName !== books.baseOf(v) ? ` (${typeName})` : '';
  return `${word}${v.data.number ? ` ${v.data.number}` : ''}${custom}`;
}

/** Is this a bill (sales / purchase invoice or note)? */
export const BILL_BASES: ReadonlySet<VoucherBase> = new Set<VoucherBase>([
  'Sales',
  'Purchase',
  'Credit Note',
  'Debit Note',
]);

/** Voucher counts in the books (not optional, not cancelled, not a future post-dated one). */
export function counts(books: Books, v: V): boolean {
  return books.postsToAccounts(v);
}

/** Net cash/bank movement of a voucher: + money came in, − money went out (contra between own accounts: 0). */
export function moneyMovement(books: Books, v: V): number {
  const c = classify(books);
  let n = 0;
  for (const e of v.data.ledgerEntries) if (c.money.has(e.ledgerId)) n += e.amount;
  return round2(n);
}

/** Money legs of a voucher: each cash/bank line (+Dr = in, −Cr = out). */
export function moneyLegs(books: Books, v: V): { ledgerId: string; amount: number }[] {
  const c = classify(books);
  return v.data.ledgerEntries
    .filter((e) => c.money.has(e.ledgerId) && e.amount !== 0)
    .map((e) => ({ ledgerId: e.ledgerId, amount: e.amount }));
}

/* --------------------------------------------------------- money grouping --- */

export type MoneyInCategory =
  'customers' | 'cash-sales' | 'loans' | 'capital' | 'income' | 'tax-refund' | 'other';
export type MoneyOutCategory =
  | 'suppliers'
  | 'salaries'
  | 'rent'
  | 'taxes'
  | 'drawings'
  | 'loan-repaid'
  | 'loans-given'
  | 'assets'
  | 'expenses'
  | 'other';

export const IN_LABELS: Record<MoneyInCategory, string> = {
  customers: 'Customers paid you',
  'cash-sales': 'Cash / counter sales',
  loans: 'Loans taken',
  capital: 'Owner / partners put in money',
  income: 'Other income (interest, commission…)',
  'tax-refund': 'Tax refunds',
  other: 'Other money in',
};

export const OUT_LABELS: Record<MoneyOutCategory, string> = {
  suppliers: 'Paid to suppliers',
  salaries: 'Salaries and wages',
  rent: 'Rent',
  taxes: 'Taxes paid (GST, TDS…)',
  drawings: 'Owner withdrawals (drawings)',
  'loan-repaid': 'Loans repaid',
  'loans-given': 'Loans and advances given',
  assets: 'Machines and other assets bought',
  expenses: 'Other expenses',
  other: 'Other money out',
};

/**
 * The category of one money movement, from the voucher's other (non cash/bank) lines: the line with the
 * largest amount on the opposite side decides. `amount` > 0 = money in.
 */
export function moneyCategory(
  books: Books,
  v: V,
  amount: number,
): { inCat?: MoneyInCategory; outCat?: MoneyOutCategory; counterId: string | null } {
  const c = classify(books);
  const base = books.baseOf(v);
  const others = v.data.ledgerEntries.filter((e) => !c.money.has(e.ledgerId) && e.amount !== 0);
  // Money in → the counter line is a credit (negative); money out → a debit (positive).
  const side = others.filter((e) => (amount > 0 ? e.amount < 0 : e.amount > 0));
  const pick = (side.length ? side : others).sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))[0];
  const id = pick?.ledgerId ?? null;
  if (amount > 0) {
    let inCat: MoneyInCategory = 'other';
    if (!id) inCat = 'other';
    else if (c.customers.has(id)) inCat = 'customers';
    else if (c.sales.has(id) || base === 'Sales') inCat = 'cash-sales';
    else if (c.loansTaken.has(id)) inCat = 'loans';
    else if (c.capital.has(id)) inCat = 'capital';
    else if (c.incomes.has(id)) inCat = 'income';
    else if (c.gst.has(id) || c.tds.has(id) || c.otherTax.has(id)) inCat = 'tax-refund';
    else if (c.suppliers.has(id)) inCat = 'other';
    return { inCat, counterId: id };
  }
  let outCat: MoneyOutCategory = 'other';
  if (base === 'Payroll' || (id && c.salary.has(id))) outCat = 'salaries';
  else if (!id) outCat = 'other';
  else if (c.suppliers.has(id) || c.purchases.has(id) || base === 'Purchase') outCat = 'suppliers';
  else if (c.rent.has(id)) outCat = 'rent';
  else if (c.gst.has(id) || c.tds.has(id) || c.otherTax.has(id)) outCat = 'taxes';
  else if (c.drawings.has(id) || c.capital.has(id)) outCat = 'drawings';
  else if (c.loansTaken.has(id)) outCat = 'loan-repaid';
  else if (c.loansGiven.has(id)) outCat = 'loans-given';
  else if (c.fixedAssets.has(id)) outCat = 'assets';
  else if (c.directExpenses.has(id) || c.indirectExpenses.has(id)) outCat = 'expenses';
  else if (c.customers.has(id)) outCat = 'other';
  return { outCat, counterId: id };
}

/** Payment mode of a cash/bank leg: cash, UPI, cheque, bank transfer (from the line's transaction type). */
export type PaymentMode = 'cash' | 'upi' | 'cheque' | 'bank';
export const MODE_LABELS: Record<PaymentMode, string> = {
  cash: 'Cash',
  upi: 'UPI',
  cheque: 'Cheque',
  bank: 'Bank transfer / card',
};

export function paymentMode(books: Books, v: V, ledgerId: string): PaymentMode {
  const c = classify(books);
  if (c.cash.has(ledgerId)) return 'cash';
  const e = v.data.ledgerEntries.find((x) => x.ledgerId === ledgerId);
  const text = `${v.data.narration ?? ''} ${e?.narration ?? ''} ${e?.instrumentNo ?? ''}`;
  if (
    /\bupi\b|gpay|google pay|phonepe|paytm|bhim/i.test(text) ||
    v.data.pos?.payments?.some((p) => p.mode === 'upi')
  )
    return 'upi';
  if (e?.transactionType === 'cheque' || (e?.instrumentNo && !e.transactionType)) return 'cheque';
  return 'bank';
}
