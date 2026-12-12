/**
 * GST law as in force in December 2026 (FY 2026-27), rule by rule — each test names its source:
 *
 *   rates by value per piece   apparel ≤ ₹2,500 5% / above 18% from 22-Sep-2025, ≤ ₹1,000 5% / 12% before
 *                              (Notification 9/2025-CT(Rate) Sch. I S.No. 388-389; 1/2017-CT(Rate))
 *   rates by voucher date      a rate changed on 22-Sep-2025 still applies to earlier vouchers; a note
 *                              follows the rate of the invoice it adjusts (s.34)
 *   sample company rates       thread / zips / labels / tapes / cartons 5%, buttons / paper tags 18%
 *   reverse charge             GSTR-3B 3.1(d) liability paid in cash (s.49(4)), ITC in 4(A)(3) "ISRC"
 *   set-off                    Rule 88A: IGST credit first, without leaving CGST / SGST credit idle
 *   HSN digits                 6 digits when the previous year's AATO > ₹5 crore (Notification 78/2020-CT)
 *   e-Way Bill                 value *exceeding* ₹50,000 (Rule 138(1)); job work to another State always
 *   e-Invoice                  AATO ≥ ₹10 crore: IRP refuses documents older than 30 days (GSTN, 1-Apr-2025);
 *                              applies above ₹5 crore in any year from 2017-18 (Notification 10/2023-CT)
 *   supplier credit notes      netted in GSTR-3B 4(A), negative allowed, from the Jan-2023 period
 *                              (GSTN advisory 17-Feb-2023; GSTR-2B FAQ), 4(B)(2) before; GSTR-9 6B net
 *   LUT                        RFD-11 is for one financial year (Rule 96A(1))
 *   B2CL credit notes          the limit on the original invoice's date (₹2.5 lakh before 1-Aug-2024)
 *   Tally XML                  dated GSTDETAILS.LIST (APPLICABLEFROM) and "On Item Rate" GSTSLABRATES.LIST
 *                              round trip without loss
 */
import { describe, expect, it } from 'vitest';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks } from '@/lib/tally/engine/books';
import { computeGst, gstRateDate, gstRateOf, slabRate } from '@/lib/tally/engine/gst';
import { gstr1Filing, gstr1Issues, gstr3bFiling, hsnProblem } from '@/lib/tally/engine/gst-filing';
import { aatoFromBooks, gstDocOf, gstr3b, setOff } from '@/lib/tally/engine/gst-reports';
import {
  applyRateEdit,
  einvoiceApplicability,
  einvoiceDocs,
  einvoiceIssues,
  einvoiceLimit,
  ewayDocOf,
  gstr9,
} from '@/lib/tally/engine/gst-returns';
import { lutValidOn, lutValidTo } from '@/lib/tally/engine/lut';
import { newId } from '@/lib/tally/ids';
import { buildTallyXml, parseTallyXml } from '@/lib/tally/tallyxml';
import { elements, importGarments } from '../fixtures/tally/helpers';
import { createSampleCompany } from '@/lib/tally/sample';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type {
  GstRateSlab,
  Kind,
  KindData,
  Ledger,
  LedgerEntry,
  StockItem,
  TallyRecord,
  Voucher,
} from '@/lib/tally/types';

const GSTIN = '27AAPFU0939F1ZV';
const APPAREL: GstRateSlab[] = [
  { upTo: 2500, rate: 5 },
  { upTo: null, rate: 18 },
];
const APPAREL_2017: GstRateSlab[] = [
  { upTo: 1000, rate: 5 },
  { upTo: null, rate: 12 },
];

