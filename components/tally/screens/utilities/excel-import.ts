/**
 * Import from Excel (TallyPrime 5: Alt+O Import → Masters / Transactions → Excel (.xlsx)).
 *
 * Pure (no React, no DOM), tested in tests/unit/tally-excel-import.test.ts.
 *
 *   readXlsx (lib/tally/import/xlsx-read.ts)  workbook → sheets of string cells
 *   planWorkbook                               per sheet: what it holds (sheet name / headers),
 *                                              its header row and column map (auto-matched by
 *                                              header name and synonyms, or a remembered map)
 *   buildExcelImport                           masters and vouchers ready for store.putMany,
 *                                              counts (new / altered / skipped) and row errors
 *   excelTemplate                              the template workbook (one sheet per type)
 *
 * Ledgers and stock items go through the same row importers as the CSV import (io.ts), so a
 * column means the same thing in a CSV file, an Excel file and the templates. Sheets are read
 * in master order (groups before ledgers, units / godowns / stock groups before items) against
 * a staged view of the books, so a ledger can sit under a group made in the same workbook and a
 * voucher can use a ledger from the Ledgers sheet.
 */
import { numericPartOf } from '@/lib/tally/engine/books';
import type { XlsxSheet } from '@/lib/tally/export/xlsx';
import {
  formatAmount,
  formatDate,
  isValidDate,
  parseDateInput,
  round2,
  roundTo,
  toISO,
} from '@/lib/tally/format';
import { newId } from '@/lib/tally/ids';
import { excelSerialToISO, type XlsxBook } from '@/lib/tally/import/xlsx-read';
import type {
  BillAllocation,
  BillRefType,
  CostCentre,
  Godown,
  Group,
  GroupNature,
  InventoryEntry,
  ISODate,
  Kind,
  KindData,
  LedgerEntry,
  StockGroup,
  TallyRecord,
  Unit,
  Voucher,
  VoucherBase,
} from '@/lib/tally/types';
import {
  cleanRecord,
  importLedgerRows,
  importStockItemRows,
  ITEM_SPEC,
  LEDGER_SPEC,
  type StoreView,
} from './io';

/* ================================================================= types */

export type ExcelType =
  'groups' | 'ledgers' | 'units' | 'godowns' | 'stockGroups' | 'stockItems' | 'costCentres' | 'vouchers';
export type ExcelScope = 'masters' | 'transactions';

export interface ExcelField {
  key: string;
  /** Template caption. */
  label: string;
  /** Header names recognised (label first). */
  names: string[];
  required?: boolean;
  /** Left out of the template (an alternative layout, e.g. Debit / Credit columns). */
  alt?: boolean;
}

export interface ExcelTypeDef {
  label: string;
  scope: ExcelScope;
  /** Sheet names that say what a sheet holds. */
  sheetNames: string[];
  fields: ExcelField[];
  /** One-line help printed under the template title. */
  hint: string;
}

const fld = (key: string, names: string[], extra: Partial<ExcelField> = {}): ExcelField => ({
  key,
  label: names[0]!,
  names,
  ...extra,
});

const fromSpec = (spec: Record<string, string[]>, required: string[]): ExcelField[] =>
  Object.entries(spec).map(([key, names]) =>
    fld(key, names, required.includes(key) ? { required: true } : {}),
  );

export const EXCEL_TYPES: Record<ExcelType, ExcelTypeDef> = {
  groups: {
    label: 'Groups',
    scope: 'masters',
    sheetNames: ['Groups', 'Group', 'Account Groups', 'Accounting Groups'],
    hint: 'Under: a group name or Primary. Nature (Assets / Liabilities / Income / Expenses) is needed only for primary groups.',
    fields: [
      fld('name', ['Name', 'Group Name', 'Group'], { required: true }),
      fld('under', ['Under', 'Parent', 'Under Group', 'Parent Group']),
      fld('nature', ['Nature', 'Nature of Group']),
      fld('alias', ['Alias']),
      fld('grossProfit', ['Affects Gross Profit', 'Does it affect Gross Profits', 'Gross Profit']),
      fld('subLedger', ['Behaves like a Sub-Ledger', 'Sub-Ledger', 'Group behaves like a sub-ledger']),
      fld('nett', ['Nett Debit/Credit Balances', 'Nett Balances']),
      fld('calc', ['Used for Calculation']),
    ],
  },
  ledgers: {
    label: 'Ledgers',
    scope: 'masters',
    sheetNames: ['Ledgers', 'Ledger', 'Accounts', 'Ledger Masters', 'Parties', 'Chart of Accounts'],
    hint: 'Under: an existing group. Opening Balance with Dr/Cr (or a negative amount = Cr). Amounts like 1,00,000.00 are fine.',
    fields: fromSpec(LEDGER_SPEC, ['name', 'under']),
  },
  units: {
    label: 'Units',
    scope: 'masters',
    sheetNames: ['Units', 'Unit', 'UOM', 'Units of Measure'],
    hint: 'Simple units: Symbol, Formal Name, Decimal Places. Compound units: First Unit, Conversion, Second Unit.',
    fields: [
      fld('symbol', ['Symbol', 'Unit', 'Unit Name', 'UOM', 'Name'], { required: true }),
      fld('formalName', ['Formal Name', 'Formal']),
      fld('decimals', ['Decimal Places', 'Decimals', 'Number of Decimal Places']),
      fld('uqc', ['UQC', 'Unit Quantity Code', 'GST UQC']),
      fld('type', ['Type', 'Unit Type']),
      fld('first', ['First Unit']),
      fld('conversion', ['Conversion']),
      fld('second', ['Second Unit']),
    ],
  },
  godowns: {
    label: 'Godowns',
    scope: 'masters',
    sheetNames: ['Godowns', 'Godown', 'Locations', 'Location', 'Warehouses'],
    hint: 'Under: a godown name or Primary.',
    fields: [
      fld('name', ['Name', 'Godown', 'Godown Name', 'Location'], { required: true }),
      fld('under', ['Under', 'Parent', 'Under Godown']),
      fld('alias', ['Alias']),
      fld('address', ['Address']),
    ],
  },
  stockGroups: {
    label: 'Stock Groups',
    scope: 'masters',
    sheetNames: ['Stock Groups', 'Stock Group', 'Item Groups'],
    hint: 'Under: a stock group name or Primary.',
    fields: [
      fld('name', ['Name', 'Stock Group', 'Group Name'], { required: true }),
      fld('under', ['Under', 'Parent']),
      fld('alias', ['Alias']),
      fld('addQty', ['Add Quantities', 'Should quantities of items be added']),
      fld('hsn', ['HSN/SAC', 'HSN']),
      fld('gstRate', ['GST Rate (%)', 'GST Rate']),
    ],
  },
  stockItems: {
    label: 'Stock Items',
    scope: 'masters',
    sheetNames: ['Stock Items', 'Stock Item', 'Items', 'Item Master', 'Products', 'Inventory'],
    hint: 'Missing stock groups, categories and units are created. Opening Value = Quantity × Rate when left blank.',
    fields: fromSpec(ITEM_SPEC, ['name']),
  },
  costCentres: {
    label: 'Cost Centres',
    scope: 'masters',
    sheetNames: ['Cost Centres', 'Cost Centers', 'Cost Centre', 'Cost Center'],
    hint: 'Category: a cost category (blank = Primary Cost Category). Under: a cost centre or Primary.',
    fields: [
      fld('name', ['Name', 'Cost Centre', 'Cost Center'], { required: true }),
      fld('under', ['Under', 'Parent']),
      fld('category', ['Category', 'Cost Category']),
      fld('alias', ['Alias']),
    ],
  },
  vouchers: {
    label: 'Vouchers',
    scope: 'transactions',
    sheetNames: ['Vouchers', 'Voucher', 'Transactions', 'Day Book', 'Entries'],
    hint: 'One row per ledger or item line. Rows with the same Voucher Type + Date + Voucher No. form one voucher; a row with all three blank continues the voucher above. Dr/Cr: Dr or Cr (or a negative amount = Cr).',
    fields: [
      fld('type', ['Voucher Type', 'Vch Type', 'Voucher Type Name', 'Type'], { required: true }),
      fld('date', ['Date', 'Voucher Date', 'Vch Date'], { required: true }),
      fld('number', ['Voucher No.', 'Voucher Number', 'Vch No.', 'Number']),
      fld('reference', ['Reference', 'Reference No.', 'Ref No.', 'Supplier Invoice No.', 'Invoice No.']),
      fld('party', ['Party', 'Party A/c Name', 'Party Name', 'Party Ledger']),
      fld('ledger', ['Ledger', 'Ledger Name', 'Particulars', 'Account', 'Account Name']),
      fld('drcr', ['Dr/Cr', 'Dr Cr', 'DrCr', 'Side']),
      fld('amount', ['Amount', 'Ledger Amount']),
      fld('debit', ['Debit', 'Debit Amount', 'Dr Amount'], { alt: true }),
      fld('credit', ['Credit', 'Credit Amount', 'Cr Amount'], { alt: true }),
      fld('item', ['Stock Item', 'Item', 'Item Name', 'Product']),
      fld('qty', ['Quantity', 'Qty', 'Billed Qty']),
      fld('rate', ['Rate', 'Item Rate']),
      fld('value', ['Value', 'Item Value', 'Item Amount']),
      fld('godown', ['Godown', 'Location']),
      fld('billType', ['Bill Type', 'Type of Ref', 'Bill Type of Ref', 'Ref Type']),
      fld('billName', ['Bill Name', 'Bill Ref', 'Against Bill']),
      fld('narration', ['Narration', 'Remarks']),
    ],
  },
};

