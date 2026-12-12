/**
 * Loans or deposits taken or repaid in cash, ₹20,000 or more.
 *
 * Income-tax Act, 1961 s.269SS (taking a loan / deposit) and s.269T (repaying it) — same rules carried
 * into the Income-tax Act, 2025: these must go through a bank (account-payee cheque, transfer, UPI) when
 * ₹20,000 or more. Penalty (s.271D / s.271E): equal to the amount.
 */
import { day, inr } from '../../format';
import { classify, ledgerName } from '../../ledgers';
import { cashLines, entryOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const cashLoanLimit: FlagRule = {
  id: 'cash-loan-limit',
  title: 'Loan taken or repaid in cash',
  severity: 'critical',
  category: 'cash',
  why: 'Loans of ₹20,000 or more must be taken and repaid through the bank. Doing it in cash attracts a penalty equal to the amount.',
  law: 'Income-tax Act, 1961 s.269SS / s.269T, penalties s.271D / s.271E; same rules in the Income-tax Act, 2025.',
  thresholds: [
    {
      key: 'amount',
      label: 'Cash loan amount of at least',
      unit: 'rupees',
      default: 20000,
      help: 'The legal limit is ₹20,000.',
      min: 1,
    },
  ],
  run(ctx) {
    const limit = ctx.t('amount');
    const c = classify(ctx.books);
    const hits: FlagHit[] = [];
    for (const v of ctx.vouchers) {
      const loan = v.data.ledgerEntries.find((e) => c.loansTaken.has(e.ledgerId) && !c.bank.has(e.ledgerId));
      if (!loan) continue;
      const cash = cashLines(ctx, v).reduce((s, l) => s + l.amount, 0);
      if (Math.abs(cash) < limit) continue;
      const who = entryOf(ctx.ds, v.id);
      hits.push({
        key: v.id,
        sentence: `${inr(Math.abs(cash))} ${cash > 0 ? 'taken as a loan in cash from' : 'repaid in cash to'} ${ledgerName(ctx.books, loan.ledgerId)} on ${day(v.data.date)}.`,
        amount: Math.abs(cash),
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id],
      });
    }
    return hits;
  },
};