async function setup(fyStart = '2026-04-01') {
  const store = new TallyStore();
  await store.open(`gst-law-${newId()}`, { db: memoryDb() });
  const company = defaultCompany({
    name: 'Law Test',
    fyStart,
    state: 'Maharashtra',
    gstin: GSTIN,
    features: { inventory: true, integrateInventory: true, gst: true, billWise: true } as never,
  });
  company.address = 'Plot 1, MIDC, Andheri East';
  company.pincode = '400093';
  const records = seedCompany(company);
  store.putMany(records);
  const companyId = records[0]!.id;
  const put = <K extends Kind>(kind: K, data: KindData[K], id = newId()) => {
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
  const duty = (name: string, head: 'CGST' | 'SGST' | 'IGST') =>
    ledger(name, 'Duties & Taxes', { taxType: 'gst', gstDutyHead: head });
  const L = {
    outC: duty('Output CGST', 'CGST'),
    outS: duty('Output SGST', 'SGST'),
    outI: duty('Output IGST', 'IGST'),
    inC: duty('Input CGST', 'CGST'),
    inS: duty('Input SGST', 'SGST'),
    inI: duty('Input IGST', 'IGST'),
    sales: ledger('Sales', 'Sales Accounts'),
    purchase: ledger('Purchase', 'Purchase Accounts'),
  };
  const P = {
    local: ledger('Local Buyer', 'Sundry Debtors', {
      gstin: '27AABCU9603R1ZN',
      state: 'Maharashtra',
      gstRegistrationType: 'regular',
      address: 'Dadar, Mumbai',
      pincode: '400014',
    }),
    unregInter: ledger('Karnataka Shop', 'Sundry Debtors', {
      state: 'Karnataka',
      gstRegistrationType: 'unregistered',
    }),
    transporter: ledger('Road Carrier', 'Sundry Creditors', {
      gstin: '27AACCS1234P1Z5',
      state: 'Maharashtra',
      gstRegistrationType: 'regular',
    }),
    jobWorker: ledger('Surat Stitching', 'Sundry Creditors', {
      gstin: '24AADCS5555K1Z4',
      state: 'Gujarat',
      gstRegistrationType: 'regular',
      address: 'Ring Road, Surat',
      pincode: '395002',
    }),
    localJobWorker: ledger('Bhiwandi Stitching', 'Sundry Creditors', {
      gstin: '27AACCS1234P1Z5',
      state: 'Maharashtra',
      gstRegistrationType: 'regular',
    }),
  };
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
  const I = {
    kurta: item('Kurta', {
      hsn: '6204',
      gstRate: 5,
      gstSlabs: APPAREL,
      gstHistory: [{ upTo: '2025-09-21', rate: 5, slabs: APPAREL_2017 }],
    }),
    thread: item('Sewing Thread', {
      hsn: '5401',
      gstRate: 5,
      gstHistory: [{ upTo: '2025-09-21', rate: 12 }],
    }),
    freight: item('GTA Freight', { hsn: '9965', gstRate: 5, typeOfSupply: 'services' }),
  };

  /** An item invoice; taxes [ledger, amount]; revenue sign as the posting of the sales/purchase line. */
  const invoice = (
    type: 'Sales' | 'Purchase' | 'Credit Note' | 'Debit Note' | 'Material Out',
    date: string,
    number: string,
    party: string,
    lines: { item: string; qty: number; rate: number }[],
    taxes: [string, number][],
    extra: Partial<Voucher> = {},
  ) => {
    const revenueSign = type === 'Sales' || type === 'Debit Note' ? -1 : 1;
    const revenue = type === 'Purchase' || type === 'Debit Note' ? L.purchase : L.sales;
    const total = lines.reduce((s, l) => s + l.qty * l.rate, 0);
    const taxTotal = taxes.reduce((s, [, a]) => s + a, 0);
    const entries: LedgerEntry[] =
      type === 'Material Out'
        ? []
        : [
            { id: newId(), ledgerId: party, amount: -revenueSign * (total + taxTotal) },
            { id: newId(), ledgerId: revenue, amount: revenueSign * total },
            ...taxes.map(([ledgerId, a]) => ({ id: newId(), ledgerId, amount: revenueSign * a })),
          ];
    return put('voucher', {
      voucherTypeId: vt(type),
      number,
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
        inward: type === 'Purchase' || type === 'Credit Note',
        ledgerId: type === 'Material Out' ? null : revenue,
      })),
      ...extra,
    });
  };
  const books = () => getBooks(store, companyId);
  return { store, companyId, put, books, L, P, I, invoice };
}

