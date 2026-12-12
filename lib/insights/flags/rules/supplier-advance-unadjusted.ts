/** Advances paid to suppliers that no bill has used up after N days. */
import { billKey, billMovements, pendingBills } from '@/lib/tally/engine/bills';
import { addDays } from '@/lib/tally/format';
import { day, inr } from '../../format';
import { classify, ledgerName } from '../../ledgers';
import type { FlagHit, FlagRule } from '../types';

export const supplierAdvanceUnadjusted: FlagRule = {
  id: 'supplier-advance-unadjusted',
  title: 'Supplier advance not used',
  severity: 'warning',
  category: 'parties',
  why: 'An advance paid to a supplier should turn into goods and a bill. An old advance with no bill against it may mean the goods never came — or the money was never meant for goods.',
  thresholds: [
    {
      key: 'days',
      label: 'Older than (days)',
      unit: 'days',
      default: 60,
      help: 'Newer advances are ignored.',
      min: 0,
    },
  ],
  run(ctx) {
    const days = ctx.t('days');
    const c = classify(ctx.books);
    const cutoff = addDays(ctx.to, -days);
    const hits: FlagHit[] = [];
    for (const id of c.suppliers) {
      const advances = billMovements(ctx.books, id).filter((m) => m.type === 'advance' && m.date <= cutoff);
      if (!advances.length) continue;
      const pending = new Map(pendingBills(ctx.books, id, ctx.to).map((b) => [billKey(b.name), b]));
      for (const a of advances) {
        const p = pending.get(billKey(a.name));
        if (!p || p.amount <= 0.5) continue;
        hits.push({
          key: `${id}:${billKey(a.name)}`,
          sentence: `Advance ${a.name} of ${inr(a.amount)} paid to ${ledgerName(ctx.books, id)} on ${day(a.date)} still has ${inr(p.amount)} with no bill against it.`,
          amount: p.amount,
          date: a.date,
          recordIds: [id, ...(a.voucherId ? [a.voucherId] : [])],
          fingerprint: `${Math.round(p.amount)}`,
        });
        pending.delete(billKey(a.name));
      }
    }
    return hits;
  },
};