/** Masters in the order they are imported (parents and units before what uses them). */
export const MASTER_TYPES: ExcelType[] = [
  'groups',
  'ledgers',
  'units',
  'godowns',
  'stockGroups',
  'stockItems',
  'costCentres',
];
const IMPORT_ORDER: ExcelType[] = [...MASTER_TYPES, 'vouchers'];

/** Field → column index (null = not mapped). */
export type ColumnMap = Record<string, number | null>;
/** Remembered map per type: field → normalised header text. */
export type SavedMaps = Partial<Record<ExcelType, Record<string, string>>>;

export interface SheetPlan {
  sheet: string;
  /** null → the sheet is not imported. */
  type: ExcelType | null;
  /** 0-based index of the header row in `rows`. */
  headerRow: number;
  headers: string[];
  map: ColumnMap;
  rows: string[][];
  /** Non-empty rows below the header. */
  dataRows: number;
  /** Headers are exactly the template captions (no mapping needed). */
  exact: boolean;
  note?: string;
}

export interface ExcelIssue {
  sheet: string;
  /** Excel row number (1-based). */
  row: number;
  message: string;
}

export interface ExcelSheetSummary {
  sheet: string;
  type: ExcelType;
  created: number;
  altered: number;
  skipped: number;
  /** Groups / units / categories created on the way. */
  extra: number;
}

export interface ExcelImportResult {
  records: TallyRecord[];
  sheets: ExcelSheetSummary[];
  errors: ExcelIssue[];
  totals: { created: number; altered: number; skipped: number; extra: number };
}

/* ====================================================== values in cells */

/** Header text → comparable key ("Opening Bal." → "openingbal"). */
export function normHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9%]+/g, '');
}

const DECIMAL = /^([+-]?)(\d[\d,]*(?:\.\d*)?|\.\d+)\s*(dr|cr)?\.?$/i;

/**
 * An amount as people write it in Excel: 1,00,000.00 · -500 · (500) · (-)500 · 500- ·
 * ₹ 500 / Rs. 500 · "1,234.50 Dr" / "Cr". Negative = Cr. Null when it is not a number.
 */
export function parseExcelAmount(text: string): number | null {
  let s = text.replace(/[\s  ]+/g, ' ').trim();
  if (!s) return null;
  s = s.replace(/^(?:₹|rs\.?|inr)\s*/i, '').replace(/\s*(?:₹|rs\.?|inr)$/i, '');
  let neg = false;
  if (s.startsWith('(-)')) {
    neg = true;
    s = s.slice(3).trim();
  } else if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1).trim();
  } else if (/^[\d.,]+-$/.test(s)) {
    neg = true;
    s = s.slice(0, -1);
  }
  s = s.replace(/^(?:₹|rs\.?|inr)\s*/i, '');
  const m = DECIMAL.exec(s);
  if (!m) {
    // Exponent form from a stray General cell ("1.5E+05").
    if (/^[+-]?\d+(\.\d+)?e[+-]?\d+$/i.test(s)) return (neg ? -1 : 1) * Number(s);
    return null;
  }
  const n = Number(m[2]!.replace(/,/g, ''));
  if (!Number.isFinite(n)) return null;
  if (m[3]) return m[3].toLowerCase() === 'cr' ? -Math.abs(n) : Math.abs(n);
  return (m[1] === '-') !== neg ? -n : n;
}

/**
 * A date as it comes out of Excel: ISO (date cells), a serial number (a date typed into a General
 * cell), dd-mm-yyyy / dd/mm/yy / dd.mm.yyyy, yyyy-mm-dd, 1-Apr-2026, "1 April 2026", "April 1, 2026",
 * 20260401; a time part is dropped. mm/dd/yyyy is accepted when the day is over 12.
 */
export function parseExcelDate(text: string, reference: ISODate, date1904 = false): ISODate | null {
  const s = text.trim();
  if (!s) return null;
  if (/^\d+(\.\d+)?$/.test(s)) {
    if (/^\d{8}$/.test(s)) return parseDateInput(s, reference);
    const n = Number(s);
    return n >= 1 && n < 100_000 ? excelSerialToISO(n, date1904) : null;
  }
  const t = s
    .replace(/[T\s]+\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?\s*(?:am|pm)?\s*(?:z|[+-]\d{2}:?\d{2})?$/i, '')
    .trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(t);
  if (m) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return isValidDate(y, mo, d) ? toISO(y, mo, d) : null;
  }
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/.exec(t);
  if (m) {
    let [d, mo] = [Number(m[1]), Number(m[2])];
    const y = m[3]!.length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    if (mo > 12 && d <= 12) [d, mo] = [mo, d];
    return isValidDate(y, mo, d) ? toISO(y, mo, d) : null;
  }
  m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{2}|\d{4})$/.exec(t);
  if (m) return parseDateInput(`${m[2]} ${m[1]} ${m[3]}`, reference);
  return parseDateInput(t.replace(/(\d)(?:st|nd|rd|th)\b/i, '$1'), reference);
}

const yes = (s: string) => /^(y|yes|true|1)$/i.test(s.trim());

/* ============================================================== planning */

function fieldsOf(type: ExcelType): ExcelField[] {
  return EXCEL_TYPES[type].fields;
}

/** Match headers to fields: exact captions first, then synonyms; a column serves one field. */
export function autoMap(headers: string[], type: ExcelType, saved?: Record<string, string>): ColumnMap {
  const cols = headers.map((h) => normHeader(h ?? ''));
  const used = new Set<number>();
  const map: ColumnMap = {};
  const fields = fieldsOf(type);
  const take = (key: string, idx: number) => {
    map[key] = idx;
    used.add(idx);
  };
  if (saved) {
    for (const f of fields) {
      const want = saved[f.key];
      if (!want) continue;
      const idx = cols.findIndex((c, i) => c === want && !used.has(i));
      if (idx >= 0) take(f.key, idx);
    }
  }
  for (const f of fields) {
    if (map[f.key] !== undefined) continue;
    const idx = cols.findIndex((c, i) => c !== '' && c === normHeader(f.label) && !used.has(i));
    if (idx >= 0) take(f.key, idx);
  }
  for (const f of fields) {
    if (map[f.key] !== undefined) continue;
    const names = f.names.map(normHeader);
    const idx = cols.findIndex((c, i) => c !== '' && names.includes(c) && !used.has(i));
    if (idx >= 0) take(f.key, idx);
  }
  for (const f of fields) if (map[f.key] === undefined) map[f.key] = null;
  return map;
}

