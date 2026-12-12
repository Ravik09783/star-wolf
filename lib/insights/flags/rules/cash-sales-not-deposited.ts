/**
 * Cash from sales / receipts that stayed in the cash box (not deposited in the bank or spent) for more than
 * N days. FIFO: every cash outflow (deposit, payment) uses up the oldest cash first. Aggregated per week.
 */
import { addDays } from '@/lib/tally/format';
import { day, inr, plural } from '../../format';
import { weekStart } from '../../periods';
import { classify } from '../../ledgers';
import { round2 } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

interface Lot {
  date: string;
  left: number;
  voucherId: string | null;
  flaggable: boolean;
  flagged: boolean;
}

export const cashSalesNotDeposited: FlagRule = {
  id: 'cash-sales-not-deposited',
  title: 'Cash sales not banked',
  severity: 'warning',
  category: 'cash',
  why: 'Cash from sales that stays in the cash box for days is easy to lose or take. Banking it quickly keeps a clean record of every rupee.',
  thresholds: [
    {
      key: 'days',
      label: 'Should be banked or spent within (days)',
      unit: 'days',
      default: 3,
      help: 'Cash older than this counts as not banked.',
      min: 0,
    },
    {
      key: 'amount',
      label: 'Ignore weeks with less than',
      unit: 'rupees',
      default: 1000,
      help: 'Small amounts are left out.',
      min: 0,
    },
  ],
  run(ctx) {
    const days = ctx.t('days');
    const minAmount = ctx.t('amount');
    const c = classify(ctx.books);
    if (!c.cash.size) return [];
    const lots: Lot[] = [];
    let opening = 0;
    for (const id of c.cash) opening += ctx.books.ledgerMasterOpening(id);
    if (opening > 0)
      lots.push({
        date: ctx.books.booksFrom,
        left: opening,
        voucherId: null,
        flaggable: false,
        flagged: false,
      });
    const late: { lot: Lot; amount: number }[] = [];
    const check = (today: string) => {
      const cutoff = addDays(today, -days);
      for (const lot of lots) {
        if (lot.date >= cutoff) break;
        if (lot.flaggable && !lot.flagged && lot.left > 0.5) {
          lot.flagged = true;
          late.push({ lot, amount: lot.left });
        }
      }
    };
    const vs = ctx.books.vouchers.filter((v) => ctx.books.postsToAccounts(v) && v.data.date <= ctx.to);
    let i = 0;
    while (i < vs.length) {
      const date = vs[i]!.data.date;
      check(date);
      const sameDay = [];
      while (i < vs.length && vs[i]!.data.date === date) sameDay.push(vs[i++]!);
      let out = 0;
      for (const v of sameDay) {
        const base = ctx.books.baseOf(v);
        for (const e of v.data.ledgerEntries) {
          if (!c.cash.has(e.ledgerId)) continue;
          if (e.amount > 0)
            lots.push({
              date,
              left: e.amount,
              voucherId: v.id,
              flaggable: base === 'Sales' || base === 'Receipt',
              flagged: false,
            });
          else out -= e.amount;
        }
      }
      while (out > 0.005 && lots.length) {
        const lot = lots[0]!;
        const use = Math.min(lot.left, out);
        lot.left = round2(lot.left - use);
        out = round2(out - use);
        if (lot.left <= 0.005) lots.shift();
      }
    }
    check(addDays(ctx.to, 1));
    const weeks = new Map<string, { amount: number; ids: string[] }>();
    for (const { lot, amount } of late) {
      if (lot.date < ctx.from || lot.date > ctx.to) continue;
      const w = weekStart(lot.date);
      const e = weeks.get(w) ?? { amount: 0, ids: [] };
      e.amount += amount;
      if (lot.voucherId) e.ids.push(lot.voucherId);
      weeks.set(w, e);
    }
    const hits: FlagHit[] = [];
    for (const [w, e] of weeks) {
      if (e.amount < minAmount) continue;
      hits.push({
        key: w,
        sentence: `${inr(e.amount)} of cash from ${plural(e.ids.length, 'sale or receipt', 'sales and receipts')} in the week of ${day(w)} was still in the cash box ${days} days later.`,
        amount: round2(e.amount),
        date: w,
        recordIds: e.ids.slice(0, 30),
        fingerprint: `${Math.round(e.amount)}:${e.ids.length}`,
      });
    }
    return hits;
  },
};
