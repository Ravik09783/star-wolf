/** Tally's own edit log (audit trail) was changed or deleted. */
import { dateTime } from '../../format';
import { historyIn, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const editLogTampering: FlagRule = {
  id: 'edit-log-tampering',
  title: 'Audit trail changed',
  severity: 'critical',
  category: 'edits',
  why: 'Tally’s edit log is the record of who changed what. Nobody should ever change or delete it; if someone did, the history of those entries can no longer be trusted from Tally alone.',
  law: 'Companies (Accounts) Rules, 2014, rule 3(1): the audit trail must not be disabled or altered.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const hits: FlagHit[] = [];
    for (const h of historyIn(ctx, ['editLog'])) {
      if (h.op === 'create') continue;
      hits.push({
        key: String(h.id),
        sentence: `An entry of Tally’s edit log was ${h.op === 'alter' ? 'changed' : 'deleted'} by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)}.`,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId],
        fingerprint: `h${h.id}`,
      });
    }
    return hits;
  },
};
