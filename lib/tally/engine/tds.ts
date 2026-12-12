/**
 * TDS / TCS engine (tds-tcs area) — TallyPrime "Enable Tax Deducted at Source" and
 * "Enable Tax Collected at Source" for business payments (salary TDS is payroll's).
 *
 *  · Predefined masters: TDS Nature of Payment / TCS Nature of Goods with the rates and
 *    thresholds in force for FY 2026-27 (Income-tax Act 2025 as amended by the Finance Act 2026).
 *    The law follows the voucher date ("law by date" below): FY 2024-25 rates and thresholds,
 *    1961 Act sections and section codes before 1-Apr-2026, 2025 Act sections and payment codes,
 *    Forms 140 / 144 / 143 / 131 / 133 and s.398 interest from 1-Apr-2026.
 *  · Voucher calculation like TallyPrime: single-bill threshold, or the party's FY aggregate under
 *    the nature crossing the annual threshold (then TDS on everything not yet deducted), 206AA
 *    no-PAN rate, lower / nil deduction certificate u/s 197 (rate, limit, validity), TDS on
 *    advances (a later bill is taxed only on the part the advance did not cover), TCS on sales.
 *  · Reports data: deductions with challan allocation (FIFO per TDS ledger), due dates, interest
 *    u/s 201(1A) / 206C(7), TDS computation, Form 26Q / 27Q / 27EQ quarterly data, Form 16A / 27D.
 *  · Statutory payment (Ctrl+F → Stat Payment): pending deducted-not-paid lines per ledger.
 *
 * Money follows the data model: +Dr / −Cr. TDS and TCS are rounded to the nearest rupee.
 * Everything derived from vouchers is memoised on the Books (books.memo), so keystrokes in a
 * voucher only replay one party's events.
 */
import { addDays, parseISO, round2, toISO } from '../format';
import type { ISODate, Ledger, TallyRecord, TcsNature, TdsNature, Voucher, VoucherBase } from '../types';
import type { Books } from './books';

export type StatTax = 'TDS' | 'TCS';

/* ================================================================ masters */

/** Deductee / collectee types (TallyPrime list). Form 26Q/27EQ code: 01 company, 02 others. */
export const DEDUCTEE_TYPES: { id: string; label: string }[] = [
  { id: 'individual', label: 'Individual/HUF - Resident' },
  { id: 'individual-nr', label: 'Individual/HUF - Non Resident' },
  { id: 'company', label: 'Company - Resident' },
  { id: 'company-nr', label: 'Company - Non Resident' },
  { id: 'firm', label: 'Partnership Firm' },
  { id: 'aop', label: 'Association of Persons' },
  { id: 'boi', label: 'Body of Individuals' },
  { id: 'coop', label: 'Co-Operative Society' },
  { id: 'local', label: 'Local Authority' },
  { id: 'ajp', label: 'Artificial Juridical Person' },
  { id: 'government', label: 'Government' },
];

export function deducteeTypeLabel(id: string | undefined): string {
  return DEDUCTEE_TYPES.find((t) => t.id === id)?.label ?? '';
}
export function isIndividualType(id: string | undefined): boolean {
  return id === 'individual' || id === 'individual-nr';
}
export function isCompanyType(id: string | undefined): boolean {
  return id === 'company' || id === 'company-nr';
}
export function isNonResidentType(id: string | undefined): boolean {
  return Boolean(id?.endsWith('-nr'));
}

/** PAN format: 5 letters, 4 digits, 1 letter (e.g. ABCPE1234F). */
export function isValidPan(pan: string | undefined | null): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test((pan ?? '').trim().toUpperCase());
}

/** TAN format: 4 letters, 5 digits, 1 letter (e.g. MUMA12345B). */
export function isValidTan(tan: string | undefined | null): boolean {
  return /^[A-Z]{4}[0-9]{5}[A-Z]$/.test((tan ?? '').trim().toUpperCase());
}

const NOPAN = 20; // s.206AA, from 1-Apr-2026 s.397(2): higher of the section rate, the rate in force, or 20%.

/**
 * TDS Nature of Payment — rates and thresholds in force for FY 2025-26 and, unchanged, for
 * tax year 2026-27. `section` / `code` are the Income-tax Act 1961 section and Form 26Q/27Q
 * section code (vouchers up to 31-Mar-2026); the Income-tax Act 2025 section and payment code
 * come from TDS_2025 by date (tdsSectionOn).
 * Sources: Income-tax Act 1961 as amended by the Finance (No. 2) Act 2024 (194H/194G/194D/194M/194O
 * rates cut from 1-Oct-2024 / 1-Apr-2025) and the Finance Act 2025 (thresholds of 194/194A/194B/
 * 194D/194G/194H/194I/194J/194LA raised from 1-Apr-2025; new 194T; s.206AB omitted); s.393 of the
 * Income-tax Act 2025 carries the same rates and thresholds into its tables from 1-Apr-2026.
 * No-PAN rate (206AA, from 1-Apr-2026 s.397(2)): 20%, but 5% for 194Q and 194O (s.393(1) Table
 * Sl. 8(ii) / 8(v)); 30% sections stay 30%. Earlier periods: TDS_HISTORY.
 */
export const TDS_NATURE_SEEDS: TdsNature[] = [
  {
    name: 'Payment to Contractors',
    section: '194C',
    code: '94C',
    rateIndividual: 1,
    rateOther: 2,
    rateNoPan: NOPAN,
    thresholdSingle: 30_000,
    thresholdAnnual: 1_00_000,
    note: 's.194C (from 1-Apr-2026 s.393(1) Table Sl. 6(i), codes 1023 individual/HUF, 1024 others): 1% individual/HUF, 2% others; single sum > ₹30,000 or FY aggregate > ₹1,00,000. "Work" includes supply of manpower from 1-Apr-2026 (Finance Act 2026).',
  },
  {
    name: 'Fees for Professional Services',
    section: '194J',
    code: '4JB',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 50_000,
    note: 's.194J(1)(a): 10%; threshold ₹50,000 a year from 1-Apr-2025 (was ₹30,000).',
  },
  {
    name: 'Fees for Technical Services',
    section: '194J',
    code: '4JA',
    rateIndividual: 2,
    rateOther: 2,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 50_000,
    note: 's.194J(1)(b): 2% for fees for technical services (not professional); ₹50,000 a year.',
  },
  {
    name: 'Royalty',
    section: '194J',
    code: '4JB',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 50_000,
    note: 's.194J: royalty 10% (2% for sale/exhibition of cinematographic films); ₹50,000 a year.',
  },
  {
    name: 'Remuneration or Commission to Directors',
    section: '194J',
    code: '4JB',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 0,
    note: 's.194J(1)(ba): 10%, no threshold.',
  },
  {
    name: 'Commission or Brokerage',
    section: '194H',
    code: '94H',
    rateIndividual: 2,
    rateOther: 2,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 20_000,
    note: 's.194H: 2% from 1-Oct-2024; threshold ₹20,000 a year from 1-Apr-2025 (was ₹15,000).',
  },
  {
    name: 'Rent - Plant and Machinery',
    section: '194I(a)',
    code: '4IA',
    rateIndividual: 2,
    rateOther: 2,
    rateNoPan: NOPAN,
    thresholdSingle: 50_000,
    thresholdAnnual: 0,
    thresholdPerMonth: true,
    note: 's.194-I(a): 2%; from 1-Apr-2025 above ₹50,000 for a month or part of a month.',
  },
  {
    name: 'Rent - Land, Building or Furniture',
    section: '194I(b)',
    code: '4IB',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 50_000,
    thresholdAnnual: 0,
    thresholdPerMonth: true,
    note: 's.194-I(b): 10%; from 1-Apr-2025 above ₹50,000 for a month or part of a month.',
  },
  {
    name: 'Interest other than Interest on Securities',
    section: '194A',
    code: '94A',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 10_000,
    note: 's.194A: 10%; payers other than banks/post office: ₹10,000 a year from 1-Apr-2025 (was ₹5,000).',
  },
  {
    name: 'Purchase of Goods',
    section: '194Q',
    code: '94Q',
    rateIndividual: 0.1,
    rateOther: 0.1,
    rateNoPan: 5,
    thresholdSingle: 0,
    thresholdAnnual: 50_00_000,
    aggregateExcess: true,
    note: 's.194Q: 0.1% of purchases from a seller above ₹50 lakh in the year (buyer turnover > ₹10 crore); 5% without PAN.',
  },
  {
    name: 'Insurance Commission',
    section: '194D',
    code: '94D',
    rateIndividual: 2,
    rateOther: 2,
    rateCompany: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 20_000,
    note: 's.194D: 2% for persons other than a company (from 1-Apr-2025), 10% for a company; ₹20,000 a year.',
  },
  {
    name: 'Dividend',
    section: '194',
    code: '194',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 10_000,
    note: 's.194: 10%; ₹10,000 a year from 1-Apr-2025 (was ₹5,000).',
  },
  {
    name: 'Payments to Partners',
    section: '194T',
    code: '94T',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 20_000,
    note: 's.194T (new from 1-Apr-2025): salary, remuneration, commission, bonus or interest to partners, 10% above ₹20,000.',
  },
  {
    name: 'Commission on Sale of Lottery Tickets',
    section: '194G',
    code: '94G',
    rateIndividual: 2,
    rateOther: 2,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 20_000,
    note: 's.194G: 2% from 1-Oct-2024; ₹20,000 a year from 1-Apr-2025.',
  },
  {
    name: 'Winnings from Lottery or Crossword Puzzle',
    section: '194B',
    code: '94B',
    rateIndividual: 30,
    rateOther: 30,
    rateNoPan: 30,
    thresholdSingle: 10_000,
    thresholdAnnual: 0,
    note: 's.194B: 30% on a single winning above ₹10,000 (from 1-Apr-2025 per transaction).',
  },
  {
    name: 'Compensation on Acquisition of Immovable Property',
    section: '194LA',
    code: '4LA',
    rateIndividual: 10,
    rateOther: 10,
    rateNoPan: NOPAN,
    thresholdSingle: 0,
    thresholdAnnual: 5_00_000,
    note: 's.194LA: 10%; ₹5,00,000 a year from 1-Apr-2025 (was ₹2,50,000).',
  },
  {
    name: 'Payment by E-commerce Operator',
    section: '194O',
    code: '94O',
    rateIndividual: 0.1,
    rateOther: 0.1,
    rateNoPan: 5,
    thresholdSingle: 0,
    thresholdAnnual: 5_00_000,
    note: 's.194-O: 0.1% from 1-Oct-2024; ₹5,00,000 a year for an individual/HUF seller; 5% without PAN.',
  },
  {
    name: 'Fees for Technical Services - Non Resident',
    section: '195',
    code: '195',
    rateIndividual: 20,
    rateOther: 20,
    rateNoPan: 20,
    thresholdSingle: 0,
    thresholdAnnual: 0,
    nonResident: true,
    note: 's.195 read with s.115A: 20% (plus surcharge and cess as applicable), Form 27Q.',
  },
  {
    name: 'Royalty - Non Resident',
    section: '195',
    code: '195',
    rateIndividual: 20,
    rateOther: 20,
    rateNoPan: 20,
    thresholdSingle: 0,
    thresholdAnnual: 0,
    nonResident: true,
    note: 's.195 read with s.115A: 20% (plus surcharge and cess as applicable), Form 27Q.',
  },
];

/** 206CC no-PAN rate: twice the rate or 5%, whichever is higher, capped at 20%. */
export function tcsNoPanRate(rate: number): number {
  return Math.min(20, Math.max(2 * rate, 5));
}

