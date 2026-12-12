/** Many changes or deletions by one person in a short time. */
import { dateTime, plural, time } from '../../format';
import { NOISE_KINDS } from '../../history';
import { groupBy, historyIn, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const editBurst: FlagRule = {
  id: 'edit-burst',
  title: 'Many changes in a short time',
  severity: 'warning',
  category: 'edits',
  why: 'Dozens of entries changed or deleted within minutes usually means a bulk correction. It can also be a clean-up of entries someone did not want seen — check what changed.',
  thresholds: [
    {
      key: 'count',
      label: 'Changes or deletions',
      unit: 'count',
      default: 20,
      help: 'How many changes by one person count as a burst.',
      min: 2,
    },
    {
      key: 'minutes',
      label: 'Within this many minutes',
      unit: 'minutes',
      default: 30,
      help: 'The time window for the count.',
      min: 1,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const count = ctx.t('count');
    const windowMs = ctx.t('minutes') * 60000;
    const rows = historyIn(ctx).filter((h) => !NOISE_KINDS.has(h.kind) && h.op !== 'create');
    const hits: FlagHit[] = [];
    for (const [person, list] of groupBy(rows, (h) => h.changedBy ?? '-')) {
      let i = 0;
      while (i < list.length) {
        const start = Date.parse(list[i]!.changedAt);
        let j = i;
        while (j + 1 < list.length && Date.parse(list[j + 1]!.changedAt) - start <= windowMs) j++;
        const n = j - i + 1;
        if (n >= count) {
          const burst = list.slice(i, j + 1);
          const deletes = burst.filter((h) => h.op === 'delete' || h.op === 'purge').length;
          hits.push({
            key: `${person}:${burst[0]!.id}`,
            sentence: `${who(ctx.ds, burst[0]!.changedBy)} made ${plural(n, 'change')}${deletes ? ` (${deletes} deletions)` : ''} between ${dateTime(burst[0]!.changedAt)} and ${time(burst[n - 1]!.changedAt)}.`,
            at: burst[0]!.changedAt,
            personId: burst[0]!.changedBy,
            recordIds: [...new Set(burst.map((h) => h.recordId))].slice(0, 30),
            fingerprint: `${burst[0]!.id}-${burst[n - 1]!.id}`,
          });
          i = j + 1;
        } else i++;
      }
    }
    return hits;
  },
};