/** Known columns in a row; `strict`: 0 unless every required field is there (type detection). */
function scoreRow(cells: string[], type: ExcelType, strict: boolean): number {
  const cols = new Set(cells.map((c) => normHeader(c ?? '')).filter(Boolean));
  let score = 0;
  let required = true;
  for (const f of fieldsOf(type)) {
    const hit = f.names.some((n) => cols.has(normHeader(n)));
    if (hit) score++;
    else if (f.required) required = false;
  }
  return required || !strict ? score : 0;
}

/** The type a sheet name stands for ("Stock Items", "ledger", "Day Book"). */
export function typeFromSheetName(name: string): ExcelType | null {
  const n = normHeader(name);
  const bare = n.replace(/s$/, '');
  for (const type of IMPORT_ORDER) {
    for (const s of EXCEL_TYPES[type].sheetNames) {
      const k = normHeader(s);
      if (k === n || k.replace(/s$/, '') === bare) return type;
    }
  }
  return null;
}

const SCAN_ROWS = 20;

/** Best header row for a type (the template has a title row above the captions). */
function headerRowFor(rows: string[][], type: ExcelType, strict = false): { row: number; score: number } {
  let best = { row: 0, score: 0 };
  for (let r = 0; r < Math.min(rows.length, SCAN_ROWS); r++) {
    const score = scoreRow(rows[r] ?? [], type, strict);
    if (score > best.score) best = { row: r, score };
  }
  return best;
}

function countData(rows: string[][], headerRow: number): number {
  let n = 0;
  for (let r = headerRow + 1; r < rows.length; r++) if ((rows[r] ?? []).some((c) => c.trim() !== '')) n++;
  return n;
}

/** Plan one sheet for a given type (or not imported). */
export function planSheet(
  sheet: { name: string; rows: string[][] },
  type: ExcelType | null,
  saved: SavedMaps = {},
): SheetPlan {
  if (!type) {
    return {
      sheet: sheet.name,
      type: null,
      headerRow: 0,
      headers: sheet.rows[0] ?? [],
      map: {},
      rows: sheet.rows,
      dataRows: countData(sheet.rows, 0),
      exact: true,
    };
  }
  const { row } = headerRowFor(sheet.rows, type);
  const headers = sheet.rows[row] ?? [];
  const map = autoMap(headers, type, saved[type]);
  const labels = new Set(fieldsOf(type).map((f) => normHeader(f.label)));
  const exact =
    headers.every((h) => !h.trim() || labels.has(normHeader(h))) &&
    fieldsOf(type).every((f) => !f.required || map[f.key] !== null);
  return {
    sheet: sheet.name,
    type,
    headerRow: row,
    headers,
    map,
    rows: sheet.rows,
    dataRows: countData(sheet.rows, row),
    exact,
  };
}

/** Types a sheet can be imported as from this screen. */
export function typesFor(scope: ExcelScope): ExcelType[] {
  return scope === 'masters' ? MASTER_TYPES : IMPORT_ORDER;
}

/** What each sheet holds (by its name, else by its headers) and how its columns map. */
export function planWorkbook(book: XlsxBook, scope: ExcelScope, saved: SavedMaps = {}): SheetPlan[] {
  return book.sheets.map((sheet) => {
    const byName = typeFromSheetName(sheet.name);
    let type: ExcelType | null = null;
    if (byName && scoreBest(sheet.rows, byName) > 0) type = byName;
    else {
      // By the headers: at least two known columns; ties go to the commoner type.
      let best: { type: ExcelType | null; score: number } = { type: null, score: 1 };
      for (const t of DETECT_ORDER) {
        const s = scoreBest(sheet.rows, t);
        if (s > best.score) best = { type: t, score: s };
      }
      // A sheet named "Ledgers" whose headers fit nothing still holds ledgers (map its columns).
      type = best.type ?? byName;
    }
    let note: string | undefined;
    if (type && !typesFor(scope).includes(type)) {
      note = `Holds ${EXCEL_TYPES[type].label.toLowerCase()} — import it from Alt+O → Import → Transactions.`;
      type = null;
    } else if (!type && countData(sheet.rows, 0) > 0) {
      note = 'Not recognised — choose what it holds.';
    }
    const plan = planSheet(sheet, type, saved);
    return note ? { ...plan, note } : plan;
  });
}

const DETECT_ORDER: ExcelType[] = [
  'ledgers',
  'stockItems',
  'vouchers',
  'groups',
  'stockGroups',
  'units',
  'godowns',
  'costCentres',
];

function scoreBest(rows: string[][], type: ExcelType): number {
  return headerRowFor(rows, type, true).score;
}

/** Fields the map still needs (labels), e.g. ["Name"] or ["Amount or Debit / Credit"]. */
export function missingFields(plan: SheetPlan): string[] {
  if (!plan.type) return [];
  const out = fieldsOf(plan.type)
    .filter((f) => f.required && plan.map[f.key] === null)
    .map((f) => f.label);
  if (plan.type === 'vouchers') {
    const has = (k: string) => plan.map[k] !== null && plan.map[k] !== undefined;
    if (!has('ledger') && !has('item')) out.push('Ledger or Stock Item');
    if (has('ledger') && !has('amount') && !has('debit') && !has('credit'))
      out.push('Amount or Debit / Credit');
  }
  return out;
}

/** The map to remember for next time: field → normalised header. */
export function savedMapOf(plan: SheetPlan): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, col] of Object.entries(plan.map)) {
    if (col === null || col === undefined) continue;
    const h = normHeader(plan.headers[col] ?? '');
    if (h) out[key] = h;
  }
  return out;
}

/** Column choices for the mapping step: "B: Ledger Name". */
export function columnLabel(headers: string[], col: number): string {
  let n = col + 1;
  let letters = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    letters = String.fromCharCode(65 + r) + letters;
    n = Math.floor((n - 1) / 26);
  }
  const h = (headers[col] ?? '').trim();
  return h ? `${letters}: ${h}` : `Column ${letters}`;
}

/* ============================================================ the import */

interface RowIn {
  /** Excel row number. */
  row: number;
  get: (key: string) => string;
}

interface MapperOut {
  records: TallyRecord[];
  created: number;
  altered: number;
  skipped: number;
  extra: number;
  issues: { row: number; message: string }[];
}

const emptyOut = (): MapperOut => ({ records: [], created: 0, altered: 0, skipped: 0, extra: 0, issues: [] });

function rowsOf(plan: SheetPlan): RowIn[] {
  const out: RowIn[] = [];
  for (let r = plan.headerRow + 1; r < plan.rows.length; r++) {
    const cells = plan.rows[r] ?? [];
    if (!cells.some((c) => c.trim() !== '')) continue;
    out.push({
      row: r + 1,
      get: (key) => {
        const col = plan.map[key];
        return col === null || col === undefined ? '' : (cells[col] ?? '').trim();
      },
    });
  }
  return out;
}

/** The staged books: the store plus what earlier sheets of the workbook will create. */
function stagedView(base: StoreView, staged: Map<string, TallyRecord>): StoreView {
  const view = {
    get(id: string | null | undefined) {
      return (id ? staged.get(id) : undefined) ?? base.get(id);
    },
    list(companyId: string, kind: Kind) {
      const own = base.list(companyId, kind);
      if (!staged.size) return own;
      const ids = new Set<string>();
      const out = own.map((r) => {
        ids.add(r.id);
        return staged.get(r.id) ?? r;
      });
      for (const r of staged.values())
        if (r.kind === kind && r.companyId === companyId && !ids.has(r.id)) out.push(r as never);
      return out;
    },
  };
  return view as unknown as StoreView;
}

const record = <K extends Kind>(
  companyId: string,
  kind: K,
  data: KindData[K],
  id = newId(),
): TallyRecord<K> => ({
  id,
  companyId,
  kind,
  data,
  deleted: false,
  updatedAt: '',
});

