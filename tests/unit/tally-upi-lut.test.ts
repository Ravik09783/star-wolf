/**
 * UPI payment QR (lib/tally/upi.ts) and export under LUT / bond (lib/tally/engine/lut.ts):
 * UPI link building and UPI ID validation; LUT validity and warnings; export / SEZ detection
 * and the export type of an invoice; no GST rows and IGST 0 under LUT in voucher entry
 * (autoTaxLines / computeInvoice); the invoice print (endorsement, HSN summary, UPI QR); GSTR-1
 * Table 6A / SEZ placing (WOPAY / SEWOP vs WPAY).
 */
import { describe, expect, it } from 'vitest';
import {
  autoTaxLines,
  computeInvoice,
  emptyLine,
  type VoucherDraft,
} from '@/components/tally/screens/vouchers/accounting/logic';
import { buildInvoice } from '@/components/tally/screens/vouchers/extras/PrintVoucher';
import { voucherPrintDoc } from '@/components/tally/screens/export-tools/voucherPdf';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks } from '@/lib/tally/engine/books';
import { gstr1Filing } from '@/lib/tally/engine/gst-filing';
import { gstDocOf } from '@/lib/tally/engine/gst-reports';
import {
  exportEndorsement,
  exportKindOf,
  exportSupplyOf,
  exportTypeFor,
  exportUnderLut,
  lutProblem,
  lutValidOn,
  lutWarning,
} from '@/lib/tally/engine/lut';
import { vouchersToPdf } from '@/lib/tally/export/pdf';
import { newId } from '@/lib/tally/ids';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type { Company, Kind, KindData, Ledger, LedgerEntry, TallyRecord, Voucher } from '@/lib/tally/types';
import { isValidVpa, upiPayment, upiUri, vpaProblem } from '@/lib/tally/upi';

const LUT = { number: 'AD2703260012345', date: '2026-03-25', from: '2026-04-01', to: '2027-03-31' };

