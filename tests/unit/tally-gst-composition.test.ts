import { describe, expect, it } from 'vitest';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks } from '@/lib/tally/engine/books';
import {
  categoryOf,
  cmp08,
  cmp08Json,
  gstr4,
  gstr4Json,
  quarterOf,
  quartersOfYear,
} from '@/lib/tally/engine/gst-composition';
import { gstr3b } from '@/lib/tally/engine/gst-reports';
import { newId } from '@/lib/tally/ids';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type {
  Company,
  GstRegistrationType,
  Kind,
  KindData,
  Ledger,
  LedgerEntry,
  StockItem,
  TallyRecord,
  Voucher,
} from '@/lib/tally/types';

/**
 * Composition dealer in Maharashtra, FY 2026-27. Q1 (Apr–Jun) holds:
 *   outward  Shirt 10,000 + Rice (exempt) 2,000 − credit note 1,000 + Shirt 2,000 (30-Jun)
 *            + inter-State 1,000 + bill with tax charged 1,000           = 15,000 turnover
 *   inward   GTA freight 4,000 @5% (RCM, registered)    import of services 10,000 @18% (IGST)
 *            freight 1,000 @5% (RCM, "Regular" without GSTIN → 4C)
 *            registered purchase 3,000 with ITC posted   unregistered purchase 1,000
 * Q2: Shirt 3,000 on 1-Jul (quarter boundary).
 */
