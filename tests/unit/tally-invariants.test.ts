/**
 * Accounts books (/admin/tally) — accounting invariants over realistic data.
 *
 * The same identities are checked on the 1-year sample, the 2-year sample and seeded random
 * books that use every voucher type (GST item invoices, bill-wise receipts and payments, contra,
 * journal, credit / debit notes, stock journal transfers, delivery / receipt notes with their
 * invoices, physical stock, optional, cancelled and post-dated vouchers, a foreign-currency party):
 *
 *   1  every voucher balances; Trial Balance agrees; Σ closing balances = 0
 *   2  Balance Sheet agrees, P&L carried, "Diff. in Opening Balances" when the opening TB does not
 *   3  P&L trading identities; closing stock = Stock Summary = Balance Sheet
 *   4  group totals = Σ their ledgers; Ledger Vouchers and Monthly Summary end on the closing
 *   5  bill-wise: pending bills + On Account = ledger balance; outstandings = debtors + creditors
 *   6  Day Book / registers: cancelled 0, optional out, post-dated only from their date
 *   7  inventory: opening + in − out = closing per item and godown; godowns add up; negatives flagged
 *   8  Cash Flow net = change in cash + bank; Funds Flow net = change in working capital
 *   9  the second year opens on the first year's closing
 *  10  altering / deleting vouchers (incremental Books) = building from scratch
 *  11  Tally XML export → import keeps the books
 */
import { describe, expect, it, vi } from 'vitest';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { Books, getBooks } from '@/lib/tally/engine/books';
import { onAccountTotal, pendingBills } from '@/lib/tally/engine/bills';
import {
  godownList,
  itemPeriod,
  negativeStock,
  stockItemVouchers,
  stockMonthly,
  stockSummary,
} from '@/lib/tally/engine/inventory-reports';
import { balanceSheet, profitAndLoss, trialBalance } from '@/lib/tally/engine/statements';
import { addDays, fyEnd, round2, roundTo, todayISO } from '@/lib/tally/format';
import { newId } from '@/lib/tally/ids';
import { createMultiYearSample, createSampleCompany } from '@/lib/tally/sample';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import { buildTallyXml, parseTallyXml } from '@/lib/tally/tallyxml';
import type {
  BillAllocation,
  InventoryEntry,
  Kind,
  KindData,
  LedgerEntry,
  Ledger,
  StockItem,
  TallyRecord,
  Voucher,
} from '@/lib/tally/types';
import { ageingRows, ageingTotals } from '@/components/tally/screens/adv-accounts/logic';
import { dayBookLine, outstandingRows, registerMonths } from '@/components/tally/screens/reports-books/logic';
import {
  balanceIndex,
  flowLedgers,
  flowModel,
  fyStartOf,
  groupTable,
  groupVouchers,
  ledgerVouchers,
  monthlySummary,
  trialTable,
} from '@/components/tally/screens/reports-financial/model';

type V = TallyRecord<'voucher'>;

/* ------------------------------------------------------------------ setup -- */