/**
 * TCS Nature of Goods — rates in force for tax year 2026-27: s.394(1) of the Income-tax Act 2025
 * as amended by the Finance Act 2026, which set alcoholic liquor, scrap and coal/lignite/iron ore
 * at 2% (were 1%) and tendu leaves at 2% (was 5%) from 1-Apr-2026. Timber and other forest
 * produce were already cut from 2.5% to 2% by the Finance Act 2025 from 1-Apr-2025, and stay 2%.
 * Earlier rates by date: TCS_HISTORY. `section` / `code` are the 1961 Act
 * section and Form 27EQ code; the 2025 Act payment codes (1068…) come from TCS_2025.
 * s.206C(1H) (sale of goods above ₹50 lakh, 0.1%) was omitted by the Finance Act 2025 from
 * 1-Apr-2025: seeded inactive. s.206C(1F) covers motor vehicles and, from 22-Apr-2025
 * (Notification 36/2025), notified luxury goods above ₹10 lakh.
 */
export const TCS_NATURE_SEEDS: TcsNature[] = [
  {
    name: 'Alcoholic Liquor for Human Consumption',
    section: '206C(1)',
    code: '6CA',
    rate: 2,
    rateNoPan: 5,
    threshold: 0,
  },
  {
    name: 'Timber obtained under a Forest Lease',
    section: '206C(1)',
    code: '6CB',
    rate: 2,
    rateNoPan: 5,
    threshold: 0,
  },
  {
    name: 'Timber obtained by any mode other than a Forest Lease',
    section: '206C(1)',
    code: '6CC',
    rate: 2,
    rateNoPan: 5,
    threshold: 0,
  },
  {
    // Name kept as seeded (stored masters are matched by name); the scope narrowed in 2025.
    name: 'Any other Forest Produce (not Timber or Tendu Leaves)',
    section: '206C(1)',
    code: '6CD',
    rate: 2,
    rateNoPan: 5,
    threshold: 0,
    note: 'From 1-Apr-2025 (Finance Act 2025) only forest produce, other than timber or tendu leaves, obtained under a forest lease; 2% (2.5% before).',
  },
  {
    name: 'Scrap',
    section: '206C(1)',
    code: '6CE',
    rate: 2,
    rateNoPan: 5,
    threshold: 0,
    note: 's.394(1), payment code 1073: 2% from 1-Apr-2026 (Finance Act 2026); 1% up to 31-Mar-2026 (s.206C(1)).',
  },
  { name: 'Parking Lot', section: '206C(1C)', code: '6CF', rate: 2, rateNoPan: 5, threshold: 0 },
  { name: 'Toll Plaza', section: '206C(1C)', code: '6CG', rate: 2, rateNoPan: 5, threshold: 0 },
  { name: 'Mining and Quarrying', section: '206C(1C)', code: '6CH', rate: 2, rateNoPan: 5, threshold: 0 },
  { name: 'Tendu Leaves', section: '206C(1)', code: '6CI', rate: 2, rateNoPan: 5, threshold: 0 },
  {
    name: 'Minerals, being Coal or Lignite or Iron Ore',
    section: '206C(1)',
    code: '6CJ',
    rate: 2,
    rateNoPan: 5,
    threshold: 0,
  },
  {
    name: 'Sale of Motor Vehicle',
    section: '206C(1F)',
    code: '6CL',
    rate: 1,
    rateNoPan: 5,
    threshold: 10_00_000,
    note: 's.206C(1F): 1% when the value exceeds ₹10 lakh.',
  },
  {
    name: 'Sale of Notified Luxury Goods',
    section: '206C(1F)',
    code: '6CL',
    rate: 1,
    rateNoPan: 5,
    threshold: 10_00_000,
    note: 's.206C(1F) and Notification 36/2025 (from 22-Apr-2025): 1% when the value exceeds ₹10 lakh.',
  },
  {
    name: 'Sale of Goods',
    section: '206C(1H)',
    code: '6CR',
    rate: 0.1,
    rateNoPan: 1,
    threshold: 50_00_000,
    aggregateExcess: true,
    inactive: true,
    note: 'Omitted by the Finance Act 2025 with effect from 1-Apr-2025.',
  },
].map((n) => ({ ...n, reserved: true }) as TcsNature);

for (const n of TDS_NATURE_SEEDS) n.reserved = true;

/* ============================================================ law by date */

/**
 * The Income-tax Act, 2025 (Act 30 of 2025) replaces the 1961 Act from 1-Apr-2026: TDS on salary
 * s.392 (was 192), other TDS s.393 with tables — (1) residents, (2) non-residents, (3) any
 * person — (was 193–196D), TCS s.394 (was 206C), lower-deduction certificate s.395 (was 197),
 * no-PAN rate s.397(2) (was 206AA / 206CC), interest s.398(3) (was 201(1A) / 206C(7)), late fee
 * s.427 (was 234E). Every table entry has a 4-digit payment code (1001–1067 TDS, 1068– TCS) that
 * replaces the Form 26Q/27Q/27EQ section code, and the Income-tax Rules 2026 (G.S.R. 198(E),
 * 20-Mar-2026) renumber the forms: 24Q → 138, 26Q → 140, 27Q → 144, 27EQ → 143, 16 → 130,
 * 16A → 131, 27D → 133. Quarters up to Jan–Mar 2026 stay in the old forms and sections.
 * Sources: incometaxindia.gov.in (Income-tax Act 2025, FAQs on Forms 131/133, s.397);
 * TallyHelp "TDS Nature of Payments as per Income Tax Act 2025" (sections and codes).
 */
export const IT_ACT_2025_FROM: ISODate = '2026-04-01';

export function underItAct2025(date: ISODate | undefined): boolean {
  return Boolean(date && date >= IT_ACT_2025_FROM);
}

interface Section2025 {
  section: string;
  code: string;
  /** Code for an individual / HUF deductee where the table splits them (contractors). */
  codeIndividual?: string;
}

/** 2025 Act section and payment code of each predefined TDS nature (by name). */
const TDS_2025: Record<string, Section2025> = {
  'Payment to Contractors': { section: '393(1) Sl. 6(i)', code: '1024', codeIndividual: '1023' },
  'Fees for Professional Services': { section: '393(1) Sl. 6(iii)', code: '1027' },
  'Fees for Technical Services': { section: '393(1) Sl. 6(iii)', code: '1026' },
  Royalty: { section: '393(1) Sl. 6(iii)', code: '1027' },
  'Remuneration or Commission to Directors': { section: '393(1) Sl. 6(iii)', code: '1028' },
  'Commission or Brokerage': { section: '393(1) Sl. 1(ii)', code: '1006' },
  'Rent - Plant and Machinery': { section: '393(1) Sl. 2(ii)', code: '1008' },
  'Rent - Land, Building or Furniture': { section: '393(1) Sl. 2(ii)', code: '1009' },
  'Interest other than Interest on Securities': { section: '393(1) Sl. 5(iii)', code: '1022' },
  'Purchase of Goods': { section: '393(1) Sl. 8(ii)', code: '1031' },
  'Insurance Commission': { section: '393(1) Sl. 1(i)', code: '1005' },
  Dividend: { section: '393(1) Sl. 7', code: '1029' },
  'Payments to Partners': { section: '393(3) Sl. 7', code: '1067' },
  'Commission on Sale of Lottery Tickets': { section: '393(3) Sl. 4', code: '1063' },
  'Winnings from Lottery or Crossword Puzzle': { section: '393(3) Sl. 1', code: '1058' },
  'Compensation on Acquisition of Immovable Property': { section: '393(1) Sl. 3(iii)', code: '1012' },
  'Payment by E-commerce Operator': { section: '393(1) Sl. 8(v)', code: '1035' },
  'Fees for Technical Services - Non Resident': { section: '393(2) Sl. 17', code: '1057' },
  'Royalty - Non Resident': { section: '393(2) Sl. 17', code: '1057' },
};

/** The same by 1961 section code, for natures the user created. */
const TDS_2025_BY_CODE: Record<string, Section2025> = {
  '94C': TDS_2025['Payment to Contractors']!,
  '4JA': TDS_2025['Fees for Technical Services']!,
  '4JB': TDS_2025['Fees for Professional Services']!,
  '94H': TDS_2025['Commission or Brokerage']!,
  '4IA': TDS_2025['Rent - Plant and Machinery']!,
  '4IB': TDS_2025['Rent - Land, Building or Furniture']!,
  '94A': TDS_2025['Interest other than Interest on Securities']!,
  '94Q': TDS_2025['Purchase of Goods']!,
  '94D': TDS_2025['Insurance Commission']!,
  '194': TDS_2025['Dividend']!,
  '94T': TDS_2025['Payments to Partners']!,
  '94G': TDS_2025['Commission on Sale of Lottery Tickets']!,
  '94B': TDS_2025['Winnings from Lottery or Crossword Puzzle']!,
  '4LA': TDS_2025['Compensation on Acquisition of Immovable Property']!,
  '94O': TDS_2025['Payment by E-commerce Operator']!,
  '195': TDS_2025['Royalty - Non Resident']!,
};

/** 2025 Act payment codes of the predefined TCS natures (s.394(1)); by name, then by 27EQ code. */
const TCS_2025: Record<string, string> = {
  'Alcoholic Liquor for Human Consumption': '1068',
  'Tendu Leaves': '1069',
  'Timber obtained under a Forest Lease': '1070',
  'Timber obtained by any mode other than a Forest Lease': '1071',
  'Any other Forest Produce (not Timber or Tendu Leaves)': '1072',
  Scrap: '1073',
  'Minerals, being Coal or Lignite or Iron Ore': '1074',
  'Sale of Motor Vehicle': '1075',
  // Luxury goods have one code per item (1076 wrist watch … 1085 horses); 1076 is the first.
  'Sale of Notified Luxury Goods': '1076',
  'Parking Lot': '1090',
  'Toll Plaza': '1091',
  'Mining and Quarrying': '1092',
};
const TCS_2025_BY_CODE: Record<string, string> = {
  '6CA': '1068',
  '6CI': '1069',
  '6CB': '1070',
  '6CC': '1071',
  '6CD': '1072',
  '6CE': '1073',
  '6CJ': '1074',
  '6CL': '1075',
  '6CF': '1090',
  '6CG': '1091',
  '6CH': '1092',
};

/** Section and Form 26Q/27Q code (before 1-Apr-2026) or 2025 Act section and payment code (after) of a TDS nature. */
export function tdsSectionOn(
  nature: Pick<TdsNature, 'name' | 'section' | 'code'>,
  date?: ISODate,
  deducteeType?: string,
): { section: string; code: string } {
  const old = { section: nature.section, code: nature.code ?? nature.section };
  if (!underItAct2025(date) || /^39[0-9]/.test(nature.section)) return old;
  const s = TDS_2025[nature.name] ?? (nature.code ? TDS_2025_BY_CODE[nature.code] : undefined);
  if (!s) return old;
  if (!s.codeIndividual) return { section: s.section, code: s.code };
  // Contractors: 1023 for an individual / HUF, 1024 for others; both when the payee is not known.
  if (!deducteeType) return { section: s.section, code: `${s.codeIndividual}/${s.code}` };
  return { section: s.section, code: isIndividualType(deducteeType) ? s.codeIndividual : s.code };
}

/** Same for a TCS nature: s.394(1) and the payment code from 1-Apr-2026. */
export function tcsSectionOn(
  nature: Pick<TcsNature, 'name' | 'section' | 'code'>,
  date?: ISODate,
): { section: string; code: string } {
  const old = { section: nature.section, code: nature.code ?? nature.section };
  if (!underItAct2025(date) || /^39[0-9]/.test(nature.section)) return old;
  const code = TCS_2025[nature.name] ?? (nature.code ? TCS_2025_BY_CODE[nature.code] : undefined);
  return code ? { section: '394(1)', code } : old;
}