/** "Row 5: group "X" not found — skipped." → { row: 5, message } */
function issuesFromWarnings(warnings: string[]): { row: number; message: string }[] {
  return warnings.map((w) => {
    const m = /^Row (\d+): (.*)$/s.exec(w);
    return m ? { row: Number(m[1]), message: m[2]! } : { row: 0, message: w };
  });
}

/** Ledgers / stock items: the CSV row importers, fed the mapped cells under their own captions. */
function viaCsvImporter(
  view: StoreView,
  companyId: string,
  type: 'ledgers' | 'stockItems',
  rows: RowIn[],
): MapperOut {
  const fields = fieldsOf(type);
  const header = fields.map((f) => f.label);
  const numeric = new Set(type === 'ledgers' ? ['creditDays'] : ['qty', 'rate', 'value', 'reorder', 'mrp']);
  const body = rows.map((r) =>
    fields.map((f) => {
      const v = r.get(f.key);
      if (type === 'ledgers' && f.key === 'opening' && v) {
        const n = parseExcelAmount(v);
        if (n === null) return v; // the importer reports it
        if (r.get('drcr')) return String(Math.abs(n)); // the Dr/Cr column decides
        // A sign or a Dr/Cr suffix decides (negative = Cr, as the exports write it); a plain
        // positive amount takes the usual side of the group (the importer's rule).
        const sided = n < 0 || /\b(dr|cr)\.?\s*$/i.test(v);
        return sided ? `${Math.abs(n)} ${n < 0 ? 'Cr' : 'Dr'}` : String(n);
      }
      if (type === 'stockItems' && f.key === 'gstRate' && v) {
        const n = parseExcelAmount(v.replace(/%$/, ''));
        return n === null ? v : String(n);
      }
      if (numeric.has(f.key) && v) {
        const n = parseExcelAmount(v);
        return n === null ? v : String(n);
      }
      return v;
    }),
  );
  const res =
    type === 'ledgers'
      ? importLedgerRows(view, companyId, [header, ...body], { rowNo: (i) => rows[i]!.row })
      : importStockItemRows(view, companyId, [header, ...body], { rowNo: (i) => rows[i]!.row });
  return {
    records: res.records,
    created: res.created,
    altered: res.updated,
    skipped: res.skipped,
    extra: res.extra,
    issues: issuesFromWarnings(res.warnings),
  };
}

/* ----------------------------------------------- name + parent masters */

type TreeKind = 'group' | 'godown' | 'stockGroup' | 'costCentre';

interface TreeSpec<K extends TreeKind> {
  kind: K;
  what: string;
  /** New record data (parentId resolved); return a string to reject the row. */
  build: (r: RowIn, name: string, parentId: string | null) => KindData[K] | string;
  /** Changes to an existing record; return a string to reject the row. */
  alter: (r: RowIn, old: KindData[K], parentId: string | null | undefined) => KindData[K] | string;
}

function importTree<K extends TreeKind>(
  view: StoreView,
  companyId: string,
  rows: RowIn[],
  spec: TreeSpec<K>,
): MapperOut {
  const out = emptyOut();
  const existing = view.list(companyId, spec.kind) as TallyRecord<K>[];
  const byName = new Map<string, TallyRecord<K>>();
  for (const r of existing) {
    const d = r.data as { name: string; alias?: string };
    byName.set(d.name.toLowerCase(), r);
    if (d.alias) byName.set(d.alias.toLowerCase(), r);
  }
  // Pass 1: names (duplicates, ids).
  const accepted: { r: RowIn; name: string; id: string; old?: TallyRecord<K> }[] = [];
  const fileIds = new Map<string, string>();
  for (const r of rows) {
    const name = r.get('name');
    if (!name) {
      out.skipped++;
      out.issues.push({ row: r.row, message: `no ${spec.what} name — skipped.` });
      continue;
    }
    const key = name.toLowerCase();
    if (fileIds.has(key)) {
      out.skipped++;
      out.issues.push({ row: r.row, message: `"${name}" appears twice in the sheet — skipped.` });
      continue;
    }
    const old = byName.get(key);
    const id = old?.id ?? newId();
    fileIds.set(key, id);
    accepted.push({ r, name, id, old });
  }
  // Pass 2: parents and data.
  const built = new Map<string, { r: RowIn; rec: TallyRecord<K>; isNew: boolean }>();
  for (const a of accepted) {
    const under = a.r.get('under');
    let parentId: string | null | undefined;
    if (!under) parentId = a.old ? undefined : null;
    else if (/^primary$/i.test(under)) parentId = null;
    else {
      parentId = fileIds.get(under.toLowerCase()) ?? byName.get(under.toLowerCase())?.id;
      if (!parentId) {
        out.skipped++;
        out.issues.push({
          row: a.r.row,
          message: `${spec.what} "${under}" (Under) not found — "${a.name}" skipped.`,
        });
        continue;
      }
      if (parentId === a.id) {
        out.skipped++;
        out.issues.push({ row: a.r.row, message: `"${a.name}" cannot be under itself — skipped.` });
        continue;
      }
    }
    const data = a.old ? spec.alter(a.r, a.old.data, parentId) : spec.build(a.r, a.name, parentId ?? null);
    if (typeof data === 'string') {
      out.skipped++;
      out.issues.push({ row: a.r.row, message: `${data} — "${a.name}" skipped.` });
      continue;
    }
    const rec = a.old
      ? ({ ...cleanRecord(a.old), data } as TallyRecord<K>)
      : record(companyId, spec.kind, data, a.id);
    built.set(a.id, { r: a.r, rec, isNew: !a.old });
  }
  // Drop rows whose parent was skipped, and loops (A under B, B under A), until stable.
  const known = new Set(existing.map((r) => r.id));
  const parentOf = (id: string): string | null => {
    const b = built.get(id);
    if (b) return (b.rec.data as { parentId: string | null }).parentId;
    const e = existing.find((r) => r.id === id);
    return e ? (e.data as { parentId: string | null }).parentId : null;
  };
  for (let changed = true; changed;) {
    changed = false;
    for (const [id, b] of built) {
      const p = parentOf(id);
      let bad: string | null = null;
      if (p && !built.has(p) && !known.has(p)) bad = 'its parent (Under) was not imported';
      else {
        const seen = new Set([id]);
        for (let q = p; q; q = parentOf(q)) {
          if (seen.has(q)) {
            bad = 'the Under chain loops back to itself';
            break;
          }
          seen.add(q);
        }
      }
      if (bad) {
        built.delete(id);
        out.skipped++;
        out.issues.push({
          row: b.r.row,
          message: `${bad} — "${(b.rec.data as { name: string }).name}" skipped.`,
        });
        changed = true;
      }
    }
  }
  for (const b of built.values()) {
    out.records.push(b.rec);
    if (b.isNew) out.created++;
    else out.altered++;
  }
  return out;
}

const NATURES: [RegExp, GroupNature][] = [
  [/^asset/i, 'assets'],
  [/^liabilit/i, 'liabilities'],
  [/^income/i, 'income'],
  [/^expense/i, 'expenses'],
];

