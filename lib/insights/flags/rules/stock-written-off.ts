/**
 * Stock that disappeared from the books: stock counts that found less than the books said, stock
 * transfers that only take stock out, and journal entries to a shortage / damage / write-off account.
 */
import { addDays } from '@/lib/tally/format';
import { day, inr } from '../../format';
import { classify, ledgerName, voucherLabel } from '../../ledgers';
import { entryOf, round2 } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const stockWrittenOff: FlagRule = {
  id: 'stock-written-off',
  title: 'Stock written off',
  severity: 'warning',
  category: 'stock',
  why: 'Stock written off is goods you paid for that are gone — damaged, short or missing. Some loss is normal in garments; large or frequent write-offs need a reason.',
  thresholds: [
    {
      key: 'amount',
      label: 'Value lost of at least',
      unit: 'rupees',
      default: 5000,
      help: 'Smaller losses are ignored.',
      min: 0,
    },
  ],
  run(ctx) {
    const min = ctx.t('amount');
    const c = classify(ctx.books);
    const hits: FlagHit[] = [];
    const push = (v: (typeof ctx.vouchers)[number], value: number, what: string) => {
      if (value < min) return;
      const who = entryOf(ctx.ds, v.id);
      hits.push({
        key: v.id,
        sentence: `${voucherLabel(ctx.books, v)} on ${day(v.data.date)} ${what} — about ${inr(round2(value))}.`,
        amount: round2(value),
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id],
      });
    };
    for (const v of ctx.vouchers) {
      const base = ctx.books.baseOf(v);
      if (base === 'Physical Stock') {
        let lost = 0;
        const names: string[] = [];
        for (const e of v.data.inventoryEntries) {
          const before = ctx.books.stockBalance(
            e.stockItemId,
            addDays(v.data.date, -1),
            e.godownId ?? undefined,
          );
          const short = before.qty - e.qty;
          if (short <= 0) continue;
          lost += short * (before.rate || e.rate || 0);
          names.push(ctx.books.stockItems.get(e.stockItemId)?.data.name ?? 'an item');
        }
        if (names.length)
          push(
            v,
            lost,
            `found less stock than the books showed (${names.slice(0, 3).join(', ')}${names.length > 3 ? '…' : ''})`,
          );
      } else if (base === 'Stock Journal') {
        const out = v.data.inventoryEntries.filter((e) => !e.inward);
        if (!out.length || v.data.inventoryEntries.some((e) => e.inward)) continue;
        const value = out.reduce(
          (s, e) => s + (e.amount || e.qty * ctx.books.stockBalance(e.stockItemId, v.data.date).rate),
          0,
        );
        push(v, value, 'took stock out without putting anything back');
      } else if (base === 'Journal' || base === 'Reversing Journal') {
        const lines = v.data.ledgerEntries.filter(
          (e) =>
            c.writeOff.has(e.ledgerId) &&
            e.amount > 0 &&
            !/bad debt/i.test(ledgerName(ctx.books, e.ledgerId)),
        );
        if (!lines.length) continue;
        push(
          v,
          lines.reduce((s, e) => s + e.amount, 0),
          `booked a loss to ${ledgerName(ctx.books, lines[0]!.ledgerId)}`,
        );
      }
    }
    return hits;
  },
};
