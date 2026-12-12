/**
 * Sales and bills (section C): every sales bill with its payment status, customers and who is late,
 * products / categories / months / states, returns, discounts, sales below cost or below the price list,
 * pending sales orders, delivery notes not billed, credit-limit breaches — and a customer statement in
 * plain words. Pure; plain JSON out.
 */
import { pendingBills } from '@/lib/tally/engine/bills';
import { addDays, round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import {
  billCounts,
  billIndex,
  BILL_STATUS_HELP,
  BILL_STATUS_WORDS,
  type BillInfo,
  type BillStatus,
} from '../bills';
import { buildFrame, type FrameVM } from '../frame';
import { day, inr, plural } from '../format';
import { classify, ledgerName } from '../ledgers';
import { pageById, recordHref } from '../pages';
import { daysFrom, lastMonths, monthEnd, monthStart } from '../periods';
import { hrefWith, selfHref, sharedParams } from '../query';
import { voucherSentence } from '../sentences';
import type { Dataset, InsightsQuery } from '../types';
import { capped, matches, personVM, type ChipVM, type FigureVM, type PersonVM, type TabVM } from './parts';

export const SALES_TABS = [
  'invoices',
  'customers',
  'late',
  'products',
  'categories',
  'months',
  'states',
  'returns',
  'discounts',
  'below-cost',
  'orders',
  'delivery-notes',
  'credit-limit',
] as const;
export type SalesTab = (typeof SALES_TABS)[number];

const TAB_LABELS: Record<SalesTab, string> = {
  invoices: 'Bills',
  customers: 'Customers',
  late: 'Late payers',
  products: 'Products',
  categories: 'Categories',
  months: 'Months',
  states: 'States',
  returns: 'Returns',
  discounts: 'Discounts',
  'below-cost': 'Below cost',
  orders: 'Pending orders',
  'delivery-notes': 'Not billed yet',
  'credit-limit': 'Credit limit',
};

const TAB_INFO: Record<SalesTab, string> = {
  invoices: 'Every sales bill in the period, with how much is paid.',
  customers: 'What each customer owes you now, and how old it is.',
  late: 'Customers whose bills are past their due date.',
  products: 'How much of each item you sold.',
  categories: 'Sales by stock group and category.',
  months: 'Sales, returns and money received month by month.',
  states: 'Sales by the state the customer is in.',
  returns: 'Goods returned by customers and price corrections (credit notes).',
  discounts: 'Discounts given on bills.',
  'below-cost': 'Items sold for less than they cost you (or below your price list).',
  orders: 'Customer orders not yet fully delivered or billed.',
  'delivery-notes': 'Goods sent with a delivery note but not billed yet.',
  'credit-limit': 'Customers who owe more than the credit limit you set.',
};

/* ------------------------------------------------------------- row VMs --- */

export interface BillRowVM {
  id: string;
  href: string;
  printHref: string;
  kindWord: string;
  number: string;
  reference: string | null;
  date: ISODate;
  party: string;
  partyHref: string | null;
  items: number;
  taxable: number;
  gst: number;
  total: number;
  discount: number;
  paid: number;
  pending: number;
  dueDate: ISODate | null;
  overdueDays: number;
  status: BillStatus;
  statusWord: string;
  statusText: string;
  statusInfo: string;
  tone: BillInfo['tone'];
  badges: { label: string; tone: 'bad' | 'warn' | 'neutral' }[];
  madeBy: PersonVM | null;
  madeAt: string | null;
  changedBy: PersonVM | null;
  changedAt: string | null;
  deletedBy: PersonVM | null;
  deletedAt: string | null;
  sentence: string;
}

export function billRowVM(ds: Dataset, q: InsightsQuery, b: BillInfo): BillRowVM {
  const keep = sharedParams(q);
  const badges: BillRowVM['badges'] = [];
  if (b.deleted) badges.push({ label: 'Deleted', tone: 'bad' });
  if (b.cancelled) badges.push({ label: 'Cancelled', tone: 'bad' });
  if (b.altered) badges.push({ label: `Changed ${b.altered}×`, tone: 'warn' });
  if (b.optional) badges.push({ label: 'Optional', tone: 'neutral' });
  const v = ds.books.voucherById.get(b.id);
  return {
    id: b.id,
    href: recordHref(b.id, undefined, keep),
    printHref: recordHref(b.id, 'print', keep),
    kindWord: b.kindWord,
    number: b.number,
    reference: b.reference,
    date: b.date,
    party: b.partyName,
    partyHref: b.partyId ? recordHref(b.partyId, undefined, keep) : null,
    items: b.items,
    taxable: b.taxable,
    gst: b.gst,
    total: b.total,
    discount: b.discount,
    paid: b.paid,
    pending: b.pending,
    dueDate: b.dueDate,
    overdueDays: b.overdueDays,
    status: b.status,
    statusWord: BILL_STATUS_WORDS[b.status],
    statusText: b.statusText,
    statusInfo: BILL_STATUS_HELP[b.status],
    tone: b.tone,
    badges,
    madeBy: b.madeBy || b.madeAt ? personVM(ds, b.madeBy) : null,
    madeAt: b.madeAt,
    changedBy: b.changedAt ? personVM(ds, b.changedBy) : null,
    changedAt: b.changedAt,
    deletedBy: b.deleted ? personVM(ds, b.deletedBy) : null,
    deletedAt: b.deletedAt,
    sentence: v ? voucherSentence(ds, v) : `${b.kindWord} ${b.number} for ${inr(b.total)} (deleted)`,
  };
}

export interface AgeingVM {
  d0_30: number;
  d31_60: number;
  d61_90: number;
  d90: number;
}

export interface PartyRowVM {
  id: string;
  name: string;
  href: string;
  statementHref: string;
  billsHref: string;
  /** What they owe you (customers) / you owe them (suppliers) now; negative = the other way round. */
  balance: number;
  overdue: number;
  /** Oldest overdue bill: days past due. */
  oldestOverdueDays: number;
  ageing: AgeingVM;
  lastPaymentDate: ISODate | null;
  lastPaymentAmount: number | null;
  bills: number;
  billedInPeriod: number;
  creditLimit: number | null;
  overLimit: number;
  state: string;
  phone: string;
  sentence: string;
}

/* --------------------------------------------------------- party helpers --- */

/** Pending bills of a party as at today, ageing by bill date, overdue by due date. */
export function partyAgeing(
  ds: Dataset,
  ledgerId: string,
  sign: 1 | -1,
): { ageing: AgeingVM; overdue: number; oldestOverdueDays: number } {
  const ageing: AgeingVM = { d0_30: 0, d31_60: 0, d61_90: 0, d90: 0 };
  let overdue = 0;
  let oldest = 0;
  for (const pb of pendingBills(ds.books, ledgerId, ds.today)) {
    const amt = round2(pb.amount * sign);
    if (amt <= 0) continue;
    const age = daysFrom(pb.date, ds.today);
    if (age <= 30) ageing.d0_30 += amt;
    else if (age <= 60) ageing.d31_60 += amt;
    else if (age <= 90) ageing.d61_90 += amt;
    else ageing.d90 += amt;
    if (pb.dueDate && pb.dueDate < ds.today) {
      overdue += amt;
      oldest = Math.max(oldest, daysFrom(pb.dueDate, ds.today));
    }
  }
  for (const k of Object.keys(ageing) as (keyof AgeingVM)[]) ageing[k] = round2(ageing[k]);
  return { ageing, overdue: round2(overdue), oldestOverdueDays: oldest };
}

/** Last money movement with a party: customers → a receipt (credit), suppliers → a payment (debit). */
export function lastPayment(
  ds: Dataset,
  ledgerId: string,
  sign: 1 | -1,
): { date: ISODate; amount: number; voucherId: string } | null {
  const c = classify(ds.books);
  const list = ds.books.ledgerPostings(ledgerId, undefined, ds.today);
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i]!;
    // Customer payment = credit to the customer (−); supplier payment = debit to the supplier (+).
    if (Math.sign(p.amount) !== -sign) continue;
    const v = ds.books.voucherById.get(p.voucherId);
    if (!v || !v.data.ledgerEntries.some((e) => c.money.has(e.ledgerId))) continue;
    return { date: p.date, amount: Math.abs(p.amount), voucherId: v.id };
  }
  return null;
}