type TdsLaw = Pick<
  TdsNature,
  | 'rateIndividual'
  | 'rateOther'
  | 'rateCompany'
  | 'rateNoPan'
  | 'thresholdSingle'
  | 'thresholdAnnual'
  | 'thresholdPerMonth'
>;
type TcsLaw = Pick<TcsNature, 'rate' | 'rateNoPan' | 'threshold'>;

/**
 * Rates and thresholds of the predefined TDS natures before the seeded (current) values, latest
 * last: an entry applies to dates up to `until`. FY 2024-25 law: Finance (No. 2) Act 2024 cut
 * 194H / 194G to 2% and 194-O to 0.1% from 1-Oct-2024 and 194D (non-company) to 2% from
 * 1-Apr-2025; the Finance Act 2025 raised the 194 / 194A / 194B / 194D / 194G / 194H / 194-I /
 * 194J / 194LA thresholds and brought in 194T from 1-Apr-2025.
 */
const TDS_HISTORY: Record<string, { until: ISODate; law: Partial<TdsLaw> }[]> = {
  'Fees for Professional Services': [{ until: '2025-03-31', law: { thresholdAnnual: 30_000 } }],
  'Fees for Technical Services': [{ until: '2025-03-31', law: { thresholdAnnual: 30_000 } }],
  Royalty: [{ until: '2025-03-31', law: { thresholdAnnual: 30_000 } }],
  'Commission or Brokerage': [
    { until: '2024-09-30', law: { rateIndividual: 5, rateOther: 5, thresholdAnnual: 15_000 } },
    { until: '2025-03-31', law: { thresholdAnnual: 15_000 } },
  ],
  'Rent - Plant and Machinery': [
    { until: '2025-03-31', law: { thresholdSingle: 0, thresholdAnnual: 2_40_000, thresholdPerMonth: false } },
  ],
  'Rent - Land, Building or Furniture': [
    { until: '2025-03-31', law: { thresholdSingle: 0, thresholdAnnual: 2_40_000, thresholdPerMonth: false } },
  ],
  'Interest other than Interest on Securities': [{ until: '2025-03-31', law: { thresholdAnnual: 5_000 } }],
  'Insurance Commission': [
    { until: '2025-03-31', law: { rateIndividual: 5, rateOther: 5, thresholdAnnual: 15_000 } },
  ],
  Dividend: [{ until: '2025-03-31', law: { thresholdAnnual: 5_000 } }],
  // s.194T applies to payments from 1-Apr-2025; no TDS on partners' remuneration before.
  'Payments to Partners': [{ until: '2025-03-31', law: { rateIndividual: 0, rateOther: 0, rateNoPan: 0 } }],
  'Commission on Sale of Lottery Tickets': [
    { until: '2024-09-30', law: { rateIndividual: 5, rateOther: 5, thresholdAnnual: 15_000 } },
    { until: '2025-03-31', law: { thresholdAnnual: 15_000 } },
  ],
  // Up to FY 2024-25 the ₹10,000 limit was the FY aggregate of winnings.
  'Winnings from Lottery or Crossword Puzzle': [
    { until: '2025-03-31', law: { thresholdSingle: 0, thresholdAnnual: 10_000 } },
  ],
  'Compensation on Acquisition of Immovable Property': [
    { until: '2025-03-31', law: { thresholdAnnual: 2_50_000 } },
  ],
  'Payment by E-commerce Operator': [{ until: '2024-09-30', law: { rateIndividual: 1, rateOther: 1 } }],
};

/**
 * TCS rates before the seeded ones (s.206C(1) of the 1961 Act): liquor, scrap, minerals 1% and
 * tendu leaves 5% up to 31-Mar-2026; timber and other forest produce 2.5% up to 31-Mar-2025
 * (2% from 1-Apr-2025, Finance Act 2025). No-PAN rate (206CC): twice the rate or 5%.
 */
const TCS_HISTORY: Record<string, { until: ISODate; law: Partial<TcsLaw> }[]> = {
  'Alcoholic Liquor for Human Consumption': [{ until: '2026-03-31', law: { rate: 1, rateNoPan: 5 } }],
  'Tendu Leaves': [{ until: '2026-03-31', law: { rate: 5, rateNoPan: 10 } }],
  'Timber obtained under a Forest Lease': [{ until: '2025-03-31', law: { rate: 2.5, rateNoPan: 5 } }],
  'Timber obtained by any mode other than a Forest Lease': [
    { until: '2025-03-31', law: { rate: 2.5, rateNoPan: 5 } },
  ],
  'Any other Forest Produce (not Timber or Tendu Leaves)': [
    { until: '2025-03-31', law: { rate: 2.5, rateNoPan: 5 } },
  ],
  Scrap: [{ until: '2026-03-31', law: { rate: 1, rateNoPan: 5 } }],
  'Minerals, being Coal or Lignite or Iron Ore': [{ until: '2026-03-31', law: { rate: 1, rateNoPan: 5 } }],
};

const TDS_LAW_KEYS = [
  'rateIndividual',
  'rateOther',
  'rateCompany',
  'rateNoPan',
  'thresholdSingle',
  'thresholdAnnual',
  'thresholdPerMonth',
] as const;
const TCS_LAW_KEYS = ['rate', 'rateNoPan', 'threshold'] as const;

function lawOn<N extends object, L extends object>(
  nature: N & { name: string; reserved?: boolean },
  date: ISODate,
  seeds: readonly (N & { name: string })[],
  history: Record<string, { until: ISODate; law: Partial<L> }[]>,
  keys: readonly string[],
): N {
  const periods = history[nature.name];
  const seed = seeds.find((s) => s.name === nature.name);
  if (!nature.reserved || !periods || !seed) return nature;
  // undefined / false / 0 all mean "not set" (a master saved from the form may write false).
  const pick = (o: object) => keys.map((k) => (o as Record<string, unknown>)[k] || null);
  const versions = [seed, ...periods.map((p) => ({ ...seed, ...p.law }))];
  const mine = JSON.stringify(pick(nature));
  // A nature the user changed keeps his rates; one still at a statutory version follows the date.
  if (!versions.some((v) => JSON.stringify(pick(v)) === mine)) return nature;
  const period = periods.find((p) => date <= p.until);
  const law = period ? { ...seed, ...period.law } : seed;
  const out = { ...nature } as Record<string, unknown>;
  for (const k of keys) out[k] = (law as Record<string, unknown>)[k];
  return out as N;
}

/** A predefined TDS nature with the rates and thresholds in force on `date` (user-edited natures as they are). */
export function tdsNatureOn(nature: TdsNature, date: ISODate): TdsNature {
  return lawOn<TdsNature, TdsLaw>(nature, date, TDS_NATURE_SEEDS, TDS_HISTORY, TDS_LAW_KEYS);
}

/** A predefined TCS nature with the rates in force on `date`. */
export function tcsNatureOn(nature: TcsNature, date: ISODate): TcsNature {
  return lawOn<TcsNature, TcsLaw>(nature, date, TCS_NATURE_SEEDS, TCS_HISTORY, TCS_LAW_KEYS);
}

/** Section the no-PAN higher rate falls under on a date. */
export function noPanSection(tax: StatTax, date?: ISODate): string {
  return underItAct2025(date) ? '397(2)' : tax === 'TDS' ? '206AA' : '206CC';
}

/** Section of interest on late deduction / payment on a date. */
export function interestSection(tax: StatTax, date?: ISODate): string {
  return underItAct2025(date) ? '398(3)' : tax === 'TDS' ? '201(1A)' : '206C(7)';
}

/** Section of a lower / nil deduction certificate on a date. */
export function lowerCertSection(date?: ISODate): string {
  return underItAct2025(date) ? '395' : '197';
}

/* ================================================================== dates */

/** Quarter of a date: Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar. */
export function quarterOf(date: ISODate): { q: 1 | 2 | 3 | 4; fyStart: ISODate; from: ISODate; to: ISODate } {
  const { y, m } = parseISO(date);
  const fy = m >= 4 ? y : y - 1;
  const q = (m >= 4 ? Math.floor((m - 4) / 3) + 1 : 4) as 1 | 2 | 3 | 4;
  const startMonth = q === 4 ? 1 : 4 + (q - 1) * 3;
  const year = q === 4 ? fy + 1 : fy;
  const from = toISO(year, startMonth, 1);
  const to = addDays(toISO(startMonth + 3 > 12 ? year + 1 : year, ((startMonth + 2) % 12) + 1, 1), -1);
  return { q, fyStart: toISO(fy, 4, 1), from, to };
}

/** "Q1 (Apr-Jun) 2025-26". */
export function quarterLabel(date: ISODate): string {
  const { q, fyStart } = quarterOf(date);
  const y = parseISO(fyStart).y;
  const names = ['Apr-Jun', 'Jul-Sep', 'Oct-Dec', 'Jan-Mar'];
  return `Q${q} (${names[q - 1]}) ${y}-${String((y + 1) % 100).padStart(2, '0')}`;
}

/**
 * Due date of a quarterly statement: TDS (26Q/27Q, Forms 140/144) 31-Jul, 31-Oct, 31-Jan, 31-May.
 * TCS: Form 27EQ (rule 31AA, quarters up to Jan–Mar 2026) 15-Jul, 15-Oct, 15-Jan, 15-May;
 * Form 143 (Income-tax Rules 2026, from Q1 of tax year 2026-27) on the TDS dates.
 */
export function returnDueDate(tax: StatTax, date: ISODate): ISODate {
  const { q, fyStart } = quarterOf(date);
  const y = parseISO(fyStart).y;
  const day = tax === 'TDS' || underItAct2025(fyStart) ? 31 : 15;
  if (q === 1) return toISO(y, 7, day);
  if (q === 2) return toISO(y, 10, day);
  if (q === 3) return toISO(y + 1, 1, day);
  return toISO(y + 1, 5, day);
}

/**
 * Date by which tax deducted / collected must be paid to the government.
 * TDS (Rule 30(1)(b)): 7th of the next month; deductions made in March by 30th April.
 * TCS (Rule 37CA): within one week from the last day of the month, i.e. the 7th of the next month.
 */
export function paymentDueDate(tax: StatTax, date: ISODate): ISODate {
  const { y, m } = parseISO(date);
  if (tax === 'TDS' && m === 3) return toISO(y, 4, 30);
  return m === 12 ? toISO(y + 1, 1, 7) : toISO(y, m + 1, 7);
}

/**
 * Months of interest "for every month or part of a month" (s.201(1A) / s.206C(7)), counted by
 * calendar month the way TRACES does: the month of the start date and of the end date both count.
 * 0 when `to` is not after `from`'s month start… i.e. when to < from.
 */
export function interestMonths(from: ISODate, to: ISODate): number {
  if (to < from) return 0;
  const a = parseISO(from);
  const b = parseISO(to);
  return (b.y - a.y) * 12 + (b.m - a.m) + 1;
}

/** Interest = amount × rate% × months (rounded to the rupee). */
export function statInterest(amount: number, ratePct: number, months: number): number {
  if (amount <= 0 || months <= 0) return 0;
  return roundRupee((amount * ratePct * months) / 100);
}

/** Interest rates under the 1961 Act: TDS s.201(1A) 1% (not deducted) / 1.5% (deducted, not paid); TCS s.206C(7) 1%. */
export const INTEREST_RATES = {
  TDS: { lateDeduction: 1, latePayment: 1.5 },
  TCS: { lateDeduction: 1, latePayment: 1 },
} as const;

/**
 * Interest rates for tax deductible / collectible on `date`. From 1-Apr-2026 s.398(3)(a) of the
 * Income-tax Act 2025 charges TDS and TCS alike: 1% a month (or part) from when the tax was
 * deductible / collectible until deducted / collected, 1.5% from deduction / collection until paid.
 */
