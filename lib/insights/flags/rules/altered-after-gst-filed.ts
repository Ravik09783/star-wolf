/** Bills made, changed or deleted for a month whose GST return was already filed. */
import { dateTime, day } from '../../format';
import { OP_LABELS, displayOp, recordLabel } from '../../history';
import { monthEnd } from '../../periods';
import { baseOfData, dataOf, historyIn, isBillBase, istDate, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const alteredAfterGstFiled: FlagRule = {
  id: 'altered-after-gst-filed',
  title: 'Bill changed after the GST return was filed',
  severity: 'critical',
  category: 'tax',
  why: 'Once a GST return is filed, the bills of that month must not change — the books would no longer match what was reported to the government, which leads to notices, interest and penalties.',
  law: 'CGST Act, 2017: GSTR-1 (s.37) and GSTR-3B (s.39) cannot be revised; corrections go in a later return.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const filings = ctx.books.company.data.gstFilings ?? [];
    if (!filings.length) return [];
    const ranges = filings.map((f) => {
      const from = f.from ?? `${f.period.slice(2, 6)}-${f.period.slice(0, 2)}-01`;
      return { ret: f.ret, from, to: f.to ?? monthEnd(from), filedOn: f.filedOn };
    });
    const hits = new Map<string, FlagHit>();
    for (const h of historyIn(ctx, ['voucher'])) {
      const data = dataOf(h);
      if (!data?.date || !isBillBase(baseOfData(ctx.books, data))) continue;
      const vdate = String(data.date);
      const changed = istDate(h.changedAt);
      const filing = ranges.find((r) => vdate >= r.from && vdate <= r.to && changed > r.filedOn);
      if (!filing) continue;
      const op = displayOp(h);
      hits.set(h.recordId, {
        key: h.recordId,
        sentence: `${recordLabel(ctx.ds, h.recordId, 'voucher', data)} dated ${day(vdate)} was ${OP_LABELS[op].toLowerCase()} by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)} — after ${filing.ret} for that month was filed on ${day(filing.filedOn)}.`,
        date: vdate,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId],
      });
    }
    return [...hits.values()];
  },
};
