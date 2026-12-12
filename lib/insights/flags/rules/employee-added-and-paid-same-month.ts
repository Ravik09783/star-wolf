/** An employee created and paid in the same month (the "ghost employee" check). */
import { dateTime, inr, monthLabel } from '../../format';
import { ledgerName } from '../../ledgers';
import { istDate, moneyOut, who } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

export const employeeAddedAndPaid: FlagRule = {
  id: 'employee-added-and-paid-same-month',
  title: 'New employee paid in the same month',
  severity: 'critical',
  category: 'payroll',
  why: 'A person added to payroll and paid in the same month may be a genuine new joiner — or a made-up employee whose salary goes to someone else. Check they really work for you.',
  thresholds: [],
  needsHistory: true,
  run(ctx) {
    const hits: FlagHit[] = [];
    const created = ctx.ds.history.filter((h) => h.kind === 'employee' && h.op === 'create');
    if (!created.length) return [];
    const payroll = ctx.books.vouchers.filter(
      (v) => ctx.books.baseOf(v) === 'Payroll' && !v.data.isCancelled,
    );
    for (const h of created) {
      const month = istDate(h.changedAt).slice(0, 7);
      const emp = ctx.ds.store.get<'employee'>(h.recordId);
      const name =
        emp?.data.name ?? (h.data && typeof h.data.name === 'string' ? h.data.name : 'an employee');
      let paid = 0;
      const ids: string[] = [];
      for (const v of payroll) {
        if (v.data.date.slice(0, 7) !== month) continue;
        const line = v.data.payroll?.employees.find((e) => e.employeeId === h.recordId);
        if (!line) continue;
        paid += line.lines.reduce((s, l) => s + Math.max(0, l.amount), 0);
        ids.push(v.id);
      }
      for (const v of ctx.books.vouchers) {
        if (v.data.date.slice(0, 7) !== month || !ctx.books.postsToAccounts(v)) continue;
        const toEmp = v.data.ledgerEntries.some(
          (e) =>
            e.amount > 0 &&
            ledgerName(ctx.books, e.ledgerId).trim().toLowerCase() === name.trim().toLowerCase(),
        );
        if (toEmp && moneyOut(ctx.books, v) > 0) {
          paid += moneyOut(ctx.books, v);
          ids.push(v.id);
        }
      }
      if (!ids.length) continue;
      const lastDate = ctx.books.voucherById.get(ids[ids.length - 1]!)?.data.date ?? `${month}-01`;
      if (lastDate < ctx.from || `${month}-01` > ctx.to) continue;
      hits.push({
        key: h.recordId,
        sentence: `Employee '${name}' was added by ${who(ctx.ds, h.changedBy)} on ${dateTime(h.changedAt)} and paid ${paid ? inr(paid) : 'salary'} in ${monthLabel(`${month}-01`)}.`,
        amount: paid || undefined,
        date: lastDate,
        at: h.changedAt,
        personId: h.changedBy,
        recordIds: [h.recordId, ...ids.slice(0, 10)],
      });
    }
    return hits;
  },
};