export function interestRates(tax: StatTax, date: ISODate): { lateDeduction: number; latePayment: number } {
  return underItAct2025(date) ? { lateDeduction: 1, latePayment: 1.5 } : INTEREST_RATES[tax];
}

/** TDS / TCS are rounded off to the nearest rupee. */
export function roundRupee(n: number): number {
  const r = round2(n);
  return r < 0 ? -Math.round(-r) : Math.round(r);
}

/* ================================================================ ledgers */

/** TDS duty ledger (Duties & Taxes, type of duty TDS) of a company with TDS on. */
export function isTdsLedger(books: Books, ledgerId: string | null | undefined): boolean {
  if (!ledgerId || !books.data.features.tds) return false;
  const l = books.ledgers.get(ledgerId)?.data;
  return l?.taxType === 'tds' && books.ledgerUnder(ledgerId, 'Duties & Taxes');
}

/** TCS duty ledger of a company with TCS on. */
export function isTcsLedger(books: Books, ledgerId: string | null | undefined): boolean {
  if (!ledgerId || !books.data.features.tcs) return false;
  const l = books.ledgers.get(ledgerId)?.data;
  return l?.taxType === 'tcs' && books.ledgerUnder(ledgerId, 'Duties & Taxes');
}

export function isStatLedger(books: Books, ledgerId: string | null | undefined): boolean {
  return isTdsLedger(books, ledgerId) || isTcsLedger(books, ledgerId);
}

function natureOfTds(books: Books, id: string | undefined): TdsNature | undefined {
  return id ? books.tdsNatures.get(id)?.data : undefined;
}
function natureOfTcs(books: Books, id: string | undefined): TcsNature | undefined {
  return id ? books.tcsNatures.get(id)?.data : undefined;
}

/** Normal TDS rate for a deductee type. */
export function tdsRateByType(nature: TdsNature, deducteeType: string | undefined): number {
  if (isIndividualType(deducteeType)) return nature.rateIndividual;
  if (isCompanyType(deducteeType) && nature.rateCompany !== undefined) return nature.rateCompany;
  return nature.rateOther;
}

function certActive(party: Ledger, date: ISODate): Ledger['tdsLowerCert'] | null {
  const c = party.tdsLowerCert;
  if (!c) return null;
  if (c.from && date < c.from) return null;
  if (c.to && date > c.to) return null;
  return c;
}

export type RateKind = 'normal' | 'no-pan' | 'lower-cert';

/** Health and education cess on TDS from payments to non-residents (Finance Act, Part II of the First Schedule). */
export const NR_CESS = 4;

/**
 * TDS on `base` for a party: 206AA no-PAN rate, else a valid s.197 certificate (up to its limit,
 * `certUsed` = amount already taxed under it this year; the rest at the normal rate), else the
 * rate for the deductee type.
 */
export function tdsOnBase(
  nature: TdsNature,
  party: Ledger,
  date: ISODate,
  base: number,
  certUsed = 0,
): { amount: number; rate: number; kind: RateKind; certBase: number } {
  if (base <= 0) return { amount: 0, rate: 0, kind: 'normal', certBase: 0 };
  // Non-residents: the "rate in force" (Part II of the First Schedule) adds 4% health and
  // education cess to the Act rate (20% → 20.8%); surcharge is not worked out here.
  const nr = Boolean(nature.nonResident) || isNonResidentType(party.deducteeType);
  const inForce = (r: number) => (nr ? round2(r * (1 + NR_CESS / 100)) : r);
  if (!isValidPan(party.pan)) {
    // 206AA / 397(2): the higher of the rate in force and the no-PAN rate.
    const rate = Math.max(nature.rateNoPan, inForce(tdsRateByType(nature, party.deducteeType)));
    return {
      amount: roundRupee((base * rate) / 100),
      rate,
      kind: 'no-pan',
      certBase: 0,
    };
  }
  const normal = inForce(tdsRateByType(nature, party.deducteeType));
  const cert = certActive(party, date);
  if (cert) {
    const remaining = cert.limit ? Math.max(0, round2(cert.limit - certUsed)) : base;
    const inCert = Math.min(base, remaining);
    const rest = round2(base - inCert);
    const amount = roundRupee((inCert * cert.rate + rest * normal) / 100);
    if (inCert > 0)
      return {
        amount,
        rate: rest > 0 ? round2((amount * 100) / base) : cert.rate,
        kind: 'lower-cert',
        certBase: inCert,
      };
  }
  return { amount: roundRupee((base * normal) / 100), rate: normal, kind: 'normal', certBase: 0 };
}

/* ================================================================= events */

/** One party × nature movement of a voucher (what the TDS/TCS reports and calculations replay). */
export interface StatEvent {
  kind: StatTax;
  voucherId: string;
  date: ISODate;
  number: string;
  voucherTypeId: string;
  createdAt?: string;
  partyId: string;
  natureId: string;
  /** TDS: expense credited to the party (assessable; − for a debit note). TCS: sale value before TCS. */
  amount: number;
  /** TDS: party debited (advance) in a voucher that deducts TDS without an expense. */
  advance: number;
  /** Tax deducted / collected here for this party and nature (+); a reversal is −. */
  tax: number;
  /** Duty ledger the tax was credited to (first one). */
  taxLedgerId: string | null;
  /** The voucher only deducts TDS (party Dr = TDS Cr, nothing else): "deduct later". */
  deductOnly: boolean;
}

/** Tax paid to the government: a Payment voucher debiting a TDS / TCS ledger. */
export interface StatPaid {
  tax: StatTax;
  voucherId: string;
  date: ISODate;
  number: string;
  ledgerId: string;
  natureId: string | null;
  amount: number;
  challan?: Voucher['tdsChallan'];
}

interface StatIndex {
  events: StatEvent[];
  byKey: Map<string, StatEvent[]>;
  paid: StatPaid[];
}

const key = (partyId: string, natureId: string) => `${partyId}|${natureId}`;

/** All TDS (or TCS) events and payments of the books, in voucher order (memoised). */
export function statIndex(books: Books, tax: StatTax): StatIndex {
  return books.memo(`stat-index|${tax}`, () => buildIndex(books, tax));
}

function buildIndex(books: Books, tax: StatTax): StatIndex {
  const out: StatIndex = { events: [], byKey: new Map(), paid: [] };
  const on = tax === 'TDS' ? books.data.features.tds : books.data.features.tcs;
  if (!on) return out;
  const taxType = tax === 'TDS' ? 'tds' : 'tcs';
  // Ledgers that matter, decided once.
  const dutyIds = new Set<string>();
  const relevant = new Set<string>();
  for (const l of books.ledgers.values()) {
    const d = l.data;
    if (d.taxType === taxType && books.ledgerUnder(l.id, 'Duties & Taxes')) {
      dutyIds.add(l.id);
      relevant.add(l.id);
    }
    if (tax === 'TDS' ? d.tdsDeductible || d.tdsApplicable : d.tcsApplicable || d.tcsNatureId)
      relevant.add(l.id);
  }
  if (!relevant.size) return out;
  for (const v of books.vouchers) {
    const entries = v.data.ledgerEntries;
    if (!entries.some((e) => relevant.has(e.ledgerId))) continue;
    if (!books.postsToAccounts(v)) continue;
    const base = books.baseOf(v);
    if (tax === 'TDS') tdsEvents(books, v, base, dutyIds, out);
    else tcsEvents(books, v, base, dutyIds, out);
  }
  for (const ev of out.events) {
    const k = key(ev.partyId, ev.natureId);
    const list = out.byKey.get(k);
    if (list) list.push(ev);
    else out.byKey.set(k, [ev]);
  }
  return out;
}

/**
 * Challan details of a TDS / TCS payment: entered in Challan Reconciliation (voucher.tdsChallan),
 * else those typed in the Ctrl+F Stat Payment sub-screen (voucher.stat.challan, gst-filing).
 */
export function challanOf(v: Voucher, tax: StatTax): Voucher['tdsChallan'] {
  if (v.tdsChallan) return v.tdsChallan;
  const c = v.stat?.taxType === tax ? v.stat.challan : undefined;
  if (!c) return undefined;
  return {
    tax,
    bsrCode: c.bsrCode || undefined,
    challanNo: c.challanNo || undefined,
    challanDate: c.challanDate || undefined,
    bankName: c.bankName || c.bank || undefined,
  };
}

function pushPaid(
  out: StatIndex,
  tax: StatTax,
  v: TallyRecord<'voucher'>,
  ledgerId: string,
  natureId: string | undefined,
  amount: number,
) {
  out.paid.push({
    tax,
    voucherId: v.id,
    date: v.data.date,
    number: v.data.number,
    ledgerId,
    natureId: natureId ?? null,
    amount: round2(amount),
    challan: challanOf(v.data, tax),
  });
}

function tdsEvents(
  books: Books,
  v: TallyRecord<'voucher'>,
  base: VoucherBase,
  dutyIds: Set<string>,
  out: StatIndex,
) {
  const entries = v.data.ledgerEntries;
  const taxCr: { ledgerId: string; amount: number }[] = [];
  for (const e of entries) {
    if (!dutyIds.has(e.ledgerId) || !e.amount) continue;
    const led = books.ledgers.get(e.ledgerId)!.data;
    if (e.amount > 0 && base === 'Payment') pushPaid(out, 'TDS', v, e.ledgerId, led.tdsNatureId, e.amount);
    else taxCr.push({ ledgerId: e.ledgerId, amount: -e.amount });
  }
  // The deductee: the TDS-deductible party with the largest movement.
  let party: { id: string; data: Ledger; amount: number } | null = null;
  for (const e of entries) {
    const d = books.ledgers.get(e.ledgerId)?.data;
    if (!d?.tdsDeductible) continue;
    if (!party || Math.abs(e.amount) > Math.abs(party.amount))
      party = { id: e.ledgerId, data: d, amount: e.amount };
  }
  if (!party) return;
  const partyDr = round2(
    entries.reduce((s, e) => s + (e.ledgerId === party!.id && e.amount > 0 ? e.amount : 0), 0),
  );
  const expense = new Map<string, number>();
  for (const e of entries) {
    const d = books.ledgers.get(e.ledgerId)?.data;
    if (!d?.tdsApplicable || e.ledgerId === party.id) continue;
    const n = d.tdsNatureId ?? party.data.tdsNatureId;
    if (!n) continue;
    expense.set(n, round2((expense.get(n) ?? 0) + e.amount));
  }
  const firstNature = expense.keys().next().value as string | undefined;
  const taxBy = new Map<string, { amount: number; ledgerId: string }>();
  for (const t of taxCr) {
    const n = books.ledgers.get(t.ledgerId)?.data.tdsNatureId ?? firstNature ?? party.data.tdsNatureId;
    if (!n) continue;
    const cur = taxBy.get(n);
    taxBy.set(n, { amount: round2((cur?.amount ?? 0) + t.amount), ledgerId: cur?.ledgerId ?? t.ledgerId });
  }
  const natures = new Set([...expense.keys(), ...taxBy.keys()]);
  const onlyPartyAndTax = entries.every((e) => e.ledgerId === party!.id || dutyIds.has(e.ledgerId));
  for (const n of natures) {
    const amount = expense.get(n) ?? 0;
    const t = taxBy.get(n);
    const taxAmt = t?.amount ?? 0;
    const deductOnly = !amount && taxAmt > 0 && onlyPartyAndTax;
    const advance = !amount && taxAmt > 0 && !deductOnly ? partyDr : 0;
    out.events.push({
      kind: 'TDS',
      voucherId: v.id,
      date: v.data.date,
      number: v.data.number,
      voucherTypeId: v.data.voucherTypeId,
      createdAt: v.data.createdAt,
      partyId: party.id,
      natureId: n,
      amount,
      advance,
      tax: taxAmt,
      taxLedgerId: t?.ledgerId ?? null,
      deductOnly,
    });
  }
}

