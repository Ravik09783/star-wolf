/** A journal entry that writes off what a customer owes (or what you owe a supplier). */
import { day, inr } from '../../format';
import { classify, ledgerName, voucherLabel } from '../../ledgers';
import { entryOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const journalWriteOff: FlagRule = {
  id: 'journal-write-off',
  title: 'Party balance written off',
  severity: 'warning',
  category: 'parties',
  why: 'Writing off a customer’s dues means you accept you will never be paid. Done by journal, it can also hide money that was in fact collected — check it was approved.',
  thresholds: [
    {
      key: 'amount',
      label: 'Write-offs of at least',
      unit: 'rupees',
      default: 1000,
      help: 'Smaller adjustments are ignored.',
      min: 0,
    },
  ],
  run(ctx) {
    const min = ctx.t('amount');
    const c = classify(ctx.books);
    const expenseLike = (id: string) =>
      c.directExpenses.has(id) ||
      c.indirectExpenses.has(id) ||
      c.discount.has(id) ||
      c.writeOff.has(id) ||
      c.roundOff.has(id);
    const incomeLike = (id: string) =>
      c.incomes.has(id) || c.discount.has(id) || c.writeOff.has(id) || c.roundOff.has(id);
    const hits: FlagHit[] = [];
    for (const v of ctx.vouchers) {
      const base = ctx.books.baseOf(v);
      if (base !== 'Journal' && base !== 'Reversing Journal') continue;
      const e = v.data.ledgerEntries;
      const customerCr = e.filter((x) => c.customers.has(x.ledgerId) && x.amount < 0);
      const supplierDr = e.filter((x) => c.suppliers.has(x.ledgerId) && x.amount > 0);
      let party: string | null = null;
      let amount = 0;
      if (customerCr.length && e.some((x) => x.amount > 0 && expenseLike(x.ledgerId))) {
        party = customerCr[0]!.ledgerId;
        amount = -customerCr.reduce((s, x) => s + x.amount, 0);
      } else if (supplierDr.length && e.some((x) => x.amount < 0 && incomeLike(x.ledgerId))) {
        party = supplierDr[0]!.ledgerId;
        amount = supplierDr.reduce((s, x) => s + x.amount, 0);
      }
      if (!party || amount < min) continue;
      const who = entryOf(ctx.ds, v.id);
      hits.push({
        key: v.id,
        sentence: `${voucherLabel(ctx.books, v)} on ${day(v.data.date)} wrote off ${inr(amount)} ${c.customers.has(party) ? 'owed by' : 'owed to'} ${ledgerName(ctx.books, party)}.`,
        amount,
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id, party],
      });
    }
    return hits;
  },
};
