/**
 * Export under LUT / bond (zero-rated supply without payment of IGST, IGST Act s.16 and
 * CGST Rule 96A). The company's LUT / bond (Company Alteration → GST details: number, date,
 * valid from / to) makes exports and supplies to SEZ in that period go out without IGST; an
 * invoice may choose otherwise in Party Details (Ctrl+I → Export Type):
 *
 *   'lut'   without payment of IGST: no GST rows, IGST 0, GSTR-1 Table 6A / SEZ as WOPAY / SEWOP
 *   'igst'  with payment of IGST (refund route): IGST charged as usual, WPAY / SEWP
 *
 * The invoice print carries the Rule 46 endorsement ("SUPPLY MEANT FOR EXPORT UNDER LUT NO. …
 * WITHOUT PAYMENT OF INTEGRATED TAX"). Pure: books in, values out.
 */
import { formatDateLong } from '../format';
import type { Company, CompanyLut, ISODate, Voucher, VoucherBase } from '../types';
import type { Books } from './books';

export type ExportType = NonNullable<NonNullable<Voucher['party']>['exportType']>;
export type ExportKind = 'export' | 'sez';

export const EXPORT_TYPE_LABEL: Record<ExportType, string> = {
  lut: 'Under LUT / Bond',
  igst: 'With payment of IGST',
};

/** Outward documents that can be zero-rated. */
const OUTWARD: ReadonlySet<VoucherBase> = new Set<VoucherBase>(['Sales', 'Credit Note']);

type Party = Voucher['party'];

/**
 * Export (registration Overseas, or a country other than India) or supply to an SEZ
 * (registration SEZ) — the voucher's party details first, then the party ledger.
 */
export function exportKindOf(
  books: Books,
  partyLedgerId: string | null | undefined,
  party?: Party,
): ExportKind | null {
  const l = partyLedgerId ? books.ledgers.get(partyLedgerId)?.data : undefined;
  const regType = party?.gstRegistrationType ?? l?.gstRegistrationType;
  if (regType === 'sez') return 'sez';
  const country = (party?.country || l?.country || 'India').trim().toLowerCase();
  return regType === 'overseas' || (country !== '' && country !== 'india') ? 'export' : null;
}

/**
 * Last day of a LUT / bond: its "valid to", else — as a LUT is furnished in RFD-11 for one financial
 * year (CGST Rule 96A(1)) — 31 March of the year it starts in (or is dated in). (gst-law)
 */
export function lutValidTo(lut: CompanyLut | undefined): ISODate | null {
  if (!lut) return null;
  if (lut.to) return lut.to;
  const start = lut.from || lut.date;
  if (!start) return null;
  const y = Number(start.slice(0, 4)) + (Number(start.slice(5, 7)) >= 4 ? 1 : 0);
  return `${y}-03-31`;
}

/** Is a LUT / bond set and valid on `date`? */
export function lutValidOn(lut: CompanyLut | undefined, date: ISODate): boolean {
  if (!lut?.number?.trim()) return false;
  if (lut.from && date < lut.from) return false;
  const to = lutValidTo(lut);
  if (to && date > to) return false;
  return true;
}

/** Problem with a LUT / bond (validity), or null. */
export function lutProblem(lut: CompanyLut | undefined): string | null {
  if (!lut?.number?.trim()) return null;
  if (lut.from && lut.to && lut.to < lut.from) return 'LUT / Bond: valid to cannot be before valid from';
  return null;
}

/** Warning for an invoice under LUT dated outside the LUT validity (or with no LUT set). */
export function lutWarning(company: Company, date: ISODate): string | null {
  const lut = company.lut;
  if (!lut?.number?.trim())
    return 'No LUT / Bond is set in the company GST details (Alt+K → Alter); export under LUT needs one.';
  if (lutValidOn(lut, date)) return null;
  const period = [lut.from, lutValidTo(lut)].map((d) => (d ? formatDateLong(d) : '…')).join(' to ');
  return `Invoice date ${formatDateLong(date)} is outside the LUT / Bond validity (${period}).`;
}

/** Export type of an invoice: its own choice, else LUT when the company's LUT covers the date. */
export function exportTypeFor(company: Company, party: Party, date: ISODate): ExportType | null {
  const t = party?.exportType;
  if (t === 'lut' || t === 'igst') return t;
  return lutValidOn(company.lut, date) ? 'lut' : null;
}

export interface ExportSupply {
  kind: ExportKind;
  /** null: neither chosen nor covered by a LUT (behaves as before: tax by place of supply). */
  type: ExportType | null;
  /** Chosen on the invoice (Party Details) rather than taken from the company LUT. */
  explicit: boolean;
}

/** The export / SEZ status of an outward invoice (Sales / Credit Note), or null for other supplies. */
export function exportSupplyOf(
  books: Books,
  input: { base: VoucherBase; partyLedgerId?: string | null; party?: Party; date: ISODate },
): ExportSupply | null {
  if (!books.data.features.gst || !OUTWARD.has(input.base)) return null;
  const kind = exportKindOf(books, input.partyLedgerId, input.party);
  if (!kind) return null;
  const type = exportTypeFor(books.data, input.party, input.date);
  const t = input.party?.exportType;
  return { kind, type, explicit: t === 'lut' || t === 'igst' };
}

/** Voucher entry: is this invoice zero-rated under LUT (no GST rows, IGST 0)? */
export function exportUnderLut(
  books: Books,
  base: VoucherBase,
  partyLedgerId: string | null | undefined,
  party: Party,
  date: ISODate,
): boolean {
  return exportSupplyOf(books, { base, partyLedgerId, party, date })?.type === 'lut';
}

/**
 * Rule 46 endorsement printed on the invoice, or null when nothing applies:
 *   "SUPPLY MEANT FOR EXPORT UNDER LUT NO. AD2703260001234 DATED 25-Mar-2026 WITHOUT PAYMENT OF INTEGRATED TAX"
 *   "SUPPLY MEANT FOR SEZ UNIT OR SEZ DEVELOPER FOR AUTHORISED OPERATIONS UNDER LUT NO. … WITHOUT …"
 *   "SUPPLY MEANT FOR EXPORT ON PAYMENT OF INTEGRATED TAX" (chosen with payment of IGST)
 */
export function exportEndorsement(company: Company, supply: ExportSupply | null): string | null {
  if (!supply?.type) return null;
  const who =
    supply.kind === 'sez'
      ? 'SUPPLY MEANT FOR SEZ UNIT OR SEZ DEVELOPER FOR AUTHORISED OPERATIONS'
      : 'SUPPLY MEANT FOR EXPORT';
  if (supply.type === 'igst') return `${who} ON PAYMENT OF INTEGRATED TAX`;
  const no = company.lut?.number?.trim();
  const dated = company.lut?.date || company.lut?.from;
  const under = no
    ? `UNDER LUT NO. ${no}${dated ? ` DATED ${formatDateLong(dated)}` : ''}`
    : 'UNDER BOND OR LETTER OF UNDERTAKING';
  return `${who} ${under} WITHOUT PAYMENT OF INTEGRATED TAX`;
}
