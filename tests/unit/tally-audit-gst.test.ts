/**
 * Audit of the GST rate-by-date / slab-wise rate change (gst-law): every place that works out a
 * line's GST rate must pass the voucher date (a note: its original invoice's) and the BILLED
 * quantity, or an apparel line is taxed at the wrong slab / the rate of the wrong period.
 *
 *   POS invoice        posTotals / buildPosVoucher ignored the invoice date (rates of today).
 *   voucher editor     computeInvoice / autoTaxLines used the actual qty, not the billed qty, for the
 *                      value per unit of a free-quantity line (returns use the billed qty).
 *   ITC-04             the challan rate had neither qty nor date (lowest slab, today's rate).
 *   e-Way Bill         a Credit / Debit Note's goods were rated on the note's date, not the invoice's.
 */
import { describe, expect, it } from 'vitest';
import { buildPosVoucher, posTotals } from '@/components/tally/screens/company-tools/pos';
import {
  autoTaxLines,
  computeInvoice,
  emptyLine,
  withTrailingLine,
  type ItemDraft,
  type VoucherDraft,
} from '@/components/tally/screens/vouchers/accounting/logic';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks } from '@/lib/tally/engine/books';
import { computeGst, gstRateOf, ledgerGstRate, taxSummary } from '@/lib/tally/engine/gst';
import { gstDocOf } from '@/lib/tally/engine/gst-reports';
import { applyRateEdit, ewayDocOf, stockRateToSave } from '@/lib/tally/engine/gst-returns';
import { itc04 } from '@/lib/tally/engine/job-work';
import { newId } from '@/lib/tally/ids';
import { createSampleCompany } from '@/lib/tally/sample';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import { buildTallyXml, parseTallyXml } from '@/lib/tally/tallyxml';
import type { Ledger, StockItem, TallyRecord, Voucher } from '@/lib/tally/types';
import { elements } from '../fixtures/tally/helpers';

/** Apparel: 5% up to ₹2,500 a piece, 18% above (22-Sep-2025); before: ₹1,000, 5% / 12%. */
const APPAREL = [
  { upTo: 2500, rate: 5 },
  { upTo: null, rate: 18 },
];
const APPAREL_2017 = [
  { upTo: 1000, rate: 5 },
  { upTo: null, rate: 12 },
];

