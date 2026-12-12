/** Payments in big round figures (₹50,000, ₹1,00,000…), grouped per party per month. */
import { inr, monthLabel, plural } from '../../format';
import { ledgerName } from '../../ledgers';
import { entryOf, groupBy, paymentsOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const roundAmountPayments: FlagRule = {
  id: 'round-amount-payments',
  title: 'Round-figure payments',
  severity: 'info',
  category: 'cash',
  why: 'Real bills rarely come to exactly ₹50,000. Round payments are often advances or estimates — fine if there is a bill behind them, worth asking about if there is not.',
  thresholds: [
    {
      key: 'amount',
      label: 'Payments of at least',
      unit: 'rupees',
      default: 25000,
      help: 'Smaller round payments are ignored.',
      min: 1,
    },
    {
      key: 'multiple',
      label: 'Exact multiple of',
      unit: 'rupees',
      default: 10000,
      help: 'A payment that divides exactly by this counts as round.',
      min: 1,
    },
  ],
  run(ctx) {
    const min = ctx.t('amount');
    const multiple = ctx.t('multiple');
    const rows = paymentsOf(ctx, ctx.vouchers).filter(
      (p) => p.amount >= min && Math.abs(p.amount % multiple) < 0.005,
    );
    const hits: FlagHit[] = [];
    for (const [key, list] of groupBy(rows, (p) => `${p.to}:${p.v.data.date.slice(0, 7)}`)) {
      const total = list.reduce((s, p) => s + p.amount, 0);
      const who = entryOf(ctx.ds, list[0]!.v.id);
      hits.push({
        key,
        sentence: `${plural(list.length, 'round payment')} to ${ledgerName(ctx.books, list[0]!.to)} in ${monthLabel(list[0]!.v.data.date)}: ${list
          .map((p) => inr(p.amount))
          .slice(0, 4)
          .join(', ')}${list.length > 4 ? '…' : ''} (total ${inr(total)}).`,
        amount: total,
        date: list[0]!.v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: list.map((p) => p.v.id),
      });
    }
    return hits;
  },
};
