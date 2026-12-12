/**
 * GST composition scheme (s.10 CGST Act) — pure computations over `Books` (no React):
 *
 *   cmp08       FORM GST CMP-08, the quarterly statement-cum-challan: Table 3 (1 outward supplies
 *               incl. exempt, 2 inward supplies under reverse charge incl. import of services,
 *               3 tax payable, 4 interest u/s 50), tax / interest paid (GST Stat Payments), exceptions
 *   gstr4       FORM GSTR-4, the annual return: Table 4A–4D (+ inward debit / credit notes),
 *               Table 5 (CMP-08 of each quarter), Table 6 (rate-wise), Table 8 (payable vs paid)
 *   cmp08Json / gstr4Json   the returns offline-tool JSON (see the note above each)
 *
 * A company is a composition dealer when its GST registration type is 'composition' (F11 /
 * company GST details). For any other company `composition` is false and the tables are empty:
 * the screens say so instead of showing numbers.
 *
 * Composition tax is not charged on the bills of supply: it is levied on the turnover of the
 * quarter at the rate of the company's category (Company.gstCompositionCategory) and split
 * equally between CGST and SGST/UTGST. Reverse-charge tax (Voucher.reverseCharge, and every
 * import of services) is paid at the normal GST rate of the goods / services.
 */
import { addMonths, daysBetween, endOfMonth, fyEnd, round2 } from '../format';
import { financialYearStart } from '../defaults';
import type { Company, ISODate, TallyRecord } from '../types';
import type { Books } from './books';
import { isGstLedger } from './gst';
import { portalDateOf, statVouchers } from './gst-filing';
import { GSTIN_PATTERN, gstDocs, type GstDoc, type TaxHeads } from './gst-reports';
import { periodOf, stateCodeOf } from './gst-returns';

/* ----------------------------------------------------------- categories -- */

export type CompositionCategory = NonNullable<Company['gstCompositionCategory']>;

export interface CategoryInfo {
  id: CompositionCategory;
  label: string;
  /** Total rate % (half CGST, half SGST/UTGST). */
  rate: number;
  /** Tax on the whole turnover in the State, or on the taxable supplies only (traders). */
  basis: 'turnover' | 'taxable';
}

/**
 * Rates of CGST Rule 7 (Notification 8/2017-Central Tax as amended by 1/2018-Central Tax: trader 1%
 * of the taxable turnover from 1-Jan-2018) and Notification 2/2019-CT(Rate) (s.10(2A), 6%). (gst-law)
 */
export const COMPOSITION_CATEGORIES: readonly CategoryInfo[] = [
  { id: 'manufacturer', label: 'Manufacturer (other than notified goods)', rate: 1, basis: 'turnover' },
  { id: 'trader', label: 'Trader (taxable supplies of goods)', rate: 1, basis: 'taxable' },
  { id: 'restaurant', label: 'Restaurant service (no alcohol)', rate: 5, basis: 'turnover' },
  { id: 'service', label: 'Supplier of services (s.10(2A))', rate: 6, basis: 'turnover' },
];

/** The company's category; unset → 1% of the turnover in the State (manufacturer basis). */
export function categoryOf(company: Pick<Company, 'gstCompositionCategory'>): CategoryInfo {
  return (
    COMPOSITION_CATEGORIES.find((c) => c.id === company.gstCompositionCategory) ?? COMPOSITION_CATEGORIES[0]!
  );
}

export function isCompositionDealer(books: Books): boolean {
  return books.data.gstRegistrationType === 'composition';
}

/** Interest on tax paid late (s.50(1)): 18% a year, from the day after the due date. */
export const INTEREST_RATE = 18;

/* ------------------------------------------------------------- quarters -- */

export interface Quarter {
  /** 1 = Apr–Jun … 4 = Jan–Mar. */
  index: 1 | 2 | 3 | 4;
  from: ISODate;
  to: ISODate;
  /** "Apr-Jun 2026". */
  label: string;
  /** CMP-08 due date: the 18th of the month after the quarter. */
  due: ISODate;
  /** Return period "MMYYYY" (last month of the quarter). */
  retPeriod: string;
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The financial-year quarter (Apr–Jun, Jul–Sep, Oct–Dec, Jan–Mar) of a date. */
export function quarterOf(date: ISODate): Quarter {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7));
  const index = (Math.floor(((m + 8) % 12) / 3) + 1) as Quarter['index'];
  const startMonth = ((index - 1) * 3 + 3) % 12; // 0-based: 3 = Apr
  // A quarter never spans a calendar year end: it starts in the date's own year.
  const from = `${y}-${String(startMonth + 1).padStart(2, '0')}-01`;
  const to = endOfMonth(addMonths(from, 2));
  const due = `${addMonths(from, 3).slice(0, 7)}-18`;
  return {
    index,
    from,
    to,
    label: `${MON[startMonth]}-${MON[(startMonth + 2) % 12]} ${to.slice(0, 4)}`,
    due,
    retPeriod: periodOf(to),
  };
}

