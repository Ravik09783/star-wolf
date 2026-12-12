/** Cancelled bills and entries: still listed in Tally but count as nothing. */
import { dateTime, day, inr } from '../../format';
import { displayOp, rawVoucherTotal } from '../../history';
import { ledgerName, voucherLabel } from '../../ledgers';
import { entryOf, historyIn, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const cancelledBills: FlagRule = {
  id: 'cancelled-bills',
  title: 'Bill or entry cancelled',
  severity: 'warning',
  category: 'edits',
  why: 'A cancelled bill stays in the list but counts as zero: no sale, no money, no tax. Check that the goods really came back or the sale really did not happen.',
  thresholds: [],
  run(ctx) {
    const cancelRows = new Map<
      string,
      { at: string; by: string | null; old: Record<string, unknown> | null }
    >();
    for (const h of historyIn(ctx, ['voucher'])) {
      if (displayOp(h) === 'cancel')
        cancelRows.set(h.recordId, { at: h.changedAt, by: h.changedBy, old: h.oldData ?? null });
    }
    const ids = new Set<string>(cancelRows.keys());
    for (const v of ctx.allVouchers) if (v.data.isCancelled) ids.add(v.id);
    const hits: FlagHit[] = [];
    for (const id of ids) {
      const v = ctx.books.voucherById.get(id);
      if (!v || !v.data.isCancelled) continue;
      const row = cancelRows.get(id);
      const amount = rawVoucherTotal(row?.old ?? (v.data as unknown as Record<string, unknown>));
      const person = row ? { at: row.at, by: row.by } : entryOf(ctx.ds, id);
      const party = v.data.partyLedgerId ? ledgerName(ctx.books, v.data.partyLedgerId) : '';
      hits.push({
        key: id,
        sentence: `${voucherLabel(ctx.books, v)} dated ${day(v.data.date)}${party ? ` (${party})` : ''}${amount ? ` for ${inr(amount)}` : ''} is cancelled${row ? ` — cancelled by ${who(ctx.ds, row.by)} on ${dateTime(row.at)}` : ''}.`,
        amount: amount || undefined,
        date: v.data.date,
        at: person.at,
        personId: person.by,
        recordIds: [id],
      });
    }
    return hits;
  },
};
