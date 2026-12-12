/** One person cancelling or deleting many entries within a week. */
import { dateTime, plural } from '../../format';
import { displayOp } from '../../history';
import { groupBy, historyIn, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

const WEEK = 7 * 86400000;

export const manyCancellations: FlagRule = {
  id: 'many-cancellations',
  title: 'Many cancellations by one person',
  severity: 'warning',
  category: 'edits',
  why: 'Cancelling or deleting several bills in a few days is unusual. Each one removes a sale or payment from the books, so a pattern deserves a question.',
  thresholds: [
    {
      key: 'count',
      label: 'Cancellations or deletions in 7 days',
      unit: 'count',
      default: 5,
      help: 'How many by one person in a week are listed.',
      min: 2,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const count = ctx.t('count');
    const rows = historyIn(ctx, ['voucher']).filter((h) => {
      const op = displayOp(h);
      return op === 'cancel' || op === 'delete' || op === 'purge';
    });
    const hits: FlagHit[] = [];
    for (const [person, list] of groupBy(rows, (h) => h.changedBy ?? '-')) {
      let i = 0;
      while (i < list.length) {
        const start = Date.parse(list[i]!.changedAt);
        let j = i;
        while (j + 1 < list.length && Date.parse(list[j + 1]!.changedAt) - start <= WEEK) j++;
        const n = j - i + 1;
        if (n >= count) {
          const group = list.slice(i, j + 1);
          hits.push({
            key: `${person}:${group[0]!.id}`,
            sentence: `${who(ctx.ds, group[0]!.changedBy)} cancelled or deleted ${plural(n, 'entry', 'entries')} within a week, starting ${dateTime(group[0]!.changedAt)}.`,
            at: group[0]!.changedAt,
            personId: group[0]!.changedBy,
            recordIds: [...new Set(group.map((h) => h.recordId))].slice(0, 30),
            fingerprint: `${group[0]!.id}-${group[n - 1]!.id}`,
          });
          i = j + 1;
        } else i++;
      }
    }
    return hits;
  },
};