function importGroups(view: StoreView, companyId: string, rows: RowIn[]): MapperOut {
  const groups = new Map(view.list(companyId, 'group').map((g) => [g.id, g]));
  const flag = (r: RowIn, key: string, old: boolean) => (r.get(key) ? yes(r.get(key)) : old);
  const out = importTree(view, companyId, rows, {
    kind: 'group',
    what: 'group',
    build: (r, name, parentId) => {
      const natureText = r.get('nature');
      const nature = NATURES.find(([re]) => re.test(natureText))?.[1];
      if (!parentId && !nature)
        return natureText
          ? `nature "${natureText}" is not Assets / Liabilities / Income / Expenses`
          : 'a primary group needs its Nature (Assets / Liabilities / Income / Expenses)';
      const revenue = nature === 'income' || nature === 'expenses';
      const g: Group = {
        name,
        parentId,
        // Sub-groups take their primary's nature (filled in below once every parent is known).
        nature: nature ?? 'assets',
        affectsGrossProfit: !parentId && revenue ? yes(r.get('grossProfit')) : false,
        isSubLedger: yes(r.get('subLedger')),
        nettBalances: yes(r.get('nett')),
        usedForCalculation: yes(r.get('calc')),
        purchaseAllocation: 'not-applicable',
      };
      if (r.get('alias')) g.alias = r.get('alias');
      return g;
    },
    alter: (r, old, parentId) => {
      if (old.reserved && parentId !== undefined && parentId !== old.parentId)
        return 'a predefined group cannot be moved';
      return {
        ...old,
        ...(parentId !== undefined ? { parentId } : {}),
        ...(r.get('alias') ? { alias: r.get('alias') } : {}),
        isSubLedger: flag(r, 'subLedger', old.isSubLedger),
        nettBalances: flag(r, 'nett', old.nettBalances),
        usedForCalculation: flag(r, 'calc', old.usedForCalculation),
      };
    },
  });
  // Sub-groups: the nature of their primary group (which may itself be new).
  const byId = new Map<string, Group>([...groups].map(([id, g]) => [id, g.data]));
  for (const rec of out.records) byId.set(rec.id, rec.data as Group);
  for (const rec of out.records) {
    const g = rec.data as Group;
    let p = g.parentId ? byId.get(g.parentId) : undefined;
    const seen = new Set<Group>();
    while (p && p.parentId && !seen.has(p)) {
      seen.add(p);
      p = byId.get(p.parentId);
    }
    if (p) g.nature = p.nature;
  }
  return out;
}

function importGodowns(view: StoreView, companyId: string, rows: RowIn[]): MapperOut {
  return importTree(view, companyId, rows, {
    kind: 'godown',
    what: 'godown',
    build: (r, name, parentId) => {
      const g: Godown = { name, parentId };
      if (r.get('alias')) g.alias = r.get('alias');
      if (r.get('address')) g.address = r.get('address').replace(/\s*\|\s*/g, '\n');
      return g;
    },
    alter: (r, old, parentId) => ({
      ...old,
      ...(parentId !== undefined ? { parentId } : {}),
      ...(r.get('alias') ? { alias: r.get('alias') } : {}),
      ...(r.get('address') ? { address: r.get('address').replace(/\s*\|\s*/g, '\n') } : {}),
    }),
  });
}

function importStockGroups(view: StoreView, companyId: string, rows: RowIn[]): MapperOut {
  const rate = (r: RowIn) => {
    const t = r.get('gstRate');
    return t ? parseExcelAmount(t.replace(/%$/, '')) : null;
  };
  return importTree(view, companyId, rows, {
    kind: 'stockGroup',
    what: 'stock group',
    build: (r, name, parentId) => {
      const g: StockGroup = { name, parentId, addQuantities: r.get('addQty') ? yes(r.get('addQty')) : true };
      if (r.get('alias')) g.alias = r.get('alias');
      if (r.get('hsn')) g.hsn = r.get('hsn');
      const gst = rate(r);
      if (r.get('gstRate') && gst === null) return `GST rate "${r.get('gstRate')}" is not a number`;
      if (gst !== null) Object.assign(g, { gstRate: gst, gstApplicable: true });
      return g;
    },
    alter: (r, old, parentId) => {
      const gst = rate(r);
      return {
        ...old,
        ...(parentId !== undefined ? { parentId } : {}),
        ...(r.get('alias') ? { alias: r.get('alias') } : {}),
        ...(r.get('addQty') ? { addQuantities: yes(r.get('addQty')) } : {}),
        ...(r.get('hsn') ? { hsn: r.get('hsn') } : {}),
        ...(gst !== null ? { gstRate: gst, gstApplicable: true } : {}),
      };
    },
  });
}

function importCostCentres(view: StoreView, companyId: string, rows: RowIn[]): MapperOut {
  const cats = view.list(companyId, 'costCategory');
  const catByName = new Map(cats.map((c) => [c.data.name.toLowerCase(), c.id]));
  const primary = cats.find((c) => /^primary cost category$/i.test(c.data.name)) ?? cats[0];
  const category = (r: RowIn): string | null | undefined => {
    const t = r.get('category');
    if (!t) return undefined;
    return catByName.get(t.toLowerCase()) ?? null;
  };
  return importTree(view, companyId, rows, {
    kind: 'costCentre',
    what: 'cost centre',
    build: (r, name, parentId) => {
      const c = category(r);
      if (c === null) return `cost category "${r.get('category')}" not found`;
      const categoryId = c ?? primary?.id;
      if (!categoryId) return 'the company has no cost category';
      const cc: CostCentre = { name, categoryId, parentId };
      if (r.get('alias')) cc.alias = r.get('alias');
      return cc;
    },
    alter: (r, old, parentId) => {
      const c = category(r);
      if (c === null) return `cost category "${r.get('category')}" not found`;
      return {
        ...old,
        ...(parentId !== undefined ? { parentId } : {}),
        ...(c ? { categoryId: c } : {}),
        ...(r.get('alias') ? { alias: r.get('alias') } : {}),
      };
    },
  });
}

function importUnits(view: StoreView, companyId: string, rows: RowIn[]): MapperOut {
  const out = emptyOut();
  const units = view.list(companyId, 'unit');
  const bySymbol = new Map(units.map((u) => [u.data.symbol.toLowerCase(), u]));
  const fileIds = new Map<string, string>();
  const seen = new Set<string>();
  const compound = (r: RowIn) => /^c/i.test(r.get('type')) || Boolean(r.get('first') && r.get('second'));
  // Simple units first, so a compound unit can use a simple one from the same sheet.
  const ordered = [...rows.filter((r) => !compound(r)), ...rows.filter(compound)];
  for (const r of ordered) {
    let symbol = r.get('symbol');
    const decimalsText = r.get('decimals');
    const decimals = decimalsText ? parseExcelAmount(decimalsText) : 0;
    if (decimals === null || decimals < 0 || decimals > 4 || !Number.isInteger(decimals)) {
      out.skipped++;
      out.issues.push({ row: r.row, message: `decimal places "${decimalsText}" must be 0 to 4 — skipped.` });
      continue;
    }
    let data: Unit;
    if (compound(r)) {
      const find = (s: string) => fileIds.get(s.toLowerCase()) ?? bySymbol.get(s.toLowerCase())?.id;
      const first = find(r.get('first'));
      const second = find(r.get('second'));
      const conv = parseExcelAmount(r.get('conversion'));
      const problem = !first
        ? `first unit "${r.get('first')}" not found`
        : !second
          ? `second unit "${r.get('second')}" not found`
          : conv === null || conv <= 0
            ? `conversion "${r.get('conversion')}" must be a number above 0`
            : null;
      if (problem) {
        out.skipped++;
        out.issues.push({ row: r.row, message: `${problem} — skipped.` });
        continue;
      }
      symbol ||= `${r.get('first')} of ${conv} ${r.get('second')}`;
      data = {
        type: 'compound',
        symbol,
        decimals,
        firstUnitId: first,
        conversion: conv!,
        secondUnitId: second,
      };
    } else {
      if (!symbol) {
        out.skipped++;
        out.issues.push({ row: r.row, message: 'no unit symbol — skipped.' });
        continue;
      }
      data = { type: 'simple', symbol, formalName: r.get('formalName') || symbol, decimals };
      if (r.get('uqc')) data.uqc = r.get('uqc').toUpperCase();
    }
    const key = symbol.toLowerCase();
    if (seen.has(key)) {
      out.skipped++;
      out.issues.push({ row: r.row, message: `"${symbol}" appears twice in the sheet — skipped.` });
      continue;
    }
    seen.add(key);
    const old = bySymbol.get(key);
    if (old) {
      const patch: Partial<Unit> = {
        ...(r.get('formalName') ? { formalName: r.get('formalName') } : {}),
        ...(decimalsText ? { decimals } : {}),
        ...(r.get('uqc') ? { uqc: r.get('uqc').toUpperCase() } : {}),
      };
      out.records.push({ ...cleanRecord(old), data: { ...old.data, ...patch } });
      out.altered++;
      fileIds.set(key, old.id);
    } else {
      const rec = record(companyId, 'unit', data);
      out.records.push(rec);
      out.created++;
      fileIds.set(key, rec.id);
    }
  }
  return out;
}

