/** Bills changed after they were first saved (amount, party or GST changes are critical). */
import { dateTime, day } from '../../format';
import { diffRecord, displayOp, recordLabel } from '../../history';
import { baseOfData, dataOf, historyIn, isBillBase, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const alteredAfterCreation: FlagRule = {
  id: 'altered-after-creation',
  title: 'Bill changed after it was made',
  severity: 'warning',
  category: 'edits',
  why: 'Bills are usually right the first time. A bill whose amount, party or GST was changed later can mean a mistake was fixed — or that a figure was quietly adjusted.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const byRecord = new Map<string, { rows: typeof ctx.ds.history; parts: string[]; critical: boolean }>();
    for (const h of historyIn(ctx, ['voucher'])) {
      if (h.op !== 'alter' || displayOp(h) !== 'alter') continue;
      if (h.data === undefined || h.oldData === undefined) continue;
      if (!isBillBase(baseOfData(ctx.books, dataOf(h)))) continue;
      const d = diffRecord(ctx.books, 'voucher', h.oldData ?? null, h.data ?? null);
      if (d.same) continue;
      const amountChanged =
        d.amountBefore !== null && d.amountAfter !== null && Math.abs(d.amountBefore - d.amountAfter) > 0.009;
      const entry = byRecord.get(h.recordId) ?? { rows: [], parts: [], critical: false };
      entry.rows.push(h);
      entry.parts.push(...d.parts.slice(0, 2));
      entry.critical ||= amountChanged || d.partyChanged || d.gstChanged;
      byRecord.set(h.recordId, entry);
    }
    const hits: FlagHit[] = [];
    for (const [id, e] of byRecord) {
      const last = e.rows[e.rows.length - 1]!;
      const data = dataOf(last);
      const label = recordLabel(ctx.ds, id, 'voucher', data);
      hits.push({
        key: id,
        sentence: `${label}${data?.date ? ` dated ${day(String(data.date))}` : ''} was changed ${e.rows.length === 1 ? 'once' : `${e.rows.length} times`} after it was made — last by ${who(ctx.ds, last.changedBy)} on ${dateTime(last.changedAt)}: ${e.parts.slice(0, 3).join('; ')}.`,
        severity: e.critical ? 'critical' : 'warning',
        date: data?.date ? String(data.date) : undefined,
        at: last.changedAt,
        personId: last.changedBy,
        recordIds: [id],
      });
    }
    return hits;
  },
};
