/**
 * Import from Excel (.xlsx): the reader (lib/tally/import/xlsx-read.ts) round-trips workbooks
 * written by tablesToXlsx; the planner finds each sheet's type, header row and column map; the
 * builder validates rows and makes masters and vouchers (components/tally/screens/utilities/excel-import.ts).
 *
 *   npx vitest run tests/unit/tally-excel-import.test.ts
 */
import { describe, expect, it } from 'vitest';
import {
  autoMap,
  buildExcelImport,
  excelTemplate,
  missingFields,
  parseExcelAmount,
  parseExcelDate,
  planSheet,
  planWorkbook,
  savedMapOf,
  typeFromSheetName,
  type SheetPlan,
} from '@/components/tally/screens/utilities/excel-import';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks } from '@/lib/tally/engine/books';
import { excelSerial, type Cell } from '@/lib/tally/export/table';
import { tablesToXlsx, type XlsxSheet } from '@/lib/tally/export/xlsx';
import { zip } from '@/lib/tally/export/zip';
import { newId } from '@/lib/tally/ids';
import { cellRef, excelSerialToISO, formatKind, readXlsx, XlsxReadError } from '@/lib/tally/import/xlsx-read';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type { TallyRecord, Voucher } from '@/lib/tally/types';

async function smallCompany() {
  const store = new TallyStore();
  await store.open(`test-${newId()}`, { db: memoryDb() });
  const records = seedCompany(
    defaultCompany({ name: 'Excel Garments', fyStart: '2026-04-01', state: 'Maharashtra' }),
  );
  store.putMany(records);
  return { store, companyId: records[0]!.id };
}

const sheet = (name: string, columns: string[], rows: Cell[][], subtitle?: string): XlsxSheet => ({
  name,
  table: { title: name, subtitle, columns, rows },
});

async function book(sheets: XlsxSheet[]) {
  return readXlsx(await tablesToXlsx(sheets, { now: new Date('2026-04-01T00:00:00Z') }));
}

const LEDGER_COLS = ['Name', 'Under', 'Opening Balance', 'Dr/Cr', 'GSTIN', 'State', 'Credit Period (Days)'];
const VOUCHER_COLS = [
  'Voucher Type',
  'Date',
  'Voucher No.',
  'Party',
  'Ledger',
  'Dr/Cr',
  'Amount',
  'Stock Item',
  'Quantity',
  'Rate',
  'Narration',
];

