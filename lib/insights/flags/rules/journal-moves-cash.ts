/** Journal entries that move cash or bank balances (money should move only through payments, receipts, contras). */
import { day, inr } from '../../format';
import { classify, ledgerName, voucherLabel } from '../../ledgers';
import { entryOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const journalMovesCash: FlagRule = {
  id: 'journal-moves-cash',
  title: 'Adjustment entry moved cash or bank',
  severity: 'warning',
  category: 'cash',
  why: 'Journal entries are for adjustments, not for money. A journal that changes a cash or bank balance skips the usual payment and receipt trail, so the money movement is easy to miss.',
  thresholds: [],
  run(ctx) {
    const c = classify(ctx.books);
    const hits: FlagHit[] = [];
    for (const v of ctx.vouchers) {
      const base = ctx.books.baseOf(v);
      if (base !== 'Journal' && base !== 'Reversing Journal') continue;
      const lines = v.data.ledgerEntries.filter((e) => c.money.has(e.ledgerId) && e.amount !== 0);
      if (!lines.length) continue;
      const amount = lines.reduce((s, e) => s + Math.abs(e.amount), 0);
      const who = entryOf(ctx.ds, v.id);
      hits.push({
        key: v.id,
        sentence: `${voucherLabel(ctx.books, v)} on ${day(v.data.date)} changed ${[...new Set(lines.map((e) => ledgerName(ctx.books, e.ledgerId)))].join(' and ')} by ${inr(amount)}.`,
        amount,
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id],
      });
    }
    return hits;
  },
};