describe('rates by sale value per piece and by voucher date (22-Sep-2025 rate change)', () => {
  it('applies apparel slabs on the value per piece: ₹2,500 → 5%, ₹2,500.01 → 18%', async () => {
    const t = await setup();
    const b = t.books();
    const on = '2026-12-12';
    expect(gstRateOf(b, { stockItemId: t.I.kurta, amount: 25000, qty: 10, date: on })).toBe(5);
    expect(gstRateOf(b, { stockItemId: t.I.kurta, amount: 25000.1, qty: 10, date: on })).toBe(18);
    // No quantity (e.g. a value-only line): the flat rate of the master.
    expect(gstRateOf(b, { stockItemId: t.I.kurta, amount: 99999, date: on })).toBe(5);
    expect(slabRate(APPAREL, 2500)).toBe(5);
    expect(slabRate(APPAREL, 2501)).toBe(18);
  });

  it('keeps the old slabs (₹1,000: 5% / 12%) and old rates for vouchers up to 21-Sep-2025', async () => {
    const t = await setup();
    const b = t.books();
    const kurta = (amount: number, date: string) =>
      gstRateOf(b, { stockItemId: t.I.kurta, amount, qty: 1, date });
    expect(kurta(1000, '2025-09-21')).toBe(5);
    expect(kurta(1200, '2025-09-21')).toBe(12);
    expect(kurta(1200, '2025-09-22')).toBe(5);
    expect(kurta(3000, '2025-09-21')).toBe(12);
    expect(kurta(3000, '2025-09-22')).toBe(18);
    const thread = (date?: string) => gstRateOf(b, { stockItemId: t.I.thread, amount: 100, qty: 1, date });
    expect(thread('2025-09-21')).toBe(12);
    expect(thread('2025-09-22')).toBe(5);
    expect(thread()).toBe(5);
  });

  it('computes invoice GST at the rate of the voucher date and value per piece', async () => {
    const t = await setup();
    const b = t.books();
    const lines = [{ stockItemId: t.I.kurta, amount: 30000, qty: 10 }]; // ₹3,000 a piece
    const now = computeGst(b, lines, [t.L.outC, t.L.outS], 'Maharashtra', '2026-05-01');
    expect(now.get(t.L.outC)).toEqual({ amount: 2700, rate: 9 });
    const before = computeGst(b, lines, [t.L.outC, t.L.outS], 'Maharashtra', '2025-09-01');
    expect(before.get(t.L.outC)).toEqual({ amount: 1800, rate: 6 });
  });

  it('taxes a credit / debit note at the rate of the invoice it adjusts (s.34)', async () => {
    expect(gstRateDate('Credit Note', '2025-10-05', '2025-09-10')).toBe('2025-09-10');
    expect(gstRateDate('Debit Note', '2025-10-05', '2025-09-10')).toBe('2025-09-10');
    expect(gstRateDate('Sales', '2025-10-05', '2025-09-10')).toBe('2025-10-05');
    const t = await setup('2025-04-01');
    // Thread sold on 10-Sep-2025 at 12%; part returned on 5-Oct-2025: the note keeps 12%.
    t.invoice(
      'Sales',
      '2025-09-10',
      'S/1',
      t.P.local,
      [{ item: t.I.thread, qty: 100, rate: 50 }],
      [
        [t.L.outC, 300],
        [t.L.outS, 300],
      ],
    );
    const cn = t.invoice(
      'Credit Note',
      '2025-10-05',
      'CN/1',
      t.P.local,
      [{ item: t.I.thread, qty: 10, rate: 50 }],
      [
        [t.L.outC, 30],
        [t.L.outS, 30],
      ],
      { reference: 'S/1', referenceDate: '2025-09-10' },
    );
    const d = gstDocOf(t.books(), t.books().voucherById.get(cn)!)!;
    expect(d.lines[0]!.rate).toBe(12);
    expect(d.issues).toEqual([]);
  });

  it('rate setup "Applicable From" keeps the replaced rate for earlier vouchers', () => {
    const thread: StockItem = {
      name: 'Thread',
      groupId: null,
      categoryId: null,
      unitId: null,
      gstApplicable: true,
      hsn: '5401',
      gstRate: 12,
      costingMethod: 'avg',
      marketValuation: 'avg-price',
      openingQty: 0,
      openingRate: 0,
      openingValue: 0,
    };
    const next = applyRateEdit(thread, { rate: 5, from: '2025-09-22' });
    expect(next.gstRate).toBe(5);
    expect(next.gstHistory).toEqual([{ upTo: '2025-09-21', rate: 12 }]);
    // Without a date the new rate applies to every voucher (no history).
    expect(applyRateEdit(thread, { rate: 5 }).gstHistory).toBeUndefined();
    const slabbed = applyRateEdit({ ...thread, gstRate: 5 }, { slabs: APPAREL, from: '2025-09-22' });
    expect(slabbed.gstSlabs).toEqual(APPAREL);
    expect(slabbed.gstHistory).toEqual([{ upTo: '2025-09-21', rate: 5 }]);
  });
});