/* ---------------------------------------------------------------- vouchers */

const INVOICE_BASES = new Set<VoucherBase>(['Sales', 'Purchase', 'Credit Note', 'Debit Note']);
const ACCOUNTING_BASES = new Set<VoucherBase>([
  'Contra',
  'Payment',
  'Receipt',
  'Journal',
  'Sales',
  'Purchase',
  'Credit Note',
  'Debit Note',
  'Memorandum',
  'Reversing Journal',
]);
const INWARD_BASES = new Set<VoucherBase>([
  'Purchase',
  'Credit Note',
  'Receipt Note',
  'Rejections In',
  'Purchase Order',
  'Material In',
]);
const OUTWARD_BASES = new Set<VoucherBase>([
  'Sales',
  'Debit Note',
  'Delivery Note',
  'Rejections Out',
  'Sales Order',
  'Material Out',
]);

const BILL_TYPES: [RegExp, BillRefType][] = [
  [/^new/i, 'new'],
  [/^(agst|against)/i, 'agst'],
  [/^adv/i, 'advance'],
  [/^on/i, 'on-account'],
];

function sideOf(text: string): 'dr' | 'cr' | null | undefined {
  const t = text.trim().toLowerCase().replace(/\.$/, '');
  if (!t) return undefined;
  if (['dr', 'd', 'debit', 'by'].includes(t)) return 'dr';
  if (['cr', 'c', 'credit', 'to'].includes(t)) return 'cr';
  return null;
}

/** Signed amount of a row (+Dr / −Cr) from Debit / Credit columns or Amount with Dr/Cr or a sign. */
function rowAmount(r: RowIn): { value: number | null; error?: string; given: boolean } {
  const d = r.get('debit');
  const c = r.get('credit');
  if (d || c) {
    const dv = d ? parseExcelAmount(d) : 0;
    const cv = c ? parseExcelAmount(c) : 0;
    if (dv === null) return { value: null, given: true, error: `debit "${d}" is not a number` };
    if (cv === null) return { value: null, given: true, error: `credit "${c}" is not a number` };
    return { value: round2(Math.abs(dv) - Math.abs(cv)), given: true };
  }
  const a = r.get('amount');
  if (!a) return { value: null, given: false };
  const v = parseExcelAmount(a);
  if (v === null) return { value: null, given: true, error: `amount "${a}" is not a number` };
  const side = sideOf(r.get('drcr'));
  if (side === null) return { value: null, given: true, error: `Dr/Cr "${r.get('drcr')}" is not Dr or Cr` };
  if (side) return { value: round2(side === 'cr' ? -Math.abs(v) : Math.abs(v)), given: true };
  return { value: round2(v), given: true };
}

interface VGroup {
  rows: RowIn[];
  type: string;
  dateText: string;
  number: string;
  /** Running Dr − Cr of the rows (closes a voucher that has no number). */
  sum: number;
  blankNo: boolean;
}