/** The four quarters of the financial year that contains `date`. */
export function quartersOfYear(date: ISODate): Quarter[] {
  const fy = financialYearStart(date);
  return [0, 3, 6, 9].map((n) => quarterOf(addMonths(fy, n)));
}

/** GSTR-4 due date: 30 April after the year (30 June from FY 2024-25, Notification 12/2024-CT). */
export function gstr4DueDate(fyStart: ISODate): ISODate {
  const y = Number(fyStart.slice(0, 4)) + 1;
  return fyStart >= '2024-04-01' ? `${y}-06-30` : `${y}-04-30`;
}

/* ------------------------------------------------------------ documents -- */

/**
 * How a document counts:
 *   outward      bill of supply / credit / debit note on the sales side
 *   b2b          inward from a registered supplier (GSTR-4 4A)
 *   b2b-rcm      inward from a registered supplier under reverse charge (4B)
 *   b2bur        inward from an unregistered supplier (4C)
 *   imps         import of services (4D, always reverse charge)
 *   cdnr/cdnur   inward debit / credit notes (registered / unregistered supplier)
 *   impg         import of goods (IGST paid at customs: not in CMP-08 / GSTR-4)
 */
export type CmpDocKind = 'outward' | 'b2b' | 'b2b-rcm' | 'b2bur' | 'imps' | 'cdnr' | 'cdnur' | 'impg';

export interface RateSplit {
  rate: number;
  value: number;
  igst: number;
  cgst: number;
  sgst: number;
  cess: number;
}

export interface CmpDoc {
  doc: GstDoc;
  kind: CmpDocKind;
  /** −1: outward credit note, inward debit note (reduce the value). */
  sign: 1 | -1;
  /** Tax paid by the company under reverse charge. */
  rcm: boolean;
  /** Signed value: turnover (outward, incl. exempt) or taxable value (inward). */
  value: number;
  /** Outward: the part of `value` the composition tax is levied on (signed). */
  taxBase: number;
  /** Signed tax: composition tax (outward), reverse-charge tax, or the tax charged by the supplier. */
  igst: number;
  cgst: number;
  sgst: number;
  cess: number;
  /** Signed invoice value. */
  invoiceValue: number;
  /** Rate-wise split (signed; outward at the composition rate, exempt part at 0). */
  rates: RateSplit[];
}

export interface CmpIssue {
  voucherId: string | null;
  /** "Sales No. 12 dt. 10-Apr-2026 — Party", or "Company". */
  title: string;
  issue: string;
}

type Head = keyof TaxHeads;
const HEADS: Head[] = ['igst', 'cgst', 'sgst', 'cess'];
const zero = (): TaxHeads => ({ igst: 0, cgst: 0, sgst: 0, cess: 0 });
const roundHeads = (h: TaxHeads): TaxHeads => ({
  igst: round2(h.igst),
  cgst: round2(h.cgst),
  sgst: round2(h.sgst),
  cess: round2(h.cess),
});
const headOf = (h: string): Head =>
  h === 'IGST' ? 'igst' : h === 'CGST' ? 'cgst' : h === 'SGST' ? 'sgst' : 'cess';

function explicitNil(books: Books, l: GstDoc['lines'][number]): boolean {
  const item = l.stockItemId ? books.stockItems.get(l.stockItemId)?.data : undefined;
  if (item) return item.taxability === 'nil-rated';
  const ledger = l.ledgerId ? books.ledgers.get(l.ledgerId)?.data : undefined;
  return ledger?.taxability === 'nil-rated';
}

function servicesOnly(books: Books, doc: GstDoc): boolean {
  if (!doc.lines.length) return false;
  return doc.lines.every((l) => {
    if (!l.stockItemId) return true; // expense / service ledger
    return books.stockItems.get(l.stockItemId)?.data.typeOfSupply === 'services';
  });
}

/** The voucher posts to GST duty ledgers (tax actually charged / claimed in it). */
function postsTax(books: Books, v: TallyRecord<'voucher'> | undefined): boolean {
  return Boolean(v?.data.ledgerEntries.some((e) => e.amount && isGstLedger(books, e.ledgerId)));
}

