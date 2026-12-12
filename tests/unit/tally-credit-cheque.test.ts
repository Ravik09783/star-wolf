/**
 * Credit limits, cheque printing and reminder letters (pure logic + PDFs).
 *
 *   npx vitest run tests/unit/tally-credit-cheque.test.ts
 */
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { cleanLedger, ledgerProfile } from '@/components/tally/screens/masters/logic';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks } from '@/lib/tally/engine/books';
import {
  chequeDateDigits,
  chequeFace,
  chequeFigures,
  chequeLayout,
  chequeLayoutErrors,
  chequesOfVoucher,
  chequesToPrint,
  chequeWords,
  CTS_2010,
  markChequesPrinted,
  nextChequeNumber,
  splitChequeWords,
} from '@/lib/tally/engine/cheque';
import { creditLimitBreaches, creditLimitRows } from '@/lib/tally/engine/credit-limit';
import {
  overdueBills,
  reminderLetters,
  reminderParties,
  reminderPlainText,
  reminderText,
} from '@/lib/tally/engine/reminders';
import { chequesPdf, reminderLettersPdf } from '@/lib/tally/export/letters';
import { newId } from '@/lib/tally/ids';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type { BillAllocation, Ledger, LedgerEntry, TallyRecord, Voucher } from '@/lib/tally/types';

const MM = 72 / 25.4;

async function setup() {
  const store = new TallyStore();
  await store.open(`credit-cheque-${newId()}`, { db: memoryDb() });
  const records = seedCompany(
    defaultCompany({ name: 'Credit Co', fyStart: '2026-04-01', state: 'Maharashtra' }),
  );
  store.putMany(records);
  const companyId = records[0]!.id;
  const books0 = getBooks(store, companyId);
  const gid = (name: string) => books0.groupByName(name)!.id;
  const vt = (name: string) => [...books0.voucherTypes.values()].find((v) => v.data.name === name)!.id;
  const ledger = (name: string, group: string, extra: Partial<Ledger> = {}) => {
    const rec: TallyRecord<'ledger'> = {
      id: newId(),
      companyId,
      kind: 'ledger',
      deleted: false,
      updatedAt: '',
      data: {
        name,
        groupId: gid(group),
        openingBalance: 0,
        billWise: group.startsWith('Sundry'),
        inventoryAffected: false,
        costCentresApplicable: false,
        ...extra,
      },
    };
    store.put(rec);
    return rec.id;
  };
  type Line = [ledgerId: string, amount: number, extra?: Partial<LedgerEntry>];
  const voucherData = (type: string, date: string, lines: Line[], number = '1'): Voucher => ({
    voucherTypeId: vt(type),
    number,
    date,
    mode: 'double-entry',
    ledgerEntries: lines.map(([ledgerId, amount, extra]) => ({ id: newId(), ledgerId, amount, ...extra })),
    inventoryEntries: [],
  });
  const voucher = (type: string, date: string, lines: Line[], number = '1') => {
    const rec: TallyRecord<'voucher'> = {
      id: newId(),
      companyId,
      kind: 'voucher',
      deleted: false,
      updatedAt: '',
      data: voucherData(type, date, lines, number),
    };
    store.put(rec);
    return rec;
  };
  const books = () => getBooks(store, companyId);
  return { store, companyId, ledger, voucher, voucherData, books, gid };
}

const bill = (name: string, amount: number, creditDays?: number): BillAllocation[] => [
  { type: 'new', name, amount, ...(creditDays !== undefined ? { creditDays } : {}) },
];

/* ============================================================ credit limit */

