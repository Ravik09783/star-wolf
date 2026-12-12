/** Opening balances (ledgers, stock) or the books' start date changed. */
import { sameContent } from '@/lib/tally/store/edit-log';
import { dateTime, day, inr, num } from '../../format';
import { historyIn, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

const money = (v: unknown) => (typeof v === 'number' ? inr(v) : '(blank)');

export const openingBalanceChanged: FlagRule = {
  id: 'opening-balance-changed',
  title: 'Opening balance changed',
  severity: 'critical',
  category: 'edits',
  why: 'Opening balances carry last year’s closing figures into this year. Changing one silently changes every balance since — profit, cash, what customers owe — without any entry to show for it.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const hits: FlagHit[] = [];
    for (const h of historyIn(ctx, ['ledger', 'stockItem', 'company'])) {
      if (h.op !== 'alter' || !h.data || !h.oldData) continue;
      const a = h.oldData;
      const b = h.data;
      const name = String(b.name ?? a.name ?? '');
      const parts: string[] = [];
      let amount: number | undefined;
      if (h.kind === 'ledger') {
        if (!sameContent(a.openingBalance ?? 0, b.openingBalance ?? 0)) {
          parts.push(
            `opening balance of '${name}' from ${money(a.openingBalance ?? 0)} to ${money(b.openingBalance ?? 0)}`,
          );
          amount = Math.abs(Number(b.openingBalance ?? 0) - Number(a.openingBalance ?? 0));
        }
        if (!sameContent(a.openingBills, b.openingBills)) parts.push(`opening bills of '${name}'`);
      } else if (h.kind === 'stockItem') {
        if (!sameContent(a.openingQty ?? 0, b.openingQty ?? 0))
          parts.push(
            `opening quantity of '${name}' from ${num(Number(a.openingQty ?? 0), 3)} to ${num(Number(b.openingQty ?? 0), 3)}`,
          );
        if (!sameContent(a.openingValue ?? 0, b.openingValue ?? 0)) {
          parts.push(
            `opening stock value of '${name}' from ${money(a.openingValue ?? 0)} to ${money(b.openingValue ?? 0)}`,
          );
          amount = Math.abs(Number(b.openingValue ?? 0) - Number(a.openingValue ?? 0));
        }
      } else {
        if (!sameContent(a.booksFrom, b.booksFrom))
          parts.push(
            `the books start date from ${day(String(a.booksFrom ?? ''))} to ${day(String(b.booksFrom ?? ''))}`,
          );
        if (!sameContent(a.fyStart, b.fyStart))
          parts.push(
            `the financial year start from ${day(String(a.fyStart ?? ''))} to ${day(String(b.fyStart ?? ''))}`,
          );
      }
      if (!parts.length) continue;
      hits.push({
        key: String(h.id),
        sentence: `${who(ctx.ds, h.changedBy)} changed ${parts.join(' and ')} on ${dateTime(h.changedAt)}.`,
        amount,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId],
        fingerprint: `h${h.id}`,
      });
    }
    return hits;
  },
};
