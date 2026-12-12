/** Deleted bills and entries (from the server history: the record's last content survives the delete). */
import { dateTime, day, inr } from '../../format';
import { rawVoucherTotal, recordLabel } from '../../history';
import { ledgerName } from '../../ledgers';
import { baseOfData, historyIn, isBillBase, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const deletedBills: FlagRule = {
  id: 'deleted-bills',
  title: 'Bill or entry deleted',
  severity: 'critical',
  category: 'edits',
  why: 'A deleted bill no longer shows in Tally or in your sales and tax figures. Deleting is sometimes a genuine fix, but it is also the easiest way to hide a sale or a payment.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const hits: FlagHit[] = [];
    for (const h of historyIn(ctx, ['voucher'])) {
      if (h.op !== 'delete' && h.op !== 'purge') continue;
      const old = h.oldData && Object.keys(h.oldData).length ? h.oldData : null;
      const base = baseOfData(ctx.books, old);
      const amount = rawVoucherTotal(old);
      const label = recordLabel(ctx.ds, h.recordId, 'voucher', old);
      const party = old?.partyLedgerId ? ledgerName(ctx.books, String(old.partyLedgerId)) : '';
      const date = old?.date ? String(old.date) : undefined;
      hits.push({
        key: String(h.id),
        sentence: `${label}${date ? ` dated ${day(date)}` : ''}${party ? ` (${party})` : ''}${amount ? ` for ${inr(amount)}` : ''} was ${h.op === 'purge' ? 'removed from the cloud' : 'deleted'} by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)}.`,
        severity: isBillBase(base) ? 'critical' : 'warning',
        amount: amount || undefined,
        date,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId],
        fingerprint: `h${h.id}`,
      });
    }
    return hits;
  },
};
