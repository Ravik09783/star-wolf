/**
 * Payments or bills split into smaller parts on one day, each under a legal limit, together above it:
 *   · cash payments each ≤ ₹10,000 to one party in a day (Income-tax Act, 1961 s.40A(3) counts the DAY's
 *     total per person, so splitting does not help — and suggests the limit was being dodged);
 *   · bills each under the e-way bill limit (₹50,000 consignment value, CGST Rules 2017 rule 138) to one
 *     party on one day.
 */
import { day, inr, plural } from '../../format';
import { ledgerName, partyOf } from '../../ledgers';
import { entryOf, groupBy, paymentsOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const splitUnderLimit: FlagRule = {
  id: 'split-under-limit',
  title: 'Split to stay under a limit',
  severity: 'warning',
  category: 'cash',
  why: 'Several small cash payments or bills to the same party on the same day, each just under a legal limit, look like the limit is being avoided. The law adds them up anyway.',
  law: 'Income-tax Act, 1961 s.40A(3) (₹10,000 a day in cash); e-way bill limit, CGST Rules, 2017 rule 138.',
  thresholds: [
    {
      key: 'cashLimit',
      label: 'Cash limit per person per day',
      unit: 'rupees',
      default: 10000,
      help: 'The legal limit is ₹10,000.',
      min: 1,
    },
  ],
  run(ctx) {
    const cashLimit = ctx.t('cashLimit');
    const ewb = ctx.books.company.data.ewayBillThreshold ?? 50000;
    const hits: FlagHit[] = [];
    const cash = paymentsOf(ctx, ctx.vouchers).filter((p) => p.cash && p.amount <= cashLimit);
    for (const [key, list] of groupBy(cash, (p) => `${p.to}:${p.v.data.date}`)) {
      const total = list.reduce((s, p) => s + p.amount, 0);
      if (list.length < 2 || total <= cashLimit) continue;
      const who = entryOf(ctx.ds, list[0]!.v.id);
      hits.push({
        key: `cash:${key}`,
        sentence: `${plural(list.length, 'cash payment')} to ${ledgerName(ctx.books, list[0]!.to)} on ${day(list[0]!.v.data.date)}, each under ${inr(cashLimit)} but ${inr(total)} together.`,
        amount: total,
        date: list[0]!.v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: list.map((p) => p.v.id),
      });
    }
    const bills = ctx.vouchers
      .filter((v) => {
        const base = ctx.books.baseOf(v);
        return (base === 'Sales' || base === 'Purchase') && v.data.inventoryEntries.length > 0;
      })
      .map((v) => ({ v, party: partyOf(ctx.books, v), amount: ctx.books.voucherAmount(v) }))
      .filter((b) => b.party && b.amount < ewb);
    for (const [key, list] of groupBy(bills, (b) => `${b.party}:${b.v.data.date}:${ctx.books.baseOf(b.v)}`)) {
      const total = list.reduce((s, b) => s + b.amount, 0);
      if (list.length < 2 || total < ewb) continue;
      const who = entryOf(ctx.ds, list[0]!.v.id);
      hits.push({
        key: `bill:${key}`,
        sentence: `${plural(list.length, 'bill')} for ${ledgerName(ctx.books, list[0]!.party)} on ${day(list[0]!.v.data.date)}, each under the ${inr(ewb)} e-way bill limit but ${inr(total)} together.`,
        amount: total,
        date: list[0]!.v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: list.map((b) => b.v.id),
      });
    }
    return hits;
  },
};
