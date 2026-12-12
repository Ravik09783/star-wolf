/**
 * The shared plain-language sentence builder. Every page, flag and summary describes entries with these
 * functions, so the same entry always reads the same way:
 *
 *   voucherSentence → "Paid ₹25,000 to Shah Fabrics from HDFC Bank (against bill SF/2291)"
 *   enteredBy       → "entered by Ramesh on 3 Dec 2026, 6:42 pm"
 *   fullSentence    → "3 Dec 2026 — Paid ₹25,000 to … — entered by Ramesh on 3 Dec 2026, 6:42 pm"
 */
import type { TallyRecord } from '@/lib/tally/types';
import { personName } from './dataset';
import { dateTime, day, inr, list, plural } from './format';
import { createdInfo, lastChange } from './history';
import { classify, ledgerName, partyOf, voucherLabel } from './ledgers';
import type { Dataset } from './types';

type V = TallyRecord<'voucher'>;

/** Bill references of a voucher's party lines: "against bill SF/2291", "as an advance", "on account". */
export function billRefText(ds: Dataset, v: V): string {
  const c = classify(ds.books);
  const agst: string[] = [];
  const fresh: string[] = [];
  let advance = false;
  let onAccount = false;
  for (const e of v.data.ledgerEntries) {
    if (!c.customers.has(e.ledgerId) && !c.suppliers.has(e.ledgerId)) continue;
    for (const a of e.billAllocations ?? []) {
      if (a.type === 'agst') agst.push(a.name);
      else if (a.type === 'new') fresh.push(a.name);
      else if (a.type === 'advance') advance = true;
      else if (a.type === 'on-account') onAccount = true;
    }
  }
  if (agst.length)
    return `against bill${agst.length > 1 ? 's' : ''} ${list(agst.slice(0, 3))}${agst.length > 3 ? ` and ${agst.length - 3} more` : ''}`;
  if (advance) return 'as an advance';
  if (onAccount) return 'on account (not linked to a bill)';
  return fresh.length && v.data.reference ? `their bill ${v.data.reference}` : '';
}

