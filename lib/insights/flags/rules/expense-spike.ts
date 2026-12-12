/** An expense head that jumped well above its average of the three months before. */
import { inr, monthLabel } from '../../format';
import { monthEnd, monthStart, shiftMonths } from '../../periods';
import { classify, ledgerName } from '../../ledgers';
import { round2 } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const expenseSpike: FlagRule = {
  id: 'expense-spike',
  title: 'Expense jumped this month',
  severity: 'info',
  category: 'bills',
  why: 'An expense that suddenly doubles is either a real one-off (a repair, a yearly bill) or money booked under the wrong head — or spent without need. Worth a quick question.',
  thresholds: [
    {
      key: 'factor',
      label: 'Times the 3-month average',
      unit: 'factor',
      default: 1.5,
      help: '1.5 = 50% more than usual.',
      min: 1,
    },
    {
      key: 'amount',
      label: 'Only when the month’s spend is at least',
      unit: 'rupees',
      default: 10000,
      help: 'Small heads are ignored.',
      min: 0,
    },
  ],
  run(ctx) {
    const factor = ctx.t('factor');
    const min = ctx.t('amount');
    const c = classify(ctx.books);
    const mFrom = monthStart(ctx.to);
    const mTo = ctx.to;
    const prev = [1, 2, 3].map((i) => {
      const from = shiftMonths(mFrom, -i);
      return { from, to: monthEnd(from) };
    });
    const net = (id: string, from: string, to: string) => {
      const p = ctx.books.ledgerPeriod(id, from, to);
      return round2(p.debit - p.credit);
    };
    const hits: FlagHit[] = [];
    for (const id of [...c.directExpenses, ...c.indirectExpenses]) {
      if (c.roundOff.has(id)) continue;
      const spend = net(id, mFrom, mTo);
      if (spend < min) continue;
      const avg = round2(prev.reduce((s, p) => s + net(id, p.from, p.to), 0) / 3);
      const brandNew = avg <= 0;
      if (brandNew ? spend < min * 2 : spend <= factor * avg) continue;
      hits.push({
        key: `${id}:${mFrom.slice(0, 7)}`,
        sentence: brandNew
          ? `${inr(spend)} spent on '${ledgerName(ctx.books, id)}' in ${monthLabel(mFrom)}; nothing was spent on it in the three months before.`
          : `${inr(spend)} spent on '${ledgerName(ctx.books, id)}' in ${monthLabel(mFrom)} — ${round2(spend / avg)} times the usual ${inr(avg)} a month.`,
        severity: !brandNew && spend > 2 * avg ? 'warning' : 'info',
        amount: spend,
        date: mFrom,
        recordIds: [id],
        fingerprint: `${Math.round(spend)}:${Math.round(avg)}`,
      });
    }
    return hits;
  },
};