describe('sample company rates (Notification 9/2025-CT(Rate), w.e.f. 22-Sep-2025)', () => {
  const records = createSampleCompany({ fyStart: '2026-04-01', seed: 3 });
  const items = new Map(
    records
      .filter((r) => r.kind === 'stockItem')
      .map((r) => [(r.data as StockItem).name, r.data as StockItem]),
  );
  it.each([
    ['Sewing Thread Cone', '5401', 5, 12],
    ['Metal Zippers 7 inch', '9607', 5, 18],
    ['Woven Labels', '5807', 5, 12],
    ['Elastic Tape', '5806', 5, 12],
    ['Corrugated Cartons', '4819', 5, 12],
    ['Shirt Buttons 14L', '9606', 18, undefined],
    ['Hang Tags', '4821', 18, undefined],
    ['Poly Bags', '3923', 18, undefined],
    ['Cotton Poplin Fabric', '5208', 5, undefined],
  ])('%s (HSN %s) is %d%%, earlier %s', (name, hsn, rate, before) => {
    const it = items.get(name)!;
    expect(it.hsn).toBe(hsn);
    expect(it.gstRate).toBe(rate);
    expect(it.gstHistory?.[0]?.rate).toBe(before);
  });
  it('apparel is slab-wise: the ₹1,850 blazer is 5% now (12% before 22-Sep-2025)', () => {
    const blazer = items.get("Men's Blazer")!;
    expect(blazer.gstRate).toBe(5);
    expect(blazer.gstSlabs).toEqual(APPAREL);
    expect(blazer.gstHistory).toEqual([{ upTo: '2025-09-21', rate: 5, slabs: APPAREL_2017 }]);
  });
});

describe('GSTR-3B reverse charge and set-off', () => {
  it('puts reverse-charge purchases in 3.1(d), pays that tax in cash and takes ITC in 4(A)(3)', async () => {
    const t = await setup();
    t.invoice(
      'Sales',
      '2026-04-05',
      'S/1',
      t.P.local,
      [{ item: t.I.kurta, qty: 100, rate: 1000 }],
      [
        [t.L.outC, 2500],
        [t.L.outS, 2500],
      ],
    );
    // GTA freight under reverse charge: no tax on the bill, ₹10,000 at 5%.
    const rcm = t.invoice(
      'Purchase',
      '2026-04-08',
      'GTA/9',
      t.P.transporter,
      [{ item: t.I.freight, qty: 1, rate: 10000 }],
      [],
      { reverseCharge: true },
    );
    const b = t.books();
    const d = gstDocOf(b, b.voucherById.get(rcm)!)!;
    expect(d.reverseCharge).toBe(true);
    expect(d.issues).toEqual([]); // no "GST is not charged" for reverse charge
    const r = gstr3b(b, '2026-04-01', '2026-04-30');
    const row = Object.fromEntries(r.rows.map((x) => [x.id, x]));
    expect(row['3.1d']).toMatchObject({ taxable: 10000, cgst: 250, sgst: 250 });
    const pay = Object.fromEntries(r.payment.map((p) => [p.head, p]));
    // Output CGST 2,500 is paid from the ITC (250); the RCM 250 is paid in cash on top.
    expect(pay.cgst).toMatchObject({ payable: 2750, byCgst: 250, cash: 2500 });
    expect(r.cashTotal).toBe(5000);
    const j = gstr3bFiling(b, '2026-04-01', '2026-04-30').json;
    expect(j.sup_details.isup_rev).toMatchObject({ txval: 10000, camt: 250, samt: 250 });
    expect(j.itc_elg.itc_avl.find((x) => x.ty === 'ISRC')).toMatchObject({ camt: 250, samt: 250 });
    expect(j.itc_elg.itc_avl.find((x) => x.ty === 'OTH')).toMatchObject({ camt: 0, samt: 0 });
    expect(j.eco_dtls).toEqual({
      eco_sup: { txval: 0, iamt: 0, camt: 0, samt: 0, csamt: 0 },
      eco_reg_sup: { txval: 0 },
    });
    // GSTR-9: Table 4G (inward under reverse charge) and 6D (its ITC, registered supplier), not 6B.
    const g9 = gstr9(b, '2026-04-01', '2027-03-31');
    const g9row = (id: string) => g9.parts.flatMap((p) => p.rows).find((r) => r.id === id)!;
    expect(g9row('4G')).toMatchObject({ taxable: 10000, cgst: 250, sgst: 250 });
    expect(g9row('6D')).toMatchObject({ cgst: 250, sgst: 250 });
    expect(g9row('6Bs')).toMatchObject({ cgst: 0, sgst: 0 });
  });

  it('uses IGST credit where CGST / SGST credit cannot pay (Rule 88A), leaving no cash to pay', () => {
    const r = setOff({ igst: 0, cgst: 100, sgst: 100, cess: 0 }, { igst: 100, cgst: 100, sgst: 0, cess: 0 });
    expect(r.cash).toBe(0);
    const pay = Object.fromEntries(r.payment.map((p) => [p.head, p]));
    expect(pay.sgst).toMatchObject({ byIgst: 100, cash: 0 });
    expect(pay.cgst).toMatchObject({ byCgst: 100, byIgst: 0 });
  });
});

