/** A party's very first payment is large and comes soon after the party was created. */
import { day, inr } from '../../format';
import { createdInfo } from '../../history';
import { isParty, ledgerName } from '../../ledgers';
import { countedVouchers, daysBetweenDates, entryOf, istDate, paymentsOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const newPartyLargeFirstPayment: FlagRule = {
  id: 'new-party-large-first-payment',
  title: 'Large first payment to a new party',
  severity: 'warning',
  category: 'parties',
  why: 'New suppliers usually start with small orders. A large first payment soon after the party was created is worth checking against a real bill and delivery.',
  thresholds: [
    {
      key: 'amount',
      label: 'First payment of at least',
      unit: 'rupees',
      default: 100000,
      help: 'Smaller first payments are ignored.',
      min: 1,
    },
    {
      key: 'days',
      label: 'Within this many days of creating the party',
      unit: 'days',
      default: 30,
      help: 'Older parties are ignored.',
      min: 0,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const min = ctx.t('amount');
    const days = ctx.t('days');
    const first = new Map<string, ReturnType<typeof paymentsOf>[number]>();
    for (const p of paymentsOf(ctx, countedVouchers(ctx))) {
      if (!first.has(p.to) && isParty(ctx.books, p.to)) first.set(p.to, p);
    }
    const hits: FlagHit[] = [];
    for (const [party, p] of first) {
      if (p.v.data.date < ctx.from || p.v.data.date > ctx.to || p.amount < min) continue;
      const made = createdInfo(ctx.ds, party);
      if (made.source !== 'history' || !made.at) continue;
      const gap = daysBetweenDates(istDate(made.at), p.v.data.date);
      if (gap < 0 || gap > days) continue;
      const who = entryOf(ctx.ds, p.v.id);
      hits.push({
        key: party,
        sentence: `The first payment to ${ledgerName(ctx.books, party)} was ${inr(p.amount)} on ${day(p.v.data.date)}, ${gap} day${gap === 1 ? '' : 's'} after the party was created.`,
        amount: p.amount,
        date: p.v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [p.v.id, party],
      });
    }
    return hits;
  },
};
