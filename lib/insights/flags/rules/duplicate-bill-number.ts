/** Two purchase bills with the same supplier bill number, or two sales bills with the same number in a year. */
import { day, inr } from '../../format';
import { fyLabel, fyStartOf } from '../../periods';
import { ledgerName, partyOf } from '../../ledgers';
import { entryOf, groupBy } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

/** Bill numbers compared without spaces and separators: 'SF/2291', 'SF-2291' and 'SF 2291' are one bill. */
const norm = (s: string) =>
  s
    .trim()
    .replace(/[\s\-/._]+/g, '')
    .toLowerCase();

export const duplicateBillNumber: FlagRule = {
  id: 'duplicate-bill-number',
  title: 'Same bill number twice',
  severity: 'warning',
  category: 'bills',
  why: 'A supplier’s bill entered twice means you may pay it twice. Two of your own sales bills with one number breaks the GST rule that every invoice number is unique in a year.',
  law: 'CGST Rules, 2017 rule 46(b): invoice numbers must be unique for a financial year.',
  thresholds: [],
  run(ctx) {
    const fyStart = ctx.books.company.data.fyStart;
    const live = ctx.books.vouchers.filter((v) => !v.data.isCancelled && !v.data.isOptional);
    const inPeriod = (ids: { data: { date: string } }[]) =>
      ids.some((v) => v.data.date >= ctx.from && v.data.date <= ctx.to);
    const hits: FlagHit[] = [];
    const purchases = live.filter((v) => ctx.books.baseOf(v) === 'Purchase' && v.data.reference?.trim());
    for (const [key, list] of groupBy(
      purchases,
      (v) => `${partyOf(ctx.books, v)}:${norm(v.data.reference!)}`,
    )) {
      if (list.length < 2 || !inPeriod(list)) continue;
      const who = entryOf(ctx.ds, list[list.length - 1]!.id);
      const party = partyOf(ctx.books, list[0]!);
      hits.push({
        key: `p:${key}`,
        sentence: `Supplier bill ${list[0]!.data.reference} from ${party ? ledgerName(ctx.books, party) : 'a supplier'} is entered ${list.length} times (${list.map((v) => `${day(v.data.date)}, ${inr(ctx.books.voucherAmount(v))}`).join('; ')}).`,
        amount: ctx.books.voucherAmount(list[list.length - 1]!),
        date: list[list.length - 1]!.data.date,
        at: who.at,
        personId: who.by,
        recordIds: list.map((v) => v.id),
      });
    }
    const sales = live.filter((v) => ctx.books.baseOf(v) === 'Sales' && v.data.number?.trim());
    for (const [key, list] of groupBy(
      sales,
      (v) => `${v.data.voucherTypeId}:${fyStartOf(v.data.date, fyStart)}:${norm(v.data.number)}`,
    )) {
      if (list.length < 2 || !inPeriod(list)) continue;
      const who = entryOf(ctx.ds, list[list.length - 1]!.id);
      hits.push({
        key: `s:${key}`,
        sentence: `Sales bill number ${list[0]!.data.number} is used ${list.length} times in ${fyLabel(list[0]!.data.date, fyStart)}.`,
        date: list[list.length - 1]!.data.date,
        at: who.at,
        personId: who.by,
        recordIds: list.map((v) => v.id),
      });
    }
    return hits;
  },
};