describe('xlsx reader', () => {
  it('reads back what tablesToXlsx writes: text, numbers, dates, Dr/Cr amounts', async () => {
    const b = await book([
      sheet(
        'Ledgers',
        ['Name', 'Amount', 'Date', 'Note'],
        [
          ['Sharma & Sons <Surat>', 25000, '1-Apr-26', 'line 1\nline 2'],
          ['रमेश ट्रेडर्स', '1,234.00 Cr', '15-Mar-2027', '=1+1'],
          ['Fraction', 0.1 + 0.2, null, 'plain'],
        ],
      ),
      sheet('Second', ['A'], [['x']]),
    ]);
    expect(b.sheets.map((s) => s.name)).toEqual(['Ledgers', 'Second']);
    const rows = b.sheets[0]!.rows;
    expect(rows[0]).toEqual(['Ledgers']); // title row above the captions
    expect(rows[1]).toEqual(['Name', 'Amount', 'Date', 'Note']);
    expect(rows[2]).toEqual(['Sharma & Sons <Surat>', '25000', '2026-04-01', 'line 1\nline 2']);
    expect(rows[3]).toEqual(['रमेश ट्रेडर्स', '-1234', '2027-03-15', '=1+1']);
    expect(rows[4]![1]).toBe('0.3');
    expect(rows[4]![2]).toBe('');
    expect(rows[4]![3]).toBe('plain');
  });

  it('handles inline strings, booleans, percent and 1904 dates; rejects .xls and junk', async () => {
    const files = [
      {
        name: '[Content_Types].xml',
        data: '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
      },
      {
        name: '_rels/.rels',
        data: '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="/xl/workbook.xml"/></Relationships>',
      },
      {
        name: 'xl/workbook.xml',
        data: '<x:workbook xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><x:workbookPr date1904="1"/><x:sheets><x:sheet name="Data" sheetId="1" r:id="rId1"/><x:sheet name="Hidden" sheetId="2" state="hidden" r:id="rId2"/></x:sheets></x:workbook>',
      },
      {
        name: 'xl/_rels/workbook.xml.rels',
        data: '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/data.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/hidden.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
      },
      {
        name: 'xl/styles.xml',
        data: '<styleSheet><numFmts count="1"><numFmt numFmtId="170" formatCode="dd/mm/yyyy;@"/></numFmts><cellXfs count="4"><xf numFmtId="0"/><xf numFmtId="170"/><xf numFmtId="10"/><xf numFmtId="14"/></cellXfs></styleSheet>',
      },
      {
        name: 'xl/worksheets/data.xml',
        data: '<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:sheetData><x:row r="2"><x:c r="B2" t="inlineStr"><x:is><x:r><x:t>Rich </x:t></x:r><x:r><x:t>text_x000D_</x:t></x:r></x:is></x:c><x:c r="C2" t="b"><x:v>1</x:v></x:c><x:c r="D2" s="1"><x:v>0</x:v></x:c><x:c r="E2" s="2"><x:v>0.18</x:v></x:c><x:c r="F2" t="str"><x:f>A1&amp;"x"</x:f><x:v>calc</x:v></x:c></x:row></x:sheetData></x:worksheet>',
      },
      { name: 'xl/worksheets/hidden.xml', data: '<worksheet><sheetData/></worksheet>' },
    ];
    const b = await readXlsx(await zip(files));
    expect(b.date1904).toBe(true);
    expect(b.sheets.map((s) => s.name)).toEqual(['Data']);
    expect(b.sheets[0]!.rows).toEqual([[], ['', 'Rich text\r', 'TRUE', '1904-01-01', '18%', 'calc']]);
    await expect(
      readXlsx(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0])),
    ).rejects.toThrow(/97–2003/);
    await expect(readXlsx(new TextEncoder().encode('Name,Under\n'))).rejects.toBeInstanceOf(XlsxReadError);
  });

  it('converts serials, cell refs and number formats', () => {
    for (const [y, m, d] of [
      [2026, 4, 1],
      [2000, 2, 29],
      [1900, 3, 1],
      [2099, 12, 31],
    ] as const)
      expect(excelSerialToISO(excelSerial(y, m, d))).toBe(
        `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      );
    expect(excelSerialToISO(1)).toBe('1900-01-01');
    expect(excelSerialToISO(46113.75)).toBe(excelSerialToISO(46113));
    expect(cellRef('BC12')).toEqual({ col: 54, row: 11 });
    expect(formatKind(14)).toBe('date');
    expect(formatKind(9)).toBe('percent');
    expect(formatKind(164, '#,##,##0.00" Dr";#,##,##0.00" Cr"')).toBe('general');
    expect(formatKind(167, 'd\\-mmm\\-yy')).toBe('date');
    expect(formatKind(170, '[$-409]h:mm AM/PM')).toBe('time');
  });
});

describe('Excel values', () => {
  it('parses Indian amounts, brackets, signs and Dr/Cr', () => {
    expect(parseExcelAmount('1,00,000.00')).toBe(100000);
    expect(parseExcelAmount('(1,234.50)')).toBe(-1234.5);
    expect(parseExcelAmount('(-)500')).toBe(-500);
    expect(parseExcelAmount('500-')).toBe(-500);
    expect(parseExcelAmount('₹ 1,000')).toBe(1000);
    expect(parseExcelAmount('Rs. 1,000.50')).toBe(1000.5);
    expect(parseExcelAmount('1,234.00 Cr')).toBe(-1234);
    expect(parseExcelAmount('1,234 Dr')).toBe(1234);
    expect(parseExcelAmount('-42')).toBe(-42);
    expect(parseExcelAmount('1.5E+05')).toBe(150000);
    expect(parseExcelAmount('abc')).toBeNull();
    expect(parseExcelAmount('12abc')).toBeNull();
    expect(parseExcelAmount('')).toBeNull();
  });

  it('parses Excel dates: ISO, serials, dd-mm-yyyy, month names, US order when obvious', () => {
    const ref = '2026-04-01';
    expect(parseExcelDate('2026-04-01', ref)).toBe('2026-04-01');
    expect(parseExcelDate('2026/4/1', ref)).toBe('2026-04-01');
    expect(parseExcelDate('01-04-2026', ref)).toBe('2026-04-01');
    expect(parseExcelDate('1/4/26', ref)).toBe('2026-04-01');
    expect(parseExcelDate('1.4.2026', ref)).toBe('2026-04-01');
    expect(parseExcelDate('1-Apr-2026', ref)).toBe('2026-04-01');
    expect(parseExcelDate('1 April 2026', ref)).toBe('2026-04-01');
    expect(parseExcelDate('April 1, 2026', ref)).toBe('2026-04-01');
    expect(parseExcelDate('04/15/2026', ref)).toBe('2026-04-15');
    expect(parseExcelDate(String(excelSerial(2026, 4, 1)), ref)).toBe('2026-04-01');
    expect(parseExcelDate('20260401', ref)).toBe('2026-04-01');
    expect(parseExcelDate('2026-04-01T10:30:00', ref)).toBe('2026-04-01');
    expect(parseExcelDate('01-04-2026 10:30 AM', ref)).toBe('2026-04-01');
    expect(parseExcelDate('31-02-2026', ref)).toBeNull();
    expect(parseExcelDate('someday', ref)).toBeNull();
  });
});

describe('planning: sheet types, header rows, column maps', () => {
  it('the template round-trips: every sheet recognised by name, captions exact', async () => {
    const masters = await book(excelTemplate('masters'));
    const plans = planWorkbook(masters, 'masters');
    expect(plans.map((p) => p.type)).toEqual([
      'groups',
      'ledgers',
      'units',
      'godowns',
      'stockGroups',
      'stockItems',
      'costCentres',
    ]);
    for (const p of plans) {
      expect(p.headerRow).toBe(2); // title, hint, captions
      expect(p.exact).toBe(true);
      expect(p.dataRows).toBe(0);
    }
    const tx = planWorkbook(await book(excelTemplate('transactions')), 'transactions');
    expect(tx).toHaveLength(1);
    expect(tx[0]!.type).toBe('vouchers');
    expect(tx[0]!.exact).toBe(true);
    expect(missingFields(tx[0]!)).toEqual([]);
  });

  it('auto-matches other headers by synonym, flags them for mapping, and remembers a map', async () => {
    const b = await book([
      sheet(
        'Sheet1',
        ['Ledger Name', 'Group', 'Op Bal', 'Side'],
        [['Zeta', 'Sundry Debtors', '5,000', 'Dr']],
      ),
    ]);
    const [plan] = planWorkbook(b, 'masters');
    expect(plan!.type).toBe('ledgers');
    expect(plan!.exact).toBe(false);
    expect(plan!.map.name).toBe(0);
    expect(plan!.map.under).toBe(1);
    expect(plan!.map.opening).toBeNull(); // "Op Bal" is not a known name
    expect(plan!.map.drcr).toBe(3);
    // The user maps it; next time the same header is matched from the remembered map.
    const saved = savedMapOf({ ...plan!, map: { ...plan!.map, opening: 2 } });
    expect(saved.opening).toBe('opbal');
    expect(autoMap(plan!.headers, 'ledgers', saved).opening).toBe(2);
    expect(typeFromSheetName('Stock Item')).toBe('stockItems');
    expect(typeFromSheetName('Day Book')).toBe('vouchers');
  });

  it('a transactions sheet in Import Masters is left out with a note', async () => {
    const b = await book([
      sheet('Vouchers', VOUCHER_COLS, [['Sales', '1-Apr-26', '1', '', 'Cash', 'Dr', 100]]),
    ]);
    const [plan] = planWorkbook(b, 'masters');
    expect(plan!.type).toBeNull();
    expect(plan!.note).toMatch(/Transactions/);
  });
});

describe('building records', () => {
  async function workbook() {
    return book([
      sheet('Vouchers', VOUCHER_COLS, [
        // Item invoice: party line + item rows; the item rows carry the sales ledger.
        ['Sales', '2-Apr-26', 'S-1', '', 'Excel Party', 'Dr', '11,800.00', '', '', '', 'First sale'],
        ['', '', '', '', 'Excel Sales', '', '', 'Excel Shirt', 10, 1000, ''],
        ['', '', '', '', 'Excel Tax', 'Cr', 1800, '', '', '', ''],
        // Receipt without a number: two rows of the same type and date, closed when balanced.
        ['Receipt', '05-04-2026', '', '', 'Cash', 'Dr', '5,000', '', '', '', ''],
        ['Receipt', '05-04-2026', '', '', 'Excel Party', 'Cr', '5,000', '', '', '', ''],
        // Party column: the party takes the balancing amount (negative = Cr).
        ['Payment', '6-Apr-26', '7', 'Excel Party', 'Cash', '', '-700', '', '', '', ''],
        // Errors.
        ['Journal', '7-Apr-26', '9', '', 'Cash', 'Dr', 100, '', '', '', ''],
        ['Journal', '7-Apr-26', '9', '', 'Excel Party', 'Cr', 90, '', '', '', ''],
        ['Journal', '31-02-2026', '10', '', 'Cash', 'Dr', 100, '', '', '', ''],
        ['Contra', '8-Apr-26', '11', '', 'Nobody', 'Dr', 100, '', '', '', ''],
        ['Contra', '8-Apr-26', '11', '', 'Cash', 'Cr', 100, '', '', '', ''],
        ['Sales Bill', '8-Apr-26', '12', '', 'Cash', 'Dr', 100, '', '', '', ''],
      ]),
      sheet('Ledgers', LEDGER_COLS, [
        ['Excel Party', 'Excel Debtors', '25,000.00', 'Dr', '27AAPFU0939F1ZV', 'Maharashtra', 30],
        ['Excel Sales', 'Sales Accounts', '', '', '', '', ''],
        ['Excel Tax', 'Duties & Taxes', '(1,500)', '', '', '', ''],
        ['Lost Ledger', 'No Such Group', '', '', '', '', ''],
        ['Excel Sales', 'Sales Accounts', '', '', '', '', ''],
      ]),
      sheet(
        'Groups',
        ['Name', 'Under', 'Nature'],
        [
          ['Excel Debtors', 'Sundry Debtors', ''],
          ['Excel Primary', '', 'Income'],
          ['Bad Primary', 'Primary', ''],
        ],
      ),
      sheet(
        'Stock Items',
        ['Name', 'Under', 'Units', 'GST Rate (%)', 'Opening Quantity', 'Opening Rate', 'Godown'],
        [['Excel Shirt', 'Shirts', 'Pcs', '5%', 50, 400, 'Main Location']],
      ),
    ]);
  }

  it('makes masters and vouchers, reports row errors, keeps only valid rows', async () => {
    const { store, companyId } = await smallCompany();
    const plans = planWorkbook(await workbook(), 'transactions');
    expect(plans.map((p) => p.type)).toEqual(['vouchers', 'ledgers', 'groups', 'stockItems']);
    const res = buildExcelImport(store, companyId, plans, { today: '2026-04-01' });

    const by = Object.fromEntries(res.sheets.map((s) => [s.type, s]));
    expect(by.groups).toMatchObject({ created: 2, skipped: 1 });
    expect(by.ledgers).toMatchObject({ created: 3, skipped: 2 });
    expect(by.stockItems).toMatchObject({ created: 1, extra: 2 }); // + stock group, unit
    expect(by.vouchers).toMatchObject({ created: 3, skipped: 4 });

    const msg = (s: string, row: number) =>
      res.errors
        .filter((e) => e.sheet === s && e.row === row)
        .map((e) => e.message)
        .join(' | ');
    expect(msg('Groups', 5)).toMatch(/needs its Nature/);
    expect(msg('Ledgers', 6)).toMatch(/group "No Such Group" not found/);
    expect(msg('Ledgers', 7)).toMatch(/appears twice/);
    expect(msg('Vouchers', 9)).toMatch(/not balanced: Dr 100\.00, Cr 90\.00/);
    expect(msg('Vouchers', 11)).toMatch(/date "2026-02-31"|date "31-02-2026"/);
    expect(msg('Vouchers', 12)).toMatch(/ledger "Nobody" not found/);
    expect(msg('Vouchers', 14)).toMatch(/voucher type "Sales Bill" not found/);

    store.putMany(res.records);
    const books = getBooks(store, companyId);
    const ledger = (name: string) => books.ledgerByName(name)!;
    expect(ledger('Excel Party').data.openingBalance).toBe(25000);
    expect(ledger('Excel Party').data.gstin).toBe('27AAPFU0939F1ZV');
    expect(ledger('Excel Party').data.creditPeriodDays).toBe(30);
    expect(ledger('Excel Tax').data.openingBalance).toBe(-1500);
    expect(books.groups.get(ledger('Excel Party').data.groupId!)?.data.name).toBe('Excel Debtors');
    expect(books.groups.get(ledger('Excel Party').data.groupId!)?.data.nature).toBe('assets');

    const vouchers = store.list(companyId, 'voucher').map((v) => v.data as Voucher);
    const sale = vouchers.find((v) => v.number === 'S-1')!;
    expect(sale.date).toBe('2026-04-02');
    expect(sale.mode).toBe('item-invoice');
    expect(sale.narration).toBe('First sale');
    expect(sale.partyLedgerId).toBe(ledger('Excel Party').id);
    expect(sale.ledgerEntries.map((e) => [books.ledgers.get(e.ledgerId)?.data.name, e.amount])).toEqual([
      ['Excel Party', 11800],
      ['Excel Sales', -10000],
      ['Excel Tax', -1800],
    ]);
    expect(sale.inventoryEntries).toHaveLength(1);
    expect(sale.inventoryEntries[0]).toMatchObject({ qty: 10, rate: 1000, amount: 10000, inward: false });
    expect(sale.inventoryEntries[0]!.ledgerId).toBe(ledger('Excel Sales').id);
    // Bill-wise party: a New Ref named after the voucher number.
    expect(sale.ledgerEntries[0]!.billAllocations).toEqual([
      { type: 'new', name: 'S-1', amount: 11800, creditDays: 30 },
    ]);

    const receipt = vouchers.find((v) => books.voucherTypes.get(v.voucherTypeId)?.data.name === 'Receipt')!;
    expect(receipt.number).toBe('1'); // automatic
    expect(receipt.ledgerEntries.map((e) => e.amount)).toEqual([5000, -5000]);
    const payment = vouchers.find((v) => v.number === '7')!;
    expect(payment.ledgerEntries.map((e) => [books.ledgers.get(e.ledgerId)?.data.name, e.amount])).toEqual([
      ['Excel Party', 700],
      ['Cash', -700],
    ]);

    // Party: opening 25,000 Dr + sale 11,800 − receipt 5,000 + payment 700.
    expect(books.ledgerBalance(ledger('Excel Party').id, '2027-03-31')).toBe(32500);
    const item = store.list(companyId, 'stockItem').find((s) => s.data.name === 'Excel Shirt')!;
    expect(item.data).toMatchObject({ gstRate: 5, openingQty: 50, openingRate: 400, openingValue: 20000 });
    expect(item.data.openingGodownId).toBe(
      store.list(companyId, 'godown').find((g) => g.data.name === 'Main Location')?.id,
    );

    // Importing the same workbook again alters the masters and skips the vouchers already there.
    const again = buildExcelImport(store, companyId, plans, { today: '2026-04-01' });
    const by2 = Object.fromEntries(again.sheets.map((s) => [s.type, s]));
    expect(by2.ledgers).toMatchObject({ created: 0, altered: 3 });
    expect(by2.vouchers!.created).toBe(1); // the auto-numbered receipt gets the next number
    expect(
      again.errors.some((e) =>
        /S-1 dated 2-Apr-26 is already in the books|S-1 dated .* already in the books/.test(e.message),
      ),
    ).toBe(true);
  });

  it('a sheet missing a required column is not imported; Debit / Credit columns work', async () => {
    const { store, companyId } = await smallCompany();
    const b = await book([
      sheet(
        'Day Book',
        ['Date', 'Vch Type', 'Particulars', 'Debit', 'Credit'],
        [
          ['1-Apr-26', 'Journal', 'Cash', '1,000.00', ''],
          ['', '', 'Profit & Loss A/c', '', '1,000.00'],
        ],
      ),
      sheet('Ledgers', ['Ledger Name', 'Opening Balance'], [['No Group Column', 100]]),
    ]);
    const plans: SheetPlan[] = planWorkbook(b, 'transactions');
    expect(plans[0]!.type).toBe('vouchers');
    expect(plans[1]!.type).toBe('ledgers');
    expect(missingFields(plans[1]!)).toEqual(['Under']);
    const res = buildExcelImport(store, companyId, plans, { today: '2026-04-01' });
    expect(res.errors.find((e) => e.sheet === 'Ledgers')?.message).toMatch(/map a column to Under/);
    const v = res.records.find((r): r is TallyRecord<'voucher'> => r.kind === 'voucher')!;
    expect(v.data.ledgerEntries.map((e) => e.amount)).toEqual([1000, -1000]);
    expect(v.data.mode).toBe('double-entry');
    // Re-plan a sheet as another type.
    expect(planSheet(b.sheets[1]!, null).type).toBeNull();
  });

  it('rows that repeat only the Voucher No. join that voucher; numbers continue the series', async () => {
    const { store, companyId } = await smallCompany();
    const b = await book([
      sheet(
        'Vouchers',
        ['Voucher Type', 'Date', 'Voucher No.', 'Ledger', 'Dr/Cr', 'Amount'],
        [
          ['Journal', '1-Apr-26', '5', 'Cash', 'Dr', 250],
          ['Journal', '1-Apr-26', '6', 'Cash', 'Dr', 40],
          ['', '', '5', 'Profit & Loss A/c', 'Cr', 250],
          ['', '', '6', 'Profit & Loss A/c', 'Cr', 40],
          ['Journal', '2-Apr-26', '', 'Cash', 'Dr', 10],
          ['Journal', '2-Apr-26', '', 'Profit & Loss A/c', 'Cr', 10],
        ],
      ),
    ]);
    const res = buildExcelImport(store, companyId, planWorkbook(b, 'transactions'), { today: '2026-04-01' });
    expect(res.errors).toEqual([]);
    const vs = res.records.map((r) => r.data as Voucher);
    expect(vs.map((v) => [v.number, v.ledgerEntries.map((e) => e.amount)])).toEqual([
      ['5', [250, -250]],
      ['6', [40, -40]],
      ['7', [10, -10]],
    ]);
  });
});