function splitByRate(lines: GstDoc['lines'], sign: 1 | -1): RateSplit[] {
  const map = new Map<number, RateSplit>();
  for (const l of lines) {
    if (l.taxability === 'non-gst') continue;
    const r = map.get(l.rate) ?? { rate: l.rate, value: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 };
    r.value += sign * l.taxable;
    r.igst += sign * l.igst;
    r.cgst += sign * l.cgst;
    r.sgst += sign * l.sgst;
    r.cess += sign * l.cess;
    map.set(l.rate, r);
  }
  return [...map.values()]
    .map((r) => ({
      rate: r.rate,
      value: round2(r.value),
      igst: round2(r.igst),
      cgst: round2(r.cgst),
      sgst: round2(r.sgst),
      cess: round2(r.cess),
    }))
    .sort((a, b) => a.rate - b.rate);
}

/** Classify one GST document for a composition dealer. */
export function cmpDocOf(books: Books, doc: GstDoc, cat: CategoryInfo = categoryOf(books.data)): CmpDoc {
  const v = books.voucherById.get(doc.voucherId);
  if (doc.direction === 'outward') {
    const sign: 1 | -1 = doc.note === 'credit' ? -1 : 1;
    let value = 0;
    let exempt = 0;
    for (const l of doc.lines) {
      if (l.taxability === 'non-gst') continue;
      value += l.taxable;
      if (l.taxability === 'exempt' || (l.taxability === 'nil-rated' && explicitNil(books, l)))
        exempt += l.taxable;
    }
    const base = cat.basis === 'taxable' ? value - exempt : value;
    const half = round2((sign * base * cat.rate) / 200);
    const rates: RateSplit[] = [];
    if (round2(base))
      rates.push({ rate: cat.rate, value: round2(sign * base), igst: 0, cgst: half, sgst: half, cess: 0 });
    if (round2(value - base))
      rates.push({ rate: 0, value: round2(sign * (value - base)), igst: 0, cgst: 0, sgst: 0, cess: 0 });
    return {
      doc,
      kind: 'outward',
      sign,
      rcm: false,
      value: round2(sign * value),
      taxBase: round2(sign * base),
      igst: 0,
      cgst: half,
      sgst: half,
      cess: 0,
      invoiceValue: round2(sign * doc.invoiceValue),
      rates,
    };
  }
  // Inward: our Debit Note (purchase return) reduces, a Credit Note on the purchase side adds.
  const sign: 1 | -1 = doc.note === 'debit' ? -1 : 1;
  const imports = doc.isExport && !doc.isSez;
  const imps = imports && servicesOnly(books, doc);
  const rcm = imps || Boolean(v?.data.reverseCharge);
  const kind: CmpDocKind = imports
    ? imps
      ? 'imps'
      : 'impg'
    : doc.note
      ? doc.registered
        ? 'cdnr'
        : 'cdnur'
      : doc.registered
        ? rcm
          ? 'b2b-rcm'
          : 'b2b'
        : 'b2bur';
  let heads: TaxHeads = { igst: doc.igst, cgst: doc.cgst, sgst: doc.sgst, cess: doc.cess };
  let rates = splitByRate(doc.lines, sign);
  if (imps) {
    // Import of services is an inter-State supply: IGST only.
    heads = { igst: doc.igst + doc.cgst + doc.sgst, cgst: 0, sgst: 0, cess: doc.cess };
    rates = rates.map((r) => ({ ...r, igst: round2(r.igst + r.cgst + r.sgst), cgst: 0, sgst: 0 }));
  } else if (!rcm && !doc.registered) {
    // An unregistered supplier charges no tax (gstDocs fills in the rate's tax when none is posted).
    heads = zero();
    rates = rates.map((r) => ({ ...r, igst: 0, cgst: 0, sgst: 0, cess: 0 }));
  }
  const value = doc.lines.filter((l) => l.taxability !== 'non-gst').reduce((s, l) => s + l.taxable, 0);
  return {
    doc,
    kind,
    sign,
    rcm,
    value: round2(sign * value),
    taxBase: 0,
    igst: round2(sign * heads.igst),
    cgst: round2(sign * heads.cgst),
    sgst: round2(sign * heads.sgst),
    cess: round2(sign * heads.cess),
    invoiceValue: round2(sign * doc.invoiceValue),
    rates,
  };
}

function docTitle(d: GstDoc): string {
  const [y, m, dd] = d.date.split('-');
  const date = `${dd}-${MON[Number(m) - 1]}-${y}`;
  return `${d.voucherType} No. ${d.number} dt. ${date} — ${d.partyName}`;
}

