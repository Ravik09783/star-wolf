/** Salary or staff-advance payments made outside payroll, when the company runs payroll in Tally. */
import { day, inr } from '../../format';
import { classify, ledgerName, voucherLabel } from '../../ledgers';
import { entryOf } from '../helpers';
import type { FlagHit, FlagRule } from '../types';

const STAFF_RE = /staff|employee|salary|wage/i;

export const salaryOutsidePayroll: FlagRule = {
  id: 'salary-outside-payroll',
  title: 'Salary paid outside payroll',
  severity: 'warning',
  category: 'payroll',
  why: 'When salaries run through payroll, every rupee is tied to an employee and their attendance. A salary or staff advance paid directly skips that link, so nobody checks who it went to.',
  thresholds: [],
  run(ctx) {
    const employees = ctx.ds.store.list(ctx.ds.companyId, 'employee');
    const hasPayroll =
      employees.length > 0 || ctx.books.vouchers.some((v) => ctx.books.baseOf(v) === 'Payroll');
    if (!hasPayroll) return [];
    const c = classify(ctx.books);
    const names = new Set(employees.map((e) => e.data.name.trim().toLowerCase()));
    const hits: FlagHit[] = [];
    for (const v of ctx.vouchers) {
      const base = ctx.books.baseOf(v);
      if (base === 'Payroll' || base === 'Attendance') continue;
      if (!v.data.ledgerEntries.some((e) => c.money.has(e.ledgerId) && e.amount < 0)) continue;
      const line = v.data.ledgerEntries.find(
        (e) =>
          e.amount > 0 &&
          (c.salary.has(e.ledgerId) ||
            (c.loansGiven.has(e.ledgerId) && STAFF_RE.test(ledgerName(ctx.books, e.ledgerId))) ||
            names.has(ledgerName(ctx.books, e.ledgerId).trim().toLowerCase())),
      );
      if (!line) continue;
      const who = entryOf(ctx.ds, v.id);
      hits.push({
        key: v.id,
        sentence: `${voucherLabel(ctx.books, v)} on ${day(v.data.date)} paid ${inr(line.amount)} to '${ledgerName(ctx.books, line.ledgerId)}' directly, not through payroll.`,
        amount: line.amount,
        date: v.data.date,
        at: who.at,
        personId: who.by,
        recordIds: [v.id],
      });
    }
    return hits;
  },
};
