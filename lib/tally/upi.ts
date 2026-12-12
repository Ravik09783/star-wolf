/**
 * UPI payment request on sales invoices (TallyPrime 4+ "Payment QR code"): the company's
 * UPI ID (VPA) and payee name (Company Alteration → Payment Details) become a
 *
 *   upi://pay?pa=<vpa>&pn=<payee>&am=<amount, 2 dp>&cu=INR&tn=<invoice no.>
 *
 * link, printed as a QR code (lib/tally/export/qr.ts) with "Scan to pay Rs. <amount> via
 * any UPI app" under it. Pure: no DOM, no store.
 */
import { formatAmount, round2 } from './format';
import type { Company } from './types';

/** name@handle, e.g. starwolf.garments@okhdfcbank. */
const VPA_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,64}$/;

export function isValidVpa(vpa: string | null | undefined): boolean {
  return VPA_RE.test((vpa ?? '').trim());
}

/** Message for an invalid UPI ID (blank is allowed: no QR). */
export function vpaProblem(vpa: string | null | undefined): string | null {
  const v = (vpa ?? '').trim();
  if (!v) return null;
  if (!v.includes('@')) return 'UPI ID must be name@bank, e.g. starwolf@okhdfcbank';
  return isValidVpa(v) ? null : 'Invalid UPI ID (e.g. starwolf@okhdfcbank)';
}

/** RFC 3986 component encoding (also ! ' ( ) *); spaces as %20, never "+". */
function enc(s: string): string {
  return encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

/** The UPI deep link. The VPA keeps its "@" (as UPI apps print it); everything else is URL-encoded. */
export function upiUri(input: { vpa: string; payee: string; amount: number; note?: string }): string {
  const parts = [
    `pa=${enc(input.vpa.trim()).replace(/%40/g, '@')}`,
    `pn=${enc(input.payee.trim())}`,
    `am=${round2(input.amount).toFixed(2)}`,
    'cu=INR',
  ];
  const note = (input.note ?? '').trim();
  if (note) parts.push(`tn=${enc(note)}`);
  return `upi://pay?${parts.join('&')}`;
}

export interface UpiPayment {
  uri: string;
  vpa: string;
  payee: string;
  amount: number;
  /** "Scan to pay Rs. 1,180.00 via any UPI app". */
  text: string;
}

/** Payee name: the one set with the UPI ID, else the mailing name. */
export function upiPayee(company: Company): string {
  return (company.upi?.payee || company.mailingName || company.name || '').trim();
}

/** The payment request for an amount, or null without a valid UPI ID or a positive amount. */
export function upiPayment(company: Company, amount: number, note: string): UpiPayment | null {
  const vpa = (company.upi?.vpa ?? '').trim();
  const am = round2(amount);
  if (!isValidVpa(vpa) || !(am > 0)) return null;
  const payee = upiPayee(company);
  return {
    uri: upiUri({ vpa, payee, amount: am, note }),
    vpa,
    payee,
    amount: am,
    text: `Scan to pay Rs. ${formatAmount(am)} via any UPI app`,
  };
}
