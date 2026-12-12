/** Entries dated in the future when they were typed in. */
import { dateTime, day } from '../../format';
import { voucherLabel } from '../../ledgers';
import { daysBetweenDates, historyIn, istDate, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const futureDatedEntry: FlagRule = {
  id: 'future-dated-entry',
  title: 'Entry dated in the future',
  severity: 'info',
  category: 'edits',
  why: 'A future date keeps an entry out of today’s figures. Post-dated cheques are normal; other future-dated bills are often a typing mistake in the year or month.',
  thresholds: [
    {
      key: 'days',
      label: 'Dated more than this many days ahead',
      unit: 'days',
      default: 1,
      help: 'Entries dated further ahead than this are listed.',
      min: 0,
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
      const ahead = daysBetweenDates(istDate(h.changedAt), v.data.date);
      if (ahead <= limit) continue;
      const postDated = Boolean(v.data.isPostDated);
      hits.push({
        key: h.recordId,
        sentence: `${voucherLabel(ctx.books, v)} was entered on ${dateTime(h.changedAt)} by ${who(ctx.ds, h.changedBy)} with the date ${day(v.data.date)} — ${ahead} days ahead${postDated ? ' (marked post-dated)' : ''}.`,
        severity: postDated ? 'info' : ahead > 30 ? 'warning' : 'info',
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