/** Problems of one document for the composition returns. */
export function cmpIssuesOf(books: Books, c: CmpDoc): string[] {
  const out: string[] = [];
  const d = c.doc;
  const v = books.voucherById.get(d.voucherId);
  if (c.kind === 'outward') {
    if (postsTax(books, v))
      out.push('GST charged on a bill of supply: a composition dealer cannot collect tax (s.10(4))');
    if (d.isExport || d.isSez) out.push('Export / SEZ supply: not allowed under the composition scheme');
    else if (!d.intra)
      out.push('Inter-State outward supply: not allowed under the composition scheme (s.10(2))');
    if (d.gstin && !GSTIN_PATTERN.test(d.gstin)) out.push('Invalid GSTIN/UIN of the party');
    return out;
  }
  if (c.kind === 'impg') return out;
  if (!c.rcm && postsTax(books, v))
    out.push(
      'Input tax credit taken: a composition dealer cannot claim ITC (s.10(4)); add the tax to the cost',
    );
  if (d.gstin && !GSTIN_PATTERN.test(d.gstin)) out.push('Invalid GSTIN/UIN of the supplier');
  if (c.rcm && c.kind !== 'imps') {
    const claimsRegistered = d.regType === 'regular' || d.regType === 'composition' || d.regType === 'sez';
    if (claimsRegistered && !d.registered)
      out.push('GSTIN of the supplier is not specified (reverse charge)');
  }
  if (c.rcm && round2(c.value) !== 0 && round2(c.igst + c.cgst + c.sgst) === 0)
    out.push('GST rate is not specified for the reverse charge supply');
  if (!c.rcm && !d.registered && d.regType === 'regular')
    out.push('Supplier is Regular but has no valid GSTIN (shown as unregistered)');
  return out;
}

/** Composition documents of a period (cancelled and optional vouchers excluded). */
export function cmpDocs(books: Books, from: ISODate, to: ISODate): CmpDoc[] {
  const cat = categoryOf(books.data);
  return gstDocs(books, from, to).map((d) => cmpDocOf(books, d, cat));
}

/* ------------------------------------------------------------- payments -- */

export type PaymentOption = 'tax' | 'interest' | 'late-fee';

export interface CmpPayment extends TaxHeads {
  voucherId: string;
  date: ISODate;
  number: string;
  voucherType: string;
  option: PaymentOption;
  total: number;
  /** Days after the CMP-08 due date (0 when on time). */
  daysLate: number;
  /** Interest u/s 50 on the tax this payment settled late. */
  interest: number;
}

/** GST Stat Payments whose period starts in the quarter (date: the challan date, else the voucher date). */
function paymentsOf(books: Books, q: Quarter): CmpPayment[] {
  const out: CmpPayment[] = [];
  for (const v of statVouchers(books)) {
    const s = v.data.stat!;
    if (s.taxType !== 'GST' || s.kind !== 'payment' || v.data.isCancelled || v.data.isOptional) continue;
    if (s.from < q.from || s.from > q.to) continue;
    const heads = zero();
    for (const e of v.data.ledgerEntries) {
      const head = isGstLedger(books, e.ledgerId);
      if (head && e.amount > 0) heads[headOf(head)] += e.amount;
    }
    const h = roundHeads(heads);
    const total = round2(h.igst + h.cgst + h.sgst + h.cess);
    if (!total) continue;
    const date = s.challan?.challanDate || v.data.date;
    const option: PaymentOption = s.option === 'interest' || s.option === 'late-fee' ? s.option : 'tax';
    out.push({
      voucherId: v.id,
      date,
      number: v.data.number,
      voucherType: books.voucherTypeName(v),
      option,
      ...h,
      total,
      daysLate: Math.max(0, daysBetween(q.due, date)),
      interest: 0,
    });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number));
}

/* ---------------------------------------------------------------- CMP-08 -- */

export type CmpRowId = 'outward' | 'rcm' | 'payable' | 'interest';

export interface CmpRow extends TaxHeads {
  id: CmpRowId;
  no: string;
  label: string;
  /** Value column (null: the row has none). */
  value: number | null;
  docs: CmpDoc[];
}

export interface Cmp08 {
  composition: boolean;
  category: CategoryInfo;
  categorySet: boolean;
  quarter: Quarter;
  /** Interest on unpaid tax runs up to this date. */
  asOf: ISODate;
  /** Table 3: 1 outward, 2 reverse charge, 3 tax payable (1+2), 4 interest. */
  rows: CmpRow[];
  payable: TaxHeads;
  interest: TaxHeads;
  /** Interest on the tax still unpaid on `asOf` (part of `interest`). */
  unpaidInterest: TaxHeads;
  paid: { tax: TaxHeads; interest: TaxHeads; lateFee: TaxHeads };
  balance: { tax: TaxHeads; interest: TaxHeads };
  payments: CmpPayment[];
  /** Inward documents not under reverse charge (not in CMP-08; GSTR-4 Table 4). */
  otherInward: number;
  issues: CmpIssue[];
}