describe('credit limit', () => {
  it('stops a sale that takes a debtor past the limit, not one that stays within or lowers it', async () => {
    const { ledger, voucher, voucherData, books } = await setup();
    const party = ledger('Shree Traders', 'Sundry Debtors', { creditLimit: 100000, openingBalance: 20000 });
    const sales = ledger('Sales', 'Sales Accounts');
    const cash = [...books().ledgers.values()].find((l) => l.data.special === 'cash')!.id;

    // 20,000 + 70,000 = 90,000 ≤ 1,00,000: fine.
    const within = voucherData('Sales', '2026-05-01', [
      [party, 70000],
      [sales, -70000],
    ]);
    expect(creditLimitBreaches(books(), within)).toEqual([]);
    const saved = voucher('Sales', '2026-05-01', [
      [party, 70000],
      [sales, -70000],
    ]);

    // Another 25,000: 1,15,000 > 1,00,000 → exceeded by 15,000.
    const over = voucherData('Sales', '2026-05-10', [
      [party, 25000],
      [sales, -25000],
    ]);
    const [b] = creditLimitBreaches(books(), over);
    expect(b).toMatchObject({
      name: 'Shree Traders',
      limit: 100000,
      balance: 90000,
      amount: 25000,
      newBalance: 115000,
      exceededBy: 15000,
    });

    // A receipt lowers the balance: never stopped, even while over the limit.
    const receipt = voucherData('Receipt', '2026-05-11', [
      [cash, 5000],
      [party, -5000],
    ]);
    expect(creditLimitBreaches(books(), receipt)).toEqual([]);

    // Altering the saved sale from 70,000 to 75,000: its old version is left out (95,000 — fine).
    const altered = {
      ...saved.data,
      ledgerEntries: [
        { ...saved.data.ledgerEntries[0]!, amount: 75000 },
        { ...saved.data.ledgerEntries[1]!, amount: -75000 },
      ],
    };
    expect(creditLimitBreaches(books(), altered, saved)).toEqual([]);
    // … to 90,000: 1,10,000 → stopped.
    const tooMuch = {
      ...saved.data,
      ledgerEntries: [
        { ...saved.data.ledgerEntries[0]!, amount: 90000 },
        { ...saved.data.ledgerEntries[1]!, amount: -90000 },
      ],
    };
    expect(creditLimitBreaches(books(), tooMuch, saved)[0]?.exceededBy).toBe(10000);

    // Optional / cancelled vouchers do not count.
    expect(creditLimitBreaches(books(), { ...over, isOptional: true })).toEqual([]);
  });

  it('only Sundry Debtors have a limit; the report shows balance, available and exceeded', async () => {
    const { ledger, voucher, books } = await setup();
    const a = ledger('Alpha Stores', 'Sundry Debtors', { creditLimit: 50000 });
    const z = ledger('Zeta Mart', 'Sundry Debtors', { creditLimit: 10000 });
    ledger('No Limit Co', 'Sundry Debtors');
    const supplier = ledger('Supplier', 'Sundry Creditors', { creditLimit: 1000 });
    const sales = ledger('Sales', 'Sales Accounts');
    voucher('Sales', '2026-06-01', [
      [a, 20000],
      [z, 12000],
      [sales, -32000],
    ]);
    const rows = creditLimitRows(books(), '2027-03-31');
    expect(rows.map((r) => r.name)).toEqual(['Alpha Stores', 'Zeta Mart']);
    expect(rows[0]).toMatchObject({ limit: 50000, balance: 20000, available: 30000, exceeded: false });
    expect(rows[1]).toMatchObject({ limit: 10000, balance: 12000, available: -2000, exceeded: true });
    expect(creditLimitRows(books(), '2027-03-31', { all: true })).toHaveLength(3);
    // A creditor's "limit" is ignored by the check.
    const purchase = ledger('Purchase', 'Purchase Accounts');
    const v = {
      ...voucher('Purchase', '2026-06-02', [
        [purchase, 5000],
        [supplier, -5000],
      ]).data,
    };
    expect(creditLimitBreaches(books(), v)).toEqual([]);
  });

  it('the ledger master keeps a credit limit for debtors only', async () => {
    const { books, gid } = await setup();
    const b = books();
    const features = b.data.features;
    const base: Ledger = {
      name: 'X',
      groupId: gid('Sundry Debtors'),
      openingBalance: 0,
      billWise: true,
      inventoryAffected: false,
      costCentresApplicable: false,
      creditLimit: 25000,
    };
    expect(cleanLedger(base, ledgerProfile(b, gid('Sundry Debtors')), features).creditLimit).toBe(25000);
    expect(
      cleanLedger(
        { ...base, groupId: gid('Sundry Creditors') },
        ledgerProfile(b, gid('Sundry Creditors')),
        features,
      ).creditLimit,
    ).toBeUndefined();
    expect(
      cleanLedger({ ...base, creditLimit: 0 }, ledgerProfile(b, gid('Sundry Debtors')), features).creditLimit,
    ).toBeUndefined();
    // Cheque settings stay on bank ledgers only.
    const bankLedger = {
      ...base,
      groupId: gid('Bank Accounts'),
      chequeBooks: [
        { from: '000101', to: '000150' },
        { from: ' ', to: '' },
      ],
      chequePrinting: { enabled: true },
    };
    const kept = cleanLedger(bankLedger, ledgerProfile(b, gid('Bank Accounts')), features);
    expect(kept.chequeBooks).toEqual([{ from: '000101', to: '000150', name: undefined }]);
    expect(kept.chequePrinting).toEqual({ enabled: true });
    expect(kept.creditLimit).toBeUndefined();
  });
});