describe('HSN digits by aggregate turnover (Notification 78/2020-CT)', () => {
  it('needs 6 digits when the previous year turnover is above ₹5 crore', async () => {
    expect(hsnProblem('6204')).toBeNull();
    expect(hsnProblem('6204', 6)).toMatch(/at least 6 digits/);
    expect(hsnProblem('620442', 6)).toBeNull();
    const t = await setup('2025-04-01');
    // FY 2025-26: ₹6 crore of sales (12,000 kurtas at ₹5,000).
    t.invoice(
      'Sales',
      '2025-12-01',
      'S/BIG',
      t.P.local,
      [{ item: t.I.kurta, qty: 12000, rate: 5000 }],
      [
        [t.L.outC, 5400000],
        [t.L.outS, 5400000],
      ],
    );
    t.invoice(
      'Sales',
      '2026-04-05',
      'S/1',
      t.P.local,
      [{ item: t.I.kurta, qty: 10, rate: 1000 }],
      [
        [t.L.outC, 250],
        [t.L.outS, 250],
      ],
    );
    const b = t.books();
    expect(aatoFromBooks(b, '2026-04-05')).toBe(60000000);
    expect(aatoFromBooks(b, '2025-12-01')).toBeNull(); // FY 2024-25 is not in these books
    const issues = gstr1Issues(b, '2026-04-01', '2026-04-30');
    expect(issues.some((i) => /at least 6 digits/.test(i.message))).toBe(true);
    // Below ₹5 crore (the FY 2025-26 sale alone, filed in that year): 4 digits are enough.
    expect(gstr1Issues(b, '2025-12-01', '2025-12-31').some((i) => /6 digits/.test(i.message))).toBe(false);
  });
});

describe('e-Way Bill (Rule 138)', () => {
  it('is needed only when the consignment value exceeds the limit (₹50,000)', async () => {
    const t = await setup();
    const v = t.invoice(
      'Sales',
      '2026-04-05',
      'S/1',
      t.P.local,
      [{ item: t.I.thread, qty: 100, rate: 500 }],
      [
        [t.L.outC, 1250],
        [t.L.outS, 1250],
      ],
    );
    const b = t.books();
    const rec = b.voucherById.get(v)!;
    expect(ewayDocOf(b, rec)!.consignmentValue).toBe(52500);
    expect(ewayDocOf(b, rec)!.status).toBe('pending');
    expect(ewayDocOf(b, rec, 52500)!.status).toBe('not-applicable'); // equal to the limit: not needed
    expect(ewayDocOf(b, rec, 52499.99)!.status).toBe('pending');
  });

  it('job work: goods sent to a job worker in another State need one whatever the value', async () => {
    const t = await setup();
    const inter = t.invoice(
      'Material Out',
      '2026-04-06',
      'MO/1',
      t.P.jobWorker,
      [{ item: t.I.thread, qty: 10, rate: 100 }],
      [],
    );
    const local = t.invoice(
      'Material Out',
      '2026-04-06',
      'MO/2',
      t.P.localJobWorker,
      [{ item: t.I.thread, qty: 10, rate: 100 }],
      [],
    );
    const b = t.books();
    const d = ewayDocOf(b, b.voucherById.get(inter)!)!;
    expect(d).toMatchObject({ supplyType: 'O', subSupplyType: 4, docType: 'CHL', status: 'pending' });
    expect(ewayDocOf(b, b.voucherById.get(local)!)!.status).toBe('not-applicable');
  });
});