export const CMP08_LABELS: Record<CmpRowId, string> = {
  outward: 'Outward supplies (including exempt supplies)',
  rcm: 'Inward supplies attracting reverse charge including import of services',
  payable: 'Tax payable (1+2)',
  interest: 'Interest payable, if any, as per section 50',
};

function sumHeads(docs: { igst: number; cgst: number; sgst: number; cess: number }[]): TaxHeads {
  const t = zero();
  for (const d of docs) for (const h of HEADS) t[h] += d[h];
  return roundHeads(t);
}

function issuesFor(books: Books, docs: CmpDoc[], categorySet: boolean): CmpIssue[] {
  const out: CmpIssue[] = [];
  if (!categorySet)
    out.push({
      voucherId: null,
      title: 'Company',
      issue: 'Composition category is not set: 1% of the turnover in the State is assumed (F12: Configure)',
    });
  for (const c of docs)
    for (const issue of cmpIssuesOf(books, c))
      out.push({ voucherId: c.doc.voucherId, title: docTitle(c.doc), issue });
  return out;
}

/**
 * CMP-08 of the quarter that contains `date`. Interest u/s 50 (18% a year, per head) on tax paid
 * after the due date, and on tax still unpaid on `asOf` (default: the company's current date).
 */
export function cmp08(books: Books, date: ISODate, asOf?: ISODate): Cmp08 {
  const quarter = quarterOf(date);
  const category = categoryOf(books.data);
  const categorySet = Boolean(books.data.gstCompositionCategory);
  const on = asOf ?? books.data.currentDate ?? books.today;
  const empty = (): Cmp08 => ({
    composition: false,
    category,
    categorySet,
    quarter,
    asOf: on,
    rows: [],
    payable: zero(),
    interest: zero(),
    unpaidInterest: zero(),
    paid: { tax: zero(), interest: zero(), lateFee: zero() },
    balance: { tax: zero(), interest: zero() },
    payments: [],
    otherInward: 0,
    issues: [],
  });
  if (!isCompositionDealer(books)) return empty();

  const docs = cmpDocs(books, quarter.from, quarter.to);
  const outward = docs.filter((c) => c.kind === 'outward');
  const rcm = docs.filter((c) => c.rcm);
  const otherInward = docs.filter((c) => c.kind !== 'outward' && !c.rcm && c.kind !== 'impg').length;

  // Composition tax on the quarter's total (portal style), not the sum of rounded documents.
  const base = outward.reduce((s, c) => s + c.taxBase, 0);
  const half = round2((base * category.rate) / 200);
  const out: TaxHeads = { igst: 0, cgst: half, sgst: half, cess: 0 };
  const rc = sumHeads(rcm);
  const payable = roundHeads({
    igst: out.igst + rc.igst,
    cgst: out.cgst + rc.cgst,
    sgst: out.sgst + rc.sgst,
    cess: out.cess + rc.cess,
  });

  // Interest per head: payments settle the tax in date order.
  const payments = paymentsOf(books, quarter);
  const interest = zero();
  const unpaidInterest = zero();
  const paidTax = zero();
  const paidInterest = zero();
  const lateFee = zero();
  const remaining = { ...payable };
  const rate = INTEREST_RATE / 100 / 365;
  for (const p of payments) {
    if (p.option === 'interest') {
      for (const h of HEADS) paidInterest[h] += p[h];
      continue;
    }
    if (p.option === 'late-fee') {
      for (const h of HEADS) lateFee[h] += p[h];
      continue;
    }
    let pi = 0;
    for (const h of HEADS) {
      paidTax[h] += p[h];
      const settled = Math.max(0, Math.min(p[h], remaining[h]));
      remaining[h] -= settled;
      if (p.daysLate > 0 && settled > 0) {
        const i = settled * rate * p.daysLate;
        interest[h] += i;
        pi += i;
      }
    }
    p.interest = round2(pi);
  }
  const lateDays = Math.max(0, daysBetween(quarter.due, on));
  if (lateDays > 0)
    for (const h of HEADS)
      if (remaining[h] > 0.005) {
        const i = remaining[h] * rate * lateDays;
        unpaidInterest[h] += i;
        interest[h] += i;
      }
  const interestR = roundHeads(interest);
  const paid = { tax: roundHeads(paidTax), interest: roundHeads(paidInterest), lateFee: roundHeads(lateFee) };
  const balance = {
    tax: roundHeads({
      igst: Math.max(0, payable.igst - paid.tax.igst),
      cgst: Math.max(0, payable.cgst - paid.tax.cgst),
      sgst: Math.max(0, payable.sgst - paid.tax.sgst),
      cess: Math.max(0, payable.cess - paid.tax.cess),
    }),
    interest: roundHeads({
      igst: Math.max(0, interestR.igst - paid.interest.igst),
      cgst: Math.max(0, interestR.cgst - paid.interest.cgst),
      sgst: Math.max(0, interestR.sgst - paid.interest.sgst),
      cess: Math.max(0, interestR.cess - paid.interest.cess),
    }),
  };
  const outValue = round2(outward.reduce((s, c) => s + c.value, 0));
  const rcValue = round2(rcm.reduce((s, c) => s + c.value, 0));
  const rows: CmpRow[] = [
    { id: 'outward', no: '1', label: CMP08_LABELS.outward, value: outValue, ...out, docs: outward },
    { id: 'rcm', no: '2', label: CMP08_LABELS.rcm, value: rcValue, ...rc, docs: rcm },
    {
      id: 'payable',
      no: '3',
      label: CMP08_LABELS.payable,
      value: round2(outValue + rcValue),
      ...payable,
      docs: [...outward, ...rcm],
    },
    { id: 'interest', no: '4', label: CMP08_LABELS.interest, value: null, ...interestR, docs: [] },
  ];
  return {
    ...empty(),
    composition: true,
    rows,
    payable,
    interest: interestR,
    unpaidInterest: roundHeads(unpaidInterest),
    paid,
    balance,
    payments,
    otherInward,
    issues: issuesFor(books, docs, categorySet),
  };
}

