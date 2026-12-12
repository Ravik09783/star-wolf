/** Money received or paid "on account" (not against a bill) that is still not matched to a bill. */
import { billMovements, onAccountTotal } from '@/lib/tally/engine/bills';
import { addDays } from '@/lib/tally/format';
import { day, inr } from '../../format';
import { classify, ledgerName } from '../../ledgers';
import type { FlagHit, FlagRule } from '../types';

export const unadjustedOnAccount: FlagRule = {
  id: 'unadjusted-on-account',
  title: 'Money not matched to any bill',
  severity: 'info',
  category: 'parties',
  why: 'Money received or paid without linking it to a bill makes it hard to see which bills are really pending. Left for long, it hides who owes what.',
  thresholds: [
    {
      key: 'days',
      label: 'Older than (days)',
      unit: 'days',
      default: 30,
      help: 'Newer unmatched money is ignored.',
      min: 0,
    },
  ],
  run(ctx) {
    const days = ctx.t('days');
    const c = classify(ctx.books);
    const cutoff = addDays(ctx.to, -days);
    const hits: FlagHit[] = [];
    for (const id of [...c.customers, ...c.suppliers]) {
      const total = onAccountTotal(ctx.books, id, ctx.to);
      if (Math.abs(total) < 1) continue;
      const moves = billMovements(ctx.books, id).filter((m) => m.type === 'on-account' && m.date <= ctx.to);
      const oldest = moves[0];
      if (!oldest || oldest.date > cutoff) continue;
      const customer = c.customers.has(id);
      hits.push({
        key: id,
        sentence: `${inr(Math.abs(total))} ${customer ? (total < 0 ? 'received from' : 'given to') : total > 0 ? 'paid to' : 'received from'} ${ledgerName(ctx.books, id)} is not matched to any bill (oldest from ${day(oldest.date)}).`,
        amount: Math.abs(total),
        date: oldest.date,
        recordIds: [
          id,
          ...moves
            .map((m) => m.voucherId)
            .filter((x): x is string => Boolean(x))
            .slice(0, 10),
        ],
        fingerprint: `${Math.round(total)}:${moves.length}`,
      });
    }
    return hits;
  },
};
