/** Entries made with a date well before the day they were typed in. */
import { dateTime, day } from '../../format';
import { voucherLabel } from '../../ledgers';
import { daysBetweenDates, historyIn, istDate, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const backDatedEntry: FlagRule = {
  id: 'back-dated-entry',
  title: 'Entry made with an old date',
  severity: 'warning',
  category: 'edits',
  why: 'An entry typed in weeks after its date changes figures you may already have seen (last month’s profit, a filed return). It is normal for late bills, but worth knowing.',
  thresholds: [
    {
      key: 'days',
      label: 'Entered more than this many days after its date',
      unit: 'days',
      default: 15,
      help: 'Lower it to see more late entries.',
      min: 1,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const limit = ctx.t('days');
    const hits: FlagHit[] = [];
    for (const h of historyIn(ctx, ['voucher'])) {
      if (h.op !== 'create') continue;
      const v = ctx.books.voucherById.get(h.recordId);
      if (!v) continue;
      const late = daysBetweenDates(v.data.date, istDate(h.changedAt));
      if (late <= limit) continue;
      hits.push({
        key: h.recordId,
        sentence: `${voucherLabel(ctx.books, v)} is dated ${day(v.data.date)} but was entered ${late} days later, by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)}.`,
        amount: ctx.books.voucherAmount(v) || undefined,
        date: v.data.date,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId],
      });
    }
    return hits;
  },
};
