/** The same amount paid to the same party twice within a few days. */
import { day, inr } from '../../format';
import { ledgerName } from '../../ledgers';
import { daysBetweenDates, entryOf, groupBy, paymentsOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const duplicatePayment: FlagRule = {
  id: 'duplicate-payment',
  title: 'Same payment made twice',
  severity: 'warning',
  category: 'cash',
  why: 'Paying the same party the same amount twice in a few days is a common way money leaks — by mistake, or on purpose. Check there were two bills.',
  thresholds: [
    {
      key: 'days',
      label: 'Within this many days',
      unit: 'days',
      default: 7,
      help: 'Two equal payments closer than this are listed.',
      min: 0,
    },
  ],
  run(ctx) {
    const days = ctx.t('days');
    const from = ctx.from;
    // Payments shortly before the period can pair with ones inside it.
    const all = paymentsOf(
      ctx,
      ctx.books.vouchers.filter(
        (v) =>
          ctx.books.postsToAccounts(v) &&
          v.data.date <= ctx.to &&
          daysBetweenDates(v.data.date, from) <= days,
      ),
    );
    const hits: FlagHit[] = [];
    for (const list of groupBy(all, (p) => `${p.to}:${Math.round(p.amount * 100)}`).values()) {
      if (list.length < 2) continue;
      for (let i = 1; i < list.length; i++) {
        const a = list[i - 1]!;
        const b = list[i]!;
        if (b.v.data.date < from || daysBetweenDates(a.v.data.date, b.v.data.date) > days) continue;
        const who = entryOf(ctx.ds, b.v.id);
        hits.push({
          key: `${a.v.id}:${b.v.id}`,
          sentence: `${inr(b.amount)} was paid to ${ledgerName(ctx.books, b.to)} on ${day(a.v.data.date)} and again on ${day(b.v.data.date)}.`,
          amount: b.amount,
          date: b.v.data.date,
          at: who.at,
          personId: who.by,
          recordIds: [b.v.id, a.v.id],
        });
      }
    }
    return hits;
  },
};