describe('credit notes received from suppliers (our purchase Debit Note) in GSTR-3B Table 4', () => {
  const buyAndReturn = (t: Awaited<ReturnType<typeof setup>>, buy: string, ret: string) => {
    t.invoice(
      'Purchase',
      buy,
      'P/1',
      t.P.localJobWorker,
      [{ item: t.I.thread, qty: 10, rate: 100 }],
      [
        [t.L.inC, 25],
        [t.L.inS, 25],
      ],
    );
    t.invoice(
      'Debit Note',
      ret,
      'DN/1',
      t.P.localJobWorker,
      [{ item: t.I.thread, qty: 2, rate: 100 }],
      [
        [t.L.inC, 5],
        [t.L.inS, 5],
      ],
    );
  };
  const rows = (b: ReturnType<Awaited<ReturnType<typeof setup>>['books']>, from: string, to: string) =>
    Object.fromEntries(gstr3b(b, from, to).rows.map((x) => [x.id, x]));

  it('nets them in 4(A)(5) from the January 2023 period, negative when no invoice is in the month', async () => {
    const t = await setup();
    buyAndReturn(t, '2026-04-10', '2026-05-12');
    const b = t.books();
    expect(rows(b, '2026-04-01', '2026-05-31')['4A']).toMatchObject({ cgst: 20, sgst: 20 });
    expect(rows(b, '2026-04-01', '2026-05-31')['4B']).toMatchObject({ cgst: 0, sgst: 0 });
    // May alone: 4(A)(5) is -5 (the portal accepts negative values in Table 4), 4(B)(2) stays nil.
    const may = rows(b, '2026-05-01', '2026-05-31');
    expect(may['4A']).toMatchObject({ cgst: -5, sgst: -5 });
    expect(may['4C']).toMatchObject({ cgst: -5, sgst: -5 });
    const j = gstr3bFiling(b, '2026-05-01', '2026-05-31').json;
    expect(j.itc_elg.itc_avl.find((x) => x.ty === 'OTH')).toMatchObject({ camt: -5, samt: -5 });
    expect(j.itc_elg.itc_rev.find((x) => x.ty === 'OTH')).toMatchObject({ camt: 0, samt: 0 });
    // GSTR-9: 6A (= 3B 4A) and 6B are net, 7H is empty, so 6J has no difference.
    const g9 = gstr9(b, '2026-04-01', '2027-03-31');
    const g9row = (id: string) => g9.parts.flatMap((p) => p.rows).find((r) => r.id === id)!;
    expect(g9row('6A')).toMatchObject({ cgst: 20, sgst: 20 });
    expect(g9row('6Bi')).toMatchObject({ cgst: 20, sgst: 20 });
    expect(g9row('6J')).toMatchObject({ cgst: 0, sgst: 0 });
    expect(g9row('7H')).toMatchObject({ cgst: 0, sgst: 0 });
  });

  it('kept them in 4(B)(2) and GSTR-9 7H before the January 2023 period', async () => {
    const t = await setup('2022-04-01');
    buyAndReturn(t, '2022-11-05', '2022-11-20');
    const b = t.books();
    const r = rows(b, '2022-11-01', '2022-11-30');
    expect(r['4A']).toMatchObject({ cgst: 25, sgst: 25 });
    expect(r['4B']).toMatchObject({ cgst: 5, sgst: 5 });
    expect(r['4C']).toMatchObject({ cgst: 20, sgst: 20 });
    const g9 = gstr9(b, '2022-04-01', '2023-03-31');
    const g9row = (id: string) => g9.parts.flatMap((p) => p.rows).find((x) => x.id === id)!;
    expect(g9row('6Bi')).toMatchObject({ cgst: 25, sgst: 25 });
    expect(g9row('7H')).toMatchObject({ cgst: 5, sgst: 5 });
  });
});

describe('e-Invoice applicability (Rule 48(4), Notification 10/2023-CT)', () => {
  const bigYear = (t: Awaited<ReturnType<typeof setup>>, qty: number) =>
    t.invoice(
      'Sales',
      '2025-12-01',
      'S/BIG',
      t.P.local,
      [{ item: t.I.kurta, qty, rate: 5000 }],
      [
        [t.L.outC, qty * 450],
        [t.L.outS, qty * 450],
      ],
    );
  const setCompany = (t: Awaited<ReturnType<typeof setup>>, patch: object) =>
    t.put('company', { ...t.books().data, ...patch }, t.companyId);

  it('uses the limit of the document date: ₹5 crore from 1-Aug-2023, ₹10 crore before', () => {
    expect(einvoiceLimit('2026-12-12')).toBe(5_00_00_000);
    expect(einvoiceLimit('2023-08-01')).toBe(5_00_00_000);
    expect(einvoiceLimit('2023-07-31')).toBe(10_00_00_000);
    expect(einvoiceLimit('2021-04-01')).toBe(50_00_00_000);
    expect(einvoiceLimit('2020-09-30')).toBeNull();
  });

  it('Auto applies it when a year in the books has turnover above ₹5 crore; Yes / No override', async () => {
    const t = await setup('2025-04-01');
    bigYear(t, 9000); // ₹4.5 crore in FY 2025-26
    expect(einvoiceApplicability(t.books(), '2026-05-01').applicable).toBe(false);
    setCompany(t, { eInvoicing: 'yes' });
    expect(einvoiceApplicability(t.books(), '2026-05-01')).toMatchObject({ applicable: true });
    setCompany(t, { eInvoicing: undefined });
    t.invoice(
      'Sales',
      '2026-01-10',
      'S/BIG2',
      t.P.local,
      [{ item: t.I.kurta, qty: 3000, rate: 5000 }],
      [
        [t.L.outC, 1350000],
        [t.L.outS, 1350000],
      ],
    ); // FY 2025-26 now ₹6 crore
    const yes = einvoiceApplicability(t.books(), '2026-05-01');
    expect(yes.applicable).toBe(true);
    expect(yes.reason).toMatch(/FY 2025-26/);
    // Only preceding years count: FY 2025-26's own documents are not yet covered.
    expect(einvoiceApplicability(t.books(), '2025-12-15').applicable).toBe(false);
    setCompany(t, { eInvoicing: 'no' });
    expect(einvoiceApplicability(t.books(), '2026-05-01').applicable).toBe(false);
  });

  it('exempts an SEZ unit (Notification 13/2020-CT) and a bill of supply (Rule 49)', async () => {
    const t = await setup('2025-04-01');
    bigYear(t, 12000);
    setCompany(t, { gstRegistrationType: 'sez' });
    expect(einvoiceApplicability(t.books(), '2026-05-01')).toMatchObject({ applicable: false });
    expect(einvoiceApplicability(t.books(), '2026-05-01').reason).toMatch(/SEZ unit/);
    const nil = t.put('stockItem', {
      ...t.books().stockItems.get(t.I.kurta)!.data,
      name: 'Khadi (exempt)',
      gstRate: 0,
      gstSlabs: undefined,
      gstHistory: undefined,
      taxability: 'exempt',
    } as StockItem);
    const bos = t.invoice('Sales', '2026-05-02', 'BOS/1', t.P.local, [{ item: nil, qty: 1, rate: 500 }], []);
    const docs = einvoiceDocs(t.books(), '2026-05-01', '2026-05-31');
    expect(docs.some((d) => d.voucherId === bos)).toBe(false);
  });
});