async function storeOf(records: TallyRecord[]) {
  const store = new TallyStore();
  await store.open(`inv-${newId()}`, { db: memoryDb() });
  store.putMany(records);
  const companyId = records.find((r) => r.kind === 'company')!.id;
  return { store, companyId };
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------- random books --- */

const RANDOM_FY = '2025-04-01';
const RANDOM_END = '2027-03-31';

interface RandomOpts {
  vouchers?: number;
  /** Leave the opening Trial Balance out of agreement by this amount (+Dr). */
  openingDiff?: number;
}

/**
 * Two financial years of books with every voucher type, generated from a seed. Bill-wise party
 * lines are always fully allocated (New Ref / Agst Ref / Advance / On Account), like TallyPrime
 * insists, so the bill-wise identities must hold exactly.
 */
function randomCompany(seed: number, opts: RandomOpts = {}): TallyRecord[] {
  const rnd = mulberry32(seed);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!;
  const between = (lo: number, hi: number) => lo + rnd() * (hi - lo);
  const int = (lo: number, hi: number) => Math.floor(between(lo, hi + 1));
  const chance = (p: number) => rnd() < p;
  const today = todayISO();

  const company = defaultCompany({
    name: `Random Books ${seed}`,
    fyStart: RANDOM_FY,
    state: 'Maharashtra',
    features: { multiCurrency: true, multipleGodowns: true } as never,
  });
  const records = seedCompany(company);
  const companyId = records[0]!.id;
  const put = <K extends Kind>(kind: K, data: KindData[K]): string => {
    const r: TallyRecord<K> = { id: newId(), companyId, kind, data, deleted: false, updatedAt: '' };
    records.push(r as TallyRecord);
    return r.id;
  };
  const find = <K extends Kind>(kind: K, name: string) =>
    records.find((r) => r.kind === kind && (r.data as { name?: string }).name === name) as
      TallyRecord<K> | undefined;
  const gid = (name: string) => find('group', name)!.id;
  const vt = (name: string) => find('voucherType', name)!.id;
  const group = (name: string, parent: string, nature: 'assets' | 'liabilities' | 'income' | 'expenses') =>
    put('group', {
      name,
      parentId: gid(parent),
      nature,
      affectsGrossProfit: false,
      isSubLedger: false,
      nettBalances: false,
      usedForCalculation: false,
    });
  const ledger = (name: string, groupId: string, extra: Partial<Ledger> = {}) =>
    put('ledger', {
      name,
      groupId,
      openingBalance: 0,
      billWise: false,
      inventoryAffected: false,
      costCentresApplicable: false,
      ...extra,
    });

  // A sub-group two levels down, so group totals are checked recursively.
  const adminGroup = group('Admin Expenses', 'Indirect Expenses', 'expenses');
  const officeGroup = put('group', {
    name: 'Office Running',
    parentId: adminGroup,
    nature: 'expenses',
    affectsGrossProfit: false,
    isSubLedger: false,
    nettBalances: false,
    usedForCalculation: false,
  });
  const securityGroup = group('Security Deposits', 'Current Assets', 'assets');

  const cash = find('ledger', 'Cash')!;
  cash.data = { ...cash.data, openingBalance: 85_000 };
  const usd = put('currency', { symbol: '$', formalName: 'US Dollar', decimals: 2, isoCode: 'USD' });
  const L = {
    cash: cash.id,
    capital: ledger('Owner Capital', gid('Capital Account'), { openingBalance: -3_000_000 }),
    reserve: ledger('General Reserve', gid('Reserves & Surplus'), { openingBalance: -150_000 }),
    loan: ledger('Term Loan', gid('Secured Loans'), { openingBalance: -900_000 }),
    od: ledger('Cash Credit A/c', gid('Bank OD A/c'), { openingBalance: -250_000 }),
    bank: ledger('Axis Bank', gid('Bank Accounts'), { openingBalance: 1_400_000 }),
    bank2: ledger('Kotak Bank', gid('Bank Accounts'), { openingBalance: 300_000 }),
    plant: ledger('Machinery', gid('Fixed Assets'), { openingBalance: 1_600_000 }),
    deposit: ledger('Rent Deposit', securityGroup, { openingBalance: 120_000 }),
    advance: ledger('Staff Advance', gid('Loans & Advances (Asset)'), { openingBalance: 20_000 }),
    provision: ledger('Audit Fee Payable', gid('Provisions'), { openingBalance: -40_000 }),
    sales: ledger('Sales', gid('Sales Accounts'), { inventoryAffected: true }),
    exportSales: ledger('Export Sales', gid('Sales Accounts'), { inventoryAffected: true }),
    purchase: ledger('Purchases', gid('Purchase Accounts'), { inventoryAffected: true }),
    freight: ledger('Carriage Inward', gid('Direct Expenses')),
    scrap: ledger('Scrap Sales', gid('Direct Incomes')),
    rent: ledger('Rent', gid('Indirect Expenses')),
    salary: ledger('Office Salaries', adminGroup),
    stationery: ledger('Stationery', officeGroup),
    depreciation: ledger('Depreciation', gid('Indirect Expenses')),
    audit: ledger('Audit Fees', gid('Indirect Expenses')),
    interest: ledger('Interest Income', gid('Indirect Incomes')),
    roundOff: ledger('Round Off', gid('Indirect Expenses'), { ledgerKind: 'round-off' }),
    outCgst: ledger('Output CGST', gid('Duties & Taxes'), { taxType: 'gst', gstDutyHead: 'CGST' }),
    outSgst: ledger('Output SGST', gid('Duties & Taxes'), { taxType: 'gst', gstDutyHead: 'SGST' }),
    outIgst: ledger('Output IGST', gid('Duties & Taxes'), { taxType: 'gst', gstDutyHead: 'IGST' }),
    inCgst: ledger('Input CGST', gid('Duties & Taxes'), { taxType: 'gst', gstDutyHead: 'CGST' }),
    inSgst: ledger('Input SGST', gid('Duties & Taxes'), { taxType: 'gst', gstDutyHead: 'SGST' }),
    inIgst: ledger('Input IGST', gid('Duties & Taxes'), { taxType: 'gst', gstDutyHead: 'IGST' }),
  };

  // Parties: bill-wise with opening bills (one also with an On Account part), one not bill-wise.
  interface Party {
    id: string;
    state: string;
    debtor: boolean;
    billWise: boolean;
    forex?: number;
  }
  const bills = new Map<string, { name: string; amount: number }[]>();
  const parties: Party[] = [];
  const party = (
    name: string,
    debtor: boolean,
    state: string,
    open: number[],
    extra: Partial<Ledger> = {},
  ) => {
    const sign = debtor ? 1 : -1;
    const openingBills = open.map((amount, i) => ({
      name: `OB-${name.slice(0, 3).toUpperCase()}-${i + 1}`,
      date: addDays(RANDOM_FY, -15 * (i + 1)),
      amount: sign * amount,
      dueDate: addDays(RANDOM_FY, 30 - 15 * (i + 1)),
    }));
    const billWise = extra.billWise ?? true;
    const id = ledger(name, gid(debtor ? 'Sundry Debtors' : 'Sundry Creditors'), {
      billWise,
      creditPeriodDays: 30,
      state,
      openingBalance: round2(openingBills.reduce((s, b) => s + b.amount, 0)),
      openingBills: billWise ? openingBills : undefined,
      ...extra,
    });
    bills.set(
      id,
      openingBills.map((b) => ({ name: b.name, amount: b.amount })),
    );
    parties.push({ id, state, debtor, billWise, forex: extra.currencyId ? 83 : undefined });
    return id;
  };
  party('Pune Retail', true, 'Maharashtra', [45_000, 12_500]);
  party('Delhi Traders', true, 'Delhi', [80_000]);
  party('Surat Boutique', true, 'Gujarat', []);
  party('Nagpur Mart', true, 'Maharashtra', [9_000], { billWise: false });
  party('Global Apparel Inc', true, 'Maharashtra', [], { currencyId: usd, country: 'USA' });
  party('Bhiwandi Mills', false, 'Maharashtra', [150_000, 60_000]);
  party('Tirupur Knits', false, 'Tamil Nadu', [95_000]);
  party('Mumbai Trims', false, 'Maharashtra', []);
  const debtors = parties.filter((p) => p.debtor);
  const creditors = parties.filter((p) => !p.debtor);

  // Inventory: units, godowns (with a sub-godown), groups, items with openings in different godowns.
  const pcs = put('unit', { type: 'simple', symbol: 'Pcs', decimals: 0 });
  const mtr = put('unit', { type: 'simple', symbol: 'Mtr', decimals: 2 });
  const main = find('godown', 'Main Location')!.id;
  const factory = put('godown', { name: 'Factory', parentId: null });
  const store = put('godown', { name: 'Factory Store', parentId: factory });
  const showroom = put('godown', { name: 'Showroom', parentId: null });
  // Job work: our stock at a job worker (ours) and a principal's stock with us (not ours).
  const jobWorker = put('godown', { name: 'Job Worker', parentId: null, thirdParty: true });
  const principal = put('godown', { name: 'Principal Store', parentId: null, thirdPartyWithUs: true });
  const godowns = [main, factory, store, showroom, jobWorker];
  const fabricGroup = put('stockGroup', { name: 'Fabric', parentId: null, addQuantities: true });
  const garments = put('stockGroup', { name: 'Garments', parentId: null, addQuantities: true });
  const shirts = put('stockGroup', { name: 'Shirts', parentId: garments, addQuantities: true });
  interface Item {
    id: string;
    cost: number;
    price: number;
    decimals: number;
  }
  const item = (
    name: string,
    groupId: string,
    unitId: string,
    cost: number,
    price: number,
    openingQty: number,
    openingGodownId: string | null,
    extra: Partial<StockItem> = {},
  ): Item => {
    const id = put('stockItem', {
      name,
      groupId,
      categoryId: null,
      unitId,
      gstApplicable: true,
      gstRate: 12,
      costingMethod: 'avg',
      marketValuation: 'avg-price',
      standardCost: cost,
      standardPrice: price,
      openingQty,
      openingRate: cost,
      openingValue: round2(openingQty * cost),
      openingGodownId,
      ...extra,
    });
    return { id, cost, price, decimals: unitId === mtr ? 2 : 0 };
  };
  const items: Item[] = [
    item('Cotton Poplin', fabricGroup, mtr, 85, 0, 1200, factory, { costingMethod: 'fifo' }),
    item('Denim 12oz', fabricGroup, mtr, 160, 0, 800, store, { costingMethod: 'lifo' }),
    item('Formal Shirt', shirts, pcs, 420, 899, 300, null),
    item('Casual Shirt', shirts, pcs, 360, 749, 0, main, { costingMethod: 'last-purchase' }),
    item('Denim Jeans', garments, pcs, 610, 1399, 250, showroom, { costingMethod: 'standard' }),
    item('Kurta', garments, pcs, 380, 799, 0, null, {
      // Opening split over two godowns.
      openingQty: 180,
      openingValue: 180 * 380,
      openingAllocations: [
        { godownId: factory, qty: 100, rate: 380, value: 38_000 },
        { godownId: showroom, qty: 80, rate: 380, value: 30_400 },
      ],
    }),
  ];
  const fabrics = items.slice(0, 2);
  const finished = items.slice(2);

  // Opening TB agrees through the P&L A/c, unless a difference is asked for.
  {
    const pl = records.find((r) => r.kind === 'ledger' && (r.data as Ledger).special === 'profit-loss')!;
    let sum = 0;
    for (const r of records)
      if (r.kind === 'ledger' && r !== pl) sum += (r.data as Ledger).openingBalance || 0;
    for (const r of records) if (r.kind === 'stockItem') sum += (r.data as StockItem).openingValue || 0;
    pl.data = { ...(pl.data as Ledger), openingBalance: round2(-sum + (opts.openingDiff ?? 0)) };
  }

  // Voucher dates over both years (sorted), some after today (post-dated candidates).
  const n = opts.vouchers ?? 700;
  const span = Math.round((Date.parse(RANDOM_END) - Date.parse(RANDOM_FY)) / 86_400_000);
  const dates = Array.from({ length: n }, () => addDays(RANDOM_FY, int(0, span))).sort();
  const numbers = new Map<string, number>();
  const nextNo = (type: string) => {
    const x = (numbers.get(type) ?? 0) + 1;
    numbers.set(type, x);
    return String(x);
  };
  const qty = new Map<string, number>(); // item|godown → qty (live state, only from vouchers that count)
  const key = (i: string, g: string) => `${i}|${g}`;
  for (const r of records) {
    if (r.kind !== 'stockItem') continue;
    const d = r.data as StockItem;
    if (d.openingAllocations?.length) {
      for (const a of d.openingAllocations) qty.set(key(r.id, a.godownId ?? main), a.qty);
    } else qty.set(key(r.id, d.openingGodownId ?? main), d.openingQty);
  }
  const line = (ledgerId: string, amount: number, extra: Partial<LedgerEntry> = {}): LedgerEntry => ({
    id: newId(),
    ledgerId,
    amount: round2(amount),
    ...extra,
  });
  const inv = (
    it: Item,
    godownId: string | null,
    q: number,
    rate: number,
    inward: boolean,
    extra: Partial<InventoryEntry> = {},
  ): InventoryEntry => ({
    id: newId(),
    stockItemId: it.id,
    godownId,
    qty: q,
    rate,
    amount: round2(q * rate),
    inward,
    ...extra,
  });
  /** Allocate `amount` (signed like the party line) against the party's pending bills. */
  const settle = (p: Party, amount: number, live: boolean): BillAllocation[] => {
    const list = bills.get(p.id)!;
    const out: BillAllocation[] = [];
    let left = amount;
    for (const b of list) {
      if (Math.abs(left) < 0.005) break;
      if (Math.sign(b.amount) !== -Math.sign(left) || !b.amount) continue;
      const take = Math.sign(left) * Math.min(Math.abs(left), Math.abs(b.amount));
      out.push({ type: 'agst', name: b.name, amount: round2(take) });
      if (live) b.amount = round2(b.amount + take);
      left = round2(left - take);
    }
    if (Math.abs(left) >= 0.005) {
      if (chance(0.5)) out.push({ type: 'on-account', name: '', amount: left });
      else {
        const name = `ADV-${nextNo('adv')}`;
        out.push({ type: 'advance', name, amount: left });
        if (live) list.push({ name, amount: left });
      }
    }
    if (live)
      bills.set(
        p.id,
        list.filter((b) => Math.abs(b.amount) >= 0.005),
      );
    return out;
  };
  const newBill = (p: Party, name: string, amount: number, live: boolean): BillAllocation[] => {
    if (live) bills.get(p.id)!.push({ name, amount });
    return [{ type: 'new', name, amount, creditDays: 30 }];
  };
  const stockQty = (it: Item, g: string) => qty.get(key(it.id, g)) ?? 0;
  const moveQty = (it: Item, g: string, d: number) => qty.set(key(it.id, g), roundTo(stockQty(it, g) + d, 4));
  /** A godown holding at least some of the item (or any godown). */
  const fromGodown = (it: Item) => {
    const held = godowns.filter((g) => stockQty(it, g) > 1);
    return held.length ? pick(held) : pick(godowns);
  };

  const pendingNotes: {
    base: 'Delivery Note' | 'Receipt Note';
    p: Party;
    no: string;
    lines: InventoryEntry[];
  }[] = [];
  const out: V[] = [];
  const emit = (type: string, date: string, data: Partial<Voucher>, flags: Partial<Voucher> = {}) => {
    const v: Voucher = {
      voucherTypeId: vt(type),
      number: nextNo(type),
      date,
      mode: 'double-entry',
      ledgerEntries: [],
      inventoryEntries: [],
      createdAt: `${date}T10:00:00.${String(out.length % 1000).padStart(3, '0')}Z`,
      ...data,
      ...flags,
    };
    const total = round2(v.ledgerEntries.reduce((s, e) => s + e.amount, 0));
    if (total !== 0) throw new Error(`unbalanced ${type} ${v.number}: ${total}`);
    const r: V = { id: newId(), companyId, kind: 'voucher', data: v, deleted: false, updatedAt: '' };
    records.push(r);
    out.push(r);
    return r;
  };
  const gstLines = (p: Party, taxable: number, output: boolean, sign: number) => {
    if (p.forex) return [];
    if (p.state === 'Maharashtra') {
      const half = round2(taxable * 0.06);
      return [
        line(output ? L.outCgst : L.inCgst, sign * half),
        line(output ? L.outSgst : L.inSgst, sign * half),
      ];
    }
    return [line(output ? L.outIgst : L.inIgst, sign * round2(taxable * 0.12))];
  };

  for (const date of dates) {
    // Flags: optional / cancelled / post-dated (post-dated only count from their date).
    const r = rnd();
    const flags: Partial<Voucher> =
      r < 0.04
        ? { isOptional: true }
        : r < 0.07
          ? { isCancelled: true }
          : r < 0.12
            ? { isPostDated: true }
            : {};
    const live = !flags.isOptional && !flags.isCancelled && !(flags.isPostDated && date > today);
    const k = rnd();
    if (k < 0.24) {
      // Sales item invoice (GST, round off), sometimes the foreign party (no GST, forex amounts).
      const p = pick(debtors);
      const lines: InventoryEntry[] = [];
      for (let j = int(1, 3); j > 0; j--) {
        const it = pick(finished);
        const g = fromGodown(it);
        const q = int(1, 25);
        lines.push(
          inv(it, chance(0.1) && g === main ? null : g, q, round2(it.price * between(0.9, 1.1)), false),
        );
        if (live) moveQty(it, g, -q);
      }
      for (const e of lines) e.ledgerId = p.forex ? L.exportSales : L.sales;
      const taxable = round2(lines.reduce((s, e) => s + e.amount, 0));
      const taxes = gstLines(p, taxable, true, -1);
      const total = round2(taxable - taxes.reduce((s, e) => s + e.amount, 0));
      const grand = Math.round(total);
      const ro = round2(grand - total);
      const no = numbers.get('Sales') ?? 0;
      const partyLine = line(p.id, grand);
      if (p.billWise) partyLine.billAllocations = newBill(p, `S-${no + 1}`, grand, live);
      if (p.forex) {
        partyLine.forex = { currencyId: usd, amount: round2(grand / p.forex), rate: p.forex };
        partyLine.billAllocations![0]!.forex = partyLine.forex;
      }
      emit(
        'Sales',
        date,
        {
          mode: 'item-invoice',
          partyLedgerId: p.id,
          ledgerEntries: [
            partyLine,
            line(p.forex ? L.exportSales : L.sales, -taxable),
            ...taxes,
            ...(ro ? [line(L.roundOff, -ro)] : []),
          ],
          inventoryEntries: lines,
        },
        flags,
      );
    } else if (k < 0.38) {
      // Purchase item invoice.
      const p = pick(creditors);
      const lines: InventoryEntry[] = [];
      for (let j = int(1, 2); j > 0; j--) {
        const it = chance(0.6) ? pick(fabrics) : pick(finished);
        const g = it.decimals ? pick([factory, store]) : pick([main, showroom, factory]);
        const q = it.decimals ? round2(between(50, 400)) : int(20, 120);
        lines.push(inv(it, g, q, round2(it.cost * between(0.85, 1.2)), true, { ledgerId: L.purchase }));
        if (live) moveQty(it, g, q);
      }
      const taxable = round2(lines.reduce((s, e) => s + e.amount, 0));
      const taxes = gstLines(p, taxable, false, 1);
      const total = round2(taxable + taxes.reduce((s, e) => s + e.amount, 0));
      const no = (numbers.get('Purchase') ?? 0) + 1;
      emit(
        'Purchase',
        date,
        {
          mode: 'item-invoice',
          partyLedgerId: p.id,
          reference: `SUP-${no}`,
          ledgerEntries: [
            line(p.id, -total, { billAllocations: newBill(p, `SUP-${no}`, -total, live) }),
            line(L.purchase, taxable),
            ...taxes,
          ],
          inventoryEntries: lines,
        },
        flags,
      );
    } else if (k < 0.52) {
      // Receipt from a debtor, bill-wise (Agst Ref, then On Account / Advance for any excess).
      const p = pick(debtors);
      const due = bills.get(p.id)!.reduce((s, b) => s + Math.max(0, b.amount), 0);
      const amount = round2(
        due > 0 && chance(0.8) ? Math.min(due, due * between(0.3, 1.1)) : between(5_000, 40_000),
      );
      const partyLine = line(p.id, -amount);
      if (p.billWise) partyLine.billAllocations = settle(p, -amount, live);
      emit(
        'Receipt',
        date,
        {
          mode: 'single-entry',
          partyLedgerId: L.bank,
          ledgerEntries: [line(chance(0.8) ? L.bank : L.cash, amount), partyLine],
        },
        flags,
      );
    } else if (k < 0.64) {
      // Payment to a creditor (bill-wise) or an expense from cash.
      if (chance(0.7)) {
        const p = pick(creditors);
        const due = -bills.get(p.id)!.reduce((s, b) => s + Math.min(0, b.amount), 0);
        const amount = round2(due > 0 ? Math.min(due, due * between(0.3, 1.05)) : between(5_000, 30_000));
        emit(
          'Payment',
          date,
          {
            mode: 'single-entry',
            partyLedgerId: L.bank,
            ledgerEntries: [
              line(p.id, amount, { billAllocations: settle(p, amount, live) }),
              line(L.bank2, -amount),
            ],
          },
          flags,
        );
      } else {
        const exp = pick([L.rent, L.salary, L.stationery, L.freight]);
        const amount = round2(between(500, 25_000));
        emit(
          'Payment',
          date,
          {
            mode: 'single-entry',
            partyLedgerId: L.cash,
            ledgerEntries: [line(exp, amount), line(L.cash, -amount)],
          },
          flags,
        );
      }
    } else if (k < 0.7) {
      // Contra: deposit, withdrawal, transfer to the cash-credit account.
      const [dr, cr] = pick([
        [L.bank, L.cash],
        [L.cash, L.bank],
        [L.od, L.bank],
        [L.bank2, L.bank],
      ] as const);
      const amount = round2(between(2_000, 90_000));
      emit('Contra', date, { ledgerEntries: [line(dr, amount), line(cr, -amount)] }, flags);
    } else if (k < 0.78) {
      // Journal: depreciation, provision, interest, a party debit note by journal, P&L appropriation.
      const j = rnd();
      if (j < 0.25) {
        const a = round2(between(5_000, 40_000));
        emit('Journal', date, { ledgerEntries: [line(L.depreciation, a), line(L.plant, -a)] }, flags);
      } else if (j < 0.45) {
        const a = round2(between(2_000, 15_000));
        emit('Journal', date, { ledgerEntries: [line(L.audit, a), line(L.provision, -a)] }, flags);
      } else if (j < 0.65) {
        const a = round2(between(500, 9_000));
        emit('Journal', date, { ledgerEntries: [line(L.bank, a), line(L.interest, -a)] }, flags);
      } else if (j < 0.95) {
        const p = pick(debtors.filter((d) => d.billWise && !d.forex));
        const a = round2(between(1_000, 6_000));
        const no = `JV-${(numbers.get('Journal') ?? 0) + 1}`;
        emit(
          'Journal',
          date,
          {
            ledgerEntries: [line(p.id, a, { billAllocations: newBill(p, no, a, live) }), line(L.scrap, -a)],
          },
          flags,
        );
      } else {
        const a = round2(between(10_000, 50_000));
        const pl = records.find(
          (x) => x.kind === 'ledger' && (x.data as Ledger).special === 'profit-loss',
        )!.id;
        emit('Journal', date, { ledgerEntries: [line(pl, a), line(L.reserve, -a)] }, flags);
      }
    } else if (k < 0.82) {
      // Credit Note: sales return into a godown, against a bill (or On Account).
      const p = pick(debtors.filter((d) => d.billWise && !d.forex));
      const it = pick(finished);
      const g = pick([main, showroom]);
      const q = int(1, 5);
      const e = inv(it, g, q, it.price, true, { ledgerId: L.sales });
      if (live) moveQty(it, g, q);
      const taxes = gstLines(p, e.amount, true, 1);
      const total = round2(e.amount + taxes.reduce((s, x) => s + x.amount, 0));
      emit(
        'Credit Note',
        date,
        {
          mode: 'item-invoice',
          partyLedgerId: p.id,
          ledgerEntries: [
            line(p.id, -total, { billAllocations: settle(p, -total, live) }),
            line(L.sales, e.amount),
            ...taxes,
          ],
          inventoryEntries: [e],
        },
        flags,
      );
    } else if (k < 0.85) {
      // Debit Note: purchase return out of a godown.
      const p = pick(creditors);
      const it = pick(fabrics);
      const g = fromGodown(it);
      const q = round2(between(5, 30));
      const e = inv(it, g, q, it.cost, false, { ledgerId: L.purchase });
      if (live) moveQty(it, g, -q);
      const taxes = gstLines(p, e.amount, false, -1);
      const total = round2(e.amount - taxes.reduce((s, x) => s + x.amount, 0));
      emit(
        'Debit Note',
        date,
        {
          mode: 'item-invoice',
          partyLedgerId: p.id,
          ledgerEntries: [
            line(p.id, total, { billAllocations: settle(p, total, live) }),
            line(L.purchase, -e.amount),
            ...taxes,
          ],
          inventoryEntries: [e],
        },
        flags,
      );
    } else if (k < 0.91) {
      // Stock Journal: a godown transfer at the standard cost, or making shirts out of fabric.
      if (chance(0.5)) {
        const it = pick(items);
        const a = fromGodown(it);
        const b = pick(godowns.filter((g) => g !== a));
        const q = it.decimals ? round2(between(10, 80)) : int(5, 40);
        if (live) {
          moveQty(it, a, -q);
          moveQty(it, b, q);
        }
        emit(
          'Stock Journal',
          date,
          {
            mode: 'inventory',
            inventoryEntries: [inv(it, a, q, it.cost, false), inv(it, b, q, it.cost, true)],
          },
          flags,
        );
      } else {
        const fab = pick(fabrics);
        const shirt = pick(finished.slice(0, 2));
        const pieces = int(10, 60);
        const used = round2(pieces * 1.6);
        const src = fromGodown(fab);
        if (live) {
          moveQty(fab, src, -used);
          moveQty(shirt, factory, pieces);
        }
        const consumed = inv(fab, src, used, fab.cost, false);
        emit(
          'Stock Journal',
          date,
          {
            mode: 'inventory',
            inventoryEntries: [
              consumed,
              inv(shirt, factory, pieces, round2(consumed.amount / pieces + 40), true),
            ],
          },
          flags,
        );
      }
    } else if (k < 0.95) {
      // Delivery Note / Receipt Note now, the invoice for it (tracking no.) later.
      const note = pendingNotes.shift();
      if (note && chance(0.7)) {
        const p = note.p;
        const sale = note.base === 'Delivery Note';
        const lines = note.lines.map((e) => ({
          ...e,
          id: newId(),
          trackingNo: note.no,
          ledgerId: sale ? L.sales : L.purchase,
        }));
        const taxable = round2(lines.reduce((s, e) => s + e.amount, 0));
        const taxes = gstLines(p, taxable, sale, sale ? -1 : 1);
        const total = round2(taxable + Math.abs(taxes.reduce((s, e) => s + e.amount, 0)));
        const type = sale ? 'Sales' : 'Purchase';
        const no = `${sale ? 'S' : 'SUP'}-T${(numbers.get(type) ?? 0) + 1}`;
        const partyLine = line(p.id, sale ? total : -total);
        if (p.billWise) partyLine.billAllocations = newBill(p, no, partyLine.amount, live);
        emit(
          type,
          date,
          {
            mode: 'item-invoice',
            partyLedgerId: p.id,
            ledgerEntries: [
              partyLine,
              line(sale ? L.sales : L.purchase, sale ? -taxable : taxable),
              ...taxes,
            ],
            inventoryEntries: lines,
          },
          flags,
        );
      } else {
        const sale = chance(0.6);
        const p = sale ? pick(debtors.filter((d) => !d.forex)) : pick(creditors);
        const it = sale ? pick(finished) : pick(fabrics);
        const g = sale ? fromGodown(it) : factory;
        const q = it.decimals ? round2(between(40, 200)) : int(5, 30);
        const e = inv(it, g, q, sale ? it.price : it.cost, !sale);
        const type = sale ? 'Delivery Note' : 'Receipt Note';
        // Notes always count, so the invoice that follows never double-moves the stock.
        const v = emit(type, date, { mode: 'inventory', partyLedgerId: p.id, inventoryEntries: [e] });
        moveQty(it, g, sale ? -q : q);
        pendingNotes.push({ base: type, p, no: `${sale ? 'DN' : 'RN'}-${v.data.number}`, lines: [e] });
        v.data.inventoryEntries = [{ ...e, trackingNo: `${sale ? 'DN' : 'RN'}-${v.data.number}` }];
      }
    } else if (k < 0.97) {
      // Physical Stock: count one item in one godown (a small shortage).
      const it = pick(items);
      const g = fromGodown(it);
      const counted = Math.max(0, roundTo(stockQty(it, g) - int(0, 3), it.decimals));
      emit('Physical Stock', date, {
        mode: 'inventory',
        inventoryEntries: [inv(it, g, counted, 0, true)],
      });
      qty.set(key(it.id, g), counted);
    } else {
      // Foreign party receipt with forex amounts.
      const p = debtors.find((d) => d.forex)!;
      const usdAmt = round2(between(200, 2_000));
      const rate = round2(between(82, 85));
      const amount = round2(usdAmt * rate);
      const partyLine = line(p.id, -amount, { forex: { currencyId: usd, amount: -usdAmt, rate } });
      partyLine.billAllocations = settle(p, -amount, live);
      emit(
        'Receipt',
        date,
        { mode: 'single-entry', partyLedgerId: L.bank, ledgerEntries: [line(L.bank, amount), partyLine] },
        flags,
      );
    }
  }
  // Job work in: the principal's material in our care. It is never part of our stock value.
  emit('Receipt Note', '2025-06-05', {
    mode: 'inventory',
    inventoryEntries: [inv(fabrics[0]!, principal, 300, 90, true)],
  });
  emit('Delivery Note', '2026-02-10', {
    mode: 'inventory',
    inventoryEntries: [inv(fabrics[0]!, principal, 120, 90, false)],
  });
  emit('Receipt Note', '2026-05-05', {
    mode: 'inventory',
    inventoryEntries: [inv(finished[0]!, principal, 40, 400, true)],
  });
  return records;
}

/* ------------------------------------------------------------ invariants -- */

class Failures {
  readonly list: string[] = [];
  constructor(readonly label: string) {}
  eq(actual: number, expected: number, what: string, tol = 0.005): void {
    if (!(Math.abs(actual - expected) < tol))
      this.list.push(`${this.label} · ${what}: ${actual} ≠ ${expected}`);
  }
  ok(cond: boolean, what: string): void {
    if (!cond) this.list.push(`${this.label} · ${what}`);
  }
  assert(): void {
    // One example of each kind of failure (dates and amounts stripped), with how often it happened.
    const kinds = new Map<string, { first: string; count: number }>();
    for (const msg of this.list) {
      const k = msg.split(':')[0]!.replace(/[\d.,-]+/g, '#');
      const hit = kinds.get(k);
      if (hit) hit.count++;
      else kinds.set(k, { first: msg, count: 1 });
    }
    const summary = [...kinds.values()].map((x) => `${x.count}× ${x.first}`);
    expect(summary.slice(0, 40), `${this.list.length} failures`).toEqual([]);
  }
}

const sum = (xs: readonly number[]) => round2(xs.reduce((s, x) => s + x, 0));
const sumQty = (xs: readonly number[]) =>
  roundTo(
    xs.reduce((s, x) => s + x, 0),
    4,
  );

/** Periods to check: FY start, mid-year, year end, a period that starts mid-year, and the next years. */
function periodsOf(books: Books, lastDate: string): [string, string][] {
  const out: [string, string][] = [];
  let fy = books.booksFrom;
  while (fy <= lastDate) {
    const end = fyEnd(fy) < lastDate ? fyEnd(fy) : lastDate;
    const mid = addDays(fy, 182) < end ? addDays(fy, 182) : end;
    out.push([fy, fy], [fy, mid], [fy, end], [addDays(mid, 1) <= end ? addDays(mid, 1) : end, end]);
    fy = addDays(fyEnd(fy), 1);
  }
  return out;
}

/** Every check of this file for one period. */
function checkPeriod(books: Books, from: string, to: string, f: Failures): void {
  const at = `${from}..${to}`;
  const ledgers = [...books.ledgers.values()];
  const integrated = books.data.features.integrateInventory;

  /* 1 — vouchers balance, Trial Balance agrees, Σ closings = 0. */
  for (const v of books.vouchersIn(from, to)) {
    if (!books.postsToAccounts(v)) continue;
    f.eq(
      sum(v.data.ledgerEntries.map((e) => e.amount)),
      0,
      `voucher ${books.voucherTypeName(v)} ${v.data.number} balances`,
    );
  }
  const tb = trialBalance(books, from, to);
  f.eq(tb.totalDebit, tb.totalCredit, `TB ${at}`);
  for (const ledgerWise of [false, true]) {
    const tt = trialTable(books, from, to, { ledgerWise });
    f.eq(tt.total.closing, 0, `TB table closing ${at} ledgerWise=${ledgerWise}`);
    f.eq(tt.total.grossDr, tt.total.grossCr, `TB table Dr = Cr ${at} ledgerWise=${ledgerWise}`);
  }
  const allClosing = sum(ledgers.map((l) => books.ledgerBalance(l.id, to)));
  f.eq(
    round2(allClosing + (integrated ? books.openingStockMaster() : 0) - books.openingDifference()),
    0,
    `Σ closing balances ${to}`,
  );

  /* 2 — Balance Sheet. */
  const bs = balanceSheet(books, from, to);
  f.eq(bs.totalAssets, bs.totalLiabilities, `BS ${at}`);
  const diff = books.openingDifference();
  const diffLine = [...bs.assets, ...bs.liabilities].find((l) => l.kind === 'opening-diff');
  f.eq(diffLine ? diffLine.display : 0, Math.abs(diff), `BS diff in opening balances ${at}`);
  const pl = profitAndLoss(books, from, to);
  const plLine = bs.liabilities.find((l) => l.kind === 'profit-loss');
  const plLedger = books.profitLossLedger();
  const plPosted = plLedger ? books.ledgerPeriod(plLedger.id, from, to) : { debit: 0, credit: 0 };
  const current = plLine?.children?.find((c) => c.key === 'pl-cur')?.signed ?? 0;
  f.eq(
    current,
    round2(-pl.netProfit + plPosted.debit - plPosted.credit),
    `BS P&L current period = P&L ${at}`,
  );
  f.eq(
    plLine?.signed ?? 0,
    round2((plLedger ? books.ledgerBalance(plLedger.id, to) : 0) - books.netProfitSinceBooksFrom(to)),
    `BS P&L A/c = ledger − profit since books from ${at}`,
  );

  /* 3 — P&L. */
  const display = (lines: { display: number; kind: string }[], skip: string[]) =>
    sum(lines.filter((l) => !skip.includes(l.kind)).map((l) => l.display));
  f.eq(display(pl.tradingDr, []), pl.tradingTotal, `trading Dr total ${at}`);
  f.eq(display(pl.tradingCr, []), pl.tradingTotal, `trading Cr total ${at}`);
  f.eq(display(pl.plDr, []), pl.plTotal, `P&L Dr total ${at}`);
  f.eq(display(pl.plCr, []), pl.plTotal, `P&L Cr total ${at}`);
  const groupDisplay = (lines: { display: number; kind: string }[]) =>
    sum(lines.filter((l) => l.kind === 'group').map((l) => l.display));
  f.eq(
    pl.grossProfit,
    round2(groupDisplay(pl.tradingCr) + pl.closingStock - pl.openingStock - groupDisplay(pl.tradingDr)),
    `gross profit = sales − (opening + purchases + direct − closing) ${at}`,
  );
  f.eq(
    pl.netProfit,
    round2(pl.grossProfit + groupDisplay(pl.plCr) - groupDisplay(pl.plDr)),
    `net profit = GP + indirect incomes − indirect expenses ${at}`,
  );
  const ss = stockSummary(books, { from, to });
  if (integrated && books.data.features.inventory) {
    f.eq(pl.closingStock, ss.total.data.closing.value, `P&L closing stock = Stock Summary ${at}`);
    f.eq(pl.openingStock, ss.total.data.opening.value, `P&L opening stock = Stock Summary opening ${at}`);
    const ca = bs.assets.find((l) => l.name === 'Current Assets');
    const bsStock = ca?.children?.find((c) => c.kind === 'stock')?.display ?? 0;
    f.eq(bsStock, pl.closingStock, `BS closing stock = P&L ${at}`);
    f.eq(
      books.closingStock(to),
      sum([...books.stockItems.keys()].map((id) => books.stockBalance(id, to).value)),
      `closing stock = Σ items ${to}`,
    );
  }

  /* 4 — group totals, Ledger Vouchers, Monthly Summary. */
  const idx = balanceIndex(books, from, to);
  for (const g of books.groups.values()) {
    const own = books.groupPeriod(g.id, from, to);
    const kids = (books.groupChildren.get(g.id) ?? []).map((c) => books.groupPeriod(c, from, to));
    const direct = (books.groupLedgers.get(g.id) ?? []).map((l) => books.statementBalance(l, from, to));
    const all = [...kids, ...direct];
    for (const k of ['opening', 'debit', 'credit', 'closing'] as const)
      f.eq(own[k], sum(all.map((x) => x[k])), `group ${g.data.name} ${k} = Σ children ${at}`);
    f.eq(idx.group.get(g.id)?.closing ?? 0, own.closing, `balance index ${g.data.name} ${at}`);
    const table = groupTable(books, g.id, from, to, { includeZero: true, stock: 'none' });
    f.eq(table.total.closing, own.closing, `Group Summary ${g.data.name} ${at}`);
    // Group Vouchers / group Monthly Summary end where the group's ledgers' reports end.
    const lvs = books.ledgersUnder(g.id).map((l) => ledgerVouchers(books, l, from, to).closing);
    f.eq(groupVouchers(books, g.id, from, to).closing, sum(lvs), `Group Vouchers ${g.data.name} ${at}`);
    f.eq(
      monthlySummary(books, { groupId: g.id }, from, to).closing,
      sum(lvs),
      `Group Monthly ${g.data.name} ${at}`,
    );
  }
  const fy = fyStartOf(books, from);
  for (const l of ledgers) {
    if (l.data.special === 'profit-loss') continue;
    const lv = ledgerVouchers(books, l.id, from, to);
    const revenue = books.isRevenueGroup(l.data.groupId);
    const expected = revenue
      ? round2(
          books.ledgerBalance(l.id, to) -
            (fy > books.booksFrom ? books.ledgerBalance(l.id, addDays(fy, -1)) : 0),
        )
      : books.ledgerBalance(l.id, to);
    f.eq(lv.closing, expected, `Ledger Vouchers ${l.data.name} closing ${at}`);
    f.eq(lv.lines.at(-1)?.balance ?? lv.opening, lv.closing, `Ledger Vouchers ${l.data.name} running ${at}`);
    f.eq(
      round2(lv.opening + sum(lv.lines.map((x) => x.debit - x.credit))),
      lv.closing,
      `Ledger Vouchers ${l.data.name} lines ${at}`,
    );
    if (from === fy)
      f.eq(
        lv.closing,
        books.statementBalance(l.id, from, to).closing,
        `Ledger Vouchers ${l.data.name} = TB ${at}`,
      );
    const ms = monthlySummary(books, { ledgerId: l.id }, from, to);
    f.eq(ms.closing, lv.closing, `Monthly Summary ${l.data.name} ${at}`);
    f.eq(
      round2(ms.opening + ms.debit - ms.credit),
      ms.closing,
      `Monthly Summary ${l.data.name} totals ${at}`,
    );
  }

  /* 5 — bill-wise. */
  let partyTotal = 0;
  for (const name of ['Sundry Debtors', 'Sundry Creditors']) {
    const g = books.groupByName(name);
    if (g) partyTotal += sum(books.ledgersUnder(g.id).map((id) => books.ledgerBalance(id, to)));
  }
  for (const l of ledgers) {
    if (!l.data.billWise) continue;
    const pending = sum(pendingBills(books, l.id, to).map((b) => b.amount));
    f.eq(
      round2(pending + onAccountTotal(books, l.id, to)),
      books.ledgerBalance(l.id, to),
      `bills ${l.data.name} ${to}`,
    );
  }
  const rec = outstandingRows(books, { kind: 'receivables', asOf: to });
  const pay = outstandingRows(books, { kind: 'payables', asOf: to });
  f.eq(
    sum([...rec, ...pay].map((r) => r.amount)),
    round2(partyTotal),
    `outstandings = debtors + creditors ${to}`,
  );
  f.ok(![...rec, ...pay].some((r) => r.ref === 'Unallocated'), `no unallocated party amounts ${to}`);
  for (const kind of ['receivables', 'payables'] as const) {
    const ageing = ageingRows(books, { kind, asOf: to });
    for (const p of ageing) f.eq(sum(p.buckets), p.total, `ageing ${kind} ${p.name} buckets ${to}`);
    const totals = ageingTotals(ageing, 5);
    f.eq(sum(totals.buckets), totals.total, `ageing ${kind} buckets ${to}`);
    const bills = (kind === 'receivables' ? rec : pay).filter((r) => !r.ledgerWise);
    f.eq(totals.total, Math.abs(sum(bills.map((b) => b.amount))), `ageing ${kind} = outstanding bills ${to}`);
  }

  /* 6 — Day Book and registers. */
  let dbDebit = 0;
  for (const v of books.vouchersIn(from, to)) {
    const line = dayBookLine(books, v);
    if (v.data.isCancelled) f.ok(line.debit === 0 && line.credit === 0, `cancelled ${v.data.number} shows 0`);
    if (!books.postsToAccounts(v)) continue;
    dbDebit += books.voucherTotals(v).debit;
    if (books.voucherTotals(v).debit)
      f.eq(line.debit + line.credit, books.voucherAmount(v), `Day Book ${v.data.number} amount`);
  }
  const ledgerDebits = sum(ledgers.map((l) => books.ledgerPeriod(l.id, from, to).debit));
  f.eq(round2(dbDebit), ledgerDebits, `Day Book debits = ledger debits ${at}`);
  for (const base of ['Sales', 'Purchase', 'Receipt', 'Payment'] as const) {
    const reg = registerMonths(books, { base }, from, to);
    const counted = books.vouchersIn(from, to, [base]).filter((v) => books.postsToAccounts(v));
    f.eq(
      round2(reg.debit + reg.credit),
      sum(counted.map((v) => books.voucherAmount(v))),
      `${base} Register ${at}`,
    );
  }

  /* 7 — inventory. */
  if (books.data.features.inventory) {
    // "Third party stock with us" (job work in) is the principal's: out of our quantities and values.
    const notOurs = books.notOurGodowns() ?? new Set<string>();
    const ours = [...books.godowns.values()].filter((g) => !notOurs.has(g.id));
    const roots = ours.filter((g) => !g.data.parentId);
    for (const it of books.stockItems.values()) {
      const p = itemPeriod(books, it.id, from, to);
      f.eq(
        roundTo(p.opening.qty + p.inwards.qty - p.outwards.qty, 4),
        p.closing.qty,
        `${it.data.name} qty ${at}`,
        0.0001,
      );
      const sb = books.stockBalance(it.id, to);
      f.eq(sb.qty, p.closing.qty, `${it.data.name} Stock Summary qty = books ${to}`, 0.0001);
      f.eq(sb.value, p.closing.value, `${it.data.name} Stock Summary value = books ${to}`);
      const byGodown = sumQty(ours.map((g) => books.stockBalance(it.id, to, g.id).qty));
      f.eq(byGodown, sb.qty, `${it.data.name} Σ godown qty (books) ${to}`, 0.0001);
      const byRoot = sumQty(
        roots.map((g) => itemPeriod(books, it.id, from, to, { godownId: g.id }).closing.qty),
      );
      f.eq(byRoot, p.closing.qty, `${it.data.name} Σ godown qty (report) ${to}`, 0.0001);
      const siv = stockItemVouchers(books, it.id, from, to);
      f.eq(siv.closing.qty, p.closing.qty, `${it.data.name} Stock Item Vouchers qty ${at}`, 0.0001);
      f.eq(siv.closing.value, p.closing.value, `${it.data.name} Stock Item Vouchers value ${at}`);
      const sm = stockMonthly(books, [it.id], from, to);
      f.eq(sm.closing.qty, p.closing.qty, `${it.data.name} Stock Monthly qty ${at}`, 0.0001);
      f.eq(sm.closing.value, p.closing.value, `${it.data.name} Stock Monthly value ${at}`);
      f.eq(sm.opening.value, p.opening.value, `${it.data.name} Stock Monthly opening ${at}`);
    }
    // Godown Summary: costing is per item (TallyPrime), so the godowns add up to the Stock Summary
    // and the Balance Sheet exactly; the principal's godown shows its quantity at no value.
    const gl = godownList(books, { from, to });
    const top = gl.lines.filter((l) => l.level === 0);
    f.eq(
      gl.total.data.closing.value,
      ss.total.data.closing.value,
      `Godown Summary value = Stock Summary ${at}`,
    );
    f.eq(
      gl.total.data.opening.value,
      ss.total.data.opening.value,
      `Godown Summary opening = Stock Summary ${at}`,
    );
    if (integrated)
      f.eq(gl.total.data.closing.value, books.closingStock(to), `Godown Summary value = BS ${at}`);
    f.eq(
      sum(top.map((l) => l.data.closing.value)),
      gl.total.data.closing.value,
      `Godown Summary Σ value ${at}`,
    );
    f.eq(
      sumQty(top.filter((l) => !notOurs.has(l.id)).map((l) => l.data.closing.qty)),
      ss.total.data.closing.qty,
      `Godown Summary qty (our godowns) = Stock Summary ${at}`,
      0.0001,
    );
    for (const l of gl.lines)
      if (notOurs.has(l.id)) f.eq(l.data.closing.value, 0, `${l.name} (not ours) has no value ${at}`);
    const neg = new Set(negativeStock(books, to).map((n) => n.itemId));
    for (const it of books.stockItems.values())
      if (books.stockBalance(it.id, to).qty < 0)
        f.ok(neg.has(it.id), `${it.data.name} negative stock flagged ${to}`);
  }

  /* 8 — cash flow / funds flow. */
  for (const kind of ['cash', 'funds'] as const) {
    const set = flowLedgers(books, kind);
    const change = sum(
      [...set].map((id) => books.ledgerBalance(id, to) - books.ledgerBalance(id, addDays(from, -1))),
    );
    const flow = flowModel(books, kind, from, to);
    f.eq(flow.net, change, `${kind} flow net = change ${at}`);
    f.eq(sum(flow.months.map((m) => m.net)), flow.net, `${kind} flow months ${at}`);
  }
}

/* 9 — year n + 1 opens on year n's closing. */
function checkYearChange(books: Books, fy2: string, f: Failures): void {
  const fy1 = fyStartOf(books, addDays(fy2, -1));
  const end1 = addDays(fy2, -1);
  for (const l of books.ledgers.values()) {
    if (l.data.special === 'profit-loss') continue;
    const sb = books.statementBalance(l.id, fy2, fyEnd(fy2));
    if (books.isRevenueGroup(l.data.groupId)) {
      f.eq(sb.opening, 0, `${l.data.name} revenue opening ${fy2}`);
      f.eq(
        ledgerVouchers(books, l.id, fy2, fyEnd(fy2)).opening,
        0,
        `${l.data.name} Ledger Vouchers opening ${fy2}`,
      );
    } else {
      f.eq(sb.opening, books.ledgerBalance(l.id, end1), `${l.data.name} opening ${fy2} = closing ${end1}`);
    }
  }
  const bs1 = balanceSheet(books, fy1, end1);
  const bs2 = balanceSheet(books, fy2, fyEnd(fy2));
  const pl1 = bs1.liabilities.find((l) => l.kind === 'profit-loss')!;
  const open2 = bs2.liabilities
    .find((l) => l.kind === 'profit-loss')
    ?.children?.find((c) => c.key === 'pl-open');
  f.eq(open2?.signed ?? 0, pl1.signed, `P&L A/c opening ${fy2} = closing ${end1}`);
  f.eq(books.openingStock(fy2), books.closingStock(end1), `opening stock ${fy2}`);
  const tb2 = trialBalance(books, fy2, fyEnd(fy2));
  const tbPl = tb2.lines.find((l) => l.kind === 'profit-loss')?.signed ?? 0;
  const plLedger = books.profitLossLedger();
  f.eq(
    tbPl,
    round2(
      (plLedger ? books.ledgerBalance(plLedger.id, fyEnd(fy2)) : 0) - books.netProfitSinceBooksFrom(end1),
    ),
    `TB P&L A/c ${fy2} carries the profit up to ${end1}`,
  );
}

/** 6 — optional, cancelled and not-yet-due post-dated vouchers leave no posting or stock movement. */
function checkExcluded(books: Books, f: Failures): void {
  const posted = new Set<string>();
  for (const l of books.ledgers.keys()) for (const p of books.ledgerPostings(l)) posted.add(p.voucherId);
  for (const i of books.stockItems.keys()) for (const m of books.stockMovesOf(i)) posted.add(m.voucherId);
  for (const v of books.vouchers) {
    const d = v.data;
    const out = Boolean(d.isOptional || d.isCancelled || (d.isPostDated && d.date > books.today));
    if (out)
      f.ok(
        !posted.has(v.id),
        `${books.voucherTypeName(v)} ${d.number} (optional/cancelled/post-dated) stays out`,
      );
    else if (books.postsToAccounts(v) && d.ledgerEntries.some((e) => e.amount))
      f.ok(posted.has(v.id), `${books.voucherTypeName(v)} ${d.number} posts`);
  }
}

function checkAll(books: Books, lastDate: string, label: string): void {
  const f = new Failures(label);
  checkExcluded(books, f);
  for (const [from, to] of periodsOf(books, lastDate)) checkPeriod(books, from, to, f);
  let fy = addDays(fyEnd(books.booksFrom), 1);
  while (fy <= lastDate) {
    checkYearChange(books, fy, f);
    fy = addDays(fyEnd(fy), 1);
  }
  f.assert();
}

/* ------------------------------------------------------------------ tests -- */

describe('accounting invariants', () => {
  it('hold on the 1-year sample company', async () => {
    const { store, companyId } = await storeOf(createSampleCompany({ fyStart: '2026-04-01', seed: 7 }));
    const books = getBooks(store, companyId);
    expect(books.vouchers.length).toBeGreaterThan(250);
    checkAll(books, '2027-03-31', 'sample');
  });

  it('hold on the 2-year sample company, across the year change', async () => {
    const { store, companyId } = await storeOf(createMultiYearSample({ until: '2026-12-11' }));
    const books = getBooks(store, companyId);
    checkAll(books, '2026-12-11', '2-year sample');
  });

  for (const seed of [1, 2, 3]) {
    it(`hold on random books (seed ${seed}) with every voucher type`, async () => {
      const { store, companyId } = await storeOf(randomCompany(seed));
      const books = getBooks(store, companyId);
      const kinds = new Set(books.vouchers.map((v) => books.voucherTypeName(v)));
      for (const t of [
        'Sales',
        'Purchase',
        'Receipt',
        'Payment',
        'Contra',
        'Journal',
        'Credit Note',
        'Debit Note',
        'Stock Journal',
        'Delivery Note',
        'Receipt Note',
        'Physical Stock',
      ])
        expect(kinds, t).toContain(t);
      expect(books.vouchers.some((v) => v.data.isOptional)).toBe(true);
      expect(books.vouchers.some((v) => v.data.isCancelled)).toBe(true);
      expect(books.vouchers.some((v) => v.data.isPostDated && books.isPendingPostDated(v))).toBe(true);
      expect(books.vouchers.some((v) => v.data.isPostDated && !books.isPendingPostDated(v))).toBe(true);
      expect(books.openingDifference()).toBe(0);
      // Job work: the principal's 300 − 120 + 40 pieces/metres show in their godown at no value and
      // stay out of the Stock Summary; our stock at the job worker is ours.
      const gl = godownList(books, { from: RANDOM_FY, to: '2026-06-30' });
      const line = (name: string) => gl.lines.find((l) => l.name === name)!.data.closing;
      expect(line('Principal Store')).toMatchObject({ qty: 220, value: 0 });
      const ss = stockSummary(books, { from: RANDOM_FY, to: '2026-06-30' });
      expect(ss.total.data.closing.value).toBe(gl.total.data.closing.value);
      expect(ss.total.data.closing.value).toBe(books.closingStock('2026-06-30'));
      checkAll(books, RANDOM_END, `random ${seed}`);
    });
  }

  it('show the difference in opening balances on the right side, and still agree', async () => {
    for (const d of [12_345.67, -9_876.5]) {
      const { store, companyId } = await storeOf(randomCompany(11, { vouchers: 200, openingDiff: d }));
      const books = getBooks(store, companyId);
      expect(books.openingDifference()).toBe(d);
      const bs = balanceSheet(books, RANDOM_FY, fyEnd(RANDOM_FY));
      const side = d > 0 ? bs.liabilities : bs.assets;
      expect(side.find((l) => l.kind === 'opening-diff')?.display).toBe(Math.abs(d));
      checkAll(books, RANDOM_END, `opening diff ${d}`);
    }
  });
});

/* ------------------------------------------------ 7: costing methods -- */

/**
 * One item, hand-worked: opening 100 @ 10, buy 50 @ 14 and 50 @ 18, sell 120 → 80 on hand.
 * Then a godown transfer of 30 at a made-up rate, which must not change anything.
 */
async function costingBooks(method: StockItem['costingMethod'], opts: { transfer?: boolean } = {}) {
  const records = seedCompany(defaultCompany({ name: `Costing ${method}`, fyStart: RANDOM_FY }));
  const companyId = records[0]!.id;
  const put = <K extends Kind>(kind: K, data: KindData[K], id = newId()) => {
    records.push({ id, companyId, kind, data, deleted: false, updatedAt: '' } as TallyRecord);
    return id;
  };
  const vt = (name: string) =>
    records.find((r) => r.kind === 'voucherType' && (r.data as { name: string }).name === name)!.id;
  const main = records.find((r) => r.kind === 'godown')!.id;
  const shop = put('godown', { name: 'Shop', parentId: null });
  const unit = put('unit', { type: 'simple', symbol: 'Pcs', decimals: 0 });
  const item = put('stockItem', {
    name: 'Tee',
    groupId: null,
    categoryId: null,
    unitId: unit,
    gstApplicable: false,
    costingMethod: method,
    marketValuation: 'avg-price',
    standardCost: 12,
    openingQty: 100,
    openingRate: 10,
    openingValue: 1000,
    openingGodownId: main,
  });
  let n = 0;
  const stock = (type: string, date: string, lines: [string, number, number, boolean][]) =>
    put('voucher', {
      voucherTypeId: vt(type),
      number: String(++n),
      date,
      mode: 'inventory',
      ledgerEntries: [],
      inventoryEntries: lines.map(([godownId, qty, rate, inward]) => ({
        id: newId(),
        stockItemId: item,
        godownId,
        qty,
        rate,
        amount: qty * rate,
        inward,
      })),
    });
  stock('Receipt Note', '2025-05-01', [[main, 50, 14, true]]);
  stock('Receipt Note', '2025-06-01', [[shop, 50, 18, true]]);
  stock('Delivery Note', '2025-07-01', [[main, 120, 30, false]]);
  if (opts.transfer)
    stock('Stock Journal', '2025-07-15', [
      [shop, 30, 25, false],
      [main, 30, 25, true],
    ]);
  // Next year: buy 100 @ 30, sell 20 → 160 on hand.
  stock('Receipt Note', '2026-05-01', [[main, 100, 30, true]]);
  stock('Delivery Note', '2026-06-01', [[main, 20, 50, false]]);
  const { store } = await storeOf(records);
  return { books: getBooks(store, companyId), item };
}

describe('closing stock follows the costing method of the stock item', () => {
  // Year 1, 80 on hand of: opening 100 @ 10, 50 @ 14, 50 @ 18.
  // Year 2, 160 on hand: year-1 closing (80) + 100 @ 30 − 20.
  const expected: Record<StockItem['costingMethod'], [number, number]> = {
    avg: [80 * 13, 160 * ((1000 + 700 + 900 + 3000) / 300)],
    fifo: [50 * 18 + 30 * 14, 100 * 30 + 50 * 18 + 10 * 14],
    // LIFO Annual: the oldest of the year; year 2 starts from year 1's LIFO closing (80 @ 10).
    lifo: [80 * 10, 80 * 10 + 80 * 30],
    'last-purchase': [80 * 18, 160 * 30],
    standard: [80 * 12, 160 * 12],
  };
  for (const [method, [y1, y2]] of Object.entries(expected) as [
    StockItem['costingMethod'],
    [number, number],
  ][]) {
    it(`${method}: Balance Sheet, Stock Summary and Stock Item Vouchers agree, transfers change nothing`, async () => {
      for (const transfer of [false, true]) {
        const { books, item } = await costingBooks(method, { transfer });
        expect(books.stockBalance(item, '2026-03-31').value, `${method} year 1`).toBeCloseTo(y1, 2);
        expect(books.stockBalance(item, '2026-06-30').value, `${method} year 2`).toBeCloseTo(y2, 2);
        expect(
          balanceSheet(books, RANDOM_FY, '2026-03-31').assets.find((l) => l.name === 'Current Assets')
            ?.display,
        ).toBeCloseTo(y1, 2);
        expect(
          stockSummary(books, { from: '2026-04-01', to: '2026-06-30' }).total.data.closing.value,
        ).toBeCloseTo(y2, 2);
        expect(stockItemVouchers(books, item, '2026-04-01', '2026-06-30').closing.value).toBeCloseTo(y2, 2);
        expect(profitAndLoss(books, '2026-04-01', '2026-06-30').openingStock).toBeCloseTo(y1, 2);
      }
    });
  }

  it('entries saved without a godown count in Main Location (godown-wise balance)', async () => {
    const { books, item } = await costingBooks('avg');
    const main = [...books.godowns.values()].find((g) => g.data.name === 'Main Location')!.id;
    const store = books.store!;
    const vt = [...books.voucherTypes.values()].find((t) => t.data.name === 'Delivery Note')!.id;
    store.put({
      id: newId(),
      companyId: books.companyId,
      kind: 'voucher',
      deleted: false,
      updatedAt: '',
      data: {
        voucherTypeId: vt,
        number: '99',
        date: '2025-08-01',
        mode: 'inventory',
        ledgerEntries: [],
        inventoryEntries: [
          { id: newId(), stockItemId: item, godownId: null, qty: 5, rate: 30, amount: 150, inward: false },
        ],
      },
    });
    const after = getBooks(store, books.companyId);
    // Opening 100 + 50 − 120 (Main Location) − 5 (no godown) = 25.
    expect(after.stockBalance(item, '2025-08-31', main).qty).toBe(25);
    expect(after.stockBalance(item, '2025-08-31', null).qty).toBe(25);
    expect(after.stockBalance(item, '2025-08-31').qty).toBe(75);
  });

  it('a godown transfer keeps the godown quantities right', async () => {
    const { books, item } = await costingBooks('avg', { transfer: true });
    const shop = [...books.godowns.values()].find((g) => g.data.name === 'Shop')!.id;
    const main = [...books.godowns.values()].find((g) => g.data.name === 'Main Location')!.id;
    expect(books.stockBalance(item, '2025-07-31', shop).qty).toBe(20);
    expect(books.stockBalance(item, '2025-07-31', main).qty).toBe(60);
    expect(books.stockBalance(item, '2025-07-31').qty).toBe(80);
  });
});

describe('registers and XML keep to the books', () => {
  async function small() {
    const records = seedCompany(defaultCompany({ name: 'Small', fyStart: RANDOM_FY }));
    const companyId = records[0]!.id;
    const find = (kind: Kind, name: string) =>
      records.find((r) => r.kind === kind && (r.data as { name: string }).name === name)!;
    const sales = newId();
    records.push({
      id: sales,
      companyId,
      kind: 'ledger',
      deleted: false,
      updatedAt: '',
      data: {
        name: 'Sales',
        groupId: find('group', 'Sales Accounts').id,
        openingBalance: 0,
        billWise: false,
        inventoryAffected: false,
        costCentresApplicable: false,
      },
    } as TallyRecord);
    const cash = find('ledger', 'Cash');
    cash.data = { ...(cash.data as Ledger), openingBalance: 5_000 };
    const pl = find('ledger', 'Profit & Loss A/c');
    pl.data = { ...(pl.data as Ledger), openingBalance: -5_000 };
    let n = 0;
    const sale = (date: string, amount: number, flags: Partial<Voucher> = {}) =>
      records.push({
        id: newId(),
        companyId,
        kind: 'voucher',
        deleted: false,
        updatedAt: '',
        data: {
          voucherTypeId: find('voucherType', 'Sales').id,
          number: String(++n),
          date,
          mode: 'accounting-invoice',
          ledgerEntries: [
            { id: newId(), ledgerId: cash.id, amount },
            { id: newId(), ledgerId: sales, amount: -amount },
          ],
          inventoryEntries: [],
          ...flags,
        },
      } as TallyRecord);
    sale('2025-05-10', 1_000);
    sale('2025-05-11', 2_000, { isOptional: true });
    sale('2025-05-12', 4_000, { isCancelled: true });
    sale(addDays(todayISO(), 30), 8_000, { isPostDated: true });
    const { store } = await storeOf(records);
    return getBooks(store, companyId);
  }

  it('Sales Register months leave out optional, cancelled and not-yet-due post-dated vouchers', async () => {
    const books = small();
    const reg = registerMonths(await books, { base: 'Sales' }, RANDOM_FY, RANDOM_END);
    expect(reg.credit).toBe(1_000);
    const optional = registerMonths(await books, { base: 'Optional' }, RANDOM_FY, RANDOM_END);
    expect(optional.count).toBe(1);
  });

  it('a post-dated voucher enters the books on its date, with nothing else changed', async () => {
    const books = await small();
    const store = books.store!;
    const pdc = books.vouchers.find((v) => v.data.isPostDated)!;
    expect(books.isPendingPostDated(pdc)).toBe(true);
    const [y, m, d] = pdc.data.date.split('-').map(Number) as [number, number, number];
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date(y, m - 1, d, 9, 0, 0));
      const later = getBooks(store, books.companyId);
      expect(later).not.toBe(books);
      expect(later.isPendingPostDated(pdc)).toBe(false);
      expect(
        later.ledgerPostings(pdc.data.ledgerEntries[0]!.ledgerId).some((p) => p.voucherId === pdc.id),
      ).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('Tally XML carries the Profit & Loss A/c opening balance', async () => {
    const books = await small();
    const xml = buildTallyXml(books, { scope: 'masters' }).text;
    expect(xml).toContain('Profit &amp; Loss A/c');
    const back = parseTallyXml(xml, { books: null, fileName: 'm.xml' });
    const pl = back.records.find((r) => r.kind === 'ledger' && (r.data as Ledger).special === 'profit-loss');
    expect((pl?.data as Ledger | undefined)?.openingBalance).toBe(-5_000);
  });
});

/* ------------------------------------------------- 10: incremental books -- */

/** Everything the reports read from Books, in a comparable form. */
function fingerprint(books: Books): unknown {
  const dates = ['2025-04-01', '2025-09-30', '2026-03-31', '2026-10-15', '2027-03-31'];
  return {
    order: books.vouchers.map((v) => v.id),
    ledgers: [...books.ledgers.keys()].sort().map((id) => ({
      id,
      postings: books.ledgerPostings(id).map((p) => [p.date, p.voucherId, p.amount]),
      bal: dates.map((d) => books.ledgerBalance(id, d)),
      period: books.ledgerPeriod(id, '2025-10-01', '2026-06-30'),
      bills: pendingBills(books, id, '2026-12-31'),
    })),
    stock: [...books.stockItems.keys()].sort().map((id) => ({
      id,
      moves: books.stockMovesOf(id),
      bal: dates.map((d) => books.stockBalance(id, d)),
    })),
    pl: dates.map((d) => books.profitAndLoss(RANDOM_FY, d)),
    tb: trialBalance(books, '2026-04-01', '2027-03-31'),
  };
}

describe('incremental books = books built from scratch', () => {
  it('after random alterations, deletions, insertions and flag changes', async () => {
    const records = randomCompany(21, { vouchers: 400 });
    const { store, companyId } = await storeOf(records);
    const rnd = mulberry32(99);
    let books = getBooks(store, companyId);
    for (let step = 0; step < 60; step++) {
      const list = store.list(companyId, 'voucher') as V[];
      const v = list[Math.floor(rnd() * list.length)]!;
      const r = rnd();
      if (r < 0.25) {
        store.remove(v.id);
      } else if (r < 0.45) {
        // Move it to another date (possibly another year).
        store.put({ ...v, data: { ...v.data, date: addDays(v.data.date, Math.floor(rnd() * 400) - 200) } });
      } else if (r < 0.65) {
        // Change the amounts (scale every line, keep it balanced).
        const k = Math.round((0.5 + rnd()) * 100) / 100;
        store.put({
          ...v,
          data: {
            ...v.data,
            ledgerEntries: v.data.ledgerEntries.map((e) => ({
              ...e,
              amount: round2(e.amount * k),
              billAllocations: undefined,
            })),
            inventoryEntries: v.data.inventoryEntries.map((e) => ({
              ...e,
              qty: roundTo(e.qty * k, 2),
              amount: round2(e.amount * k),
            })),
          },
        });
        // Rounding may unbalance it: put the difference on the first line.
        const now = store.get<'voucher'>(v.id)!;
        const total = sum(now.data.ledgerEntries.map((e) => e.amount));
        if (total && now.data.ledgerEntries[0]) {
          const entries = now.data.ledgerEntries.slice();
          entries[0] = { ...entries[0]!, amount: round2(entries[0]!.amount - total) };
          store.put({ ...now, data: { ...now.data, ledgerEntries: entries } });
        }
      } else if (r < 0.8) {
        const flag = (['isOptional', 'isCancelled', 'isPostDated'] as const)[Math.floor(rnd() * 3)]!;
        store.put({ ...v, data: { ...v.data, [flag]: !v.data[flag] } });
      } else {
        // A copy on another date (new voucher).
        store.put({
          ...v,
          id: newId(),
          data: { ...v.data, number: `${v.data.number}A`, date: addDays(v.data.date, 3) },
        });
      }
      // Rows re-stored unchanged (Save) must not confuse the patch either.
      if (step % 7 === 0) {
        const again = store.list(companyId, 'voucher')[0] as V;
        store.put({ ...again });
      }
      books = getBooks(store, companyId);
      if (step % 5 === 4) {
        const scratch = new Books(store, companyId);
        expect(fingerprint(books), `step ${step}`).toEqual(fingerprint(scratch));
      }
    }
    expect(fingerprint(books)).toEqual(fingerprint(new Books(store, companyId)));
  });
});

/* ------------------------------------------------------- 11: Tally XML -- */

/** Balances by ledger / item name, statements and bills: what must survive an XML round trip. */
function namedFigures(books: Books, to: string) {
  const from = books.booksFrom;
  const tb = trialBalance(books, from, to);
  const bs = balanceSheet(books, from, to);
  const pl = profitAndLoss(books, from, to);
  return {
    ledgers: Object.fromEntries(
      [...books.ledgers.values()].map((l) => [l.data.name, books.ledgerBalance(l.id, to)]).sort(),
    ),
    stock: Object.fromEntries(
      [...books.stockItems.values()]
        .map((i) => {
          const b = books.stockBalance(i.id, to);
          return [i.data.name, [b.qty, b.value]];
        })
        .sort(),
    ),
    bills: Object.fromEntries(
      [...books.ledgers.values()]
        .filter((l) => l.data.billWise)
        .map((l) => [l.data.name, pendingBills(books, l.id, to).map((b) => [b.name, b.amount])]),
    ),
    tb: [tb.totalDebit, tb.totalCredit],
    bs: [bs.totalAssets, bs.totalLiabilities],
    pl: [pl.grossProfit, pl.netProfit, pl.openingStock, pl.closingStock],
    vouchers: books.vouchers.length,
  };
}

describe('Tally XML round trip keeps the books', () => {
  it('sample company: export everything, import as a new company, same figures', async () => {
    const { store, companyId } = await storeOf(createSampleCompany({ fyStart: '2026-04-01', seed: 7 }));
    const books = getBooks(store, companyId);
    const xml = buildTallyXml(books, { scope: 'all' }).text;
    const back = parseTallyXml(xml, { books: null, fileName: 'sample.xml' });
    const again = await storeOf(back.records);
    const books2 = getBooks(again.store, again.companyId);
    for (const to of ['2026-04-01', '2026-09-30', '2027-03-31'])
      expect(namedFigures(books2, to), to).toEqual(namedFigures(books, to));
  });
});