/* ======================================================== cheque printing */

describe('cheque printing', () => {
  it('writes the amount in words the Indian way (lakh / crore) and the date as DDMMYYYY', () => {
    expect(chequeWords(125000)).toBe('Rupees One Lakh Twenty Five Thousand Only');
    expect(chequeWords(12345678.5)).toBe(
      'Rupees One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight and Paise Fifty Only',
    );
    expect(chequeWords(-999)).toBe('Rupees Nine Hundred Ninety Nine Only');
    expect(chequeFigures(125000)).toBe('**1,25,000.00');
    expect(chequeDateDigits('2026-12-09')).toBe('09122026');
    const [l1, l2] = splitChequeWords(chequeWords(12345678.5), 40);
    expect(l1.length).toBeLessThanOrEqual(40);
    expect(`${l1} ${l2}`).toBe(chequeWords(12345678.5));
    expect(splitChequeWords('Rupees Ten Only', 40)).toEqual(['Rupees Ten Only', '']);
  });

  it('uses the CTS-2010 layout unless the bank sets its own, and checks it fits', () => {
    expect(chequeLayout(undefined)).toEqual(CTS_2010);
    expect(CTS_2010.width).toBe(202);
    expect(CTS_2010.height).toBe(92);
    expect(chequeLayoutErrors(CTS_2010)).toEqual([]);
    const custom = chequeLayout({ enabled: true, width: 180, payee: { x: 25, y: 20 }, accountPayee: false });
    expect(custom.width).toBe(180);
    expect(custom.height).toBe(92);
    expect(custom.payee).toEqual({ x: 25, y: 20, width: CTS_2010.payee.width });
    expect(custom.accountPayee).toBe(false);
    // The default date boxes (159 mm + 8 × 5 mm) do not fit a 180 mm cheque; the payee does.
    expect(chequeLayoutErrors(custom)).toContain('Date is outside the cheque.');
    expect(chequeLayoutErrors(custom)).not.toContain('Party name is outside the cheque.');
    expect(chequeLayoutErrors({ ...custom, payee: { x: 50, y: 20, width: 140 } })).toContain(
      'Party name is outside the cheque.',
    );
  });

  it('lists unprinted cheques of cheque-printing banks, marks them printed and numbers new ones', async () => {
    const { ledger, voucher, books, store } = await setup();
    const hdfc = ledger('HDFC Bank', 'Bank Accounts', {
      openingBalance: 500000,
      chequePrinting: { enabled: true },
      chequeBooks: [{ from: '000101', to: '000103' }],
    });
    const sbi = ledger('SBI', 'Bank Accounts', { openingBalance: 100000 });
    const supplier = ledger('Shah Fabrics', 'Sundry Creditors', { mailingName: 'Shah Fabrics Pvt Ltd' });
    const rent = ledger('Rent', 'Indirect Expenses');
    expect(nextChequeNumber(books(), hdfc)).toBe('000101');

    const pay = voucher('Payment', '2026-07-05', [
      [supplier, 125000],
      [hdfc, -125000, { transactionType: 'cheque', instrumentNo: '000101', instrumentDate: '2026-07-06' }],
    ]);
    voucher('Payment', '2026-07-06', [
      [rent, 30000],
      [hdfc, -30000, { transactionType: 'e-fund-transfer', instrumentNo: 'UTR1' }],
    ]);
    voucher('Payment', '2026-07-07', [
      [rent, 20000],
      [sbi, -20000, { transactionType: 'cheque', instrumentNo: '555' }],
    ]);
    expect(nextChequeNumber(books(), hdfc)).toBe('000102');
    expect(nextChequeNumber(books(), hdfc, pay.id)).toBe('000101');

    const list = chequesToPrint(books(), { from: '2026-04-01', to: '2027-03-31' });
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      payee: 'Shah Fabrics Pvt Ltd',
      amount: 125000,
      instrumentNo: '000101',
      chequeDate: '2026-07-06',
      printedOn: null,
    });
    // SBI has no cheque printing: its cheque is not listed, but the voucher still knows it.
    expect(
      chequesOfVoucher(
        books(),
        [...books().vouchers].find((v) => v.data.date === '2026-07-07')!,
      ),
    ).toHaveLength(1);

    const face = chequeFace(books(), list[0]!);
    expect(face.dateDigits).toBe('06072026');
    // The cheque has "Rupees" printed: the face carries the words after it.
    expect(face.words.join(' ').trim()).toBe('One Lakh Twenty Five Thousand Only');
    expect(face.company).toBe('For Credit Co');

    store.putMany(markChequesPrinted(books(), [list[0]!.key], '2026-07-08'));
    expect(chequesToPrint(books(), { from: '2026-04-01', to: '2027-03-31' })).toEqual([]);
    const printed = chequesToPrint(books(), { from: '2026-04-01', to: '2027-03-31', printed: 'yes' });
    expect(printed[0]?.printedOn).toBe('2026-07-08');
    expect(store.get<'voucher'>(pay.id)!.data.ledgerEntries[1]!.chequePrintedOn).toBe('2026-07-08');
  });

  it('prints one cheque-sized PDF page per cheque', async () => {
    const { ledger, voucher, books } = await setup();
    const hdfc = ledger('HDFC Bank', 'Bank Accounts', {
      openingBalance: 500000,
      chequePrinting: { enabled: true },
    });
    const rent = ledger('Rent', 'Indirect Expenses');
    for (const [i, amt] of [12345.67, 250000].entries())
      voucher('Payment', '2026-08-0' + (i + 1), [
        [rent, amt],
        [hdfc, -amt, { transactionType: 'cheque', instrumentNo: `00020${i}` }],
      ]);
    const faces = chequesToPrint(books(), { from: '2026-04-01', to: '2027-03-31' }).map((c) =>
      chequeFace(books(), c),
    );
    const bytes = await chequesPdf(faces);
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(2);
    const { width, height } = pdf.getPage(0).getSize();
    expect(width).toBeCloseTo(202 * MM, 1);
    expect(height).toBeCloseTo(92 * MM, 1);
  });
});