function tcsEvents(
  books: Books,
  v: TallyRecord<'voucher'>,
  base: VoucherBase,
  dutyIds: Set<string>,
  out: StatIndex,
) {
  const entries = v.data.ledgerEntries;
  let collected = 0;
  let taxLedger: string | null = null;
  let ledgerNature: string | undefined;
  for (const e of entries) {
    if (!dutyIds.has(e.ledgerId) || !e.amount) continue;
    const led = books.ledgers.get(e.ledgerId)!.data;
    if (e.amount > 0 && base === 'Payment') {
      pushPaid(out, 'TCS', v, e.ledgerId, led.tcsNatureId, e.amount);
      continue;
    }
    collected = round2(collected - e.amount);
    taxLedger = taxLedger ?? e.ledgerId;
    ledgerNature = ledgerNature ?? led.tcsNatureId;
  }
  let party: { id: string; data: Ledger; amount: number } | null = null;
  for (const e of entries) {
    const d = books.ledgers.get(e.ledgerId)?.data;
    if (!d?.tcsApplicable) continue;
    if (!party || Math.abs(e.amount) > Math.abs(party.amount))
      party = { id: e.ledgerId, data: d, amount: e.amount };
  }
  if (!party) return;
  let salesNature: string | undefined;
  for (const e of entries) {
    const d = books.ledgers.get(e.ledgerId)?.data;
    if (d && !dutyIds.has(e.ledgerId) && e.ledgerId !== party.id && d.tcsNatureId) {
      salesNature = d.tcsNatureId;
      break;
    }
  }
  const natureId = ledgerNature ?? salesNature ?? party.data.tcsNatureId;
  if (!natureId) return;
  const partyDr = round2(entries.reduce((s, e) => s + (e.ledgerId === party!.id ? e.amount : 0), 0));
  const amount = round2(partyDr - collected);
  if (!amount && !collected) return;
  out.events.push({
    kind: 'TCS',
    voucherId: v.id,
    date: v.data.date,
    number: v.data.number,
    voucherTypeId: v.data.voucherTypeId,
    createdAt: v.data.createdAt,
    partyId: party.id,
    natureId,
    amount,
    advance: 0,
    tax: collected,
    taxLedgerId: taxLedger,
    deductOnly: false,
  });
}

/* ============================================================= calculation */

/** The voucher being entered / altered (its own saved version is left out of the history). */
export interface StatVoucherRef {
  date: ISODate;
  voucherTypeId: string;
  number: string;
  /** createdAt of the voucher being altered (absent for a new voucher). */
  createdAt?: string;
}

function isSelf(ev: StatEvent, ref: StatVoucherRef | undefined): boolean {
  if (!ref) return false;
  if (ref.createdAt) return ev.createdAt === ref.createdAt;
  return (
    !ev.createdAt &&
    ev.voucherTypeId === ref.voucherTypeId &&
    ev.number === ref.number &&
    ev.date === ref.date
  );
}

export type TdsRule = 'single' | 'aggregate' | 'per-month' | 'excess' | 'no-threshold' | 'below' | 'none';

export interface TdsState {
  /** FY (or month for 194-I) aggregate credited / paid so far. */
  agg: number;
  /** Credited but not yet taxed. */
  pending: number;
  /** Advances already taxed, not yet set off against bills. */
  advance: number;
  /** Amount taxed under the s.197 certificate this year. */
  certUsed: number;
  /** TDS deducted so far (FY). */
  deducted: number;
}

export interface TdsCalc {
  tax: 'TDS';
  natureId: string;
  nature: TdsNature;
  partyId: string;
  /** Credited in this voucher (assessable). */
  assessable: number;
  /** Part of it already taxed as an advance. */
  advanceAdjusted: number;
  aggregateBefore: number;
  pendingBefore: number;
  /** Amount the TDS is worked out on. */
  base: number;
  rate: number;
  amount: number;
  rule: TdsRule;
  rateKind: RateKind;
  certBase: number;
}

const emptyState = (): TdsState => ({ agg: 0, pending: 0, advance: 0, certUsed: 0, deducted: 0 });

/** TDS due on `amount` credited now, given the party's state under the nature. */
export function tdsStep(
  nature: TdsNature,
  party: Ledger,
  st: TdsState,
  amount: number,
  date: ISODate,
  ignoreThreshold = false,
): Omit<TdsCalc, 'tax' | 'natureId' | 'nature' | 'partyId'> {
  const covered = amount > 0 ? Math.min(st.advance, amount) : 0;
  const net = round2(amount - covered);
  const aggAfter = round2(st.agg + net);
  let base = 0;
  let rule: TdsRule = 'below';
  const single = nature.thresholdSingle;
  const annual = nature.thresholdAnnual;
  if (net <= 0) {
    rule = 'none';
  } else if (ignoreThreshold || (!single && !annual)) {
    base = round2(net + st.pending);
    rule = 'no-threshold';
  } else if (nature.aggregateExcess && annual) {
    base = round2(Math.max(0, aggAfter - annual) - Math.max(0, st.agg - annual));
    rule = base > 0 ? 'excess' : 'below';
  } else if (nature.thresholdPerMonth && single) {
    if (aggAfter > single) {
      base = round2(net + st.pending);
      rule = 'per-month';
    }
  } else if (annual && aggAfter > annual) {
    base = round2(net + st.pending);
    rule = 'aggregate';
  } else if (single && net > single) {
    base = net;
    rule = 'single';
  }
  const r = tdsOnBase(nature, party, date, base, st.certUsed);
  return {
    assessable: round2(amount),
    advanceAdjusted: round2(covered),
    aggregateBefore: round2(st.agg),
    pendingBefore: round2(st.pending),
    base,
    rate: r.rate,
    amount: r.amount,
    rule,
    rateKind: r.kind,
    certBase: r.certBase,
  };
}

/** Apply what actually happened in a voucher to the state. */
function applyTds(nature: TdsNature, party: Ledger, st: TdsState, ev: StatEvent): TdsState {
  const s = { ...st };
  if (ev.amount) {
    const covered = ev.amount > 0 ? Math.min(s.advance, ev.amount) : 0;
    s.advance = round2(s.advance - covered);
    const net = round2(ev.amount - covered);
    s.agg = round2(s.agg + net);
    if (ev.tax > 0) {
      const taxed = Math.max(0, round2(s.pending + net));
      if (certActive(party, ev.date)) s.certUsed = round2(s.certUsed + taxed);
      s.pending = 0;
    } else s.pending = round2(s.pending + net);
  } else if (ev.advance > 0 && ev.tax > 0) {
    s.advance = round2(s.advance + ev.advance);
    s.agg = round2(s.agg + ev.advance);
    if (certActive(party, ev.date)) s.certUsed = round2(s.certUsed + ev.advance);
  } else if (ev.deductOnly && ev.tax > 0) {
    const n = tdsNatureOn(nature, ev.date);
    const rate = tdsOnBase(n, party, ev.date, 100, s.certUsed).rate || tdsRateByType(n, party.deducteeType);
    const taxed = rate ? round2((ev.tax * 100) / rate) : 0;
    s.pending = Math.max(0, round2(s.pending - taxed));
  }
  s.deducted = round2(s.deducted + ev.tax);
  return s;
}

function fyStartOf(date: ISODate): ISODate {
  const { y, m } = parseISO(date);
  return toISO(m >= 4 ? y : y - 1, 4, 1);
}

/** The party's events under the nature in the FY of `date` (up to it), minus the voucher itself. */
function historyFor(
  books: Books,
  tax: StatTax,
  partyId: string,
  natureId: string,
  date: ISODate,
  ref?: StatVoucherRef,
  perMonth = false,
): StatEvent[] {
  const list = statIndex(books, tax).byKey.get(key(partyId, natureId)) ?? [];
  const from = perMonth ? `${date.slice(0, 7)}-01` : fyStartOf(date);
  return list.filter((ev) => ev.date >= from && ev.date <= date && !isSelf(ev, ref));
}

/** State of a party under a TDS nature just before `date` (FY so far). */
export function tdsStateBefore(
  books: Books,
  partyId: string,
  natureId: string,
  date: ISODate,
  ref?: StatVoucherRef,
): TdsState {
  const nature = natureOfTds(books, natureId);
  const party = books.ledgers.get(partyId)?.data;
  if (!nature || !party) return emptyState();
  let st = emptyState();
  const perMonth = tdsNatureOn(nature, date).thresholdPerMonth;
  for (const ev of historyFor(books, 'TDS', partyId, natureId, date, ref, perMonth))
    st = applyTds(nature, party, st, ev);
  return st;
}

/** TDS for `amount` credited (or paid in advance) to a party under a nature on a date. */
export function computeTds(
  books: Books,
  input: { partyId: string; natureId: string; amount: number; date: ISODate; ref?: StatVoucherRef },
): TdsCalc | null {
  const stored = natureOfTds(books, input.natureId);
  const party = books.ledgers.get(input.partyId)?.data;
  if (!stored || !party?.tdsDeductible) return null;
  const nature = tdsNatureOn(stored, input.date);
  const st = tdsStateBefore(books, input.partyId, input.natureId, input.date, input.ref);
  const step = tdsStep(
    nature,
    party,
    st,
    input.amount,
    input.date,
    Boolean(books.data.tdsDetails?.ignoreThreshold),
  );
  return { tax: 'TDS', natureId: input.natureId, nature, partyId: input.partyId, ...step };
}

export interface TcsCalc {
  tax: 'TCS';
  natureId: string;
  nature: TcsNature;
  partyId: string;
  value: number;
  aggregateBefore: number;
  base: number;
  rate: number;
  amount: number;
  rule: 'no-threshold' | 'single' | 'excess' | 'below';
  rateKind: RateKind;
}

/** TCS on a sale of `value` (including GST) to a party under a nature of goods. */
export function computeTcs(
  books: Books,
  input: { partyId: string; natureId: string; value: number; date: ISODate; ref?: StatVoucherRef },
): TcsCalc | null {
  const nature = natureOfTcs(books, input.natureId);
  const party = books.ledgers.get(input.partyId)?.data;
  if (!nature || !party?.tcsApplicable) return null;
  const hist = historyFor(books, 'TCS', input.partyId, input.natureId, input.date, input.ref);
  const aggBefore = round2(hist.reduce((s, ev) => s + ev.amount, 0));
  return {
    ...tcsStep(tcsNatureOn(nature, input.date), party, aggBefore, input.value),
    natureId: input.natureId,
    partyId: input.partyId,
  };
}

export function tcsStep(
  nature: TcsNature,
  party: Ledger,
  aggBefore: number,
  value: number,
): Omit<TcsCalc, 'natureId' | 'partyId'> {
  let base = 0;
  let rule: TcsCalc['rule'] = 'below';
  if (value <= 0) base = 0;
  else if (!nature.threshold) {
    base = value;
    rule = 'no-threshold';
  } else if (nature.aggregateExcess) {
    base = round2(
      Math.max(0, aggBefore + value - nature.threshold) - Math.max(0, aggBefore - nature.threshold),
    );
    rule = base > 0 ? 'excess' : 'below';
  } else if (value > nature.threshold) {
    base = value;
    rule = 'single';
  }
  const noPan = !isValidPan(party.pan);
  const rate = noPan ? nature.rateNoPan : nature.rate;
  return {
    tax: 'TCS',
    nature,
    value: round2(value),
    aggregateBefore: aggBefore,
    base: round2(base),
    rate: base ? rate : 0,
    amount: base ? roundRupee((base * rate) / 100) : 0,
    rule,
    rateKind: noPan ? 'no-pan' : 'normal',
  };
}

