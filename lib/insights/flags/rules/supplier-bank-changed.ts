/** A supplier's bank account details changed shortly before a payment to them. */
import { sameContent } from '@/lib/tally/store/edit-log';
import { dateTime, day, inr } from '../../format';
import { classify, ledgerName } from '../../ledgers';
import { countedVouchers, daysBetweenDates, historyIn, istDate, paymentsOf, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const supplierBankChanged: FlagRule = {
  id: 'supplier-bank-changed',
  title: 'Supplier bank account changed before a payment',
  severity: 'critical',
  category: 'parties',
  why: 'Changing a supplier’s bank account just before paying them is the most common payment fraud: the money goes to someone else’s account. Confirm the new account with the supplier by phone.',
  thresholds: [
    {
      key: 'days',
      label: 'Payment within this many days after the change',
      unit: 'days',
      default: 30,
      help: 'Payments later than this are ignored.',
      min: 0,
    },
  ],
  needsHistory: true,
  run(ctx) {
    const days = ctx.t('days');
    const c = classify(ctx.books);
    const changes = ctx.ds.history.filter(
      (h) =>
        h.kind === 'ledger' &&
        h.op === 'alter' &&
        h.data &&
        h.oldData &&
        c.suppliers.has(h.recordId) &&
        !sameContent(h.oldData.bank, h.data.bank),
    );
    if (!changes.length) return [];
    const inPeriod = new Set(historyIn(ctx, ['ledger']).map((h) => h.id));
    const pays = paymentsOf(ctx, countedVouchers(ctx));
    const hits: FlagHit[] = [];
    for (const h of changes) {
      const changed = istDate(h.changedAt);
      const after = pays.filter((p) => {
        if (p.to !== h.recordId) return false;
        const gap = daysBetweenDates(changed, p.v.data.date);
        return gap >= 0 && gap <= days;
      });
      const inside = after.filter((p) => p.v.data.date >= ctx.from && p.v.data.date <= ctx.to);
      if (!after.length || (!inside.length && !inPeriod.has(h.id))) continue;
      const total = after.reduce((s, p) => s + p.amount, 0);
      hits.push({
        key: `${h.id}`,
        sentence: `${who(ctx.ds, h.changedBy)} changed the bank details of ${ledgerName(ctx.books, h.recordId)} on ${dateTime(h.changedAt)}; ${inr(total)} was paid to them from ${day(after[0]!.v.data.date)}.`,
        amount: total,
        date: after[0]!.v.data.date,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId, ...after.map((p) => p.v.id).slice(0, 10)],
        fingerprint: `h${h.id}:${after.map((p) => p.v.id.slice(0, 6)).join('.')}`,
      });
    }
    return hits;
  },
};
