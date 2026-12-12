/** A bill changed after money was received or paid against it. */
import { billKey, billMovements } from '@/lib/tally/engine/bills';
import type { BillAllocation } from '@/lib/tally/types';
import { dateTime } from '../../format';
import { diffRecord, displayOp, recordLabel } from '../../history';
import { classify } from '../../ledgers';
import { baseOfData, dataOf, entryOf, historyIn, istDate, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

type Entry = { ledgerId: string; amount: number; billAllocations?: BillAllocation[] };

export const alteredAfterPayment: FlagRule = {
  id: 'altered-after-payment',
  title: 'Bill changed after it was paid',
  severity: 'critical',
  category: 'edits',
  why: 'Once a customer has paid a bill (or you have paid a supplier), its amount should not change. A change afterwards can leave money unaccounted for.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const c = classify(ctx.books);
    const hits: FlagHit[] = [];
    const seen = new Set<string>();
    for (const h of historyIn(ctx, ['voucher'])) {
      if (seen.has(h.recordId) || h.op !== 'alter' || displayOp(h) !== 'alter') continue;
      const data = dataOf(h);
      const base = baseOfData(ctx.books, data);
      if (base !== 'Sales' && base !== 'Purchase') continue;
      if (h.data && h.oldData && diffRecord(ctx.books, 'voucher', h.oldData, h.data).same) continue;
      const entries = ((data?.ledgerEntries as Entry[] | undefined) ?? []).filter(
        (e) => c.customers.has(e.ledgerId) || c.suppliers.has(e.ledgerId),
      );
      const alterDate = istDate(h.changedAt);
      for (const e of entries) {
        const names = new Set(
          (e.billAllocations ?? []).filter((a) => a.type === 'new').map((a) => billKey(a.name)),
        );
        if (!names.size) continue;
        const paid = billMovements(ctx.books, e.ledgerId).filter((m) => {
          if (m.type !== 'agst' || !m.voucherId || m.voucherId === h.recordId || !names.has(billKey(m.name)))
            return false;
          const made = entryOf(ctx.ds, m.voucherId).at;
          return made ? made < h.changedAt : m.date <= alterDate;
        });
        if (!paid.length) continue;
        seen.add(h.recordId);
        hits.push({
          key: h.recordId,
          sentence: `${recordLabel(ctx.ds, h.recordId, 'voucher', data)} was changed by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)}, after ${paid.length === 1 ? 'a payment had' : `${paid.length} payments had`} already been made against it.`,
          date: data?.date ? String(data.date) : undefined,
          at: h.changedAt,
          personId: h.changedBy,
          recordIds: [h.recordId, ...paid.map((m) => m.voucherId!).slice(0, 5)],
        });
        break;
      }
    }
    return hits;
  },
};