/* ---------------------------------------------------------------- GSTR-4 -- */

export type G4SectionId = '4A' | '4B' | '4C' | '4D' | 'cdnr' | 'cdnur';

export const GSTR4_LABELS: Record<G4SectionId, string> = {
  '4A': '4A Inward supplies received from a registered supplier (other than supplies attracting reverse charge)',
  '4B': '4B Inward supplies received from a registered supplier (attracting reverse charge)',
  '4C': '4C Inward supplies received from an unregistered supplier',
  '4D': '4D Import of service',
  cdnr: 'Debit / Credit notes — registered suppliers (CDNR)',
  cdnur: 'Debit / Credit notes — unregistered suppliers (CDNUR)',
};

const SECTION_KINDS: Record<G4SectionId, CmpDocKind> = {
  '4A': 'b2b',
  '4B': 'b2b-rcm',
  '4C': 'b2bur',
  '4D': 'imps',
  cdnr: 'cdnr',
  cdnur: 'cdnur',
};

export interface G4Section extends TaxHeads {
  id: G4SectionId;
  label: string;
  value: number;
  docs: CmpDoc[];
}

export interface G4RateRow extends TaxHeads {
  key: string;
  direction: 'outward' | 'inward';
  rate: number;
  value: number;
  docs: CmpDoc[];
}

export interface G4Head {
  head: Head;
  label: string;
  taxPayable: number;
  taxPaid: number;
  interestPayable: number;
  interestPaid: number;
  lateFeePaid: number;
}

export interface Gstr4 {
  composition: boolean;
  category: CategoryInfo;
  categorySet: boolean;
  from: ISODate;
  to: ISODate;
  due: ISODate;
  /** Table 4 (+ notes). */
  sections: G4Section[];
  /** Table 5 source: the CMP-08 of each quarter. */
  quarters: Cmp08[];
  /** Table 5 totals: outward, reverse charge, tax (1+2), interest. */
  table5: { outward: CmpRow; rcm: CmpRow; tax: TaxHeads & { value: number }; interest: TaxHeads };
  /** Table 6. */
  rates: G4RateRow[];
  /** Table 8. */
  table8: G4Head[];
  issues: CmpIssue[];
}

const HEAD_LABEL: Record<Head, string> = {
  igst: 'Integrated Tax',
  cgst: 'Central Tax',
  sgst: 'State/UT Tax',
  cess: 'Cess',
};

