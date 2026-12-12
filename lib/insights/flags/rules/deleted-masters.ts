/** Customers, suppliers, accounts, items or employees deleted. */
import { dateTime } from '../../format';
import { KIND_WORDS } from '../../history';
import { historyIn, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const deletedMasters: FlagRule = {
  id: 'deleted-masters',
  title: 'Party, item or employee deleted',
  severity: 'warning',
  category: 'parties',
  why: 'Deleting a party, an item or an employee removes its details from Tally. If it had bills or salary entries, those lose their link — check that it was a duplicate or a mistake.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const hits: FlagHit[] = [];
    for (const h of historyIn(ctx, ['ledger', 'stockItem', 'employee'])) {
      if (h.op !== 'delete' && h.op !== 'purge') continue;
      const name = h.oldData && typeof h.oldData.name === 'string' ? h.oldData.name : '';
      hits.push({
        key: String(h.id),
        sentence: `${KIND_WORDS[h.kind] ?? 'Record'}${name ? ` '${name}'` : ''} was deleted by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)}.`,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId],
        fingerprint: `h${h.id}`,
      });
    }
    return hits;
  },
};