export function partyRowVM(
  ds: Dataset,
  q: InsightsQuery,
  ledgerId: string,
  side: 'sales' | 'purchase',
  bills: BillInfo[],
): PartyRowVM {
  const sign: 1 | -1 = side === 'sales' ? 1 : -1;
  const l = ds.books.ledgers.get(ledgerId)!;
  const balance = round2(ds.books.ledgerBalance(ledgerId, ds.today) * sign);
  const a = partyAgeing(ds, ledgerId, sign);
  const lp = lastPayment(ds, ledgerId, sign);
  const keep = sharedParams(q);
  const mine = bills.filter((b) => b.partyId === ledgerId && billCounts(b) && !b.note);
  const inPeriod = mine.filter((b) => b.date >= q.period.from && b.date <= q.period.to);
  const limit = l.data.creditLimit && l.data.creditLimit > 0 ? l.data.creditLimit : null;
  const overLimit = limit && balance > limit ? round2(balance - limit) : 0;
  const owes = side === 'sales' ? 'owes you' : 'you owe them';
  const sentence =
    Math.abs(balance) < 0.5
      ? `${l.data.name} owes nothing right now.`
      : balance > 0
        ? `${side === 'sales' ? `${l.data.name} owes you` : `You owe ${l.data.name}`} ${inr(balance)}${a.overdue > 0.5 ? `, of which ${inr(a.overdue)} is overdue (oldest by ${plural(a.oldestOverdueDays, 'day')})` : ''}.`
        : `${l.data.name} has ${inr(-balance)} extra with you (paid in advance) — the opposite of ${owes}.`;
  const pageHref = side === 'sales' ? pageById('sales').href : pageById('purchases').href;
  return {
    id: ledgerId,
    name: l.data.name,
    href: recordHref(ledgerId, undefined, keep),
    statementHref: hrefWith(`${pageById('sales').href}/statement/${ledgerId}`, q),
    billsHref: hrefWith(pageHref, q, { tab: side === 'sales' ? 'invoices' : 'bills', party: ledgerId }),
    balance,
    overdue: a.overdue,
    oldestOverdueDays: a.oldestOverdueDays,
    ageing: a.ageing,
    lastPaymentDate: lp?.date ?? null,
    lastPaymentAmount: lp?.amount ?? null,
    bills: mine.length,
    billedInPeriod: round2(inPeriod.reduce((s, b) => s + b.total, 0)),
    creditLimit: limit,
    overLimit,
    state: l.data.state ?? '',
    phone: l.data.phone ?? '',
    sentence,
  };
}

/* ---------------------------------------------------------- the view model --- */

export interface ProductRowVM {
  id: string;
  name: string;
  href: string;
  category: string;
  group: string;
  qty: number;
  unit: string;
  value: number;
  avgRate: number;
  returnedQty: number;
  returnedValue: number;
  bills: number;
}

export interface GroupRowVM {
  key: string;
  label: string;
  value: number;
  qty: number;
  bills: number;
  href: string | null;
  share: number;
}

export interface MonthRowVM {
  from: ISODate;
  to: ISODate;
  label: string;
  sales: number;
  returns: number;
  net: number;
  received: number;
  bills: number;
  href: string;
}

export interface DiscountRowVM {
  bill: BillRowVM;
  discount: number;
  /** % of the bill before discount. */
  percent: number;
}

