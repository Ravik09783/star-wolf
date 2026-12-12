/** Entries posted to a Suspense account (a parking place for amounts nobody could explain). */
import { day, inr } from '../../format';
import { classify, ledgerName, voucherLabel } from '../../ledgers';
import { entryOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const suspenseUsage: FlagRule = {
  id: 'suspense-usage',
  title: 'Amount parked in Suspense',
  severity: 'warning',
  category: 'bills',
  why: 'A Suspense account holds money nobody has explained yet. It should be cleared quickly; amounts left there can hide errors or missing money.',
  thresholds: [],
  run(ctx) {
    const c = classify(ctx.books);
    if (!c.suspense.size) return [];
    const hits: FlagHit[] = [];
    for (const v of ctx.vouchers) {
      const lines = v.data.ledgerEntries.filter((e) => c.suspense.has(e.ledgerId) && e.amount);
      if (!lines.length) continue;
      const amount = lines.reduce((s, e) => s + Math.abs(e.amount), 0);
      const who = entryOf(ctx.ds, v.id);
      hits.push({
        key: v.id,
        sentence: `${voucherLabel(ctx.books, v)} on ${day(v.data.date)} put ${inr(amount)} in '${ledgerName(ctx.books, lines[0]!.ledgerId)}' (balance now ${inr(Math.abs(ctx.books.ledgerBalance(lines[0]!.ledgerId, ctx.to)))}).`,
        amount,
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id, lines[0]!.ledgerId],
      });
    }
    return hits;
  },
};
