/** Sales bills with a big discount on an item, or a discount line that is a big share of the bill. */
import { day, inr, pct } from '../../format';
import { classify, ledgerName, partyOf, voucherLabel } from '../../ledgers';
import { entryOf, round2 } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const largeDiscount: FlagRule = {
  id: 'large-discount',
  title: 'Large discount',
  severity: 'warning',
  category: 'bills',
  why: 'A big discount is money given away. It is normal for clearance or a big order; otherwise it is a common way to favour a customer at your cost.',
  thresholds: [
    {
      key: 'percent',
      label: 'Discount of at least (%)',
      unit: 'percent',
      default: 15,
      help: 'Smaller discounts are ignored.',
      min: 0,
      max: 100,
    },
  ],
  run(ctx) {
    const limit = ctx.t('percent');
    const c = classify(ctx.books);
    const hits: FlagHit[] = [];
    for (const v of ctx.vouchers) {
      if (ctx.books.baseOf(v) !== 'Sales') continue;
      let worst = 0;
      let given = 0;
      for (const e of v.data.inventoryEntries) {
        const d = e.discountPct ?? 0;
        if (d >= limit) {
          worst = Math.max(worst, d);
          given += e.qty * e.rate * (d / 100);
        }
      }
      const total = ctx.books.voucherAmount(v);
      const discLine = v.data.ledgerEntries
        .filter((e) => c.discount.has(e.ledgerId) && e.amount > 0)
        .reduce((s, e) => s + e.amount, 0);
      if (discLine > 0) {
        const share = (discLine / (total + discLine)) * 100;
        if (share >= limit) {
          worst = Math.max(worst, share);
          given += discLine;
        }
      }
      if (!worst) continue;
      const who = entryOf(ctx.ds, v.id);
      const party = partyOf(ctx.books, v);
      hits.push({
        key: v.id,
        sentence: `${voucherLabel(ctx.books, v)} to ${party ? ledgerName(ctx.books, party) : 'a customer'} on ${day(v.data.date)} gave a ${pct(worst)} discount (${inr(round2(given))}).`,
        amount: round2(given),
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id],
      });
    }
    return hits;
  },
};
