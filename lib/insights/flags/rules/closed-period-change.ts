/** Entries of a financial year that ended long ago were added, changed or deleted. */
import { addDays } from '@/lib/tally/format';
import { dateTime, day } from '../../format';
import { OP_LABELS, displayOp, recordLabel } from '../../history';
import { fyEndOf, fyLabel } from '../../periods';
import { dataOf, historyIn, istDate, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const closedPeriodChange: FlagRule = {
  id: 'closed-period-change',
  title: 'Change in a closed year',
  severity: 'critical',
  category: 'edits',
  why: 'Last year’s books are closed once the accounts are final and the tax return is filed. Any entry added, changed or deleted there makes the books differ from what was filed.',
  thresholds: [
    {
      key: 'days',
      label: 'Days after the year end before it counts as closed',
      unit: 'days',
      default: 30,
      help: 'Changes within this many days of the year end (closing work) are not listed.',
      min: 0,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const grace = ctx.t('days');
    const fyStart = ctx.books.company.data.fyStart;
    const hits = new Map<string, FlagHit>();
    for (const h of historyIn(ctx, ['voucher'])) {
      const data = dataOf(h);
      if (!data?.date) continue;
      const vdate = String(data.date);
      const yearEnd = fyEndOf(vdate, fyStart);
      if (istDate(h.changedAt) <= addDays(yearEnd, grace)) continue;
      const op = displayOp(h);
      hits.set(h.recordId, {
        key: h.recordId,
        sentence: `${recordLabel(ctx.ds, h.recordId, 'voucher', data)} dated ${day(vdate)} (${fyLabel(vdate, fyStart)}) was ${OP_LABELS[op].toLowerCase()} by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)}, after that year was closed.`,
        date: vdate,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId],
      });
    }
    return [...hits.values()];
  },
};