function importVouchers(view: StoreView, companyId: string, rows: RowIn[], opts: BuildOptions): MapperOut {
  const out = emptyOut();
  const company = view.get<'company'>(companyId);
  const ref = opts.today;
  const lower = (s: string) => s.trim().toLowerCase();
  const index = <K extends Kind>(kind: K, names: (d: KindData[K]) => (string | undefined)[]) => {
    const m = new Map<string, TallyRecord<K>>();
    for (const r of view.list(companyId, kind))
      for (const n of names(r.data)) if (n && !m.has(lower(n))) m.set(lower(n), r);
    return m;
  };
  const types = index('voucherType', (d) => [d.name, d.alias]);
  const ledgers = index('ledger', (d) => [d.name, d.alias]);
  const items = index('stockItem', (d) => [d.name, d.alias, d.partNo]);
  const godowns = index('godown', (d) => [d.name, d.alias]);
  const groups = new Map(view.list(companyId, 'group').map((g) => [g.id, g.data]));
  const under = (ledgerId: string, names: RegExp): boolean => {
    let gid = view.get<'ledger'>(ledgerId)?.data.groupId ?? null;
    for (let i = 0; gid && i < 64; i++) {
      const g = groups.get(gid);
      if (!g) return false;
      if (names.test(g.name)) return true;
      gid = g.parentId;
    }
    return false;
  };
  const isRevenue = (id: string) => under(id, /^(sales|purchase) accounts$/i);
  const isTax = (id: string) => under(id, /^duties & taxes$/i);
  const isPartyish = (id: string) =>
    under(id, /^(sundry debtors|sundry creditors|cash-in-hand|bank accounts|bank od a\/c)$/i);

  const existing = view.list(companyId, 'voucher');
  const taken = new Set(existing.map((v) => `${v.data.voucherTypeId}|${v.data.number}|${v.data.date}`));
  const numbersOfType = new Map<string, Set<string>>();
  for (const v of existing) {
    const s = numbersOfType.get(v.data.voucherTypeId) ?? new Set<string>();
    s.add(v.data.number);
    numbersOfType.set(v.data.voucherTypeId, s);
  }
  // Automatic numbers continue from the highest number of the type (books + this import).
  const maxNo = new Map<string, number>();
  const maxOf = (vt: TallyRecord<'voucherType'>): number => {
    let max = maxNo.get(vt.id);
    if (max === undefined) {
      max = (vt.data.startingNumber || 1) - 1;
      for (const n of numbersOfType.get(vt.id) ?? []) {
        const k = numericPartOf(n, vt.data.prefix, vt.data.suffix);
        if (Number.isFinite(k) && k > max) max = k;
      }
      maxNo.set(vt.id, max);
    }
    return max;
  };
  const nextNumber = (vt: TallyRecord<'voucherType'>): string =>
    `${vt.data.prefix ?? ''}${String(maxOf(vt) + 1).padStart(vt.data.numberWidth ?? 0, '0')}${vt.data.suffix ?? ''}`;
  const takeNumber = (vt: TallyRecord<'voucherType'>, number: string) => {
    const max = maxOf(vt);
    const k = numericPartOf(number, vt.data.prefix, vt.data.suffix);
    if (Number.isFinite(k) && k > max) maxNo.set(vt.id, k);
    const set = numbersOfType.get(vt.id) ?? new Set<string>();
    set.add(number);
    numbersOfType.set(vt.id, set);
  };

  /* 1. rows → vouchers */
  const groupsList: VGroup[] = [];
  const byKey = new Map<string, VGroup>();
  let prev: VGroup | null = null;
  const dateKey = (t: string) => parseExcelDate(t, ref, opts.date1904) ?? t.trim();
  const rowSigned = (r: RowIn, base: VoucherBase | undefined): number => {
    const a = rowAmount(r).value;
    if (r.get('item')) {
      if (r.get('ledger') && base && INVOICE_BASES.has(base)) {
        const v = parseExcelAmount(r.get('value')) ?? (a === null ? null : Math.abs(a));
        return v === null ? 0 : INWARD_BASES.has(base) ? v : -v;
      }
      return 0;
    }
    return a ?? 0;
  };
  for (const r of rows) {
    const type = r.get('type');
    const dateText = r.get('date');
    const number = r.get('number');
    if (!type && !dateText && !number) {
      if (prev) {
        prev.rows.push(r);
        prev.sum = round2(prev.sum + rowSigned(r, types.get(lower(prev.type))?.data.base));
      } else {
        out.issues.push({
          row: r.row,
          message: 'no Voucher Type, Date or Voucher No. above this row — skipped.',
        });
        out.skipped++;
      }
      continue;
    }
    // Only the Voucher No. repeated: a further line of that voucher (the latest with the number).
    if (!type && !dateText && number) {
      const last = prev as VGroup | null; // (assigned further down the loop; TS narrows it to null here)
      const g = last && last.number === number ? last : groupsList.findLast((x) => x.number === number);
      if (g) {
        g.rows.push(r);
        g.sum = round2(g.sum + rowSigned(r, types.get(lower(g.type))?.data.base));
        prev = g;
        continue;
      }
    }
    const base = types.get(lower(type))?.data.base;
    if (number) {
      const key = `${lower(type)}|${number}|${dateKey(dateText)}`;
      let g = byKey.get(key);
      if (!g) {
        g = { rows: [], type, dateText, number, sum: 0, blankNo: false };
        byKey.set(key, g);
        groupsList.push(g);
      }
      g.rows.push(r);
      g.sum = round2(g.sum + rowSigned(r, base));
      prev = g;
      continue;
    }
    const open =
      prev &&
      prev.blankNo &&
      lower(prev.type) === lower(type) &&
      dateKey(prev.dateText) === dateKey(dateText) &&
      !(prev.rows.length >= 2 && Math.abs(prev.sum) < 0.005);
    if (open) {
      prev!.rows.push(r);
      prev!.sum = round2(prev!.sum + rowSigned(r, base));
      continue;
    }
    const g: VGroup = {
      rows: [r],
      type,
      dateText,
      number: '',
      sum: round2(rowSigned(r, base)),
      blankNo: true,
    };
    groupsList.push(g);
    prev = g;
  }

  /* 2. each voucher */
  const now = new Date().toISOString();
  for (const g of groupsList) {
    const first = g.rows[0]!;
    const last = g.rows[g.rows.length - 1]!;
    const where = g.rows.length > 1 ? `rows ${first.row}–${last.row}` : `row ${first.row}`;
    const issues: { row: number; message: string }[] = [];
    const vt = g.type ? types.get(lower(g.type)) : undefined;
    if (!g.type) issues.push({ row: first.row, message: 'no voucher type' });
    else if (!vt) issues.push({ row: first.row, message: `voucher type "${g.type}" not found` });
    const date = parseExcelDate(g.dateText, ref, opts.date1904);
    if (!g.dateText) issues.push({ row: first.row, message: 'no date' });
    else if (!date)
      issues.push({ row: first.row, message: `date "${g.dateText}" is not a valid date (use dd-mm-yyyy)` });
    const base = vt?.data.base;
    const isInvoice = Boolean(base && INVOICE_BASES.has(base));

    type LedLine = { r: RowIn; ledgerId: string; amount: number; bill?: { type: BillRefType; name: string } };
    type InvLine = { r: RowIn; entry: InventoryEntry; ledgerId?: string };
    const led: LedLine[] = [];
    const inv: InvLine[] = [];
    for (const r of g.rows) {
      const ledgerName = r.get('ledger');
      const itemName = r.get('item');
      const amt = rowAmount(r);
      if (amt.error) {
        issues.push({ row: r.row, message: amt.error });
        continue;
      }
      if (itemName) {
        const item = items.get(lower(itemName));
        if (!item) issues.push({ row: r.row, message: `stock item "${itemName}" not found` });
        const qtyText = r.get('qty');
        const rateText = r.get('rate');
        const valueText = r.get('value');
        const qty = qtyText ? parseExcelAmount(qtyText) : null;
        const rate = rateText ? parseExcelAmount(rateText) : null;
        const value = valueText ? parseExcelAmount(valueText) : null;
        if (qtyText && qty === null)
          issues.push({ row: r.row, message: `quantity "${qtyText}" is not a number` });
        if (rateText && rate === null)
          issues.push({ row: r.row, message: `rate "${rateText}" is not a number` });
        if (valueText && value === null)
          issues.push({ row: r.row, message: `value "${valueText}" is not a number` });
        const q = qty === null ? 0 : Math.abs(qty);
        const v =
          value !== null
            ? Math.abs(value)
            : amt.value !== null
              ? Math.abs(amt.value)
              : rate !== null
                ? round2(q * rate)
                : null;
        if (v === null && !q)
          issues.push({ row: r.row, message: `item "${itemName}" needs a quantity and a rate or value` });
        let ledgerId: string | undefined;
        if (ledgerName) {
          ledgerId = ledgers.get(lower(ledgerName))?.id;
          if (!ledgerId) issues.push({ row: r.row, message: `ledger "${ledgerName}" not found` });
        }
        let godownId: string | null = null;
        const godownName = r.get('godown');
        if (godownName) {
          godownId = godowns.get(lower(godownName))?.id ?? null;
          if (!godownId) issues.push({ row: r.row, message: `godown "${godownName}" not found` });
        }
        const inward =
          base && INWARD_BASES.has(base)
            ? true
            : base && OUTWARD_BASES.has(base)
              ? false
              : !(qty !== null && qty < 0);
        if (item) {
          const amount = round2(v ?? 0);
          inv.push({
            r,
            ledgerId,
            entry: {
              id: newId(),
              stockItemId: item.id,
              godownId,
              qty: roundTo(q, 4),
              rate: rate !== null ? Math.abs(rate) : q ? roundTo(amount / q, 4) : 0,
              amount,
              inward,
              ...(item.data.unitId ? { perUnitId: item.data.unitId } : {}),
            },
          });
        }
        continue;
      }
      if (ledgerName) {
        const ledger = ledgers.get(lower(ledgerName));
        if (!ledger) issues.push({ row: r.row, message: `ledger "${ledgerName}" not found` });
        if (amt.value === null) issues.push({ row: r.row, message: `no amount for "${ledgerName}"` });
        const billType = r.get('billType');
        let bill: LedLine['bill'];
        if (billType || r.get('billName')) {
          const type = billType
            ? BILL_TYPES.find(([re]) => re.test(billType))?.[1]
            : isInvoice
              ? 'new'
              : 'agst';
          if (!type)
            issues.push({
              row: r.row,
              message: `bill type "${billType}" is not New Ref / Agst Ref / Advance / On Account`,
            });
          else bill = { type, name: r.get('billName') };
        }
        if (ledger && amt.value !== null) led.push({ r, ledgerId: ledger.id, amount: amt.value, bill });
        continue;
      }
      if (amt.given) issues.push({ row: r.row, message: 'amount without a ledger' });
      // A row with only a narration (or nothing we use) belongs to the voucher and adds no line.
    }

    // Party: the Party column, else (invoices) the first party-like ledger line.
    const partyName = g.rows.map((r) => r.get('party')).find(Boolean) ?? '';
    let partyId: string | undefined;
    if (partyName) {
      partyId = ledgers.get(lower(partyName))?.id;
      if (!partyId) issues.push({ row: first.row, message: `party "${partyName}" not found` });
    }

    // Item lines post to their ledger (the row's Ledger, a sales / purchase line of the voucher,
    // or the voucher type's default ledger).
    const explicit = new Set(led.map((l) => l.ledgerId));
    const derived = new Map<string, number>();
    for (const i of inv) {
      let lid = i.ledgerId;
      if (!lid && isInvoice)
        lid = led.find((l) => isRevenue(l.ledgerId))?.ledgerId ?? vt?.data.defaultLedgerId;
      if (!lid && isInvoice) {
        issues.push({
          row: i.r.row,
          message: `no sales / purchase ledger for item "${i.r.get('item')}" — fill Ledger on the row`,
        });
        continue;
      }
      if (lid) i.entry.ledgerId = lid;
      if (lid && isInvoice && !explicit.has(lid))
        derived.set(
          lid,
          round2((derived.get(lid) ?? 0) + (i.entry.inward ? i.entry.amount : -i.entry.amount)),
        );
    }

    const label = `${vt?.data.name ?? g.type} ${g.number || '(no number)'}${date ? ` dated ${formatDate(date)}` : ''}`;
    const skip = (row: number, message: string) => {
      out.skipped++;
      out.issues.push({ row, message });
    };
    if (issues.length) {
      for (const i of issues)
        out.issues.push({ row: i.row, message: `${i.message} — voucher ${label} (${where}) skipped.` });
      out.skipped++;
      continue;
    }
    if (!led.length && !inv.length) {
      skip(first.row, `voucher ${label} (${where}) has no ledger or item lines — skipped.`);
      continue;
    }
    const bills = new Map<LedgerEntry, { type: BillRefType; name: string }>();
    const lines: LedgerEntry[] = led.map((l) => {
      const e: LedgerEntry = { id: newId(), ledgerId: l.ledgerId, amount: round2(l.amount) };
      if (l.bill) bills.set(e, l.bill);
      return e;
    });
    const partyLine = partyId ? led.find((l) => l.ledgerId === partyId) : undefined;
    const derivedLines: LedgerEntry[] = [...derived].map(([ledgerId, amount]) => ({
      id: newId(),
      ledgerId,
      amount,
    }));
    const posts = Boolean(base && ACCOUNTING_BASES.has(base));
    const sumOf = (list: LedgerEntry[]) => round2(list.reduce((s, e) => s + e.amount, 0));
    let entries: LedgerEntry[];
    if (partyId && !partyLine && posts) {
      // The Party column with no line of its own: the party takes the balancing amount.
      const rest = [...lines, ...derivedLines];
      entries = [{ id: newId(), ledgerId: partyId, amount: round2(-sumOf(rest)) }, ...rest];
    } else {
      const pIdx = partyId ? lines.findIndex((e) => e.ledgerId === partyId) : isInvoice ? 0 : -1;
      entries =
        pIdx >= 0
          ? [...lines.slice(0, pIdx + 1), ...derivedLines, ...lines.slice(pIdx + 1)]
          : [...derivedLines, ...lines];
    }
    if (!partyId && isInvoice)
      partyId =
        entries.find((e) => isPartyish(e.ledgerId))?.ledgerId ??
        entries.find((e) => !isRevenue(e.ledgerId) && !isTax(e.ledgerId))?.ledgerId;
    if (posts) {
      const total = sumOf(entries);
      if (Math.abs(total) >= 0.01) {
        const dr = round2(entries.reduce((s, e) => s + Math.max(0, e.amount), 0));
        const cr = round2(entries.reduce((s, e) => s + Math.max(0, -e.amount), 0));
        skip(
          first.row,
          `voucher ${label} (${where}) is not balanced: Dr ${formatAmount(dr)}, Cr ${formatAmount(cr)} — skipped.`,
        );
        continue;
      }
      if (!entries.some((e) => e.amount)) {
        skip(first.row, `voucher ${label} (${where}) has no amounts — skipped.`);
        continue;
      }
    }
    const number = g.number || nextNumber(vt!);
    const reference = g.rows.map((r) => r.get('reference')).find(Boolean);
    // Bill columns on a line; else a bill-wise party of an invoice gets a New Ref named after
    // the reference / voucher number.
    for (const [e, b] of bills)
      e.billAllocations = [
        {
          type: b.type,
          name: b.type === 'on-account' ? '' : b.name || reference || number,
          amount: e.amount,
        },
      ];
    if (isInvoice && partyId && company?.data.features.billWise) {
      const party = view.get<'ledger'>(partyId);
      const e = entries.find((x) => x.ledgerId === partyId);
      if (party?.data.billWise && e && !e.billAllocations?.length && e.amount) {
        const bill: BillAllocation = { type: 'new', name: reference || number, amount: e.amount };
        if (party.data.creditPeriodDays) bill.creditDays = party.data.creditPeriodDays;
        e.billAllocations = [bill];
      }
    }
    const key = `${vt!.id}|${number}|${date}`;
    if (taken.has(key)) {
      skip(
        first.row,
        `voucher ${vt!.data.name} No. ${number} dated ${formatDate(date)} is already in the books — skipped.`,
      );
      continue;
    }
    if (vt!.data.preventDuplicates && numbersOfType.get(vt!.id)?.has(number)) {
      skip(first.row, `${vt!.data.name} No. ${number} is already used (duplicates not allowed) — skipped.`);
      continue;
    }
    taken.add(key);
    takeNumber(vt!, number);
    const narration = g.rows.map((r) => r.get('narration')).find(Boolean);
    const data: Voucher = {
      voucherTypeId: vt!.id,
      number,
      date: date!,
      ...(reference ? { reference } : {}),
      ...(narration ? { narration } : {}),
      partyLedgerId: partyId ?? null,
      mode: isInvoice ? (inv.length ? 'item-invoice' : 'as-voucher') : posts ? 'double-entry' : 'inventory',
      ledgerEntries: entries,
      inventoryEntries: inv.map((i) => i.entry),
      createdAt: now,
    };
    out.records.push(record(companyId, 'voucher', data));
    out.created++;
  }
  return out;
}