async function setup(
  opts: { regType?: GstRegistrationType; category?: Company['gstCompositionCategory'] } = {},
) {
  const store = new TallyStore();
  await store.open(`cmp-test-${newId()}`, { db: memoryDb() });
  const company: Company = {
    ...defaultCompany({
      name: 'Composition Test',
      fyStart: '2026-04-01',
      state: 'Maharashtra',
      gstin: '27AAACC1234A1Z5',
      gstRegistrationType: opts.regType ?? 'composition',
      features: { inventory: true, integrateInventory: true, gst: true } as never,
    }),
    ...(opts.category ? { gstCompositionCategory: opts.category } : {}),
  };
  const records = seedCompany(company);
  store.putMany(records);
  const companyId = records[0]!.id;
  const put = <K extends Kind>(kind: K, data: KindData[K]) => {
    const id = newId();
    store.put({ id, companyId, kind, data, deleted: false, updatedAt: '' } as TallyRecord<K>);
    return id;
  };
  const b0 = getBooks(store, companyId);
  const vt = (name: string) => [...b0.voucherTypes.values()].find((v) => v.data.name === name)!.id;
  const gid = (name: string) => b0.groupByName(name)!.id;
  const ledger = (name: string, group: string, extra: Partial<Ledger> = {}) =>
    put('ledger', {
      name,
      groupId: gid(group),
      openingBalance: 0,
      billWise: false,
      inventoryAffected: false,
      costCentresApplicable: false,
      ...extra,
    });
  const cgst = ledger('CGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'CGST' });
  const sgst = ledger('SGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'SGST' });
  const igst = ledger('IGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'IGST' });
  const sales = ledger('Sales', 'Sales Accounts');
  const purchase = ledger('Purchase', 'Purchase Accounts');
  const freight = ledger('Freight (GTA)', 'Indirect Expenses', { gstRate: 5, hsn: '9965' });
  const software = ledger('Software Services', 'Indirect Expenses', { gstRate: 18, hsn: '998314' });
  const bank = ledger('HDFC Bank', 'Bank Accounts');
  const customer = ledger('Local Customer', 'Sundry Debtors', {
    gstin: '27AAAAA0000A1Z5',
    state: 'Maharashtra',
    gstRegistrationType: 'regular',
  });
  const interCustomer = ledger('Gujarat Customer', 'Sundry Debtors', {
    gstin: '24AAAAA0000A1Z5',
    state: 'Gujarat',
    gstRegistrationType: 'regular',
  });
  const supplier = ledger('Registered Supplier', 'Sundry Creditors', {
    gstin: '27BBBBB0000B1Z5',
    state: 'Maharashtra',
    gstRegistrationType: 'regular',
  });
  const unregSupplier = ledger('Local Weaver', 'Sundry Creditors', {
    state: 'Maharashtra',
    gstRegistrationType: 'unregistered',
  });
  const gta = ledger('Speed Transport (GTA)', 'Sundry Creditors', {
    gstin: '27CCCCC0000C1Z5',
    state: 'Maharashtra',
    gstRegistrationType: 'regular',
  });
  const ghost = ledger('Ghost Transport', 'Sundry Creditors', {
    state: 'Maharashtra',
    gstRegistrationType: 'regular',
  });
  const overseas = ledger('Cloud Inc', 'Sundry Creditors', {
    country: 'United States',
    gstRegistrationType: 'overseas',
  });
  const pcs = put('unit', { type: 'simple', symbol: 'Pcs', decimals: 0, uqc: 'PCS-PIECES' });
  const item = (name: string, extra: Partial<StockItem>) =>
    put('stockItem', {
      name,
      groupId: null,
      categoryId: null,
      unitId: pcs,
      gstApplicable: true,
      costingMethod: 'avg',
      marketValuation: 'avg-price',
      openingQty: 0,
      openingRate: 0,
      openingValue: 0,
      ...extra,
    });
  const shirt = item('Shirt', { gstRate: 5, hsn: '6205' });
  const rice = item('Rice', { gstRate: 0, hsn: '1006', taxability: 'exempt' });

  let no = 1;
  const invoice = (
    type: 'Sales' | 'Purchase' | 'Credit Note',
    date: string,
    party: string,
    lines: { item: string; qty: number; rate: number }[],
    taxes: [string, number][] = [],
    extra: Partial<Voucher> = {},
  ) => {
    const revenueSign = type === 'Sales' ? -1 : 1;
    const revenue = type === 'Purchase' ? purchase : sales;
    const total = lines.reduce((s, l) => s + l.qty * l.rate, 0);
    const taxTotal = taxes.reduce((s, [, a]) => s + a, 0);
    const entries: LedgerEntry[] = [
      { id: newId(), ledgerId: party, amount: -revenueSign * (total + taxTotal) },
      { id: newId(), ledgerId: revenue, amount: revenueSign * total },
      ...taxes.map(([ledgerId, a]) => ({ id: newId(), ledgerId, amount: revenueSign * a })),
    ];
    return put('voucher', {
      voucherTypeId: vt(type),
      number: String(no++),
      date,
      partyLedgerId: party,
      mode: 'item-invoice',
      ledgerEntries: entries,
      inventoryEntries: lines.map((l) => ({
        id: newId(),
        stockItemId: l.item,
        godownId: null,
        qty: l.qty,
        rate: l.rate,
        amount: l.qty * l.rate,
        inward: type !== 'Sales',
        ledgerId: revenue,
      })),
      ...extra,
    });
  };
  /** Purchase of a service booked to an expense ledger (accounting invoice). */
  const expense = (
    date: string,
    party: string,
    ledgerId: string,
    amount: number,
    extra: Partial<Voucher> = {},
  ) =>
    put('voucher', {
      voucherTypeId: vt('Purchase'),
      number: String(no++),
      date,
      partyLedgerId: party,
      mode: 'accounting-invoice',
      ledgerEntries: [
        { id: newId(), ledgerId: party, amount: -amount },
        { id: newId(), ledgerId, amount },
      ],
      inventoryEntries: [],
      ...extra,
    });

  const v = {
    sale1: invoice('Sales', '2026-04-10', customer, [{ item: shirt, qty: 10, rate: 1000 }]),
    exemptSale: invoice('Sales', '2026-05-20', customer, [{ item: rice, qty: 5, rate: 400 }]),
    creditNote: invoice('Credit Note', '2026-05-25', customer, [{ item: shirt, qty: 1, rate: 1000 }]),
    lastDay: invoice('Sales', '2026-06-30', customer, [{ item: shirt, qty: 2, rate: 1000 }]),
    interState: invoice('Sales', '2026-06-05', interCustomer, [{ item: shirt, qty: 1, rate: 1000 }]),
    taxCharged: invoice(
      'Sales',
      '2026-06-08',
      customer,
      [{ item: shirt, qty: 1, rate: 1000 }],
      [
        [cgst, 25],
        [sgst, 25],
      ],
    ),
    q2Sale: invoice('Sales', '2026-07-01', customer, [{ item: shirt, qty: 3, rate: 1000 }]),
    gtaFreight: expense('2026-04-15', gta, freight, 4000, { reverseCharge: true }),
    imports: expense('2026-04-20', overseas, software, 10000),
    ghostFreight: expense('2026-04-22', ghost, freight, 1000, { reverseCharge: true }),
    itcPurchase: invoice(
      'Purchase',
      '2026-04-12',
      supplier,
      [{ item: shirt, qty: 5, rate: 600 }],
      [
        [cgst, 75],
        [sgst, 75],
      ],
    ),
    unregPurchase: invoice('Purchase', '2026-04-18', unregSupplier, [{ item: shirt, qty: 2, rate: 500 }]),
  };
  /** GST stat payment for Q1, paid 10 days after the 18-Jul due date. */
  const payment = put('voucher', {
    voucherTypeId: vt('Payment'),
    number: '1',
    date: '2026-07-28',
    mode: 'double-entry',
    partyLedgerId: bank,
    ledgerEntries: [
      { id: newId(), ledgerId: cgst, amount: 200 },
      { id: newId(), ledgerId: sgst, amount: 200 },
      { id: newId(), ledgerId: igst, amount: 1000 },
      { id: newId(), ledgerId: bank, amount: -1400 },
    ],
    inventoryEntries: [],
    stat: { taxType: 'GST', kind: 'payment', option: 'tax', from: '2026-04-01', to: '2026-06-30' },
  });
  return { books: getBooks(store, companyId), v, payment };
}

describe('composition quarters', () => {
  it('splits the financial year into quarters with the CMP-08 due date', () => {
    expect(quarterOf('2026-06-30')).toMatchObject({
      index: 1,
      from: '2026-04-01',
      to: '2026-06-30',
      due: '2026-07-18',
      retPeriod: '062026',
      label: 'Apr-Jun 2026',
    });
    expect(quarterOf('2026-07-01')).toMatchObject({ index: 2, from: '2026-07-01', to: '2026-09-30' });
    expect(quarterOf('2026-12-31')).toMatchObject({ index: 3, due: '2027-01-18' });
    expect(quarterOf('2027-02-15')).toMatchObject({
      index: 4,
      from: '2027-01-01',
      to: '2027-03-31',
      due: '2027-04-18',
      label: 'Jan-Mar 2027',
    });
    expect(quartersOfYear('2026-11-02').map((q) => q.from)).toEqual([
      '2026-04-01',
      '2026-07-01',
      '2026-10-01',
      '2027-01-01',
    ]);
  });

  it('takes the rate from the composition category', () => {
    expect(categoryOf({ gstCompositionCategory: 'restaurant' }).rate).toBe(5);
    expect(categoryOf({ gstCompositionCategory: 'service' }).rate).toBe(6);
    expect(categoryOf({ gstCompositionCategory: 'trader' })).toMatchObject({ rate: 1, basis: 'taxable' });
    expect(categoryOf({})).toMatchObject({ id: 'manufacturer', rate: 1, basis: 'turnover' });
  });
});

describe('CMP-08', () => {
  it('levies the composition rate on the quarter turnover, incl. exempt supplies and notes', async () => {
    const { books } = await setup({ category: 'manufacturer' });
    const c = cmp08(books, '2026-05-01', '2026-08-17');
    expect(c.composition).toBe(true);
    const out = c.rows.find((r) => r.id === 'outward')!;
    // 10,000 + 2,000 − 1,000 + 2,000 + 1,000 + 1,000 (30-Jun counts, 1-Jul does not).
    expect(out.value).toBe(15000);
    expect([out.igst, out.cgst, out.sgst, out.cess]).toEqual([0, 75, 75, 0]);
    expect(out.docs).toHaveLength(6);
    // A different quarter: the 1-Jul sale only.
    const q2 = cmp08(books, '2026-08-01', '2026-08-17').rows.find((r) => r.id === 'outward')!;
    expect([q2.value, q2.cgst, q2.sgst]).toEqual([3000, 15, 15]);
  });

  it('traders pay only on taxable supplies (exempt excluded from the tax base)', async () => {
    const { books } = await setup({ category: 'trader' });
    const out = cmp08(books, '2026-04-01', '2026-08-17').rows.find((r) => r.id === 'outward')!;
    expect(out.value).toBe(15000);
    expect([out.cgst, out.sgst]).toEqual([65, 65]);
  });

  it('adds reverse-charge inward supplies and import of services (IGST)', async () => {
    const { books, v } = await setup({ category: 'manufacturer' });
    const c = cmp08(books, '2026-04-01', '2026-08-17');
    const rcm = c.rows.find((r) => r.id === 'rcm')!;
    expect(rcm.docs.map((d) => d.doc.voucherId).sort()).toEqual(
      [v.gtaFreight, v.imports, v.ghostFreight].sort(),
    );
    expect(rcm.value).toBe(15000);
    expect([rcm.igst, rcm.cgst, rcm.sgst]).toEqual([1800, 125, 125]);
    expect(c.payable).toEqual({ igst: 1800, cgst: 200, sgst: 200, cess: 0 });
    const payable = c.rows.find((r) => r.id === 'payable')!;
    expect(payable.value).toBe(30000);
    // Non-RCM purchases are not part of CMP-08.
    expect(c.otherInward).toBe(2);
  });

  it('charges 18% interest on tax paid late and on tax still unpaid', async () => {
    const { books, payment } = await setup({ category: 'manufacturer' });
    const c = cmp08(books, '2026-04-01', '2026-08-17');
    expect(c.paid.tax).toEqual({ igst: 1000, cgst: 200, sgst: 200, cess: 0 });
    expect(c.payments).toHaveLength(1);
    expect(c.payments[0]).toMatchObject({ voucherId: payment, daysLate: 10 });
    // 200 × 18% × 10/365 = 0.99; IGST 1,000 × 10 days + 800 unpaid × 30 days = 4.93 + 11.84.
    expect(c.interest).toEqual({ igst: 16.77, cgst: 0.99, sgst: 0.99, cess: 0 });
    expect(c.unpaidInterest.igst).toBe(11.84);
    expect(c.balance.tax).toEqual({ igst: 800, cgst: 0, sgst: 0, cess: 0 });
    const interest = c.rows.find((r) => r.id === 'interest')!;
    expect(interest.value).toBeNull();
    expect(interest.igst).toBe(16.77);
    // Before the due date nothing is late.
    const early = cmp08(books, '2026-04-01', '2026-07-10');
    expect(early.unpaidInterest).toEqual({ igst: 0, cgst: 0, sgst: 0, cess: 0 });
  });

  it('lists the exceptions of the quarter', async () => {
    const { books, v } = await setup({ category: 'manufacturer' });
    const c = cmp08(books, '2026-04-01', '2026-08-17');
    const of = (id: string) => c.issues.filter((i) => i.voucherId === id).map((i) => i.issue);
    expect(of(v.taxCharged).join()).toMatch(/cannot collect tax/);
    expect(of(v.interState).join()).toMatch(/Inter-State outward supply/);
    expect(of(v.itcPurchase).join()).toMatch(/cannot claim ITC/);
    expect(of(v.ghostFreight).join()).toMatch(/GSTIN of the supplier is not specified/);
    expect(of(v.sale1)).toEqual([]);
    expect(c.issues.some((i) => i.voucherId === null)).toBe(false);
    // Unset category → a company-level note.
    const { books: b2 } = await setup();
    expect(cmp08(b2, '2026-04-01', '2026-08-17').issues[0]).toMatchObject({ voucherId: null });
  });

  it('exports the Table 3 figures as JSON', async () => {
    const { books } = await setup({ category: 'manufacturer' });
    const j = cmp08Json(books, cmp08(books, '2026-04-01', '2026-08-17')) as {
      gstin: string;
      ret_period: string;
      sec_dtls: Record<string, Record<string, number>>;
    };
    expect(j.gstin).toBe('27AAACC1234A1Z5');
    expect(j.ret_period).toBe('062026');
    expect(j.sec_dtls.outward_supply).toEqual({ txval: 15000, iamt: 0, camt: 75, samt: 75, csamt: 0 });
    expect(j.sec_dtls.inward_supply_rc!.iamt).toBe(1800);
    expect(j.sec_dtls.interest!.iamt).toBe(16.77);
  });

  it('is empty for a regular (non-composition) company and leaves GSTR-3B alone', async () => {
    const { books } = await setup({ regType: 'regular' });
    const c = cmp08(books, '2026-04-01', '2026-08-17');
    expect(c.composition).toBe(false);
    expect(c.rows).toEqual([]);
    expect(c.issues).toEqual([]);
    const g = gstr4(books, '2026-04-01');
    expect(g.composition).toBe(false);
    expect(g.sections.every((s) => s.docs.length === 0)).toBe(true);
    // GSTR-3B is computed the same whatever the registration type.
    const { books: cb } = await setup({ category: 'manufacturer' });
    expect(gstr3b(cb, '2026-04-01', '2026-06-30').liability).toEqual(
      gstr3b(books, '2026-04-01', '2026-06-30').liability,
    );
  });
});

describe('GSTR-4', () => {
  it('classifies inward supplies into 4A–4D', async () => {
    const { books, v } = await setup({ category: 'manufacturer' });
    const g = gstr4(books, '2026-09-01', '2026-08-17');
    const s = (id: string) => g.sections.find((x) => x.id === id)!;
    expect(s('4A').docs.map((d) => d.doc.voucherId)).toEqual([v.itcPurchase]);
    expect([s('4A').value, s('4A').cgst, s('4A').sgst]).toEqual([3000, 75, 75]);
    expect(s('4B').docs.map((d) => d.doc.voucherId)).toEqual([v.gtaFreight]);
    expect([s('4B').value, s('4B').cgst, s('4B').sgst]).toEqual([4000, 100, 100]);
    // Unregistered: the non-RCM purchase carries no tax, the RCM freight does.
    expect(
      s('4C')
        .docs.map((d) => d.doc.voucherId)
        .sort(),
    ).toEqual([v.unregPurchase, v.ghostFreight].sort());
    expect([s('4C').value, s('4C').cgst, s('4C').sgst]).toEqual([2000, 25, 25]);
    expect([s('4D').value, s('4D').igst, s('4D').cgst]).toEqual([10000, 1800, 0]);
    expect(g.from).toBe('2026-04-01');
    expect(g.due).toBe('2027-06-30');
  });

  it('sums the CMP-08 of the four quarters (Table 5) and splits them by rate (Table 6)', async () => {
    const { books } = await setup({ category: 'manufacturer' });
    const g = gstr4(books, '2026-04-01', '2026-08-17');
    expect(g.quarters).toHaveLength(4);
    expect(g.table5.outward.value).toBe(18000);
    expect([g.table5.outward.cgst, g.table5.outward.sgst]).toEqual([90, 90]);
    expect(g.table5.tax).toMatchObject({ igst: 1800, cgst: 215, sgst: 215, value: 33000 });
    const rate = (key: string) => g.rates.find((r) => r.key === key)!;
    expect(rate('outward:1')).toMatchObject({ value: 18000, cgst: 90, sgst: 90 });
    expect(rate('inward:18')).toMatchObject({ value: 10000, igst: 1800 });
    expect(rate('inward:5')).toMatchObject({ value: 5000, cgst: 125, sgst: 125 });
    const cgst = g.table8.find((h) => h.head === 'cgst')!;
    expect(cgst).toMatchObject({ taxPayable: 215, taxPaid: 200, interestPayable: 0.99 + 0 });
  });

  it('exports b2b / b2bur / imps / txos sections', async () => {
    const { books } = await setup({ category: 'manufacturer' });
    const j = gstr4Json(books, gstr4(books, '2026-04-01', '2026-08-17')) as Record<string, unknown[]> & {
      fp: string;
    };
    expect(j.fp).toBe('032027');
    expect(j.b2b).toHaveLength(2);
    expect(j.imps).toHaveLength(1);
    expect(j.txos).toEqual([{ rt: 1, trnovr: 18000, camt: 90, samt: 90 }]);
    expect(j.cmp08).toHaveLength(4);
  });
});
