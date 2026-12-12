/** Bank entries not matched with the bank statement (no bank date) for more than N days. */
import { addDays } from '@/lib/tally/format';
import { day, inr, plural } from '../../format';
import { classify, ledgerName } from '../../ledgers';
import { round2 } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const bankUnreconciled: FlagRule = {
  id: 'bank-unreconciled',
  title: 'Bank not matched with the statement',
  severity: 'warning',
  category: 'bank',
  why: 'Matching the books with the bank statement (reconciliation) is how you catch bounced cheques, bank charges and entries that never really happened. Old unmatched entries mean nobody is checking.',
  thresholds: [
    {
      key: 'days',
      label: 'Unmatched for more than (days)',
      unit: 'days',
      default: 30,
      help: 'Newer entries are still expected to clear.',
      min: 0,
    },
  ],
  run(ctx) {
    const days = ctx.t('days');
    const cutoff = addDays(ctx.to, -days);
    const c = classify(ctx.books);
    const stats = new Map<
      string,
      { count: number; amount: number; oldest: string; ids: string[]; last: string | null }
    >();
    for (const v of ctx.books.vouchers) {
      if (!ctx.books.postsToAccounts(v)) continue;
      for (const e of v.data.ledgerEntries) {
        if (!c.bank.has(e.ledgerId) || !e.amount) continue;
        const s = stats.get(e.ledgerId) ?? { count: 0, amount: 0, oldest: '', ids: [], last: null };
        if (e.bankDate) {
          if (!s.last || e.bankDate > s.last) s.last = e.bankDate;
        } else if (v.data.date <= cutoff) {
          s.count++;
          s.amount += Math.abs(e.amount);
          if (!s.oldest || v.data.date < s.oldest) s.oldest = v.data.date;
          if (s.ids.length < 20) s.ids.push(v.id);
        }
        stats.set(e.ledgerId, s);
      }
    }
    const hits: FlagHit[] = [];
    for (const [id, s] of stats) {
      if (!s.count) continue;
      hits.push({
        key: id,
        sentence: `${plural(s.count, 'entry', 'entries')} in ${ledgerName(ctx.books, id)} (${inr(round2(s.amount))}) are not matched with the bank statement; the oldest is from ${day(s.oldest)}. ${s.last ? `Last matched entry cleared on ${day(s.last)}.` : 'No entry has ever been matched.'}`,
        amount: round2(s.amount),
        date: s.oldest,
        recordIds: [id, ...s.ids],
        fingerprint: `${s.count}:${Math.round(s.amount)}`,
      });
    }
    return hits;
  },
};
