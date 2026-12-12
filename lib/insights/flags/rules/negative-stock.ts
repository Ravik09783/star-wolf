/** Items whose stock quantity is below zero at the end of the period. */
import { day, num } from '../../format';
import { round2 } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const negativeStock: FlagRule = {
  id: 'negative-stock',
  title: 'Stock below zero',
  severity: 'warning',
  category: 'stock',
  why: 'You cannot sell or use goods you do not have. Negative stock means a purchase or production entry is missing — and your stock value and profit are wrong until it is fixed.',
  thresholds: [],
  run(ctx) {
    const hits: FlagHit[] = [];
    for (const item of ctx.books.stockItems.values()) {
      const b = ctx.books.stockBalance(item.id, ctx.to);
      if (b.qty >= -0.0005) continue;
      const unit = item.data.unitId ? ctx.books.unitSymbol(item.data.unitId) : '';
      hits.push({
        key: item.id,
        sentence: `'${item.data.name}' shows ${num(b.qty, 3)}${unit ? ` ${unit}` : ''} in stock on ${day(ctx.to)}.`,
        amount: round2(Math.abs(b.value)) || undefined,
        date: ctx.to,
        recordIds: [item.id],
        fingerprint: `${ctx.to}:${b.qty}`,
      });
    }
    return hits;
  },
};
