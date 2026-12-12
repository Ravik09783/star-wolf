import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, PRIYA, type Fixture } from './insights-fixture';

const FROM = '2026-12-01';
const TO = '2026-12-31';
const run = (f: Fixture, id: string) => runFlags(f.build(), FROM, TO, { rules: [ruleById(id)!] });

describe('flag: salary-outside-payroll', () => {
  it('flags a salary paid directly when payroll is in use', () => {
    const f = makeFixture();
    f.employee('Raju Verma');
    const salaries = f.ledger('Salaries', 'Indirect Expenses');
    f.voucher('Payment', '2026-12-05', [
      [salaries, 15000],
      [f.cash, -15000],
    ]);
    expect(run(f, 'salary-outside-payroll')[0]!.amount).toBe(15000);
  });

  it('ignores direct salaries when the company does not use payroll', () => {
    const f = makeFixture();
    const salaries = f.ledger('Salaries', 'Indirect Expenses');
    f.voucher('Payment', '2026-12-05', [
      [salaries, 15000],
      [f.cash, -15000],
    ]);
    expect(run(f, 'salary-outside-payroll')).toEqual([]);
  });
});

describe('flag: employee-added-and-paid-same-month', () => {
  it('flags an employee created and paid in the same month', () => {
    const f = makeFixture();
    const emp = f.employee('Raju Verma');
    const ledger = f.ledger('Raju Verma', 'Loans & Advances (Asset)');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.hist(emp, 'create', '2026-12-02T05:00:00Z', PRIYA);
    f.voucher('Payment', '2026-12-10', [
      [ledger, 18000],
      [bank, -18000],
    ]);
    const [hit] = run(f, 'employee-added-and-paid-same-month');
    expect(hit!.severity).toBe('critical');
    expect(hit!.amount).toBe(18000);
  });

  it('ignores an employee who joined months earlier', () => {
    const f = makeFixture();
    const emp = f.employee('Raju Verma');
    const ledger = f.ledger('Raju Verma', 'Loans & Advances (Asset)');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.hist(emp, 'create', '2026-10-02T05:00:00Z', PRIYA);
    f.voucher('Payment', '2026-12-10', [
      [ledger, 18000],
      [bank, -18000],
    ]);
    expect(run(f, 'employee-added-and-paid-same-month')).toEqual([]);
  });
});
