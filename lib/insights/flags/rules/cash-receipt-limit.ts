/**
 * Cash of ₹2,00,000 or more received from one person in a day, in one transaction or for one bill.
 *
 * Income-tax Act, 1961 s.269ST (same rule carried into the Income-tax Act, 2025): nobody may receive
 * ₹2 lakh or more in cash from a person in a day, for one transaction, or for one event. Penalty under
 * s.271DA: a sum equal to the amount received.
 */
import { billKey } from '@/lib/tally/engine/bills';
import { day, inr } from '../../format';
import { classify, ledgerName, partyOf } from '../../ledgers';
import { cashLines, entryOf, groupBy } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const cashReceiptLimit: FlagRule = {
  id: 'cash-receipt-limit',
  title: 'Cash received above ₹2 lakh',
  severity: 'critical',
  category: 'cash',
  why: 'The law does not allow taking ₹2 lakh or more in cash from one person in a day or for one bill. The penalty is equal to the whole amount received.',
  law: 'Income-tax Act, 1961 s.269ST, penalty s.271DA; same rule in the Income-tax Act, 2025.',
  thresholds: [
    {
      key: 'amount',
      label: 'Cash received from one person (day or bill) of at least',
      unit: 'rupees',
      default: 200000,
      help: 'The legal limit is ₹2,00,000.',
      min: 1,
    },
  ],
  run(ctx) {
    const limit = ctx.t('amount');
    const c = classify(ctx.books);
    const rows: { id: string; date: string; party: string | null; amount: number; bills: string[] }[] = [];
    for (const v of ctx.vouchers) {
      if (ctx.books.baseOf(v) === 'Contra') continue;
      const inn = cashLines(ctx, v)
        .filter((l) => l.amount > 0)
        .reduce((s, l) => s + l.amount, 0);
      if (inn <= 0) continue;
      const party = partyOf(ctx.books, v);
      const bills = v.data.ledgerEntries
        .filter((e) => c.customers.has(e.ledgerId) || c.suppliers.has(e.ledgerId))
        .flatMap((e) =>
          (e.billAllocations ?? [])
            .filter((a) => a.type === 'agst' || a.type === 'new')
            .map((a) => billKey(a.name)),
        );
      rows.push({ id: v.id, date: v.data.date, party, amount: inn, bills });
    }
    const hits = new Map<string, FlagHit>();
    const add = (key: string, list: typeof rows, what: string) => {
      const total = list.reduce((s, r) => s + r.amount, 0);
      if (total < limit) return;
      const ids = [...new Set(list.map((r) => r.id))].sort();
      if ([...hits.values()].some((h) => h.recordIds.join() === ids.join())) return;
      const first = list[0]!;
      const who = entryOf(ctx.ds, first.id);
      hits.set(key, {
        key,
        sentence: `${inr(total)} received in cash ${first.party ? `from ${ledgerName(ctx.books, first.party)} ` : ''}${what}.`,
        amount: total,
        date: first.date,
        at: who.at,
        personId: who.by,
        recordIds: ids,
      });
    };
    // A person in a day (no party: each cash sale is its own transaction).
    for (const [key, list] of groupBy(rows, (r) => (r.party ? `${r.party}:${r.date}` : `v:${r.id}`))) {
      add(
        `day:${key}`,
        list,
        `on ${day(list[0]!.date)}${list.length > 1 ? ` in ${list.length} receipts` : ''}`,
      );
    }
    // One bill paid in cash over several days.
    const byBill = rows.flatMap((r) => (r.party ? r.bills.map((b) => ({ ...r, bill: b })) : []));
    for (const [key, list] of groupBy(byBill, (r) => `${r.party}:${r.bill}`)) {
      if (list.length > 1)
        add(`bill:${key}`, list, `against one bill (${list[0]!.bill}) over ${list.length} receipts`);
    }
    return [...hits.values()];
  },
};
