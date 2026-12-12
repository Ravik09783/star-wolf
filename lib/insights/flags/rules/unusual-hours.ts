/** Entries saved late at night or on a Sunday. */
import { dayWithWeekday, ist, plural, time } from '../../format';
import { NOISE_KINDS } from '../../history';
import { groupBy, historyIn, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const unusualHours: FlagRule = {
  id: 'unusual-hours',
  title: 'Work at unusual hours',
  severity: 'info',
  category: 'edits',
  why: 'Entries made late at night or on a Sunday, when nobody else is around, are worth a look — usually it is just catching up, but it is also when unnoticed changes happen.',
  thresholds: [
    {
      key: 'nightFrom',
      label: 'Night starts at (hour, 0–23)',
      unit: 'hours',
      default: 22,
      help: 'Saves at or after this hour count as night.',
      min: 0,
      max: 23,
    },
    {
      key: 'nightTo',
      label: 'Night ends at (hour, 0–23)',
      unit: 'hours',
      default: 6,
      help: 'Saves before this hour count as night.',
      min: 0,
      max: 23,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const from = ctx.t('nightFrom');
    const to = ctx.t('nightTo');
    const night = (h: number) => (from > to ? h >= from || h < to : h >= from && h < to);
    const rows = historyIn(ctx).filter((h) => {
      if (NOISE_KINDS.has(h.kind)) return false;
      const t = ist(h.changedAt);
      return night(t.hour) || t.weekday === 0;
    });
    const hits: FlagHit[] = [];
    for (const [key, list] of groupBy(rows, (h) => `${h.changedBy ?? '-'}:${ist(h.changedAt).date}`)) {
      const first = list[0]!;
      const last = list[list.length - 1]!;
      const t = ist(first.changedAt);
      const sunday = t.weekday === 0;
      const recordIds = [...new Set(list.map((h) => h.recordId))];
      hits.push({
        key,
        sentence: `${who(ctx.ds, first.changedBy)} saved ${plural(list.length, 'change')} on ${dayWithWeekday(t.date)}${sunday ? ' (a Sunday)' : ''} between ${time(first.changedAt)} and ${time(last.changedAt)}.`,
        date: t.date,
        at: first.changedAt,
        personId: first.changedBy,
        recordIds: recordIds.slice(0, 20),
        fingerprint: `${list.length}:${last.id}`,
      });
    }
    return hits;
  },
};