describe('e-Invoice 30-day reporting limit (AATO ≥ ₹10 crore, from 1-Apr-2025)', () => {
  it('flags documents older than 30 days only above the turnover limit', async () => {
    const t = await setup('2025-04-01');
    const old = t.invoice(
      'Sales',
      '2026-04-05',
      'S/OLD',
      t.P.local,
      [{ item: t.I.kurta, qty: 10, rate: 1000 }],
      [
        [t.L.outC, 250],
        [t.L.outS, 250],
      ],
    );
    const has30 = () => {
      const b = t.books();
      const e = einvoiceDocs(b, '2026-04-01', '2026-04-30').find((x) => x.voucherId === old)!;
      return einvoiceIssues(b, e).some((i) => /30 days/.test(i));
    };
    expect(has30()).toBe(false);
    // FY 2025-26 turnover ₹12 crore.
    t.invoice(
      'Sales',
      '2025-12-01',
      'S/BIG',
      t.P.local,
      [{ item: t.I.kurta, qty: 24000, rate: 5000 }],
      [
        [t.L.outC, 10800000],
        [t.L.outS, 10800000],
      ],
    );
    expect(has30()).toBe(true);
  });
});

describe('LUT and B2CL notes', () => {
  it('an LUT without "valid to" lasts until 31 March of its financial year (Rule 96A(1))', () => {
    const lut = { number: 'AD270326000123X', from: '2026-04-01' };
    expect(lutValidTo(lut)).toBe('2027-03-31');
    expect(lutValidOn(lut, '2027-03-31')).toBe(true);
    expect(lutValidOn(lut, '2027-04-01')).toBe(false);
    expect(lutValidTo({ number: 'X', date: '2026-03-25' })).toBe('2026-03-31');
  });

  it('classes a note on an inter-State B2C invoice by the B2CL limit of the invoice date', async () => {
    const t = await setup('2024-04-01');
    // ₹1.5 lakh inter-State B2C invoice of July 2024 (limit then ₹2.5 lakh: Table 7 B2CS).
    t.invoice(
      'Sales',
      '2024-07-20',
      'S/JUL',
      t.P.unregInter,
      [{ item: t.I.thread, qty: 1, rate: 142857.14 }],
      [[t.L.outI, 17142.86]],
    );
    t.invoice(
      'Credit Note',
      '2024-08-10',
      'CN/AUG',
      t.P.unregInter,
      [{ item: t.I.thread, qty: 1, rate: 10000 }],
      [[t.L.outI, 1200]],
      { reference: 'S/JUL', referenceDate: '2024-07-20' },
    );
    const f = gstr1Filing(t.books(), '2024-08-01', '2024-08-31');
    expect(f.json.cdnur ?? []).toEqual([]);
    expect(f.json.b2cs?.length).toBeGreaterThan(0);
  });
});