export interface BelowRowVM {
  key: string;
  bill: BillRowVM;
  item: string;
  itemHref: string;
  qty: number;
  unit: string;
  rate: number;
  /** Average cost (below-cost) or price-list rate (below-price-level). */
  reference: number;
  kind: 'cost' | 'price-level';
  loss: number;
  sentence: string;
}

export interface OrderRowVM {
  key: string;
  orderId: string;
  orderHref: string;
  number: string;
  date: ISODate;
  party: string;
  partyHref: string | null;
  item: string;
  ordered: number;
  done: number;
  pending: number;
  unit: string;
  dueOn: ISODate | null;
  overdueDays: number;
  value: number;
}

export interface DeliveryRowVM {
  id: string;
  href: string;
  number: string;
  date: ISODate;
  party: string;
  partyHref: string | null;
  items: number;
  value: number;
  days: number;
}

export interface CreditLimitRowVM {
  party: PartyRowVM;
  /** The entry that took the balance over the limit. */
  crossedBy: { label: string; href: string; date: ISODate } | null;
}

export interface SalesVM {
  frame: FrameVM;
  tab: SalesTab;
  tabs: TabVM[];
  summary: FigureVM[];
  sentences: string[];
  invoices?: {
    rows: BillRowVM[];
    chips: ChipVM[];
    total: number;
    truncated: boolean;
    partyFilter: string | null;
  };
  customers?: {
    rows: PartyRowVM[];
    total: number;
    truncated: boolean;
    totals: AgeingVM & { balance: number; overdue: number };
  };
  late?: { rows: PartyRowVM[]; total: number; truncated: boolean };
  products?: { rows: ProductRowVM[]; total: number; truncated: boolean };
  categories?: { byGroup: GroupRowVM[]; byCategory: GroupRowVM[] };
  months?: { rows: MonthRowVM[] };
  states?: { rows: GroupRowVM[] };
  returns?: { rows: BillRowVM[]; total: number; truncated: boolean };
  discounts?: { rows: DiscountRowVM[]; total: number; truncated: boolean };
  belowCost?: { rows: BelowRowVM[]; total: number; truncated: boolean };
  orders?: { rows: OrderRowVM[]; total: number; truncated: boolean };
  deliveryNotes?: { rows: DeliveryRowVM[]; total: number; truncated: boolean };
  creditLimit?: { rows: CreditLimitRowVM[] };
  empty: string;
}

const SALES_PATH = pageById('sales').href;

function inPeriod(q: InsightsQuery, date: ISODate): boolean {
  return date >= q.period.from && date <= q.period.to;
}

/** Money received from customers in a period (receipts and other money-in lines against customers). */
export function receivedFromCustomers(ds: Dataset, from: ISODate, to: ISODate): number {
  const c = classify(ds.books);
  let t = 0;
  for (const v of ds.books.vouchersIn(from, to)) {
    if (!ds.books.postsToAccounts(v)) continue;
    if (!v.data.ledgerEntries.some((e) => c.money.has(e.ledgerId) && e.amount > 0)) continue;
    for (const e of v.data.ledgerEntries) if (c.customers.has(e.ledgerId) && e.amount < 0) t -= e.amount;
  }
  return round2(t);
}

function salesBills(ds: Dataset): BillInfo[] {
  return billIndex(ds).filter((b) => b.side === 'sales');
}

export function invoiceStatusChips(
  q: InsightsQuery,
  path: string,
  rows: BillInfo[],
  current: string | null,
): ChipVM[] {
  const defs: [string, string, (b: BillInfo) => boolean][] = [
    ['all', 'All', () => true],
    ['overdue', 'Overdue', (b) => b.status === 'overdue'],
    ['unpaid', 'Not paid yet', (b) => b.status === 'unpaid'],
    ['part', 'Part paid', (b) => b.status === 'part'],
    ['paid', 'Paid', (b) => b.status === 'paid' || b.status === 'cash'],
    ['altered', 'Changed', (b) => b.altered > 0],
    ['cancelled', 'Cancelled', (b) => b.cancelled],
    ['deleted', 'Deleted', (b) => b.deleted],
  ];
  return defs.map(([id, label, f]) => ({
    id,
    label,
    count: rows.filter(f).length,
    href: selfHref(path, q, { status: id === 'all' ? null : id }),
    active: (current ?? 'all') === id,
  }));
}

export function statusFilter(status: string | null): (b: BillInfo) => boolean {
  switch (status) {
    case 'overdue':
      return (b) => b.status === 'overdue';
    case 'unpaid':
      return (b) => b.status === 'unpaid';
    case 'part':
      return (b) => b.status === 'part';
    case 'paid':
      return (b) => b.status === 'paid' || b.status === 'cash';
    case 'altered':
      return (b) => b.altered > 0;
    case 'cancelled':
      return (b) => b.cancelled;
    case 'deleted':
      return (b) => b.deleted;
    default:
      return () => true;
  }
}

