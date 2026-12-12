/**
 * Cash paid to one person above ₹10,000 in a day.
 *
 * Income-tax Act, 1961 s.40A(3) (carried into the Income-tax Act, 2025 from 1-Apr-2026): an expense paid
 * otherwise than by account-payee cheque / bank transfer / electronic mode, when the payments to one person
 * in a day exceed ₹10,000 (₹35,000 for hiring goods carriages), is NOT allowed as a deduction — the
 * business pays income tax on it as if it were profit.
 */
import { inr, day } from '../../format';
import { ledgerName } from '../../ledgers';
import { cashLines, counterpartyOf, entryOf, groupBy } from '../helpers';
import type { FlagRule } from '../types';

export const cashPaymentLimit: FlagRule = {
  id: 'cash-payment-limit',
  title: 'Cash payment above the legal limit',
  severity: 'warning',
  category: 'cash',
  why: 'Paying one person more than ₹10,000 in cash in a day means the income-tax department will not accept it as a business expense, so you pay extra tax on it.',
  law: 'Income-tax Act, 1961 s.40A(3) (₹35,000 for transporters); same rule in the Income-tax Act, 2025.',
  thresholds: [
    {
      key: 'amount',
      label: 'Cash paid to one person in a day above',
      unit: 'rupees',
      default: 10000,
      help: 'The legal limit is ₹10,000 (₹35,000 for transporters).',
    },
  ],
  run(ctx) {
    const limit = ctx.t('amount');
    const rows: { v: (typeof ctx.vouchers)[number]; party: string; cash: number }[] = [];
    for (const v of ctx.vouchers) {
      const out = cashLines(ctx, v)
        .filter((l) => l.amount < 0)
        .reduce((s, l) => s - l.amount, 0);
      if (out <= 0) continue;
      const party = counterpartyOf(ctx, v);
      if (!party) continue;
      // Cash moved into the company's own bank (a contra) is not a payment to a person.
      if (ctx.books.baseOf(v) === 'Contra') continue;
      rows.push({ v, party, cash: out });
    }
    const hits = [];
    for (const [key, list] of groupBy(rows, (r) => `${r.party}:${r.v.data.date}`)) {
      const total = list.reduce((s, r) => s + r.cash, 0);
      if (total <= limit) continue;
      const first = list[0]!;
      const who = entryOf(ctx.ds, first.v.id);
      hits.push({
        key,
        sentence: `${inr(total)} paid in cash to ${ledgerName(ctx.books, first.party)} on ${day(first.v.data.date)}${list.length > 1 ? ` in ${list.length} payments` : ''}.`,
        amount: total,
        date: first.v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: list.map((r) => r.v.id),
      });
    }
    return hits;
  },
};
