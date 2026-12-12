/** A credit note (sales return / price cut) to a customer soon after a sale to them. */
import { day, inr } from '../../format';
import { ledgerName, partyOf } from '../../ledgers';
import { countedVouchers, daysBetweenDates, entryOf, groupBy } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const creditNoteAfterSale: FlagRule = {
  id: 'credit-note-after-sale',
  title: 'Credit note soon after a sale',
  severity: 'warning',
  category: 'bills',
  why: 'A credit note right after a sale cuts that sale down. It is normal for real returns; without a return of goods it can be a way to give a hidden discount or reverse a sale quietly.',
  thresholds: [
    {
      key: 'days',
      label: 'Within this many days of the sale',
      unit: 'days',
      default: 15,
      help: 'Credit notes later than this are ignored.',
      min: 0,
    },
  ],
  run(ctx) {
    const days = ctx.t('days');
    const sales = groupBy(
      countedVouchers(ctx).filter((v) => ctx.books.baseOf(v) === 'Sales' && partyOf(ctx.books, v)),
      (v) => partyOf(ctx.books, v)!,
    );
    const hits: FlagHit[] = [];
    for (const cn of ctx.vouchers) {
      if (ctx.books.baseOf(cn) !== 'Credit Note') continue;
      const party = partyOf(ctx.books, cn);
      if (!party) continue;
      const before = (sales.get(party) ?? []).filter((s) => {
        const gap = daysBetweenDates(s.data.date, cn.data.date);
        return gap >= 0 && gap <= days;
      });
      const sale = before[before.length - 1];
      if (!sale) continue;
      const who = entryOf(ctx.ds, cn.id);
      hits.push({
        key: cn.id,
        sentence: `Credit note ${cn.data.number} of ${inr(ctx.books.voucherAmount(cn))} to ${ledgerName(ctx.books, party)} on ${day(cn.data.date)}, ${daysBetweenDates(sale.data.date, cn.data.date)} days after sales bill ${sale.data.number} (${inr(ctx.books.voucherAmount(sale))}).`,
        amount: ctx.books.voucherAmount(cn),
        date: cn.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [cn.id, sale.id],
      });
    }
    return hits;
  },
};
