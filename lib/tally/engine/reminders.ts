/**
 * Reminder letters (TallyPrime: Outstandings → Receivables → Print → Reminder
 * Letter): one letter per party with overdue bills — the company's letterhead,
 * the party's address, the overdue bills (bill no., date, due date, overdue days,
 * pending amount), their total and a polite request to pay.
 *
 * A bill is overdue when its due date (bill date + credit days; without credit
 * days, the ledger's default credit period; else the bill date) is before the
 * "as on" date — the same rule as the Outstandings report.
 */
import { addDays, daysBetween, formatAmount, formatDate, round2 } from '../format';
import type { Company, ISODate } from '../types';
import { pendingBills } from './bills';
import type { Books } from './books';

export interface OverdueBill {
  name: string;
  date: ISODate;
  dueDate: ISODate;
  overdueDays: number;
  /** Pending amount (positive = the party owes it). */
  amount: number;
}

export interface ReminderLetter {
  ledgerId: string;
  /** Name the letter is addressed to (mailing name, else ledger name). */
  partyName: string;
  addressLines: string[];
  email?: string;
  phone?: string;
  asOf: ISODate;
  bills: OverdueBill[];
  total: number;
}

/** Overdue Dr bills of a bill-wise party as on `asOf`, oldest first. */
export function overdueBills(books: Books, ledgerId: string, asOf: ISODate): OverdueBill[] {
  const l = books.ledgers.get(ledgerId);
  if (!l) return [];
  const out: OverdueBill[] = [];
  for (const b of pendingBills(books, ledgerId, asOf)) {
    if (b.amount <= 0) continue;
    const due = b.dueDate ?? (l.data.creditPeriodDays ? addDays(b.date, l.data.creditPeriodDays) : b.date);
    const days = daysBetween(due, asOf);
    if (days <= 0) continue;
    out.push({ name: b.name, date: b.date, dueDate: due, overdueDays: days, amount: b.amount });
  }
  return out;
}

/** Sundry Debtors (bill-wise) with overdue bills as on `asOf`: id, name, total, count. */
export function reminderParties(
  books: Books,
  asOf: ISODate,
): { ledgerId: string; name: string; total: number; count: number }[] {
  const g = books.groupByName('Sundry Debtors');
  if (!g) return [];
  const out: { ledgerId: string; name: string; total: number; count: number }[] = [];
  for (const id of books.ledgersUnder(g.id)) {
    const l = books.ledgers.get(id);
    if (!l?.data.billWise) continue;
    const bills = overdueBills(books, id, asOf);
    if (!bills.length) continue;
    out.push({
      ledgerId: id,
      name: l.data.name,
      total: round2(bills.reduce((s, b) => s + b.amount, 0)),
      count: bills.length,
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** The reminder letter of one party, or null when it has nothing overdue. */
export function reminderLetter(books: Books, ledgerId: string, asOf: ISODate): ReminderLetter | null {
  const l = books.ledgers.get(ledgerId)?.data;
  if (!l) return null;
  const bills = overdueBills(books, ledgerId, asOf);
  if (!bills.length) return null;
  const place = [l.state, l.pincode].filter((x) => x?.trim()).join(' - ');
  return {
    ledgerId,
    partyName: l.mailingName?.trim() || l.name,
    addressLines: [...(l.address ?? '').split('\n').map((x) => x.trim()), place].filter(Boolean),
    email: l.email || undefined,
    phone: l.phone || undefined,
    asOf,
    bills,
    total: round2(bills.reduce((s, b) => s + b.amount, 0)),
  };
}

/** Letters for these parties (or every party with overdue bills), skipping those with none. */
export function reminderLetters(
  books: Books,
  asOf: ISODate,
  ledgerIds?: readonly string[],
): ReminderLetter[] {
  const ids = ledgerIds ?? reminderParties(books, asOf).map((p) => p.ledgerId);
  const out: ReminderLetter[] = [];
  for (const id of ids) {
    const r = reminderLetter(books, id, asOf);
    if (r) out.push(r);
  }
  return out;
}

export interface ReminderText {
  subject: string;
  salutation: string;
  opening: string;
  closing: string[];
  signOff: string[];
}

/** The letter's wording (shared by the preview, the PDF and the share text). */
export function reminderText(company: Company, r: ReminderLetter, currency = 'Rs.'): ReminderText {
  const name = company.mailingName || company.name;
  return {
    subject: `Reminder: payment overdue as on ${formatDate(r.asOf)}`,
    salutation: 'Dear Sir / Madam,',
    opening:
      `This is a gentle reminder that the following bill${r.bills.length > 1 ? 's are' : ' is'} ` +
      `overdue in your account with us. The total amount overdue as on ${formatDate(r.asOf)} is ` +
      `${currency} ${formatAmount(r.total)}.`,
    closing: [
      'We request you to kindly arrange the payment at the earliest. If you have already paid, ' +
        'please ignore this letter and send us the payment details so that we can update our records.',
      'Thank you for your business.',
    ],
    signOff: ['Yours faithfully,', `For ${name}`, '', 'Authorised Signatory'],
  };
}

/** Plain-text version (e-mail / WhatsApp body). */
export function reminderPlainText(company: Company, r: ReminderLetter): string {
  const t = reminderText(company, r);
  const lines = [
    t.subject,
    '',
    r.partyName,
    ...r.addressLines,
    '',
    t.salutation,
    '',
    t.opening,
    '',
    ...r.bills.map(
      (b) =>
        `${b.name}  dated ${formatDate(b.date)}  due ${formatDate(b.dueDate)}  ` +
        `(${b.overdueDays} days)  Rs. ${formatAmount(b.amount)}`,
    ),
    `Total: Rs. ${formatAmount(r.total)}`,
    '',
    ...t.closing,
    '',
    ...t.signOff.filter(Boolean),
  ];
  return lines.join('\n');
}