async function setup(company: Partial<Company> = {}) {
  const store = new TallyStore();
  await store.open(`upi-lut-${newId()}`, { db: memoryDb() });
  const records = seedCompany(
    defaultCompany({
      name: 'Star Wolf Exports',
      fyStart: '2026-04-01',
      state: 'Maharashtra',
      gstin: '27AAPFU0939F1ZV',
      features: { inventory: true, integrateInventory: true, gst: true, billWise: true } as never,
    }),
  );
  store.putMany(records);
  const companyId = records[0]!.id;
  const put = <K extends Kind>(kind: K, data: KindData[K], id = newId()) => {
    store.put({ id, companyId, kind, data, deleted: false, updatedAt: '' } as TallyRecord<K>);
    return id;
  };
  const b0 = getBooks(store, companyId);
  const vt = (name: string) => [...b0.voucherTypes.values()].find((v) => v.data.name === name)!.id;
  const ledger = (name: string, group: string, extra: Partial<Ledger> = {}) =>
    put('ledger', {
      name,
      groupId: b0.groupByName(group)!.id,
      openingBalance: 0,
      billWise: false,
      inventoryAffected: false,
      costCentresApplicable: false,
      ...extra,
    });
  const L = {
    outC: ledger('Output CGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'CGST' }),
    outS: ledger('Output SGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'SGST' }),
    outI: ledger('Output IGST', 'Duties & Taxes', { taxType: 'gst', gstDutyHead: 'IGST' }),
    sales: ledger('Sales', 'Sales Accounts'),
    usBuyer: ledger('US Buyer', 'Sundry Debtors', { country: 'USA', gstRegistrationType: 'overseas' }),
    ukBuyer: ledger('UK Buyer', 'Sundry Debtors', { country: 'United Kingdom' }),
    sezUnit: ledger('SEZ Unit', 'Sundry Debtors', {
      gstin: '24AADCS5555K1Z4',
      state: 'Gujarat',
      gstRegistrationType: 'sez',
    }),
    local: ledger('Local Buyer', 'Sundry Debtors', {
      gstin: '27AABCU9603R1ZN',
      state: 'Maharashtra',
      gstRegistrationType: 'regular',
    }),
  };
  const pcs = put('unit', { type: 'simple', symbol: 'Pcs', decimals: 0, uqc: 'PCS-PIECES' });
  const shirt = put('stockItem', {
    name: 'Shirt',
    groupId: null,
    categoryId: null,
    unitId: pcs,
    gstApplicable: true,
    gstRate: 12,
    hsn: '6205',
    costingMethod: 'avg',
    marketValuation: 'avg-price',
    openingQty: 0,
    openingRate: 0,
    openingValue: 0,
  });
  const books = () => getBooks(store, companyId);
  const setCompany = (patch: Partial<Company>) => {
    const c = store.get<'company'>(companyId)!;
    store.put({ ...c, data: { ...c.data, ...patch } });
  };
  setCompany(company);
  /** A sales invoice: 10 shirts × 1,000, with the given tax rows. */
  const sale = (number: string, party: string, taxes: [string, number][], extra: Partial<Voucher> = {}) => {
    const tax = taxes.reduce((s, [, a]) => s + a, 0);
    const entries: LedgerEntry[] = [
      { id: newId(), ledgerId: party, amount: 10000 + tax },
      { id: newId(), ledgerId: L.sales, amount: -10000 },
      ...taxes.map(([ledgerId, a]) => ({ id: newId(), ledgerId, amount: -a, isAutoTax: true })),
    ];
    return put('voucher', {
      voucherTypeId: vt('Sales'),
      number,
      date: '2026-04-10',
      partyLedgerId: party,
      mode: 'item-invoice',
      ledgerEntries: entries,
      inventoryEntries: [
        {
          id: newId(),
          stockItemId: shirt,
          godownId: null,
          qty: 10,
          rate: 1000,
          amount: 10000,
          inward: false,
          ledgerId: L.sales,
        },
      ],
      ...extra,
    });
  };
  const draft = (party: string, extra: Partial<VoucherDraft> = {}): VoucherDraft => ({
    voucherTypeId: vt('Sales'),
    base: 'Sales',
    mode: 'item-invoice',
    number: '1',
    date: '2026-04-10',
    reference: '',
    referenceDate: null,
    partyId: party,
    itemLedgerId: L.sales,
    lines: [],
    items: [{ key: 'i1', stockItemId: shirt, godownId: null, qty: 10, rate: 1000, amount: null }],
    narration: '',
    isOptional: false,
    isPostDated: false,
    isCancelled: false,
    ...extra,
  });
  const voucher = (id: string) => store.get<'voucher'>(id)!;
  return { store, L, books, setCompany, sale, draft, voucher };
}

describe('UPI payment link', () => {
  it('builds upi://pay with an encoded payee and note, the amount in 2 decimals and INR', () => {
    expect(
      upiUri({
        vpa: ' star.wolf@okhdfcbank ',
        payee: 'Star Wolf Garments',
        amount: 1180,
        note: 'SW/26-27/1',
      }),
    ).toBe('upi://pay?pa=star.wolf@okhdfcbank&pn=Star%20Wolf%20Garments&am=1180.00&cu=INR&tn=SW%2F26-27%2F1');
    expect(upiUri({ vpa: 'a@ybl', payee: "Ram & Sons (P) Ltd's", amount: 0.1 + 0.2 })).toBe(
      'upi://pay?pa=a@ybl&pn=Ram%20%26%20Sons%20%28P%29%20Ltd%27s&am=0.30&cu=INR',
    );
  });

  it('validates the UPI ID (name@handle)', () => {
    for (const ok of ['starwolf@okhdfcbank', 'star.wolf-9_x@ybl', '9876543210@paytm'])
      expect(isValidVpa(ok)).toBe(true);
    for (const bad of ['', 'starwolf', 'a@b', '@ybl', 'star wolf@ybl', 'x@1bank', 'a@@ybl'])
      expect(isValidVpa(bad)).toBe(false);
    expect(vpaProblem('')).toBeNull();
    expect(vpaProblem('starwolf')).toMatch(/name@bank/);
    expect(vpaProblem('star wolf@ybl')).toMatch(/Invalid UPI ID/);
  });

  it('makes a payment request only with a valid UPI ID and a positive amount', () => {
    const c = defaultCompany({ name: 'Star Wolf', fyStart: '2026-04-01', state: 'Maharashtra' });
    expect(upiPayment(c, 100, '1')).toBeNull();
    expect(upiPayment({ ...c, upi: { vpa: 'bad' } }, 100, '1')).toBeNull();
    const withUpi = { ...c, upi: { vpa: 'starwolf@okhdfcbank' } };
    expect(upiPayment(withUpi, 0, '1')).toBeNull();
    expect(upiPayment(withUpi, -5, '1')).toBeNull();
    const p = upiPayment(withUpi, 123456.5, 'INV-7')!;
    expect(p.text).toBe('Scan to pay Rs. 1,23,456.50 via any UPI app');
    expect(p.payee).toBe('Star Wolf'); // mailing name by default
    expect(p.uri).toBe('upi://pay?pa=starwolf@okhdfcbank&pn=Star%20Wolf&am=123456.50&cu=INR&tn=INV-7');
    expect(
      upiPayment({ ...withUpi, upi: { vpa: 'starwolf@okhdfcbank', payee: 'SW Pvt Ltd' } }, 1, 'x')!.payee,
    ).toBe('SW Pvt Ltd');
  });
});

describe('LUT / bond', () => {
  it('is valid within its period only', () => {
    expect(lutValidOn(undefined, '2026-04-10')).toBe(false);
    expect(lutValidOn({ number: ' ' }, '2026-04-10')).toBe(false);
    expect(lutValidOn(LUT, '2026-04-01')).toBe(true);
    expect(lutValidOn(LUT, '2027-03-31')).toBe(true);
    expect(lutValidOn(LUT, '2026-03-31')).toBe(false);
    expect(lutValidOn(LUT, '2027-04-01')).toBe(false);
    expect(lutValidOn({ number: 'X' }, '2030-01-01')).toBe(true); // open-ended
    expect(lutProblem({ ...LUT, to: '2026-03-01' })).toMatch(/cannot be before/);
    expect(lutProblem(LUT)).toBeNull();
  });

  it('warns for an invoice outside the validity or without a LUT', () => {
    const c = defaultCompany({ name: 'X', fyStart: '2026-04-01', state: 'Maharashtra' });
    expect(lutWarning(c, '2026-04-10')).toMatch(/No LUT \/ Bond is set/);
    expect(lutWarning({ ...c, lut: LUT }, '2026-04-10')).toBeNull();
    expect(lutWarning({ ...c, lut: LUT }, '2027-05-02')).toBe(
      'Invoice date 2-May-2027 is outside the LUT / Bond validity (1-Apr-2026 to 31-Mar-2027).',
    );
  });

  it('tells exports and SEZ supplies apart; the invoice choice beats the company LUT', async () => {
    const t = await setup();
    const b = t.books();
    expect(exportKindOf(b, t.L.usBuyer)).toBe('export');
    expect(exportKindOf(b, t.L.ukBuyer)).toBe('export'); // country other than India
    expect(exportKindOf(b, t.L.sezUnit)).toBe('sez');
    expect(exportKindOf(b, t.L.local)).toBeNull();
    expect(exportKindOf(b, t.L.local, { gstRegistrationType: 'sez' })).toBe('sez'); // voucher party details
    const input = { base: 'Sales' as const, partyLedgerId: t.L.usBuyer, date: '2026-04-10' };
    expect(exportSupplyOf(b, input)).toEqual({ kind: 'export', type: null, explicit: false });
    expect(exportSupplyOf(b, { ...input, party: { exportType: 'lut' } })).toEqual({
      kind: 'export',
      type: 'lut',
      explicit: true,
    });
    expect(exportSupplyOf(b, { ...input, base: 'Purchase' })).toBeNull();
    expect(exportSupplyOf(b, { ...input, partyLedgerId: t.L.local })).toBeNull();
    t.setCompany({ lut: LUT });
    const b2 = t.books();
    expect(exportSupplyOf(b2, input)).toEqual({ kind: 'export', type: 'lut', explicit: false });
    expect(exportSupplyOf(b2, { ...input, date: '2027-04-10' })!.type).toBeNull(); // LUT expired
    expect(exportSupplyOf(b2, { ...input, party: { exportType: 'igst' } })!.type).toBe('igst');
    expect(exportTypeFor(b2.data, undefined, '2026-04-10')).toBe('lut');
  });

  it('endorses the invoice (export, SEZ, with payment of IGST, no LUT no.)', () => {
    const c = { ...defaultCompany({ name: 'X', fyStart: '2026-04-01', state: 'Maharashtra' }), lut: LUT };
    expect(exportEndorsement(c, { kind: 'export', type: 'lut', explicit: false })).toBe(
      'SUPPLY MEANT FOR EXPORT UNDER LUT NO. AD2703260012345 DATED 25-Mar-2026 WITHOUT PAYMENT OF INTEGRATED TAX',
    );
    expect(exportEndorsement(c, { kind: 'sez', type: 'lut', explicit: true })).toBe(
      'SUPPLY MEANT FOR SEZ UNIT OR SEZ DEVELOPER FOR AUTHORISED OPERATIONS UNDER LUT NO. AD2703260012345 DATED 25-Mar-2026 WITHOUT PAYMENT OF INTEGRATED TAX',
    );
    expect(exportEndorsement(c, { kind: 'export', type: 'igst', explicit: true })).toBe(
      'SUPPLY MEANT FOR EXPORT ON PAYMENT OF INTEGRATED TAX',
    );
    expect(exportEndorsement({ ...c, lut: undefined }, { kind: 'export', type: 'lut', explicit: true })).toBe(
      'SUPPLY MEANT FOR EXPORT UNDER BOND OR LETTER OF UNDERTAKING WITHOUT PAYMENT OF INTEGRATED TAX',
    );
    expect(
      exportEndorsement(
        { ...c, lut: { number: 'B-1', from: '2026-04-01' } },
        {
          kind: 'export',
          type: 'lut',
          explicit: false,
        },
      ),
    ).toMatch(/UNDER LUT NO\. B-1 DATED 1-Apr-2026 /);
    expect(exportEndorsement(c, { kind: 'export', type: null, explicit: false })).toBeNull();
    expect(exportEndorsement(c, null)).toBeNull();
  });
});

describe('voucher entry under LUT', () => {
  it('adds no GST rows and keeps IGST at 0; with payment of IGST charges it', async () => {
    const t = await setup({ lut: LUT });
    // SEZ unit in Gujarat (inter-state): IGST rows unless under LUT.
    const sez = t.draft(t.L.sezUnit);
    expect(exportUnderLut(t.books(), 'Sales', t.L.sezUnit, undefined, '2026-04-10')).toBe(true);
    expect(autoTaxLines(t.books(), sez)).toEqual([]);
    // Even a GST row added by hand computes nothing.
    const withRow = { ...sez, lines: [{ ...emptyLine(), ledgerId: t.L.outI, auto: true }] };
    const calc = computeInvoice(t.books(), withRow);
    expect(calc.lineAmounts[0]).toBe(0);
    expect(calc.total).toBe(10000);
    // With payment of IGST (chosen in Party Details).
    const paid = { ...sez, details: { party: { exportType: 'igst' as const } } };
    expect(autoTaxLines(t.books(), paid).map((l) => l.ledgerId)).toEqual([t.L.outI]);
    const calc2 = computeInvoice(t.books(), {
      ...paid,
      lines: [{ ...emptyLine(), ledgerId: t.L.outI, auto: true }],
    });
    expect(calc2.lineAmounts[0]).toBe(1200);
    expect(calc2.total).toBe(11200);
    // Outside the LUT validity nothing changes (tax by place of supply).
    expect(autoTaxLines(t.books(), { ...sez, date: '2027-04-10' }).map((l) => l.ledgerId)).toEqual([
      t.L.outI,
    ]);
    // A domestic buyer is never affected.
    expect(autoTaxLines(t.books(), t.draft(t.L.local)).map((l) => l.ledgerId)).toEqual([t.L.outC, t.L.outS]);
  });
});

describe('invoice print and GSTR-1', () => {
  it('prints the LUT endorsement and no tax for an export under LUT; GSTR-1 6A WOPAY', async () => {
    const t = await setup({ lut: LUT });
    const id = t.sale('EXP/1', t.L.usBuyer, []);
    const b = t.books();
    const inv = buildInvoice(b, t.voucher(id), 'Sales');
    expect(inv.endorsement).toBe(
      'SUPPLY MEANT FOR EXPORT UNDER LUT NO. AD2703260012345 DATED 25-Mar-2026 WITHOUT PAYMENT OF INTEGRATED TAX',
    );
    expect(inv.taxTotal).toBe(0);
    expect(inv.summary).toEqual([]);
    expect(inv.upi).toBeNull();
    const doc = gstDocOf(b, t.voucher(id))!;
    expect(doc.isExport).toBe(true);
    expect(doc.tax).toBe(0);
    expect(doc.issues).not.toContain('GST is not charged (tax ledgers not selected)');
    const json = gstr1Filing(b, '2026-04-01', '2026-04-30').json;
    expect(json.exp).toEqual([
      expect.objectContaining({
        exp_typ: 'WOPAY',
        inv: [
          expect.objectContaining({
            inum: 'EXP/1',
            val: 10000,
            itms: [expect.objectContaining({ txval: 10000, rt: 12, iamt: 0 })],
          }),
        ],
      }),
    ]);
  });

  it('SEZ under LUT goes to B2B as SEWOP; with payment of IGST as SEWP; exports WPAY', async () => {
    const t = await setup({ lut: LUT });
    t.sale('SEZ/1', t.L.sezUnit, []);
    t.sale('SEZ/2', t.L.sezUnit, [[t.L.outI, 1200]], { party: { exportType: 'igst' } });
    t.sale('EXP/2', t.L.usBuyer, [[t.L.outI, 1200]], { party: { exportType: 'igst' } });
    const json = gstr1Filing(t.books(), '2026-04-01', '2026-04-30').json;
    const sezInv = json.b2b!.flatMap((x) => x.inv);
    expect(sezInv.find((i) => i.inum === 'SEZ/1')!.inv_typ).toBe('SEWOP');
    expect(sezInv.find((i) => i.inum === 'SEZ/2')!.inv_typ).toBe('SEWP');
    expect(json.exp).toEqual([expect.objectContaining({ exp_typ: 'WPAY' })]);
  });

  it('keeps exports without a LUT as before (tax worked out, no endorsement)', async () => {
    const t = await setup();
    const id = t.sale('EXP/3', t.L.usBuyer, [[t.L.outI, 1200]]);
    const inv = buildInvoice(t.books(), t.voucher(id), 'Sales');
    expect(inv.endorsement).toBeNull();
    expect(inv.taxTotal).toBeGreaterThan(0);
    expect(gstr1Filing(t.books(), '2026-04-01', '2026-04-30').json.exp![0]!.exp_typ).toBe('WPAY');
  });

  it('puts the UPI QR on domestic sales invoices only, for the invoice total', async () => {
    const t = await setup({ upi: { vpa: 'starwolf@okhdfcbank', payee: 'Star Wolf' } });
    const id = t.sale('SW/1', t.L.local, [
      [t.L.outC, 600],
      [t.L.outS, 600],
    ]);
    const inv = buildInvoice(t.books(), t.voucher(id), 'Sales');
    expect(inv.upi).toMatchObject({
      amount: 11200,
      text: 'Scan to pay Rs. 11,200.00 via any UPI app',
      uri: 'upi://pay?pa=starwolf@okhdfcbank&pn=Star%20Wolf&am=11200.00&cu=INR&tn=SW%2F1',
    });
    expect(inv.endorsement).toBeNull();
    const exp = t.sale('EXP/9', t.L.usBuyer, []);
    expect(buildInvoice(t.books(), t.voucher(exp), 'Sales').upi).toBeNull();
    const doc = voucherPrintDoc(t.books(), t.voucher(id));
    expect(doc.kind === 'invoice' && doc.upi?.text).toBe('Scan to pay Rs. 11,200.00 via any UPI app');
    // The PDF draws the QR as rectangles and prints the caption.
    const pdf = await vouchersToPdf([doc], { author: 'Star Wolf' });
    expect(pdf.byteLength).toBeGreaterThan(1000);
  });

  it('leaves invoices byte-stable when neither UPI nor LUT is set', async () => {
    const t = await setup();
    const id = t.sale('SW/2', t.L.local, [
      [t.L.outC, 600],
      [t.L.outS, 600],
    ]);
    const doc = voucherPrintDoc(t.books(), t.voucher(id));
    expect(doc.kind === 'invoice' && [doc.upi, doc.endorsement]).toEqual([undefined, undefined]);
    const inv = buildInvoice(t.books(), t.voucher(id), 'Sales');
    expect([inv.upi, inv.endorsement]).toEqual([null, null]);
    expect(inv.taxTotal).toBe(1200);
  });
});