/* ======================================================= voucher adapters */

export interface StatDraftRef extends StatVoucherRef {
  base: VoucherBase;
  partyId: string | null;
}

export type StatLineCalc = { amount: number; rate: number; calc: TdsCalc | TcsCalc | null };

/** The nature a TDS duty ledger deducts in a voucher: its own, else the expense rows', else the party's. */
function tdsNatureFor(
  books: Books,
  ledgerId: string,
  party: Ledger,
  rows: readonly { ledgerId: string | null }[],
): string | undefined {
  const own = books.ledgers.get(ledgerId)?.data.tdsNatureId;
  if (own) return own;
  for (const r of rows) {
    const d = r.ledgerId ? books.ledgers.get(r.ledgerId)?.data : undefined;
    if (d?.tdsApplicable) return d.tdsNatureId ?? party.tdsNatureId;
  }
  return party.tdsNatureId;
}

/**
 * An invoice row with a TDS ledger (Purchase) or a TCS ledger (Sales): its signed amount
 * (TDS reduces the party's amount, TCS adds to it). `rows` are the taxable rows of the invoice
 * (items by their ledger + manual non-duty rows); `gross` is the invoice value before the %
 * duties (items, charges and GST). Null when the ledger is not a TDS/TCS ledger.
 */
export function statInvoiceLine(
  books: Books,
  draft: StatDraftRef,
  ledgerId: string,
  rows: readonly { ledgerId: string | null; amount: number }[],
  gross: number,
): StatLineCalc | null {
  if (isTdsLedger(books, ledgerId)) {
    const party = draft.partyId ? books.ledgers.get(draft.partyId)?.data : undefined;
    if (draft.base !== 'Purchase' || !party?.tdsDeductible) return { amount: 0, rate: 0, calc: null };
    const natureId = tdsNatureFor(books, ledgerId, party, rows);
    if (!natureId) return { amount: 0, rate: 0, calc: null };
    let assessable = 0;
    for (const r of rows) {
      const d = r.ledgerId ? books.ledgers.get(r.ledgerId)?.data : undefined;
      if (d?.tdsApplicable && (d.tdsNatureId ?? party.tdsNatureId) === natureId) assessable += r.amount;
    }
    const calc = computeTds(books, {
      partyId: draft.partyId!,
      natureId,
      amount: round2(assessable),
      date: draft.date,
      ref: draft,
    });
    return calc
      ? { amount: -calc.amount, rate: calc.amount ? calc.rate : 0, calc }
      : { amount: 0, rate: 0, calc: null };
  }
  if (isTcsLedger(books, ledgerId)) {
    const party = draft.partyId ? books.ledgers.get(draft.partyId)?.data : undefined;
    if (draft.base !== 'Sales' || !party?.tcsApplicable) return { amount: 0, rate: 0, calc: null };
    let natureId = books.ledgers.get(ledgerId)?.data.tcsNatureId;
    if (!natureId)
      for (const r of rows) {
        const n = r.ledgerId ? books.ledgers.get(r.ledgerId)?.data.tcsNatureId : undefined;
        if (n) {
          natureId = n;
          break;
        }
      }
    natureId = natureId ?? party.tcsNatureId;
    if (!natureId) return { amount: 0, rate: 0, calc: null };
    const calc = computeTcs(books, {
      partyId: draft.partyId!,
      natureId,
      value: gross,
      date: draft.date,
      ref: draft,
    });
    return calc
      ? { amount: calc.amount, rate: calc.amount ? calc.rate : 0, calc }
      : { amount: 0, rate: 0, calc: null };
  }
  return null;
}

/**
 * Journal / Payment (double entry): the TDS a TDS ledger line deducts. `entries` are the other
 * lines with signed amounts (+Dr / −Cr). Expense lines with "Is TDS Applicable" are the
 * assessable value; without any, a debit to the party is an advance (TDS on advance).
 * Null when it cannot be worked out (not a TDS ledger, no deductee party in the voucher).
 */
export function statDoubleEntry(
  books: Books,
  ref: StatVoucherRef,
  ledgerId: string,
  entries: readonly { ledgerId: string | null; amount: number }[],
): StatLineCalc | null {
  if (!isTdsLedger(books, ledgerId)) return null;
  let partyId: string | null = null;
  for (const e of entries) {
    if (e.ledgerId && books.ledgers.get(e.ledgerId)?.data.tdsDeductible) {
      partyId = e.ledgerId;
      break;
    }
  }
  const party = partyId ? books.ledgers.get(partyId)?.data : undefined;
  if (!partyId || !party) return null;
  const natureId = tdsNatureFor(books, ledgerId, party, entries);
  if (!natureId) return null;
  let assessable = 0;
  let hasExpense = false;
  for (const e of entries) {
    const d = e.ledgerId ? books.ledgers.get(e.ledgerId)?.data : undefined;
    if (d?.tdsApplicable && e.ledgerId !== partyId && (d.tdsNatureId ?? party.tdsNatureId) === natureId) {
      assessable += e.amount;
      hasExpense = true;
    }
  }
  if (!hasExpense) {
    // TDS on an advance: the gross amount debited to the party.
    assessable = entries.reduce((s, e) => s + (e.ledgerId === partyId && e.amount > 0 ? e.amount : 0), 0);
    if (assessable <= 0) return null;
    const stored = natureOfTds(books, natureId);
    if (!stored) return null;
    const nature = tdsNatureOn(stored, ref.date);
    const st = tdsStateBefore(books, partyId, natureId, ref.date, ref);
    // An advance is taxed like a credit of the same amount (threshold rules apply to the total).
    const step = tdsStep(
      nature,
      party,
      { ...st, advance: 0 },
      round2(assessable),
      ref.date,
      Boolean(books.data.tdsDetails?.ignoreThreshold),
    );
    const calc: TdsCalc = { tax: 'TDS', natureId, nature, partyId, ...step };
    return { amount: calc.amount, rate: calc.rate, calc };
  }
  const calc = computeTds(books, { partyId, natureId, amount: round2(assessable), date: ref.date, ref });
  return calc ? { amount: calc.amount, rate: calc.rate, calc } : null;
}

/* ================================================================ reports */

export interface StatPaymentPart {
  voucherId: string;
  date: ISODate;
  number: string;
  amount: number;
  challan?: Voucher['tdsChallan'];
}

/** One deduction / collection with its payment status and interest. */
export interface StatDeduction {
  tax: StatTax;
  voucherId: string;
  date: ISODate;
  number: string;
  partyId: string;
  natureId: string;
  /** Amount paid / credited the tax was worked out on. */
  base: number;
  tax_: number;
  rate: number;
  rateKind: RateKind;
  ledgerId: string | null;
  dueDate: ISODate;
  payments: StatPaymentPart[];
  paid: number;
  balance: number;
  /** Months and interest for paying late (deduction → payment / as-on date). */
  lateMonths: number;
  interest: number;
  /** Late deduction (tax deductible earlier, deducted with this entry). */
  deductibleOn?: ISODate;
  lateDeductionMonths: number;
  lateDeductionInterest: number;
}

/** Tax that was due but not deducted / collected (yet). */
export interface StatShortfall {
  tax: StatTax;
  voucherId: string;
  date: ISODate;
  number: string;
  partyId: string;
  natureId: string;
  base: number;
  /** Still not deducted. */
  amount: number;
  months: number;
  interest: number;
}

export interface StatLedgerBook {
  deductions: StatDeduction[];
  shortfalls: StatShortfall[];
  /** Payments not matched to any deduction (excess / unallocated). */
  unallocated: StatPaid[];
}

/**
 * Every deduction (collection) up to `asOn` with payments matched FIFO per duty ledger, due dates
 * and interest as on `asOn`; deductible-but-not-deducted amounts (late deduction, s.201(1A)(i)).
 */
export function statBook(books: Books, tax: StatTax, asOn: ISODate): StatLedgerBook {
  return books.memo(`stat-book|${tax}|${asOn}`, () => computeStatBook(books, tax, asOn));
}

function computeStatBook(books: Books, tax: StatTax, asOn: ISODate): StatLedgerBook {
  const idx = statIndex(books, tax);
  const deductions: StatDeduction[] = [];
  const shortfalls: StatShortfall[] = [];
  // Replay each party × nature for the expected tax (TDS) and the late deductions.
  const ignore = Boolean(books.data.tdsDetails?.ignoreThreshold);
  for (const list of idx.byKey.values()) {
    const first = list[0]!;
    const party = books.ledgers.get(first.partyId)?.data;
    if (!party) continue;
    if (tax === 'TDS') {
      const stored = natureOfTds(books, first.natureId);
      if (!stored) continue;
      let st = emptyState();
      let fy = '';
      let month = '';
      const open: StatShortfall[] = [];
      for (const ev of list) {
        if (ev.date > asOn) break;
        const nature = tdsNatureOn(stored, ev.date);
        const evFy = fyStartOf(ev.date);
        const newFy = evFy !== fy;
        if (newFy || (nature.thresholdPerMonth && ev.date.slice(0, 7) !== month)) {
          // A new month (194-I) keeps the year's certificate usage; a new year starts afresh.
          st = { ...emptyState(), certUsed: newFy ? 0 : st.certUsed };
          fy = evFy;
          month = ev.date.slice(0, 7);
        }
        const amount = ev.amount || ev.advance;
        const step = amount
          ? tdsStep(nature, party, ev.advance ? { ...st, advance: 0 } : st, amount, ev.date, ignore)
          : null;
        if (ev.tax > 0) {
          let deductibleOn: ISODate | undefined;
          let lateM = 0;
          let lateI = 0;
          let base: number;
          let rate: number;
          let rateKind: RateKind;
          if (ev.deductOnly) {
            // Settles the oldest shortfalls first: interest at 1% a month from when it was deductible.
            let left = ev.tax;
            for (const s of open) {
              if (left <= 0) break;
              const take = Math.min(left, s.amount);
              if (take <= 0) continue;
              deductibleOn = deductibleOn ?? s.date;
              const m = interestMonths(s.date, ev.date);
              lateM = Math.max(lateM, m);
              lateI = round2(lateI + statInterest(take, interestRates(tax, s.date).lateDeduction, m));
              s.amount = round2(s.amount - take);
              left = round2(left - take);
            }
            const r = tdsOnBase(nature, party, ev.date, 100, st.certUsed);
            rate = r.rate;
            rateKind = r.kind;
            base = rate ? round2((ev.tax * 100) / rate) : 0;
          } else {
            base = step && step.base > 0 ? step.base : round2(Math.max(0, st.pending) + amount);
            rate = step && step.amount === ev.tax ? step.rate : base ? round2((ev.tax * 100) / base) : 0;
            rateKind = step?.rateKind ?? 'normal';
            if (!isValidPan(party.pan)) rateKind = 'no-pan';
          }
          deductions.push({
            ...deductionBase(tax, ev),
            base,
            rate,
            rateKind,
            deductibleOn,
            lateDeductionMonths: lateM,
            lateDeductionInterest: lateI,
          });
        } else if (step && step.amount > 0 && !ev.advance) {
          const s: StatShortfall = {
            tax,
            voucherId: ev.voucherId,
            date: ev.date,
            number: ev.number,
            partyId: ev.partyId,
            natureId: ev.natureId,
            base: step.base,
            amount: step.amount,
            months: 0,
            interest: 0,
          };
          open.push(s);
          shortfalls.push(s);
        } else if (ev.tax < 0) {
          deductions.push({
            ...deductionBase(tax, ev),
            base: 0,
            rate: 0,
            rateKind: 'normal',
            lateDeductionMonths: 0,
            lateDeductionInterest: 0,
          });
        }
        st = applyTds(nature, party, st, ev);
      }
    } else {
      const nature = natureOfTcs(books, first.natureId);
      if (!nature) continue;
      let agg = 0;
      let fy = '';
      for (const ev of list) {
        if (ev.date > asOn) break;
        const evFy = fyStartOf(ev.date);
        if (evFy !== fy) {
          fy = evFy;
          agg = 0;
        }
        const step = tcsStep(tcsNatureOn(nature, ev.date), party, agg, ev.amount);
        if (ev.tax !== 0) {
          deductions.push({
            ...deductionBase(tax, ev),
            base: step.base || ev.amount,
            rate: step.rate || (ev.amount ? round2((ev.tax * 100) / ev.amount) : 0),
            rateKind: step.rateKind,
            lateDeductionMonths: 0,
            lateDeductionInterest: 0,
          });
        } else if (step.amount > 0) {
          shortfalls.push({
            tax,
            voucherId: ev.voucherId,
            date: ev.date,
            number: ev.number,
            partyId: ev.partyId,
            natureId: ev.natureId,
            base: step.base,
            amount: step.amount,
            months: 0,
            interest: 0,
          });
        }
        agg = round2(agg + ev.amount);
      }
    }
  }
  for (const s of shortfalls) {
    s.months = s.amount > 0 ? interestMonths(s.date, asOn) : 0;
    s.interest = statInterest(s.amount, interestRates(tax, s.date).lateDeduction, s.months);
  }
  const live = shortfalls.filter((s) => s.amount > 0);

  // Payments FIFO per duty ledger, oldest deduction first.
  deductions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const byLedger = new Map<string, StatDeduction[]>();
  for (const d of deductions) {
    const k = d.ledgerId ?? '';
    const list = byLedger.get(k);
    if (list) list.push(d);
    else byLedger.set(k, [d]);
  }
  const unallocated: StatPaid[] = [];
  const paidList = idx.paid.filter((p) => p.date <= asOn);
  for (const p of paidList) {
    let left = p.amount;
    for (const d of byLedger.get(p.ledgerId) ?? []) {
      if (left <= 0) break;
      const open = round2(d.tax_ - d.paid);
      if (open <= 0) continue;
      const take = Math.min(open, left);
      d.paid = round2(d.paid + take);
      d.payments.push({
        voucherId: p.voucherId,
        date: p.date,
        number: p.number,
        amount: round2(take),
        challan: p.challan,
      });
      left = round2(left - take);
    }
    if (left > 0.005) unallocated.push({ ...p, amount: left });
  }
  for (const d of deductions) {
    d.balance = round2(d.tax_ - d.paid);
    let interest = 0;
    let months = 0;
    const rate = interestRates(tax, d.date).latePayment;
    for (const part of d.payments) {
      if (part.date <= d.dueDate) continue;
      const m = interestMonths(d.date, part.date);
      months = Math.max(months, m);
      interest += statInterest(part.amount, rate, m);
    }
    if (d.balance > 0 && asOn > d.dueDate) {
      const m = interestMonths(d.date, asOn);
      months = Math.max(months, m);
      interest += statInterest(d.balance, rate, m);
    }
    d.lateMonths = months;
    d.interest = round2(interest);
  }
  return { deductions, shortfalls: live, unallocated };
}