/* ======================================================== reminder letters */

describe('reminder letters', () => {
  it('lists overdue bills per party with days overdue, and writes the letter', async () => {
    const { ledger, voucher, books } = await setup();
    const a = ledger('Mumbai Fashion House', 'Sundry Debtors', {
      creditPeriodDays: 30,
      mailingName: 'Mumbai Fashion House',
      address: 'Dadar\nMumbai',
      state: 'Maharashtra',
      pincode: '400014',
    });
    const b = ledger('Pune Mart', 'Sundry Debtors');
    const sales = ledger('Sales', 'Sales Accounts');
    voucher('Sales', '2026-04-10', [
      [a, 50000, { billAllocations: bill('INV-1', 50000, 30) }],
      [sales, -50000],
    ]);
    voucher('Sales', '2026-06-20', [
      [a, 20000, { billAllocations: bill('INV-2', 20000) }],
      [sales, -20000],
    ]);
    voucher('Sales', '2026-06-25', [
      [b, 8000, { billAllocations: bill('INV-3', 8000, 60) }],
      [sales, -8000],
    ]);
    const asOf = '2026-07-01';
    // INV-1 due 10-May (52 days); INV-2 due 20-Jul (ledger's 30 days) — not yet; INV-3 due 24-Aug.
    expect(overdueBills(books(), a, asOf)).toEqual([
      { name: 'INV-1', date: '2026-04-10', dueDate: '2026-05-10', overdueDays: 52, amount: 50000 },
    ]);
    expect(reminderParties(books(), asOf)).toEqual([
      { ledgerId: a, name: 'Mumbai Fashion House', total: 50000, count: 1 },
    ]);
    expect(reminderLetters(books(), '2026-09-01').map((l) => [l.partyName, l.total, l.bills.length])).toEqual(
      [
        ['Mumbai Fashion House', 70000, 2],
        ['Pune Mart', 8000, 1],
      ],
    );
    const [letter] = reminderLetters(books(), asOf, [a, b]);
    expect(letter!.addressLines).toEqual(['Dadar', 'Mumbai', 'Maharashtra - 400014']);
    const t = reminderText(books().data, letter!);
    expect(t.opening).toContain('Rs. 50,000.00');
    expect(t.signOff).toContain('For Credit Co');
    expect(reminderPlainText(books().data, letter!)).toContain('INV-1');

    const pdf = await PDFDocument.load(
      await reminderLettersPdf(books().data, reminderLetters(books(), '2026-09-01')),
    );
    expect(pdf.getPageCount()).toBe(2);
  });
});