/** Amount search: "45000", "45,000", "₹45,000.50" match amounts within ±1. */
export function amountQuery(q: string): number | null {
  const s = q.replace(/[₹,\s]|rs\.?/gi, '');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

export function billMatches(b: BillInfo, q: string): boolean {
  if (!q) return true;
  const amt = amountQuery(q);
  if (amt !== null && [b.total, b.pending, b.taxable].some((x) => Math.abs(x - amt) <= 1)) return true;
  return matches(q, b.number, b.reference, b.partyName, b.narration, b.kindWord);
}

function customersOf(ds: Dataset): string[] {
  return [...classify(ds.books).customers];
}

export function buildSalesVM(ds: Dataset, q: InsightsQuery): SalesVM {
  const tab: SalesTab = (SALES_TABS as readonly string[]).includes(q.tab ?? '')
    ? (q.tab as SalesTab)
    : 'invoices';
  const all = salesBills(ds);
  const period = all.filter((b) => inPeriod(q, b.date));
  const counted = period.filter(billCounts);
  const sales = counted.filter((b) => !b.note);
  const returns = counted.filter((b) => b.note);
  const billed = round2(sales.reduce((s, b) => s + b.total, 0));
  const returned = round2(returns.reduce((s, b) => s + b.total, 0));
  const discounts = round2(sales.reduce((s, b) => s + b.discount, 0));
  const received = receivedFromCustomers(ds, q.period.from, q.period.to);

  // Customers now.
  const custIds = customersOf(ds);
  const custRows = custIds.map((id) => partyRowVM(ds, q, id, 'sales', all));
  const outstanding = round2(custRows.reduce((s, r) => s + Math.max(0, r.balance), 0));
  const overdue = round2(custRows.reduce((s, r) => s + r.overdue, 0));
  const lateRows = custRows.filter((r) => r.overdue > 0.5).sort((a, b) => b.overdue - a.overdue);
  const limitRows = custRows.filter((r) => r.overLimit > 0.5);
  const ph = q.period.phrase;

  const summary: FigureVM[] = [
    {
      label: 'Billed',
      value: billed,
      unit: 'money',
      href: selfHref(SALES_PATH, q, { tab: 'invoices', status: null }),
      info: 'Total of sales bills (including GST) in the period. Cancelled and deleted bills are not counted.',
      sentence: `${plural(sales.length, 'bill')} worth ${inr(billed)} ${ph}.`,
    },
    {
      label: 'Received from customers',
      value: received,
      unit: 'money',
      href: hrefWith(pageById('money').href, q, { tab: 'in' }),
      info: 'Money customers paid into your cash or bank in the period (for any bill, old or new).',
      tone: 'good',
    },
    {
      label: 'Customers owe you now',
      value: outstanding,
      unit: 'money',
      href: selfHref(SALES_PATH, q, { tab: 'customers' }),
      info: 'Total still to be received from all customers today (not only this period).',
    },
    {
      label: 'Overdue now',
      value: overdue,
      unit: 'money',
      href: selfHref(SALES_PATH, q, { tab: 'late' }),
      info: 'The part of what customers owe that is past its due date.',
      tone: overdue > 0.5 ? 'bad' : 'good',
      sentence: lateRows.length
        ? `${plural(lateRows.length, 'customer')} ${lateRows.length === 1 ? 'is' : 'are'} late.`
        : 'Nobody is late.',
    },
    {
      label: 'Returns',
      value: returned,
      unit: 'money',
      href: selfHref(SALES_PATH, q, { tab: 'returns' }),
      info: 'Goods returned by customers and price corrections (credit notes) in the period.',
    },
    {
      label: 'Discounts given',
      value: discounts,
      unit: 'money',
      href: selfHref(SALES_PATH, q, { tab: 'discounts' }),
      info: 'Discount given on sales bills in the period (item discounts and discount lines).',
    },
  ];

  const sentences: string[] = [];
  sentences.push(
    sales.length
      ? `You billed ${inr(billed)} in ${plural(sales.length, 'bill')} ${ph}.`
      : `No sales bills ${ph}.`,
  );
  if (received > 0.5) sentences.push(`Customers paid you ${inr(received)} ${ph}.`);
  if (lateRows.length) {
    const top = lateRows[0]!;
    sentences.push(
      `${plural(lateRows.length, 'customer')} ${lateRows.length === 1 ? 'is' : 'are'} late with ${inr(overdue)}; the biggest is ${top.name} (${inr(top.overdue)}).`,
    );
  }
  if (returned > 0.5)
    sentences.push(`Customers returned goods or got corrections worth ${inr(returned)} ${ph}.`);
  if (limitRows.length)
    sentences.push(
      `${plural(limitRows.length, 'customer')} owe${limitRows.length === 1 ? 's' : ''} more than the credit limit you set.`,
    );

  const vm: SalesVM = {
    frame: buildFrame(ds, q, 'sales', {
      breadcrumbs: tab === 'invoices' ? [] : [{ label: TAB_LABELS[tab] }],
    }),
    tab,
    tabs: SALES_TABS.map((t) => ({
      id: t,
      label: TAB_LABELS[t],
      count:
        t === 'invoices'
          ? period.length
          : t === 'customers'
            ? custRows.filter((r) => Math.abs(r.balance) > 0.5 || r.bills).length
            : t === 'late'
              ? lateRows.length
              : t === 'returns'
                ? returns.length
                : t === 'discounts'
                  ? sales.filter((b) => b.discount > 0.5).length
                  : t === 'credit-limit'
                    ? limitRows.length
                    : null,
      href: selfHref(SALES_PATH, q, { tab: t === 'invoices' ? null : t, status: null, party: null }),
      active: t === tab,
      info: TAB_INFO[t],
    })),
    summary,
    sentences,
    empty: '',
  };

  switch (tab) {
    case 'invoices': {
      const status = q.params.status ?? null;
      const party = q.params.party ?? null;
      const base = period.filter((b) => (!party || b.partyId === party) && billMatches(b, q.q));
      const rows = base.filter(statusFilter(status));
      const c = capped(rows.map((b) => billRowVM(ds, q, b)));
      vm.invoices = {
        ...c,
        chips: invoiceStatusChips(q, SALES_PATH, base, status),
        partyFilter: party ? ledgerName(ds.books, party) : null,
      };
      vm.empty = `No sales bills ${ph}${status ? ' with this status' : ''}. Bills appear here a few seconds after your accountant saves them in Tally (signed-in cloud mode).`;
      break;
    }
    case 'customers': {
      const rows = custRows
        .filter((r) => Math.abs(r.balance) > 0.5 || r.bills)
        .sort((a, b) => b.balance - a.balance);
      const totals = rows.reduce(
        (t, r) => ({
          d0_30: t.d0_30 + r.ageing.d0_30,
          d31_60: t.d31_60 + r.ageing.d31_60,
          d61_90: t.d61_90 + r.ageing.d61_90,
          d90: t.d90 + r.ageing.d90,
          balance: t.balance + Math.max(0, r.balance),
          overdue: t.overdue + r.overdue,
        }),
        { d0_30: 0, d31_60: 0, d61_90: 0, d90: 0, balance: 0, overdue: 0 },
      );
      for (const k of Object.keys(totals) as (keyof typeof totals)[]) totals[k] = round2(totals[k]);
      vm.customers = { ...capped(rows.filter((r) => matches(q.q, r.name))), totals };
      vm.empty = 'No customers yet. Customers appear when your accountant creates them in Tally.';
      break;
    }
    case 'late':
      vm.late = capped(lateRows.filter((r) => matches(q.q, r.name)));
      vm.empty = 'Good news: no customer is past a due date.';
      break;
    case 'products':
      vm.products = capped(productRows(ds, q, counted));
      vm.empty = `No items sold ${ph}.`;
      break;
    case 'categories':
      vm.categories = categoryRows(ds, q, counted);
      vm.empty = `No items sold ${ph}.`;
      break;
    case 'months':
      vm.months = { rows: monthRows(ds, q, all) };
      break;
    case 'states':
      vm.states = { rows: stateRows(ds, q, sales) };
      vm.empty = `No sales bills ${ph}.`;
      break;
    case 'returns':
      vm.returns = capped(returns.filter((b) => billMatches(b, q.q)).map((b) => billRowVM(ds, q, b)));
      vm.empty = `No returns or credit notes ${ph}.`;
      break;
    case 'discounts': {
      const rows = sales
        .filter((b) => b.discount > 0.5)
        .map((b) => ({
          bill: billRowVM(ds, q, b),
          discount: b.discount,
          percent: round2((b.discount / (b.total + b.discount)) * 100),
        }))
        .sort((a, b) => b.percent - a.percent);
      vm.discounts = capped(rows);
      vm.empty = `No discounts given ${ph}.`;
      break;
    }
    case 'below-cost':
      vm.belowCost = capped(belowRows(ds, q, sales));
      vm.empty = `No item was sold below its cost or price list ${ph}.`;
      break;
    case 'orders':
      vm.orders = capped(pendingOrderRows(ds, q, 'Sales Order'));
      vm.empty = 'No pending customer orders.';
      break;
    case 'delivery-notes':
      vm.deliveryNotes = capped(unbilledDeliveryRows(ds, q));
      vm.empty = 'Every delivery note has been billed.';
      break;
    case 'credit-limit':
      vm.creditLimit = {
        rows: limitRows.map((r) => ({ party: r, crossedBy: crossedBy(ds, q, r.id, r.creditLimit!) })),
      };
      vm.empty = 'No customer is above the credit limit you set (or no limits are set in Tally).';
      break;
  }
  return vm;
}

/* --------------------------------------------------------------- tabs --- */

function productRows(ds: Dataset, q: InsightsQuery, bills: BillInfo[]): ProductRowVM[] {
  const b = ds.books;
  const keep = sharedParams(q);
  const m = new Map<string, ProductRowVM & { billIds: Set<string> }>();
  for (const bill of bills) {
    const v = b.voucherById.get(bill.id);
    if (!v) continue;
    for (const e of v.data.inventoryEntries) {
      const item = b.stockItems.get(e.stockItemId);
      let row = m.get(e.stockItemId);
      if (!row) {
        row = {
          id: e.stockItemId,
          name: item?.data.name ?? 'a deleted item',
          href: recordHref(e.stockItemId, undefined, keep),
          category: item?.data.categoryId
            ? (b.stockCategories.get(item.data.categoryId)?.data.name ?? '')
            : '',
          group: item?.data.groupId ? (b.stockGroups.get(item.data.groupId)?.data.name ?? '') : '',
          qty: 0,
          unit: item?.data.unitId ? b.unitSymbol(item.data.unitId) : '',
          value: 0,
          avgRate: 0,
          returnedQty: 0,
          returnedValue: 0,
          bills: 0,
          billIds: new Set(),
        };
        m.set(e.stockItemId, row);
      }
      if (bill.note) {
        row.returnedQty += e.qty;
        row.returnedValue += e.amount;
      } else {
        row.qty += e.qty;
        row.value += e.amount;
        row.billIds.add(bill.id);
      }
    }
  }
  return [...m.values()]
    .map(({ billIds, ...r }) => ({
      ...r,
      qty: round2(r.qty),
      value: round2(r.value),
      returnedQty: round2(r.returnedQty),
      returnedValue: round2(r.returnedValue),
      avgRate: r.qty ? round2(r.value / r.qty) : 0,
      bills: billIds.size,
    }))
    .filter((r) => matches(q.q, r.name, r.category, r.group))
    .sort((a, b) => b.value - a.value);
}

function categoryRows(
  ds: Dataset,
  q: InsightsQuery,
  bills: BillInfo[],
): { byGroup: GroupRowVM[]; byCategory: GroupRowVM[] } {
  const products = productRows(ds, { ...q, q: '' }, bills);
  const roll = (key: (p: ProductRowVM) => string): GroupRowVM[] => {
    const m = new Map<string, GroupRowVM>();
    for (const p of products) {
      const k = key(p) || 'Not grouped';
      const r = m.get(k) ?? { key: k, label: k, value: 0, qty: 0, bills: 0, href: null, share: 0 };
      r.value += p.value - p.returnedValue;
      r.qty += p.qty - p.returnedQty;
      r.bills += p.bills;
      m.set(k, r);
    }
    const total = [...m.values()].reduce((s, r) => s + r.value, 0) || 1;
    return [...m.values()]
      .map((r) => ({
        ...r,
        value: round2(r.value),
        qty: round2(r.qty),
        share: round2((r.value / total) * 100),
        href: selfHref(SALES_PATH, q, { tab: 'products', q: r.label === 'Not grouped' ? null : r.label }),
      }))
      .sort((a, b) => b.value - a.value);
  };
  return { byGroup: roll((p) => p.group), byCategory: roll((p) => p.category) };
}

function monthRows(ds: Dataset, q: InsightsQuery, all: BillInfo[]): MonthRowVM[] {
  const span = daysFrom(q.period.from, q.period.to);
  let months: { from: ISODate; to: ISODate; label: string }[];
  if (span < 58) months = lastMonths(ds.today, 12);
  else {
    months = [];
    for (let m = monthStart(q.period.from); m <= q.period.to; m = addDays(monthEnd(m), 1)) {
      const end = monthEnd(m) > q.period.to ? q.period.to : monthEnd(m);
      const [y, mm] = m.split('-');
      const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      months.push({ from: m, to: end, label: `${names[Number(mm) - 1]} ${y!.slice(2)}` });
    }
  }
  const counted = all.filter(billCounts);
  return months.map((mo) => {
    const inM = counted.filter((b) => b.date >= mo.from && b.date <= mo.to);
    const sales = round2(inM.filter((b) => !b.note).reduce((s, b) => s + b.total, 0));
    const ret = round2(inM.filter((b) => b.note).reduce((s, b) => s + b.total, 0));
    return {
      from: mo.from,
      to: mo.to,
      label: mo.label,
      sales,
      returns: ret,
      net: round2(sales - ret),
      received: receivedFromCustomers(ds, mo.from, mo.to),
      bills: inM.filter((b) => !b.note).length,
      href: hrefWith(
        SALES_PATH,
        { ...q, period: { ...q.period, key: 'custom', from: mo.from, to: mo.to } },
        { tab: null },
      ),
    };
  });
}

function stateRows(ds: Dataset, q: InsightsQuery, sales: BillInfo[]): GroupRowVM[] {
  const m = new Map<string, GroupRowVM>();
  for (const bill of sales) {
    const v = ds.books.voucherById.get(bill.id);
    const party = bill.partyId ? ds.books.ledgers.get(bill.partyId) : undefined;
    const state = (
      v?.data.party?.placeOfSupply ||
      v?.data.party?.state ||
      party?.data.state ||
      ds.books.data.state ||
      'Not given'
    ).trim();
    const r = m.get(state) ?? { key: state, label: state, value: 0, qty: 0, bills: 0, href: null, share: 0 };
    r.value += bill.total;
    r.bills += 1;
    m.set(state, r);
  }
  const total = [...m.values()].reduce((s, r) => s + r.value, 0) || 1;
  return [...m.values()]
    .map((r) => ({ ...r, value: round2(r.value), share: round2((r.value / total) * 100) }))
    .sort((a, b) => b.value - a.value);
}

function belowRows(ds: Dataset, q: InsightsQuery, sales: BillInfo[]): BelowRowVM[] {
  const b = ds.books;
  const keep = sharedParams(q);
  const out: BelowRowVM[] = [];
  for (const bill of sales) {
    if (bill.note) continue;
    const v = b.voucherById.get(bill.id);
    if (!v) continue;
    const party = bill.partyId ? b.ledgers.get(bill.partyId) : undefined;
    let row: BillRowVM | null = null;
    for (const e of v.data.inventoryEntries) {
      if (e.inward || !e.qty) continue;
      const item = b.stockItems.get(e.stockItemId);
      if (!item) continue;
      const effective = e.amount / e.qty;
      const unit = item.data.unitId ? b.unitSymbol(item.data.unitId) : '';
      const cost = b.stockBalance(e.stockItemId, v.data.date).rate;
      if (cost > 0 && effective < cost - 0.005) {
        row ??= billRowVM(ds, q, bill);
        const loss = round2((cost - effective) * e.qty);
        out.push({
          key: `${v.id}:${e.id}:cost`,
          bill: row,
          item: item.data.name,
          itemHref: recordHref(item.id, undefined, keep),
          qty: e.qty,
          unit,
          rate: round2(effective),
          reference: round2(cost),
          kind: 'cost',
          loss,
          sentence: `${item.data.name} sold at ${inr(effective)} a ${unit || 'unit'} on bill ${v.data.number}, but it cost you ${inr(cost)} — a loss of ${inr(loss)}.`,
        });
      }
      // Price list of the party's price level (latest entry from on or before the bill date).
      const level = party?.data.priceLevel;
      if (level && item.data.priceList?.length) {
        const entry = item.data.priceList
          .filter((p) => p.level === level && p.from <= v.data.date)
          .sort((x, y) => (x.from < y.from ? 1 : -1))[0];
        const slab =
          entry?.slabs.find(
            (s) => (s.fromQty ?? 0) <= e.qty && (s.lessThanQty === undefined || e.qty < s.lessThanQty),
          ) ?? entry?.slabs[0];
        if (slab) {
          const listRate = slab.rate * (1 - (slab.discount ?? 0) / 100);
          if (effective < listRate - 0.005) {
            row ??= billRowVM(ds, q, bill);
            const loss = round2((listRate - effective) * e.qty);
            out.push({
              key: `${v.id}:${e.id}:level`,
              bill: row,
              item: item.data.name,
              itemHref: recordHref(item.id, undefined, keep),
              qty: e.qty,
              unit,
              rate: round2(effective),
              reference: round2(listRate),
              kind: 'price-level',
              loss,
              sentence: `${item.data.name} sold to ${party!.data.name} at ${inr(effective)}, below your '${level}' price of ${inr(listRate)} (${inr(loss)} less).`,
            });
          }
        }
      }
    }
  }
  return out.sort((a, b) => b.loss - a.loss);
}

/** Orders (sales or purchase) not yet fully delivered / billed, as at today. */
export function pendingOrderRows(
  ds: Dataset,
  q: InsightsQuery,
  base: 'Sales Order' | 'Purchase Order',
): OrderRowVM[] {
  const b = ds.books;
  const keep = sharedParams(q);
  const fulfil = new Set(base === 'Sales Order' ? ['Delivery Note', 'Sales'] : ['Receipt Note', 'Purchase']);
  const done = new Map<string, number>();
  const dnDone = new Map<string, number>();
  for (const v of b.vouchers) {
    if (v.data.isCancelled || v.data.isOptional) continue;
    const vb = b.baseOf(v);
    if (!fulfil.has(vb)) continue;
    for (const e of v.data.inventoryEntries) {
      if (!e.orderNo) continue;
      const k = `${v.data.partyLedgerId ?? ''}|${e.orderNo}|${e.stockItemId}`;
      // A bill made from a delivery note does not count twice.
      if ((vb === 'Sales' || vb === 'Purchase') && e.trackingNo) continue;
      (vb === 'Delivery Note' || vb === 'Receipt Note' ? dnDone : done).set(
        k,
        ((vb === 'Delivery Note' || vb === 'Receipt Note' ? dnDone : done).get(k) ?? 0) + e.qty,
      );
    }
  }
  const out: OrderRowVM[] = [];
  for (const v of b.vouchers) {
    if (b.baseOf(v) !== base || v.data.isCancelled || v.data.isOptional || v.data.date > ds.today) continue;
    for (const e of v.data.inventoryEntries) {
      const k = `${v.data.partyLedgerId ?? ''}|${e.orderNo ?? v.data.number}|${e.stockItemId}`;
      const got = (done.get(k) ?? 0) + (dnDone.get(k) ?? 0);
      const pending = round2(e.qty - got);
      if (pending <= 0.0001) continue;
      const item = b.stockItems.get(e.stockItemId);
      const dueOn = e.dueOn ?? null;
      out.push({
        key: `${v.id}:${e.id}`,
        orderId: v.id,
        orderHref: recordHref(v.id, undefined, keep),
        number: v.data.number,
        date: v.data.date,
        party: v.data.partyLedgerId ? ledgerName(b, v.data.partyLedgerId) : '—',
        partyHref: v.data.partyLedgerId ? recordHref(v.data.partyLedgerId, undefined, keep) : null,
        item: item?.data.name ?? 'a deleted item',
        ordered: e.qty,
        done: round2(got),
        pending,
        unit: item?.data.unitId ? b.unitSymbol(item.data.unitId) : '',
        dueOn,
        overdueDays: dueOn && dueOn < ds.today ? daysFrom(dueOn, ds.today) : 0,
        value: round2(pending * e.rate),
      });
    }
  }
  return out
    .filter((r) => matches(q.q, r.number, r.party, r.item))
    .sort((a, b) => b.overdueDays - a.overdueDays || (a.date < b.date ? -1 : 1));
}

/** Delivery notes whose goods have not been billed (no sales bill line tracks the note's number). */
export function unbilledDeliveryRows(ds: Dataset, q: InsightsQuery): DeliveryRowVM[] {
  const b = ds.books;
  const keep = sharedParams(q);
  const billed = new Set<string>();
  for (const v of b.vouchers) {
    if (b.baseOf(v) !== 'Sales' || v.data.isCancelled) continue;
    for (const e of v.data.inventoryEntries)
      if (e.trackingNo) billed.add(`${v.data.partyLedgerId ?? ''}|${e.trackingNo}`);
    for (const no of (v.data.dispatch?.deliveryNoteNos ?? '').split(/[,;]\s*/).filter(Boolean))
      billed.add(`${v.data.partyLedgerId ?? ''}|${no}`);
  }
  const out: DeliveryRowVM[] = [];
  for (const v of b.vouchers) {
    if (b.baseOf(v) !== 'Delivery Note' || v.data.isCancelled || v.data.isOptional) continue;
    if (billed.has(`${v.data.partyLedgerId ?? ''}|${v.data.number}`)) continue;
    out.push({
      id: v.id,
      href: recordHref(v.id, undefined, keep),
      number: v.data.number,
      date: v.data.date,
      party: v.data.partyLedgerId ? ledgerName(b, v.data.partyLedgerId) : '—',
      partyHref: v.data.partyLedgerId ? recordHref(v.data.partyLedgerId, undefined, keep) : null,
      items: v.data.inventoryEntries.length,
      value: round2(v.data.inventoryEntries.reduce((s, e) => s + (e.amount || e.qty * e.rate), 0)),
      days: daysFrom(v.data.date, ds.today),
    });
  }
  return out.filter((r) => matches(q.q, r.number, r.party)).sort((a, b) => b.days - a.days);
}

/** The entry that last took a customer's balance above `limit` (walking the postings in date order). */
function crossedBy(
  ds: Dataset,
  q: InsightsQuery,
  ledgerId: string,
  limit: number,
): CreditLimitRowVM['crossedBy'] {
  const b = ds.books;
  let bal = b.ledgerMasterOpening(ledgerId);
  let crossing: { voucherId: string; date: ISODate } | null = null;
  for (const p of b.ledgerPostings(ledgerId, undefined, ds.today)) {
    const before = bal;
    bal += p.amount;
    if (before <= limit && bal > limit) crossing = { voucherId: p.voucherId, date: p.date };
    if (bal <= limit) crossing = null;
  }
  if (!crossing) return null;
  const v = b.voucherById.get(crossing.voucherId);
  if (!v) return null;
  return {
    label: `${b.voucherTypeName(v)} ${v.data.number}`,
    href: recordHref(v.id, undefined, sharedParams(q)),
    date: crossing.date,
  };
}

/* ----------------------------------------------------------- statement --- */

export interface StatementLineVM {
  date: ISODate;
  voucherId: string;
  href: string;
  label: string;
  sentence: string;
  /** + raises what they owe you (a bill), − lowers it (a payment / return). */
  amount: number;
  balance: number;
}

export interface StatementVM {
  frame: FrameVM;
  partyId: string;
  partyName: string;
  partyHref: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  side: 'customer' | 'supplier';
  from: ISODate;
  to: ISODate;
  opening: number;
  billed: number;
  paid: number;
  closing: number;
  lines: StatementLineVM[];
  overdueBills: {
    name: string;
    date: ISODate;
    dueDate: ISODate | null;
    amount: number;
    days: number;
    href: string | null;
  }[];
  /** Plain sentences: "On 1 Dec you owed ₹… ; …" */
  sentences: string[];
  /** Text to paste into WhatsApp / e-mail. */
  shareText: string;
  company: { name: string; address: string; phone: string; email: string; gstin: string };
}

export function buildStatementVM(ds: Dataset, q: InsightsQuery, partyId: string): StatementVM | null {
  const b = ds.books;
  const l = b.ledgers.get(partyId);
  if (!l) return null;
  const c = classify(b);
  const side: 'customer' | 'supplier' = c.suppliers.has(partyId) ? 'supplier' : 'customer';
  const sign = side === 'customer' ? 1 : -1;
  const { from, to } = q.period;
  const keep = sharedParams(q);
  const opening = round2(b.ledgerBalance(partyId, addDays(from, -1)) * sign);
  let bal = opening;
  let billed = 0;
  let paid = 0;
  const lines: StatementLineVM[] = [];
  for (const p of b.ledgerPostings(partyId, from, to)) {
    const v = b.voucherById.get(p.voucherId);
    if (!v) continue;
    const amt = round2(p.amount * sign);
    bal = round2(bal + amt);
    if (amt > 0) billed += amt;
    else paid -= amt;
    lines.push({
      date: p.date,
      voucherId: v.id,
      href: recordHref(v.id, undefined, keep),
      label: `${b.voucherTypeName(v)} ${v.data.number}`,
      sentence: voucherSentence(ds, v),
      amount: amt,
      balance: bal,
    });
  }
  const overdueBills = pendingBills(b, partyId, ds.today)
    .map((pb) => ({ pb, amount: round2(pb.amount * sign) }))
    .filter(({ pb, amount }) => amount > 0.5 && pb.dueDate && pb.dueDate < ds.today)
    .map(({ pb, amount }) => ({
      name: pb.name,
      date: pb.date,
      dueDate: pb.dueDate,
      amount,
      days: daysFrom(pb.dueDate!, ds.today),
      href: pb.voucherId ? recordHref(pb.voucherId, undefined, keep) : null,
    }));
  const name = l.data.name;
  const owe = (n: number) =>
    Math.abs(n) < 0.5
      ? 'nothing was pending'
      : side === 'customer'
        ? n > 0
          ? `${name} owed you ${inr(n)}`
          : `you owed ${name} ${inr(-n)}`
        : n > 0
          ? `you owed ${name} ${inr(n)}`
          : `${name} owed you ${inr(-n)}`;
  const sentences = [
    `On ${day(from)} ${owe(opening)}.`,
    side === 'customer'
      ? `From ${day(from)} to ${day(to)} you billed ${inr(billed)} and received ${inr(paid)} (payments and returns).`
      : `From ${day(from)} to ${day(to)} they billed you ${inr(billed)} and you paid ${inr(paid)} (payments and returns).`,
    `On ${day(to)} ${owe(bal)}.`,
  ];
  if (overdueBills.length)
    sentences.push(
      `${plural(overdueBills.length, 'bill')} ${overdueBills.length === 1 ? 'is' : 'are'} overdue: ${overdueBills
        .slice(0, 5)
        .map((o) => `${o.name} (${inr(o.amount)}, ${plural(o.days, 'day')} late)`)
        .join(', ')}${overdueBills.length > 5 ? ' …' : ''}.`,
    );
  const company = b.data;
  const shareText = [
    `Statement of account — ${company.name}`,
    `For: ${name}`,
    `Period: ${day(from)} to ${day(to)}`,
    `Opening balance: ${inr(Math.abs(opening))}${opening < 0 ? ' (in your favour)' : ''}`,
    `Bills: ${inr(billed)}`,
    `Payments / returns: ${inr(paid)}`,
    `Balance due on ${day(to)}: ${inr(Math.abs(bal))}${bal < 0 ? ' (in your favour)' : ''}`,
    ...(overdueBills.length
      ? [
          'Overdue bills:',
          ...overdueBills
            .slice(0, 10)
            .map((o) => `• ${o.name} dated ${day(o.date)}: ${inr(o.amount)} (${plural(o.days, 'day')} late)`),
        ]
      : []),
  ].join('\n');
  return {
    frame: buildFrame(ds, q, 'sales', {
      path: `${SALES_PATH}/statement/${partyId}`,
      breadcrumbs: [{ label: name, href: recordHref(partyId, undefined, keep) }, { label: 'Statement' }],
      title: `Statement — ${name}`,
    }),
    partyId,
    partyName: name,
    partyHref: recordHref(partyId, undefined, keep),
    address: l.data.address ?? '',
    phone: l.data.phone ?? '',
    email: l.data.email ?? '',
    gstin: l.data.gstin ?? '',
    side,
    from,
    to,
    opening,
    billed: round2(billed),
    paid: round2(paid),
    closing: bal,
    lines,
    overdueBills,
    sentences,
    shareText,
    company: {
      name: company.name,
      address: company.address,
      phone: company.phone || company.mobile,
      email: company.email,
      gstin: company.gstin,
    },
  };
}