function deductionBase(
  tax: StatTax,
  ev: StatEvent,
): Omit<StatDeduction, 'base' | 'rate' | 'rateKind' | 'lateDeductionMonths' | 'lateDeductionInterest'> {
  return {
    tax,
    voucherId: ev.voucherId,
    date: ev.date,
    number: ev.number,
    partyId: ev.partyId,
    natureId: ev.natureId,
    tax_: ev.tax,
    ledgerId: ev.taxLedgerId,
    dueDate: paymentDueDate(tax, ev.date),
    payments: [],
    paid: 0,
    balance: ev.tax,
    lateMonths: 0,
    interest: 0,
  };
}

export function natureName(books: Books, tax: StatTax, natureId: string): string {
  return (
    (tax === 'TDS' ? books.tdsNatures.get(natureId)?.data.name : books.tcsNatures.get(natureId)?.data.name) ??
    ''
  );
}
/**
 * "Payment to Contractors (194C)" for the report screens: the stored section without a date, the
 * section as the law stands on `date` with one ("393(1) Sl. 6(i)" from 1-Apr-2026). "" when unknown.
 */
export function natureLabel(
  books: Books,
  tax: StatTax,
  natureId: string | undefined | null,
  date?: ISODate,
): string {
  if (!natureId) return '';
  const n = tax === 'TDS' ? books.tdsNatures.get(natureId)?.data : books.tcsNatures.get(natureId)?.data;
  return n ? `${n.name} (${natureSection(books, tax, natureId, date)})` : '';
}
/** Section and code of a nature as the law stands on `date` (the stored 1961 section when no date). */
function sectionOf(
  books: Books,
  tax: StatTax,
  natureId: string,
  date?: ISODate,
  partyId?: string,
): { section: string; code: string } {
  if (tax === 'TDS') {
    const n = books.tdsNatures.get(natureId)?.data;
    if (!n) return { section: '', code: '' };
    const party = partyId ? books.ledgers.get(partyId)?.data : undefined;
    return tdsSectionOn(n, date, party?.deducteeType);
  }
  const n = books.tcsNatures.get(natureId)?.data;
  return n ? tcsSectionOn(n, date) : { section: '', code: '' };
}
export function natureSection(books: Books, tax: StatTax, natureId: string, date?: ISODate): string {
  return sectionOf(books, tax, natureId, date).section;
}
/** Form 26Q/27Q/27EQ section code, or from 1-Apr-2026 the payment code (contractors: by the deductee's type). */
export function natureCode(
  books: Books,
  tax: StatTax,
  natureId: string,
  date?: ISODate,
  partyId?: string,
): string {
  return sectionOf(books, tax, natureId, date, partyId).code;
}

/* ----------------------------------------------------------- outstandings */

export interface OutstandingRow {
  natureId: string;
  name: string;
  section: string;
  deducted: number;
  paid: number;
  payable: number;
  /** Deductible but not deducted. */
  notDeducted: number;
  interest: number;
  count: number;
}

/** Nature-wise TDS/TCS Outstandings for deductions in [from, to], as on `asOn`. */
export function statOutstanding(
  books: Books,
  tax: StatTax,
  from: ISODate,
  to: ISODate,
  asOn: ISODate,
): OutstandingRow[] {
  const book = statBook(books, tax, asOn);
  const rows = new Map<string, OutstandingRow>();
  const row = (natureId: string) => {
    let r = rows.get(natureId);
    if (!r) {
      r = {
        natureId,
        name: natureName(books, tax, natureId),
        section: natureSection(books, tax, natureId, to),
        deducted: 0,
        paid: 0,
        payable: 0,
        notDeducted: 0,
        interest: 0,
        count: 0,
      };
      rows.set(natureId, r);
    }
    return r;
  };
  for (const d of book.deductions) {
    if (d.date < from || d.date > to) continue;
    const r = row(d.natureId);
    r.deducted = round2(r.deducted + d.tax_);
    r.paid = round2(r.paid + d.paid);
    r.payable = round2(r.payable + d.balance);
    r.interest = round2(r.interest + d.interest + d.lateDeductionInterest);
    r.count++;
  }
  for (const s of book.shortfalls) {
    if (s.date < from || s.date > to) continue;
    const r = row(s.natureId);
    r.notDeducted = round2(r.notDeducted + s.amount);
    r.interest = round2(r.interest + s.interest);
    r.count++;
  }
  return [...rows.values()].sort(
    (a, b) => a.section.localeCompare(b.section) || a.name.localeCompare(b.name),
  );
}

/* ------------------------------------------------------------ computation */

export interface ComputationRow {
  partyId: string;
  natureId: string;
  assessable: number;
  deductible: number;
  deducted: number;
  /** deductible − deducted (+ short / − excess). */
  difference: number;
}

/** Party × nature: assessable value, tax deductible (as the rules work it out), deducted, difference. */
export function statComputation(books: Books, tax: StatTax, from: ISODate, to: ISODate): ComputationRow[] {
  return books.memo(`stat-comp|${tax}|${from}|${to}`, () => {
    const idx = statIndex(books, tax);
    const ignore = Boolean(books.data.tdsDetails?.ignoreThreshold);
    const out: ComputationRow[] = [];
    for (const list of idx.byKey.values()) {
      const first = list[0]!;
      const party = books.ledgers.get(first.partyId)?.data;
      if (!party) continue;
      const row: ComputationRow = {
        partyId: first.partyId,
        natureId: first.natureId,
        assessable: 0,
        deductible: 0,
        deducted: 0,
        difference: 0,
      };
      if (tax === 'TDS') {
        const stored = natureOfTds(books, first.natureId);
        if (!stored) continue;
        let st = emptyState();
        let fy = '';
        let month = '';
        for (const ev of list) {
          if (ev.date > to) break;
          const nature = tdsNatureOn(stored, ev.date);
          const evFy = fyStartOf(ev.date);
          if (evFy !== fy || (nature.thresholdPerMonth && ev.date.slice(0, 7) !== month)) {
            st = emptyState();
            fy = evFy;
            month = ev.date.slice(0, 7);
          }
          const amount = ev.amount || ev.advance;
          const step = amount
            ? tdsStep(nature, party, ev.advance ? { ...st, advance: 0 } : st, amount, ev.date, ignore)
            : null;
          if (ev.date >= from) {
            row.assessable = round2(row.assessable + amount);
            row.deductible = round2(row.deductible + (step?.amount ?? 0));
            row.deducted = round2(row.deducted + ev.tax);
          }
          st = applyTds(nature, party, st, ev);
        }
      } else {
        const nature = natureOfTcs(books, first.natureId);
        if (!nature) continue;
        let agg = 0;
        let fy = '';
        for (const ev of list) {
          if (ev.date > to) break;
          const evFy = fyStartOf(ev.date);
          if (evFy !== fy) {
            agg = 0;
            fy = evFy;
          }
          const step = tcsStep(tcsNatureOn(nature, ev.date), party, agg, ev.amount);
          if (ev.date >= from) {
            row.assessable = round2(row.assessable + ev.amount);
            row.deductible = round2(row.deductible + step.amount);
            row.deducted = round2(row.deducted + ev.tax);
          }
          agg = round2(agg + ev.amount);
        }
      }
      row.difference = round2(row.deductible - row.deducted);
      if (row.assessable || row.deducted || row.deductible) out.push(row);
    }
    return out.sort(
      (a, b) =>
        (books.ledgers.get(a.partyId)?.data.name ?? '').localeCompare(
          books.ledgers.get(b.partyId)?.data.name ?? '',
        ) || natureSection(books, tax, a.natureId).localeCompare(natureSection(books, tax, b.natureId)),
    );
  });
}

/* --------------------------------------------------- quarterly statements */

/** Statement kind (its 1961 Act name; returnFormName gives the form number for a period). */
export type ReturnForm = '26Q' | '27Q' | '27EQ';

/**
 * Form number of a quarterly statement for a period starting on `from`: Form 26Q / 27Q / 27EQ up
 * to the Jan–Mar 2026 quarter, Form 140 / 144 / 143 from Apr–Jun 2026 (Income-tax Rules 2026).
 */
export function returnFormName(form: ReturnForm, from?: ISODate): string {
  if (!underItAct2025(from)) return `Form ${form}`;
  return form === '26Q' ? 'Form 140' : form === '27Q' ? 'Form 144' : 'Form 143';
}