describe('Tally XML: slab-wise rates and dated GST details', () => {
  const reimport = async (text: string) => {
    const back = parseTallyXml(text, { books: null, fileName: 'back.xml' });
    const store = new TallyStore();
    await store.open(`gst-law-xml-${newId()}`, { db: memoryDb() });
    store.putMany(back.records);
    return getBooks(store, back.records.find((r) => r.kind === 'company')!.id);
  };
  const itemOf = (b: ReturnType<typeof getBooks>, name: string) =>
    [...b.stockItems.values()].find((i) => i.data.name === name)!.data;

  it('exports a company created here with history and slabs, and reads them back unchanged', async () => {
    const t = await setup();
    t.put('stockGroup', {
      name: 'Readymade',
      parentId: null,
      addQuantities: true,
      gstApplicable: true,
      hsn: '6205',
      gstRate: 5,
      gstSlabs: APPAREL,
      gstHistory: [{ upTo: '2025-09-21', slabs: APPAREL_2017 }],
    });
    const out = buildTallyXml(t.books(), { scope: 'masters' }).text;
    const kurta = elements(out, 'STOCKITEM').find((e) => e.includes('NAME="Kurta"'))!;
    expect(kurta.match(/<GSTDETAILS\.LIST>/g)).toHaveLength(2);
    expect(kurta).toContain('<APPLICABLEFROM>20170701</APPLICABLEFROM>');
    expect(kurta).toContain('<APPLICABLEFROM>20250922</APPLICABLEFROM>');
    expect(kurta).toContain('<CALCULATIONTYPE>On Item Rate</CALCULATIONTYPE>');
    expect(kurta).toMatch(/<TOITEMRATE>\s*2500/);
    expect(kurta).toMatch(/<TOITEMRATE>\s*1000/);
    const b = await reimport(out);
    for (const name of ['Kurta', 'Sewing Thread']) {
      const a = itemOf(t.books(), name);
      const c = itemOf(b, name);
      expect([c.gstRate, c.gstSlabs, c.gstHistory], name).toEqual([a.gstRate, a.gstSlabs, a.gstHistory]);
    }
    const g = [...b.stockGroups.values()].find((x) => x.data.name === 'Readymade')!.data;
    expect([g.gstSlabs, g.gstHistory]).toEqual([APPAREL, [{ upTo: '2025-09-21', slabs: APPAREL_2017 }]]);
    // The rate on a voucher date follows: 18% above ₹2,500 now, 12% above ₹1,000 before 22-Sep-2025.
    const id = [...b.stockItems.values()].find((i) => i.data.name === 'Kurta')!.id;
    expect(gstRateOf(b, { stockItemId: id, amount: 3000, qty: 1, date: '2026-05-01' })).toBe(18);
    expect(gstRateOf(b, { stockItemId: id, amount: 2000, qty: 1, date: '2025-09-01' })).toBe(12);
    // Lossless: the file read back writes the same text again.
    expect(buildTallyXml(b, { scope: 'masters' }).text).toBe(out);
  });

  it('patches an imported item: older details inserted, slabs added, the rest untouched', async () => {
    const { store, books } = await importGarments();
    const before = buildTallyXml(books(), { scope: 'masters' }).text;
    const shirt = [...books().stockItems.values()].find((i) => i.data.name === 'T-Shirt')!;
    store.put({ ...shirt, data: applyRateEdit(shirt.data, { slabs: APPAREL, from: '2025-09-22' }) });
    const out = buildTallyXml(books(), { scope: 'masters' }).text;
    const el = elements(out, 'STOCKITEM').find((e) => e.includes('NAME="T-Shirt"'))!;
    expect(el.match(/<GSTDETAILS\.LIST>/g)).toHaveLength(2);
    expect(el.indexOf('20170701')).toBeLessThan(el.indexOf('20250922'));
    expect(el).toContain('<GSTSLABRATES.LIST>');
    const others = (xml: string) => elements(xml, 'STOCKITEM').filter((e) => !e.includes('NAME="T-Shirt"'));
    expect(others(out)).toEqual(others(before));
    const b = await reimport(out);
    const c = itemOf(b, 'T-Shirt');
    expect(c.gstSlabs).toEqual(APPAREL);
    expect(c.gstHistory).toEqual([{ upTo: '2025-09-21', rate: 5 }]);
    // Slabs replace the flat rate: a line without quantity falls back to the lowest slab.
    expect(c.gstRate).toBeUndefined();
    expect(buildTallyXml(b, { scope: 'masters' }).text).toBe(out);
    // Taking the slabs and history off again writes a single "On Value" entry.
    const edited = [...books().stockItems.values()].find((i) => i.data.name === 'T-Shirt')!;
    store.put({ ...edited, data: { ...edited.data, gstSlabs: undefined, gstHistory: undefined } });
    const plain = elements(buildTallyXml(books(), { scope: 'masters' }).text, 'STOCKITEM').find((e) =>
      e.includes('NAME="T-Shirt"'),
    )!;
    expect(plain.match(/<GSTDETAILS\.LIST>/g)).toHaveLength(1);
    expect(plain).toContain('<CALCULATIONTYPE>On Value</CALCULATIONTYPE>');
    expect(plain).not.toContain('GSTSLABRATES');
  });
});
