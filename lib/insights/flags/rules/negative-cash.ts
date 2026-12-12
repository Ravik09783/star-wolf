/** A cash ledger below zero at the end of a day — impossible in real life, so an entry is wrong or missing. */
import { addDays } from '@/lib/tally/format';
import { day, inr } from '../../format';
import { classify, ledgerName } from '../../ledgers';
import type { FlagHit, FlagRule } from '../types';

export const negativeCash: FlagRule = {
  id: 'negative-cash',
  title: 'Cash below zero',
  severity: 'critical',
  category: 'cash',
  why: 'You cannot spend cash you do not have. A negative cash balance means a receipt was not entered, a payment was entered twice, or cash was paid from somewhere the books do not show.',
  thresholds: [],
  run(ctx) {
    const c = classify(ctx.books);
    const hits: FlagHit[] = [];
    for (const id of c.cash) {
      let bal = ctx.books.ledgerBalance(id, addDays(ctx.from, -1));
      let worst = bal < 0 ? { bal, date: ctx.from } : null;
      const posts = ctx.books.ledgerPostings(id, ctx.from, ctx.to);
      for (let i = 0; i < posts.length; i++) {
        bal += posts[i]!.amount;
        const next = posts[i + 1];
        if (next && next.date === posts[i]!.date) continue;
        if (bal < -0.005 && (!worst || bal < worst.bal)) worst = { bal, date: posts[i]!.date };
      }
      if (!worst || worst.bal >= -0.005) continue;
      hits.push({
        key: id,
        sentence: `${ledgerName(ctx.books, id)} went down to ${inr(worst.bal)} on ${day(worst.date)}.`,
        amount: Math.abs(worst.bal),
        date: worst.date,
        recordIds: [id],
        fingerprint: `${worst.date}:${Math.round(worst.bal)}`,
      });
    }
    return hits;
  },
};
