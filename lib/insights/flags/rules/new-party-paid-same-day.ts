/** A payment to a party that was created the same day (or a day before). */
import { dateTime, day, inr } from '../../format';
import { createdInfo } from '../../history';
import { isParty, ledgerName } from '../../ledgers';
import { daysBetweenDates, entryOf, istDate, paymentsOf, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const newPartyPaidSameDay: FlagRule = {
  id: 'new-party-paid-same-day',
  title: 'New party paid at once',
  severity: 'warning',
  category: 'parties',
  why: 'A supplier created and paid on the same day skips the usual checks. It is the classic pattern of a made-up supplier — check that the party is real and the goods arrived.',
  thresholds: [
    {
      key: 'days',
      label: 'Paid within this many days of being created',
      unit: 'days',
      default: 1,
      help: '0 = only the same day.',
      min: 0,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const days = ctx.t('days');
    const hits: FlagHit[] = [];
    for (const p of paymentsOf(ctx, ctx.vouchers)) {
      if (!isParty(ctx.books, p.to)) continue;
      const made = createdInfo(ctx.ds, p.to);
      if (made.source !== 'history' || !made.at) continue;
      const paidOn = entryOf(ctx.ds, p.v.id).at;
      const gap = daysBetweenDates(istDate(made.at), paidOn ? istDate(paidOn) : p.v.data.date);
      if (gap < 0 || gap > days) continue;
      hits.push({
        key: p.v.id,
        sentence: `${inr(p.amount)} paid to ${ledgerName(ctx.books, p.to)} on ${day(p.v.data.date)}; the party was created by ${who(ctx.ds, made.by)} on ${dateTime(made.at)}.`,
        amount: p.amount,
        date: p.v.data.date,
        at: paidOn,
        personId: entryOf(ctx.ds, p.v.id).by,
        recordIds: [p.v.id, p.to],
      });
    }
    return hits;
  },
};