/* ------------------------------------------------------------------ build */

export interface BuildOptions {
  /** Fills a missing year in short dates ("1-Apr"). */
  today: ISODate;
  /** The workbook uses the 1904 date system. */
  date1904?: boolean;
}

/**
 * Every record the workbook makes, in import order, plus per-sheet counts and row errors.
 * Rows with errors are left out; `records` holds only the valid rows.
 */
export function buildExcelImport(
  store: StoreView,
  companyId: string,
  plans: SheetPlan[],
  opts: BuildOptions,
): ExcelImportResult {
  const staged = new Map<string, TallyRecord>();
  const view = stagedView(store, staged);
  const result: ExcelImportResult = {
    records: [],
    sheets: [],
    errors: [],
    totals: { created: 0, altered: 0, skipped: 0, extra: 0 },
  };
  const ordered = plans
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.type)
    .sort((a, b) => IMPORT_ORDER.indexOf(a.p.type!) - IMPORT_ORDER.indexOf(b.p.type!) || a.i - b.i);
  for (const { p } of ordered) {
    const type = p.type!;
    const rows = rowsOf(p);
    const missing = missingFields(p);
    let out: MapperOut;
    if (missing.length) {
      out = emptyOut();
      out.skipped = rows.length;
      out.issues.push({
        row: p.headerRow + 1,
        message: `map a column to ${missing.join(', ')} — the sheet is not imported.`,
      });
    } else if (!rows.length) out = emptyOut();
    else if (type === 'ledgers' || type === 'stockItems') out = viaCsvImporter(view, companyId, type, rows);
    else if (type === 'groups') out = importGroups(view, companyId, rows);
    else if (type === 'units') out = importUnits(view, companyId, rows);
    else if (type === 'godowns') out = importGodowns(view, companyId, rows);
    else if (type === 'stockGroups') out = importStockGroups(view, companyId, rows);
    else if (type === 'costCentres') out = importCostCentres(view, companyId, rows);
    else out = importVouchers(view, companyId, rows, opts);
    for (const r of out.records) staged.set(r.id, r);
    result.sheets.push({
      sheet: p.sheet,
      type,
      created: out.created,
      altered: out.altered,
      skipped: out.skipped,
      extra: out.extra,
    });
    for (const i of out.issues) result.errors.push({ sheet: p.sheet, row: i.row, message: i.message });
    result.totals.created += out.created;
    result.totals.altered += out.altered;
    result.totals.skipped += out.skipped;
    result.totals.extra += out.extra;
  }
  // One record per id (a later sheet may alter what an earlier one made), in first-seen order.
  result.records = [...staged.values()];
  return result;
}

/* --------------------------------------------------------------- template */

/** Template workbook sheets (header rows only) for tablesToXlsx. */
export function excelTemplate(scope: ExcelScope): XlsxSheet[] {
  const types = scope === 'masters' ? MASTER_TYPES : (['vouchers'] as ExcelType[]);
  return types.map((type) => {
    const def = EXCEL_TYPES[type];
    return {
      name: def.label,
      table: {
        title: def.label,
        subtitle: def.hint,
        columns: def.fields.filter((f) => !f.alt).map((f) => f.label),
        rows: [],
      },
    };
  });
}
