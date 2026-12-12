/** Items sold below what they cost you (average cost on the day of the sale). */
import { day, inr } from '../../format';
import { ledgerName, partyOf, voucherLabel } from '../../ledgers';
import { entryOf, round2 } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const saleBelowCost: FlagRule = {
  id: 'sale-below-cost',
  title: 'Sold below cost',
  severity: 'warning',
  category: 'bills',
  why: 'Selling an item for less than it cost you is a loss on every piece. Fine for old stock you want to clear; otherwise the price may be wrong.',
  thresholds: [
    {
      key: 'percent',
      label: 'Below cost by more than (%)',
      unit: 'percent',
      default: 5,
      help: 'Small differences are ignored.',
      min: 0,
      max: 100,
    },
  ],
  run(ctx) {
    const margin = ctx.t('percent');
    const hits: FlagHit[] = [];
    for (const v of ctx.vouchers) {
      if (ctx.books.baseOf(v) !== 'Sales') continue;
      let loss = 0;
      let worst: { name: string; rate: number; cost: number } | null = null;
      for (const e of v.data.inventoryEntries) {
        if (e.inward || !e.qty) continue;
        const cost = ctx.books.stockBalance(e.stockItemId, v.data.date).rate;
        if (!(cost > 0)) continue;
        const rate = e.amount / e.qty;
        if (rate >= cost * (1 - margin / 100)) continue;
        loss += (cost - rate) * e.qty;
        const name = ctx.books.stockItems.get(e.stockItemId)?.data.name ?? 'an item';
        if (!worst || cost - rate > worst.cost - worst.rate) worst = { name, rate, cost };
      }
      if (!worst) continue;
      const who = entryOf(ctx.ds, v.id);
      const party = partyOf(ctx.books, v);
      hits.push({
        key: v.id,
        sentence: `${voucherLabel(ctx.books, v)} on ${day(v.data.date)}${party ? ` to ${ledgerName(ctx.books, party)}` : ''} sold '${worst.name}' at ${inr(round2(worst.rate))} — it cost ${inr(round2(worst.cost))}. Loss on the bill: about ${inr(round2(loss))}.`,
        amount: round2(loss),
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id],
      });
    }
    return hits;
  },
};