/** GSTR-4 for the financial year that contains `date`. */
export function gstr4(books: Books, date: ISODate, asOf?: ISODate): Gstr4 {
  const from = financialYearStart(date);
  const to = fyEnd(from);
  const category = categoryOf(books.data);
  const categorySet = Boolean(books.data.gstCompositionCategory);
  const composition = isCompositionDealer(books);
  const quarters = composition ? quartersOfYear(from).map((q) => cmp08(books, q.from, asOf)) : [];
  const docs = composition ? cmpDocs(books, from, to) : [];

  const sections: G4Section[] = (Object.keys(SECTION_KINDS) as G4SectionId[]).map((id) => {
    const list = docs.filter((c) => c.kind === SECTION_KINDS[id]);
    return {
      id,
      label: GSTR4_LABELS[id],
      value: round2(list.reduce((s, c) => s + c.value, 0)),
      ...sumHeads(list),
      docs: list,
    };
  });

  const rowOf = (id: 'outward' | 'rcm'): CmpRow => {
    const rows = quarters.map((q) => q.rows.find((r) => r.id === id)!);
    return {
      id,
      no: id === 'outward' ? '1' : '2',
      label: CMP08_LABELS[id],
      value: round2(rows.reduce((s, r) => s + (r.value ?? 0), 0)),
      ...sumHeads(rows),
      docs: rows.flatMap((r) => r.docs),
    };
  };
  const outward = rowOf('outward');
  const rcm = rowOf('rcm');
  const tax = { ...sumHeads([outward, rcm]), value: round2((outward.value ?? 0) + (rcm.value ?? 0)) };
  const interest = sumHeads(quarters.map((q) => q.interest));

  // Table 6: outward at the composition rate (exempt part at 0), reverse-charge inward by GST rate.
  const rateMap = new Map<string, G4RateRow>();
  for (const c of docs) {
    if (c.kind !== 'outward' && !c.rcm) continue;
    const direction = c.kind === 'outward' ? 'outward' : 'inward';
    for (const r of c.rates) {
      const key = `${direction}:${r.rate}`;
      const row = rateMap.get(key) ?? {
        key,
        direction,
        rate: r.rate,
        value: 0,
        igst: 0,
        cgst: 0,
        sgst: 0,
        cess: 0,
        docs: [],
      };
      row.value += r.value;
      for (const h of HEADS) row[h] += r[h];
      if (!row.docs.includes(c)) row.docs.push(c);
      rateMap.set(key, row);
    }
  }
  const rates = [...rateMap.values()]
    .map((r) => ({ ...r, value: round2(r.value), ...roundHeads(r) }))
    .sort((a, b) => (a.direction === b.direction ? b.rate - a.rate : a.direction === 'outward' ? -1 : 1));
  // Outward tax at the rate row follows Table 5 (quarter totals), so Table 6 adds up to Table 5.
  for (const r of rates)
    if (r.direction === 'outward' && r.rate > 0) {
      r.cgst = outward.cgst;
      r.sgst = outward.sgst;
    }

  const table8: G4Head[] = HEADS.map((head) => ({
    head,
    label: HEAD_LABEL[head],
    taxPayable: round2(quarters.reduce((s, q) => s + q.payable[head], 0)),
    taxPaid: round2(quarters.reduce((s, q) => s + q.paid.tax[head], 0)),
    interestPayable: round2(quarters.reduce((s, q) => s + q.interest[head], 0)),
    interestPaid: round2(quarters.reduce((s, q) => s + q.paid.interest[head], 0)),
    lateFeePaid: round2(quarters.reduce((s, q) => s + q.paid.lateFee[head], 0)),
  }));

  return {
    composition,
    category,
    categorySet,
    from,
    to,
    due: gstr4DueDate(from),
    sections,
    quarters,
    table5: { outward, rcm, tax, interest },
    rates,
    table8,
    issues: composition ? issuesFor(books, docs, categorySet) : [],
  };
}

/* ------------------------------------------------------------------ JSON -- */

const amt = (n: number) => round2(n);
const heads = (h: TaxHeads) => ({
  iamt: amt(h.igst),
  camt: amt(h.cgst),
  samt: amt(h.sgst),
  csamt: amt(h.cess),
});

/**
 * CMP-08 working file (JSON) for the records — NOT a portal upload.
 *
 * (gst-law) CMP-08 has no offline tool: it is filed online on the GST portal (GST portal FAQ "Filing
 * Form GST CMP-08"), by the 18th of the month after the quarter (Rule 62(1)(i)), with no late fee
 * (interest u/s 50 only). This file holds the Table 3 figures to key in: gstin, ret_period
 * "MMYYYY" of the quarter's last month, txval / iamt / camt / samt / csamt (our own section keys).
 */
export function cmp08Json(books: Books, c: Cmp08): Record<string, unknown> {
  const row = (id: CmpRowId) => c.rows.find((r) => r.id === id)!;
  return {
    gstin: books.data.gstin,
    ret_period: c.quarter.retPeriod,
    version: 'CMP08_1.0',
    sec_dtls: {
      outward_supply: { txval: amt(row('outward').value ?? 0), ...heads(row('outward')) },
      inward_supply_rc: { txval: amt(row('rcm').value ?? 0), ...heads(row('rcm')) },
      tax_payable: { txval: amt(row('payable').value ?? 0), ...heads(row('payable')) },
      interest: heads(row('interest')),
    },
  };
}

function itmsOf(c: CmpDoc) {
  return c.rates.map((r, i) => ({
    num: i + 1,
    itm_det: {
      rt: r.rate,
      txval: amt(Math.abs(r.value)),
      iamt: amt(Math.abs(r.igst)),
      camt: amt(Math.abs(r.cgst)),
      samt: amt(Math.abs(r.sgst)),
      csamt: amt(Math.abs(r.cess)),
    },
  }));
}