/** One sentence saying what an entry did (no date, no person). */
export function voucherSentence(ds: Dataset, v: V): string {
  const b = ds.books;
  const c = classify(b);
  const base = b.baseOf(v);
  const amount = b.voucherAmount(v);
  const party = partyOf(b, v);
  const partyName = party ? ledgerName(b, party) : '';
  const moneyOut = v.data.ledgerEntries.filter((e) => c.money.has(e.ledgerId) && e.amount < 0);
  const moneyIn = v.data.ledgerEntries.filter((e) => c.money.has(e.ledgerId) && e.amount > 0);
  const ref = billRefText(ds, v);
  const refPart = ref ? ` (${ref})` : '';
  const others = (sign: 1 | -1) =>
    v.data.ledgerEntries
      .filter((e) => !c.money.has(e.ledgerId) && Math.sign(e.amount) === sign)
      .sort((x, y) => Math.abs(y.amount) - Math.abs(x.amount));
  const cancelled = v.data.isCancelled ? ' — CANCELLED' : '';
  const items = v.data.inventoryEntries.length;
  const itemsPart = items ? `, ${plural(items, 'item line')}` : '';

  switch (base) {
    case 'Payment': {
      const from = moneyOut[0] ? ledgerName(b, moneyOut[0].ledgerId) : 'cash/bank';
      const to = partyName || (others(1)[0] ? ledgerName(b, others(1)[0]!.ledgerId) : 'someone');
      return `Paid ${inr(amount)} to ${to} from ${from}${refPart}${cancelled}`;
    }
    case 'Receipt': {
      const into = moneyIn[0] ? ledgerName(b, moneyIn[0].ledgerId) : 'cash/bank';
      const from = partyName || (others(-1)[0] ? ledgerName(b, others(-1)[0]!.ledgerId) : 'someone');
      return `Received ${inr(amount)} from ${from} into ${into}${refPart}${cancelled}`;
    }
    case 'Contra': {
      const out = moneyOut[0]?.ledgerId;
      const inn = moneyIn[0]?.ledgerId;
      if (out && inn && c.cash.has(out) && c.bank.has(inn))
        return `Deposited ${inr(amount)} cash into ${ledgerName(b, inn)}${cancelled}`;
      if (out && inn && c.bank.has(out) && c.cash.has(inn))
        return `Withdrew ${inr(amount)} cash from ${ledgerName(b, out)}${cancelled}`;
      return `Moved ${inr(amount)} from ${ledgerName(b, out) || 'one account'} to ${ledgerName(b, inn) || 'another'}${cancelled}`;
    }
    case 'Sales': {
      const paidCash = moneyIn.length && !party ? ' (paid on the spot)' : '';
      return `Sold goods worth ${inr(amount)} to ${partyName || (moneyIn[0] ? 'a cash customer' : 'a customer')} (bill ${v.data.number}${itemsPart})${paidCash}${cancelled}`;
    }
    case 'Purchase':
      return `Bought goods worth ${inr(amount)} from ${partyName || 'a supplier'}${v.data.reference ? ` (their bill ${v.data.reference})` : ''}${itemsPart ? ` —${itemsPart.slice(1)}` : ''}${cancelled}`;
    case 'Credit Note':
      return `Gave ${partyName || 'a customer'} a credit of ${inr(amount)} (goods returned or price corrected; credit note ${v.data.number})${cancelled}`;
    case 'Debit Note':
      return `Reduced what you owe ${partyName || 'a supplier'} by ${inr(amount)} (goods sent back or price corrected; debit note ${v.data.number})${cancelled}`;
    case 'Journal':
    case 'Reversing Journal': {
      const dr = others(1)[0];
      const cr = others(-1)[0];
      const drName = dr ? ledgerName(b, dr.ledgerId) : moneyIn[0] ? ledgerName(b, moneyIn[0].ledgerId) : '';
      const crName = cr ? ledgerName(b, cr.ledgerId) : moneyOut[0] ? ledgerName(b, moneyOut[0].ledgerId) : '';
      return `Adjustment of ${inr(amount)}: moved from '${crName || '?'}' to '${drName || '?'}' (journal ${v.data.number})${cancelled}`;
    }
    case 'Payroll':
      return `Salary entry of ${inr(amount)}${v.data.payroll ? '' : ''} (payroll ${v.data.number})${cancelled}`;
    case 'Physical Stock':
      return `Counted the stock of ${plural(items, 'item')} (stock count ${v.data.number})${cancelled}`;
    case 'Stock Journal':
    case 'Manufacturing Journal':
      return `${base === 'Manufacturing Journal' ? 'Made goods' : 'Moved or converted stock'}: ${plural(items, 'item line')} worth ${inr(amount)}${cancelled}`;
    default:
      return `${voucherLabel(b, v)}${amount ? ` for ${inr(amount)}` : ''}${partyName ? ` — ${partyName}` : ''}${cancelled}`;
  }
}

/** "entered by Ramesh on 3 Dec 2026, 6:42 pm" (+ "; changed by Priya on …" when altered later). */
export function enteredBy(ds: Dataset, recordId: string): string {
  const made = createdInfo(ds, recordId);
  const last = lastChange(ds, recordId);
  const parts: string[] = [];
  if (made.source !== 'none') parts.push(`entered by ${personName(ds, made.by)} on ${dateTime(made.at)}`);
  else {
    const m = ds.meta.get(recordId);
    if (m) parts.push(`last saved by ${personName(ds, m.updatedBy)} on ${dateTime(m.updatedAt)}`);
  }
  if (last && last.op !== 'create' && made.source !== 'none')
    parts.push(
      `${last.op === 'delete' ? 'deleted' : 'last changed'} by ${personName(ds, last.changedBy)} on ${dateTime(last.changedAt)}`,
    );
  return parts.join('; ');
}

/** "3 Dec 2026 — Paid ₹25,000 to … — entered by Ramesh on …" */
export function fullSentence(ds: Dataset, v: V): string {
  const who = enteredBy(ds, v.id);
  return `${day(v.data.date)} — ${voucherSentence(ds, v)}${who ? ` — ${who}` : ''}`;
}