async function setup() {
  const store = new TallyStore();
  await store.open(`audit-gst-${newId()}`, { db: memoryDb() });
  const company = defaultCompany({
    name: 'Audit Garments',
    fyStart: '2025-04-01',
    state: 'Maharashtra',
    gstin: '27AAPFU0939F1ZV',
  });
  company.features = { ...company.features, inventory: true, integrateInventory: true, gst: true };
  company.gstRegistrationType = 'regular';
  const records = seedCompany(company);
  store.putMany(records);
  const companyId = records[0]!.id;
  const b0 = getBooks(store, companyId);
  const gid = (name: string) => b0.groupByName(name)!.id;
  const vt = (name: string) => [...b0.voucherTypes.values()].find((v) => v.data.name === name)!.id;
  const godown = [...b0.godowns.values()][0]!.id;
  const put = (kind: TallyRecord['kind'], data: unknown, id = newId()) => {
    store.put({ id, companyId, kind, data, deleted: false, updatedAt: '' } as TallyRecord);
    return id;
  };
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
  const sales = ledger('Sales', 'Sales Accounts');
  const cgst = ledger('CGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'CGST' });
  const sgst = ledger('SGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'SGST' });
  const igst = ledger('IGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'IGST' });
  const party = ledger('Mumbai Retail', 'Sundry Debtors', {
    state: 'Maharashtra',
    gstin: '27AABCU9603R1ZX',
    gstRegistrationType: 'regular',
  });
  const jobWorker = ledger('Stitch Works', 'Sundry Creditors', {
    state: 'Maharashtra',
    gstin: '27BBBCS1234K1Z2',
    gstRegistrationType: 'regular',
  });
  const unitId = put('unit', { type: 'simple', symbol: 'Pcs', decimals: 0, uqc: 'PCS-PIECES' });
  const kurta: StockItem = {
    name: 'Kurta',
    groupId: null,
    categoryId: null,
    unitId,
    gstApplicable: true,
    hsn: '6204',
    gstRate: 5,
    gstSlabs: APPAREL,
    gstHistory: [{ upTo: '2025-09-21', rate: 5, slabs: APPAREL_2017 }],
    taxability: 'taxable',
    typeOfSupply: 'goods',
    costingMethod: 'avg',
    marketValuation: 'avg-price',
    openingQty: 0,
    openingRate: 0,
    openingValue: 0,
  };
  const item = put('stockItem', kurta);
  const books = () => getBooks(store, companyId);
  const save = (data: Voucher) => put('voucher', data);
  return { store, companyId, books, vt, godown, sales, cgst, sgst, igst, party, jobWorker, item, save, put };
}

describe('GST rate by date and value per piece: every caller passes the date and the billed qty', () => {
  it('POS: a back-dated bill is taxed at the rates of its date, not of today', async () => {
    const t = await setup();
    const books = t.books();
    const lines = [{ stockItemId: t.item, godownId: t.godown, qty: 2, rate: 2000, discountPct: 0 }];
    // 1-Sep-2025: ₹2,000 a piece is above ₹1,000 → 12% (CGST 6% of 4,000 = 240).
    const old = posTotals(books, lines, t.sales, [t.cgst, t.sgst], '2025-09-01');
    expect(old.taxes.map((x) => [x.rate, x.amount])).toEqual([
      [6, 240],
      [6, 240],
    ]);
    // 1-Nov-2025: up to ₹2,500 → 5%.
    const now = posTotals(books, lines, t.sales, [t.cgst, t.sgst], '2025-11-01');
    expect(now.taxes.map((x) => [x.rate, x.amount])).toEqual([
      [2.5, 100],
      [2.5, 100],
    ]);
    const v = buildPosVoucher(books, {
      voucherTypeId: t.vt('Sales'),
      number: '1',
      date: '2025-09-01',
      lines,
      salesLedgerId: t.sales,
      taxLedgerIds: [t.cgst, t.sgst],
      payments: [
        {
          mode: 'cash',
          ledgerId: [...books.ledgers.values()].find((l) => l.data.special === 'cash')!.id,
          amount: 0,
        },
      ],
    });
    const amountOf = (id: string) =>
      v.ledgerEntries.filter((e) => e.ledgerId === id).reduce((s, e) => s + e.amount, 0);
    expect(amountOf(t.cgst)).toBe(-240);
    expect(amountOf(t.sgst)).toBe(-240);
    // The saved voucher agrees with the GST returns (no "Tax amount differs" issue).
    const doc = gstDocOf(books, {
      id: 'pos',
      companyId: t.companyId,
      kind: 'voucher',
      deleted: false,
      updatedAt: '',
      data: v,
    });
    expect(doc?.lines[0]?.rate).toBe(12);
    expect(doc?.issues).toEqual([]);
  });

  it('rate history: with several "up to" dates the earliest one still running on the date applies', async () => {
    const t = await setup();
    // 12% up to 21-Sep-2025, 18% up to 31-Mar-2026, then 5% (history stored out of order).
    const id = t.put('stockItem', {
      name: 'Thread',
      groupId: null,
      categoryId: null,
      unitId: [...t.books().units.values()][0]!.id,
      gstApplicable: true,
      hsn: '5401',
      gstRate: 5,
      gstHistory: [
        { upTo: '2026-03-31', rate: 18 },
        { upTo: '2025-09-21', rate: 12 },
      ],
      costingMethod: 'avg',
      marketValuation: 'avg-price',
      openingQty: 0,
      openingRate: 0,
      openingValue: 0,
    } satisfies StockItem);
    const b = t.books();
    const on = (date: string) => gstRateOf(b, { stockItemId: id, amount: 100, qty: 1, date });
    expect([on('2025-09-21'), on('2025-09-22'), on('2026-03-31'), on('2026-04-01')]).toEqual([12, 18, 18, 5]);
    expect(gstRateOf(b, { stockItemId: id, amount: 100, qty: 1 })).toBe(5);
  });

  it('voucher editor: a free-quantity line is slabbed on the value per BILLED piece', async () => {
    const t = await setup();
    // 12 pieces delivered, 10 billed at ₹2,501: ₹2,501 a billed piece → 18%; per actual piece ₹2,084 → 5%.
    const line: ItemDraft = {
      key: 'k1',
      stockItemId: t.item,
      godownId: t.godown,
      qty: 12,
      rate: 2501,
      amount: 25010,
      extra: { billedQty: 10 },
    };
    const draft: VoucherDraft = {
      voucherTypeId: t.vt('Sales'),
      base: 'Sales',
      mode: 'item-invoice',
      number: '2',
      date: '2025-11-01',
      reference: '',
      referenceDate: null,
      partyId: t.party,
      itemLedgerId: t.sales,
      lines: [],
      items: [line],
      narration: '',
      isOptional: false,
      isPostDated: false,
      isCancelled: false,
    };
    const auto = autoTaxLines(t.books(), draft);
    expect(auto.map((l) => l.ledgerId)).toEqual([t.cgst, t.sgst]);
    draft.lines = withTrailingLine(auto.map((l) => ({ ...emptyLine(), ...l })));
    const calc = computeInvoice(t.books(), draft);
    expect(calc.lineRates.slice(0, 2)).toEqual([9, 9]);
    expect(calc.lineAmounts.slice(0, 2)).toEqual([2250.9, 2250.9]);
  });

  it('ITC-04: the challan rate is the slab of the value per piece on the challan date', async () => {
    const t = await setup();
    const challan = (date: string, number: string, rate: number) =>
      t.save({
        voucherTypeId: t.vt('Material Out'),
        number,
        date,
        mode: 'inventory',
        partyLedgerId: t.jobWorker,
        ledgerEntries: [],
        inventoryEntries: [
          {
            id: newId(),
            stockItemId: t.item,
            godownId: t.godown,
            qty: 10,
            rate,
            amount: 10 * rate,
            inward: false,
            jobRole: 'issue',
          },
          {
            id: newId(),
            stockItemId: t.item,
            godownId: t.godown,
            qty: 10,
            rate,
            amount: 10 * rate,
            inward: true,
            jobRole: 'issue-in',
          },
        ],
      });
    // ₹3,000 a piece after 22-Sep-2025 → 18%; ₹2,000 a piece on 1-Sep-2025 → 12% (above ₹1,000).
    challan('2025-11-01', 'JW/2', 3000);
    challan('2025-09-01', 'JW/1', 2000);
    const sent = itc04(t.books(), '2025-04-01', '2026-03-31').sent;
    const byNo = Object.fromEntries(sent.map((s) => [s.challanNo, [s.cgstRate, s.sgstRate, s.igstRate]]));
    expect(byNo['JW/2']).toEqual([9, 9, 0]);
    expect(byNo['JW/1']).toEqual([6, 6, 0]);
  });

  it('e-Way Bill: a Credit Note rates its goods on the original invoice date (as the note itself is taxed)', async () => {
    const t = await setup();
    // Sales return of a ₹2,000 kurta sold on 1-Sep-2025 (12%); the note is dated 5-Oct-2025.
    const id = t.save({
      voucherTypeId: t.vt('Credit Note'),
      number: 'CN/1',
      date: '2025-10-05',
      reference: 'INV/1',
      referenceDate: '2025-09-01',
      mode: 'item-invoice',
      partyLedgerId: t.party,
      ledgerEntries: [
        { id: newId(), ledgerId: t.party, amount: -2240 },
        { id: newId(), ledgerId: t.sales, amount: 2000 },
        { id: newId(), ledgerId: t.cgst, amount: 120 },
        { id: newId(), ledgerId: t.sgst, amount: 120 },
      ],
      inventoryEntries: [
        {
          id: newId(),
          stockItemId: t.item,
          godownId: t.godown,
          qty: 1,
          rate: 2000,
          amount: 2000,
          inward: true,
          ledgerId: t.sales,
        },
      ],
    });
    const books = t.books();
    const v = books.voucherById.get(id)!;
    const doc = gstDocOf(books, v)!;
    expect(doc.lines[0]!.rate).toBe(12);
    expect(doc.issues).toEqual([]);
    const eway = ewayDocOf(books, v)!;
    expect(eway.items.map((i) => [i.rate, i.cgst, i.sgst])).toEqual([[12, 120, 120]]);
  });
});

describe('sample company across the 22-Sep-2025 rate change', () => {
  it('every sample invoice and note is taxed at the rate of its date (returns raise no rate issue)', async () => {
    const store = new TallyStore();
    await store.open(`audit-sample-${newId()}`, { db: memoryDb() });
    const records = createSampleCompany({ fyStart: '2025-04-01' });
    store.putMany(records);
    const books = getBooks(store, records[0]!.id);
    const bad: string[] = [];
    let before = 0;
    let after = 0;
    for (const v of books.vouchers) {
      const d = gstDocOf(books, v);
      if (!d) continue;
      if (v.data.date < '2025-09-22') before++;
      else after++;
      for (const i of d.issues)
        if (/Tax amount differs|GST is not charged/.test(i))
          bad.push(`${v.data.date} ${v.data.number}: ${i}`);
    }
    expect(before).toBeGreaterThan(0);
    expect(after).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });
});

describe('ledger (service) rates by date: "Applicable From" keeps the old rate for earlier vouchers', () => {
  const stitching = (over: Partial<Ledger> = {}): Ledger => ({
    name: 'Stitching Charges',
    groupId: 'g',
    openingBalance: 0,
    billWise: false,
    inventoryAffected: false,
    costCentresApplicable: false,
    gstApplicable: true,
    hsn: '998822',
    gstRate: 12,
    taxability: 'taxable',
    ...over,
  });

  it('applyRateEdit builds the history of a ledger too (not only of stock masters)', () => {
    const next = applyRateEdit(stitching(), { rate: 18, from: '2025-09-22' });
    expect(next.gstRate).toBe(18);
    expect(next.gstHistory).toEqual([{ upTo: '2025-09-21', rate: 12 }]);
    expect(applyRateEdit(stitching(), { rate: 18 }).gstHistory).toBeUndefined();
  });

  it('ledgerGstRate / gstRateOf / taxSummary / computeGst use the rate of the line date', async () => {
    const t = await setup();
    const id = t.put(
      'ledger',
      stitching({
        groupId: t.books().groupByName('Sales Accounts')!.id,
        gstRate: 18,
        gstHistory: [{ upTo: '2025-09-21', rate: 12 }],
      }),
    );
    const b = t.books();
    expect([
      ledgerGstRate(b, id, '2025-09-21'),
      ledgerGstRate(b, id, '2025-09-22'),
      ledgerGstRate(b, id),
    ]).toEqual([12, 18, 18]);
    expect(gstRateOf(b, { ledgerId: id, amount: 1000, date: '2025-09-01' })).toBe(12);
    const rows = taxSummary(b, [], [{ id: 'e1', ledgerId: id, amount: -1000 }], 'Maharashtra', '2025-09-01');
    expect(rows.map((r) => [r.rate, r.cgst, r.sgst])).toEqual([[12, 60, 60]]);
    const gst = computeGst(
      b,
      [{ ledgerId: id, amount: 1000 }],
      [t.cgst, t.sgst],
      'Maharashtra',
      '2025-09-01',
    );
    expect([gst.get(t.cgst)?.amount, gst.get(t.sgst)?.amount]).toEqual([60, 60]);
  });

  it('Tally XML: one dated GSTDETAILS.LIST per ledger rate, read back and re-exported unchanged', async () => {
    const t = await setup();
    t.put(
      'ledger',
      stitching({
        groupId: t.books().groupByName('Sales Accounts')!.id,
        gstRate: 18,
        gstHistory: [{ upTo: '2025-09-21', rate: 12 }],
      }),
    );
    const out = buildTallyXml(t.books(), { scope: 'masters' }).text;
    const el = elements(out, 'LEDGER').find((e) => e.includes('NAME="Stitching Charges"'))!;
    expect(el.match(/<GSTDETAILS\.LIST>/g)).toHaveLength(2);
    expect(el).toContain('<APPLICABLEFROM>20170701</APPLICABLEFROM>');
    expect(el).toContain('<APPLICABLEFROM>20250922</APPLICABLEFROM>');
    const back = parseTallyXml(out, { books: null, fileName: 'back.xml' });
    const store = new TallyStore();
    await store.open(`audit-xml-${newId()}`, { db: memoryDb() });
    store.putMany(back.records);
    const b = getBooks(store, back.records.find((r) => r.kind === 'company')!.id);
    const l = [...b.ledgers.values()].find((x) => x.data.name === 'Stitching Charges')!.data;
    expect([l.gstRate, l.gstHistory]).toEqual([18, [{ upTo: '2025-09-21', rate: 12 }]]);
    expect(buildTallyXml(b, { scope: 'masters' }).text).toBe(out);
  });
});

describe('slab-wise items: the flat rate is dropped, the lowest slab is the explicit fallback', () => {
  const thread: StockItem = {
    name: 'Kurta',
    groupId: null,
    categoryId: null,
    unitId: null,
    gstApplicable: true,
    hsn: '6204',
    gstRate: 12,
    costingMethod: 'avg',
    marketValuation: 'avg-price',
    openingQty: 0,
    openingRate: 0,
    openingValue: 0,
  };

  it('stockRateToSave (item / group forms): slabs on → no flat rate; the old rate goes to history', () => {
    const plain = stockRateToSave(thread, { gstRate: 12, gstSlabs: APPAREL }, null);
    expect([plain.gstRate, plain.gstSlabs, plain.gstHistory]).toEqual([undefined, APPAREL, undefined]);
    const dated = stockRateToSave(thread, { gstRate: 12, gstSlabs: APPAREL }, '2025-09-22');
    expect([dated.gstRate, dated.gstSlabs, dated.gstHistory]).toEqual([
      undefined,
      APPAREL,
      [{ upTo: '2025-09-21', rate: 12 }],
    ]);
    // Slabs off: the flat rate stays; the last slab is always open-ended.
    expect(stockRateToSave(thread, { gstRate: 12, gstSlabs: undefined }, null).gstRate).toBe(12);
    expect(stockRateToSave(thread, { gstSlabs: [{ upTo: 2500, rate: 5 }] }, null).gstSlabs).toEqual([
      { upTo: null, rate: 5 },
    ]);
  });

  it('applyRateEdit (GST Rate Setup Alt+W): setting slabs drops a stale flat rate', async () => {
    const slabbed = applyRateEdit(thread, { slabs: APPAREL });
    expect([slabbed.gstRate, slabbed.gstSlabs]).toEqual([undefined, APPAREL]);
    const t = await setup();
    const id = t.put('stockItem', { ...slabbed, unitId: [...t.books().units.values()][0]!.id });
    // A line without quantity is taxed at the lowest slab, not at the old 12%.
    expect(gstRateOf(t.books(), { stockItemId: id, amount: 5000 })).toBe(5);
  });
});