function invOf(books: Books, c: CmpDoc) {
  const v = books.voucherById.get(c.doc.voucherId);
  return {
    inum: v?.data.reference || c.doc.number,
    idt: portalDateOf(v?.data.referenceDate || c.doc.date),
    val: amt(Math.abs(c.invoiceValue)),
    pos: stateCodeOf(c.doc.placeOfSupply) || stateCodeOf(books.data.state),
  };
}

/**
 * GSTR-4 (annual) JSON for the returns offline tool.
 *
 * ASSUMED FORMAT: modelled on the GSTR-4 offline-tool sections (b2b with ctin / inv / itms /
 * itm_det, b2bur, imps, cdnr / cdnur with ntty "C"/"D", txos for Table 6 outward, plus our
 * cmp08 summary per quarter for Table 5). fp is "MMYYYY" of the last month of the year. Field
 * names follow the GSTR-1 / old GSTR-4 JSON; check the file against the offline tool before
 * uploading.
 */
export function gstr4Json(books: Books, g: Gstr4): Record<string, unknown> {
  const sec = (id: G4SectionId) => g.sections.find((s) => s.id === id)!.docs;
  const byCtin = (docs: CmpDoc[], note: boolean) => {
    const map = new Map<string, unknown[]>();
    for (const c of docs) {
      const list = map.get(c.doc.gstin) ?? [];
      const inv = invOf(books, c);
      list.push(
        note
          ? {
              ntty: c.sign < 0 ? 'C' : 'D',
              nt_num: inv.inum,
              nt_dt: inv.idt,
              val: inv.val,
              pos: inv.pos,
              rchrg: c.rcm ? 'Y' : 'N',
              itms: itmsOf(c),
            }
          : { ...inv, rchrg: c.rcm ? 'Y' : 'N', inv_typ: 'R', itms: itmsOf(c) },
      );
      map.set(c.doc.gstin, list);
    }
    return [...map].map(([ctin, list]) => (note ? { ctin, nt: list } : { ctin, inv: list }));
  };
  const b2b = byCtin([...sec('4A'), ...sec('4B')], false);
  const b2bur = sec('4C').length
    ? [
        {
          inv: sec('4C').map((c) => ({
            ...invOf(books, c),
            sply_ty: c.doc.intra ? 'INTRA' : 'INTER',
            rchrg: c.rcm ? 'Y' : 'N',
            itms: itmsOf(c),
          })),
        },
      ]
    : [];
  const imps = sec('4D').map((c) => ({
    inum: invOf(books, c).inum,
    idt: invOf(books, c).idt,
    ival: amt(Math.abs(c.invoiceValue)),
    pos: stateCodeOf(books.data.state),
    itms: c.rates.map((r, i) => ({
      num: i + 1,
      rt: r.rate,
      txval: amt(Math.abs(r.value)),
      iamt: amt(Math.abs(r.igst)),
      csamt: amt(Math.abs(r.cess)),
    })),
  }));
  const cdnur = sec('cdnur').map((c) => {
    const inv = invOf(books, c);
    return {
      ntty: c.sign < 0 ? 'C' : 'D',
      nt_num: inv.inum,
      nt_dt: inv.idt,
      val: inv.val,
      sply_ty: c.doc.intra ? 'INTRA' : 'INTER',
      itms: itmsOf(c),
    };
  });
  const out: Record<string, unknown> = {
    gstin: books.data.gstin,
    fp: periodOf(g.to),
    version: 'GSTR4_1.0',
  };
  if (b2b.length) out.b2b = b2b;
  if (b2bur.length) out.b2bur = b2bur;
  if (imps.length) out.imps = imps;
  const cdnr = byCtin(sec('cdnr'), true);
  if (cdnr.length) out.cdnr = cdnr;
  if (cdnur.length) out.cdnur = cdnur;
  out.txos = g.rates
    .filter((r) => r.direction === 'outward')
    .map((r) => ({ rt: r.rate, trnovr: amt(r.value), camt: amt(r.cgst), samt: amt(r.sgst) }));
  out.cmp08 = g.quarters.map((q) => {
    const j = cmp08Json(books, q) as { ret_period: string; sec_dtls: unknown };
    return { ret_period: j.ret_period, ...(j.sec_dtls as object) };
  });
  out.tax_pd = g.table8.map((h) => ({
    head: h.head.toUpperCase(),
    tax_pay: h.taxPayable,
    tax_pd: h.taxPaid,
    intr_pay: h.interestPayable,
    intr_pd: h.interestPaid,
    fee_pd: h.lateFeePaid,
  }));
  return out;
}