/** Certificate: Form 16A / 27D up to 31-Mar-2026, Form 131 / 133 (s.395(4)) from 1-Apr-2026. */
export function certificateFormName(tax: StatTax, from?: ISODate): string {
  if (underItAct2025(from)) return tax === 'TDS' ? 'Form 131' : 'Form 133';
  return tax === 'TDS' ? 'Form 16A' : 'Form 27D';
}

/** Title line of the printed certificate. */
export function certificateTitle(tax: StatTax, from?: ISODate): string {
  if (underItAct2025(from))
    return tax === 'TDS'
      ? 'FORM No. 131 — Certificate under section 395(4) of the Income-tax Act, 2025 for tax deducted at source'
      : 'FORM No. 133 — Certificate under section 395(4) of the Income-tax Act, 2025 for tax collected at source';
  return tax === 'TDS'
    ? 'FORM No. 16A — Certificate under section 203 of the Income-tax Act, 1961 for tax deducted at source'
    : 'FORM No. 27D — Certificate of collection of tax at source under section 206C(5) of the Income-tax Act, 1961';
}

export interface ReturnDeductee {
  sl: number;
  voucherId: string;
  partyId: string;
  name: string;
  pan: string;
  /** Deductee / collectee code: 01 company, 02 others. */
  code: '01' | '02';
  section: string;
  sectionCode: string;
  /** Date of payment / credit (TDS) or of receipt / debit (TCS). */
  date: ISODate;
  amount: number;
  rate: number;
  tax: number;
  /** Date of deduction / collection. */
  deductedOn: ISODate;
  /** Serial no. of the challan in this statement (0 = not paid). */
  challanSl: number;
  /** Remarks: A lower/nil deduction u/s 197, C higher rate (no PAN). */
  remark: '' | 'A' | 'C';
}

export interface ReturnChallan {
  sl: number;
  voucherId: string;
  date: ISODate;
  number: string;
  section: string;
  tax: number;
  interest: number;
  total: number;
  bsrCode: string;
  challanNo: string;
  challanDate: ISODate | '';
}

export interface ReturnException {
  kind: 'pan' | 'unpaid' | 'challan' | 'tan' | 'short';
  text: string;
  voucherId?: string;
  partyId?: string;
}

export interface StatReturn {
  form: ReturnForm;
  tax: StatTax;
  from: ISODate;
  to: ISODate;
  deductees: ReturnDeductee[];
  challans: ReturnChallan[];
  exceptions: ReturnException[];
  totals: { amount: number; tax: number; deposited: number };
}

export function formTax(form: ReturnForm): StatTax {
  return form === '27EQ' ? 'TCS' : 'TDS';
}

/** Form 26Q (resident deductees), 27Q (non-residents) or 27EQ (TCS) data for a quarter. */
export function statReturn(
  books: Books,
  form: ReturnForm,
  from: ISODate,
  to: ISODate,
  asOn: ISODate,
): StatReturn {
  const tax = formTax(form);
  const book = statBook(books, tax, asOn);
  const challanSl = new Map<string, number>();
  const challans: ReturnChallan[] = [];
  const deductees: ReturnDeductee[] = [];
  const exceptions: ReturnException[] = [];
  const nonResident = (partyId: string, natureId: string) =>
    isNonResidentType(books.ledgers.get(partyId)?.data.deducteeType) ||
    Boolean(books.tdsNatures.get(natureId)?.data.nonResident);
  let amount = 0;
  let taxTotal = 0;
  for (const d of book.deductions) {
    if (d.date < from || d.date > to || d.tax_ <= 0) continue;
    if (tax === 'TDS' && (form === '27Q') !== nonResident(d.partyId, d.natureId)) continue;
    const party = books.ledgers.get(d.partyId)?.data;
    const pan = party?.pan && isValidPan(party.pan) ? party.pan.toUpperCase() : 'PANNOTAVBL';
    let sl = 0;
    for (const part of d.payments) {
      let n = challanSl.get(part.voucherId);
      if (!n) {
        n = challans.length + 1;
        challanSl.set(part.voucherId, n);
        challans.push({
          sl: n,
          voucherId: part.voucherId,
          date: part.date,
          number: part.number,
          section: natureCode(books, tax, d.natureId, d.date, d.partyId),
          tax: 0,
          interest: 0,
          total: 0,
          bsrCode: part.challan?.bsrCode ?? '',
          challanNo: part.challan?.challanNo ?? '',
          challanDate: part.challan?.challanDate ?? '',
        });
      }
      const c = challans[n - 1]!;
      c.tax = round2(c.tax + part.amount);
      c.total = round2(c.tax + c.interest);
      sl = sl || n;
    }
    const type = tax === 'TDS' ? party?.deducteeType : (party?.collecteeType ?? party?.deducteeType);
    deductees.push({
      sl: deductees.length + 1,
      voucherId: d.voucherId,
      partyId: d.partyId,
      name: party?.mailingName || party?.name || '',
      pan,
      code: isCompanyType(type) ? '01' : '02',
      section: natureSection(books, tax, d.natureId, d.date),
      sectionCode: natureCode(books, tax, d.natureId, d.date, d.partyId),
      date: d.date,
      amount: d.base,
      rate: d.rate,
      tax: d.tax_,
      deductedOn: d.date,
      challanSl: sl,
      remark: d.rateKind === 'no-pan' ? 'C' : d.rateKind === 'lower-cert' ? 'A' : '',
    });
    amount = round2(amount + d.base);
    taxTotal = round2(taxTotal + d.tax_);
    if (pan === 'PANNOTAVBL')
      exceptions.push({
        kind: 'pan',
        text: `PAN not available: ${party?.name ?? ''} (higher rate u/s ${noPanSection(tax, d.date)})`,
        voucherId: d.voucherId,
        partyId: d.partyId,
      });
    if (d.balance > 0)
      exceptions.push({
        kind: 'unpaid',
        text: `${tax} not paid: ${party?.name ?? ''} Vch ${d.number} — ${d.balance.toFixed(2)}`,
        voucherId: d.voucherId,
        partyId: d.partyId,
      });
  }
  for (const c of challans) {
    if (!c.bsrCode || !c.challanNo || !c.challanDate)
      exceptions.push({
        kind: 'challan',
        text: `Challan details not entered: Payment Vch ${c.number}`,
        voucherId: c.voucherId,
      });
  }
  for (const s of book.shortfalls) {
    if (s.date < from || s.date > to) continue;
    if (tax === 'TDS' && (form === '27Q') !== nonResident(s.partyId, s.natureId)) continue;
    exceptions.push({
      kind: 'short',
      text: `${tax} ${tax === 'TDS' ? 'deductible but not deducted' : 'collectable but not collected'}: ${books.ledgers.get(s.partyId)?.data.name ?? ''} Vch ${s.number} — ${s.amount.toFixed(2)}`,
      voucherId: s.voucherId,
      partyId: s.partyId,
    });
  }
  const details = tax === 'TDS' ? books.data.tdsDetails : (books.data.tcsDetails ?? books.data.tdsDetails);
  if (!isValidTan(details?.tan))
    exceptions.unshift({
      kind: 'tan',
      text: `TAN of the ${tax === 'TDS' ? 'deductor' : 'collector'} is not set (F11: Company Features → ${tax} details)`,
    });
  const deposited = round2(challans.reduce((s, c) => s + c.tax, 0));
  return {
    form,
    tax,
    from,
    to,
    deductees,
    challans,
    exceptions,
    totals: { amount, tax: taxTotal, deposited },
  };
}

/* ------------------------------------------------------------- Form 16A */

export interface CertificateData {
  tax: StatTax;
  partyId: string;
  from: ISODate;
  to: ISODate;
  rows: {
    natureId: string;
    section: string;
    name: string;
    date: ISODate;
    number: string;
    amount: number;
    tax: number;
  }[];
  challans: { date: ISODate; bsrCode: string; challanNo: string; amount: number; number: string }[];
  totalAmount: number;
  totalTax: number;
  totalDeposited: number;
}

/** Form 16A (TDS) / Form 27D (TCS): a deductee's payments, tax and challans in a period. */
export function statCertificate(
  books: Books,
  tax: StatTax,
  partyId: string,
  from: ISODate,
  to: ISODate,
  asOn: ISODate,
): CertificateData {
  const book = statBook(books, tax, asOn);
  const rows: CertificateData['rows'] = [];
  const challans = new Map<string, CertificateData['challans'][number]>();
  for (const d of book.deductions) {
    if (d.partyId !== partyId || d.date < from || d.date > to || d.tax_ <= 0) continue;
    rows.push({
      natureId: d.natureId,
      section: natureSection(books, tax, d.natureId, d.date),
      name: natureName(books, tax, d.natureId),
      date: d.date,
      number: d.number,
      amount: d.base,
      tax: d.tax_,
    });
    for (const p of d.payments) {
      const c = challans.get(p.voucherId) ?? {
        date: p.challan?.challanDate ?? p.date,
        bsrCode: p.challan?.bsrCode ?? '',
        challanNo: p.challan?.challanNo ?? '',
        amount: 0,
        number: p.number,
      };
      c.amount = round2(c.amount + p.amount);
      challans.set(p.voucherId, c);
    }
  }
  const list = [...challans.values()];
  return {
    tax,
    partyId,
    from,
    to,
    rows,
    challans: list,
    totalAmount: round2(rows.reduce((s, r) => s + r.amount, 0)),
    totalTax: round2(rows.reduce((s, r) => s + r.tax, 0)),
    totalDeposited: round2(list.reduce((s, c) => s + c.amount, 0)),
  };
}

/** Parties with deductions in a period (Form 16A list). */
export function statParties(books: Books, tax: StatTax, from: ISODate, to: ISODate, asOn: ISODate): string[] {
  const set = new Set<string>();
  for (const d of statBook(books, tax, asOn).deductions)
    if (d.date >= from && d.date <= to && d.tax_ > 0) set.add(d.partyId);
  return [...set].sort((a, b) =>
    (books.ledgers.get(a)?.data.name ?? '').localeCompare(books.ledgers.get(b)?.data.name ?? ''),
  );
}

/* ------------------------------------------------------ stat payment */

/**
 * Stat Payment (Ctrl+F in a Payment voucher): tax deducted in [from, to] not yet paid as on
 * `date`, one Dr line per duty ledger (and nature), optionally only one nature (`natureId`).
 */
export function pendingStatPayment(
  books: Books,
  tax: StatTax,
  input: { date: ISODate; from: ISODate; to: ISODate; natureId?: string },
): { ledgerId: string; natureId: string; amount: number; note: string }[] {
  const book = statBook(books, tax, input.date);
  const out = new Map<string, { ledgerId: string; natureId: string; amount: number; note: string }>();
  for (const d of book.deductions) {
    if (d.date < input.from || d.date > input.to || d.balance <= 0 || !d.ledgerId) continue;
    if (input.natureId && d.natureId !== input.natureId) continue;
    const k = `${d.ledgerId}|${d.natureId}`;
    const cur = out.get(k) ?? {
      ledgerId: d.ledgerId,
      natureId: d.natureId,
      amount: 0,
      note: `${natureSection(books, tax, d.natureId, d.date)} ${natureName(books, tax, d.natureId)}`.trim(),
    };
    cur.amount = round2(cur.amount + d.balance);
    out.set(k, cur);
  }
  return [...out.values()];
}

/** Natures with any deduction (Stat Payment "Section" choices). */
export function statNatureOptions(
  books: Books,
  tax: StatTax,
  date?: ISODate,
): { value: string; label: string }[] {
  const ids = new Set(statIndex(books, tax).events.map((e) => e.natureId));
  return [...ids]
    .map((id) => ({
      value: id,
      label: `${natureSection(books, tax, id, date)} - ${natureName(books, tax, id)}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
