import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, type Fixture } from './insights-fixture';

const run = (f: Fixture) =>
  runFlags(f.build(), '2026-12-01', '2026-12-31', { rules: [ruleById('bank-unreconciled')!] });

describe('flag: bank-unreconciled', () => {
  it('flags old bank entries not matched with the statement', () => {
    const f = makeFixture();
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    f.voucher('Payment', '2026-10-01', [
      [exp, 4000],
      [bank, -4000],
    ]);
    const [hit] = run(f);
    expect(hit!.amount).toBe(4000);
    expect(hit!.date).toBe('2026-10-01');
  });

  it('ignores matched and recent entries', () => {
    const f = makeFixture();
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    f.voucher('Payment', '2026-10-01', [
      [exp, 4000],
      [bank, -4000, undefined, { bankDate: '2026-10-03' }],
    ]);
    f.voucher('Payment', '2026-12-20', [
      [exp, 4000],
      [bank, -4000],
    ]);
    expect(run(f)).toEqual([]);
  });
});
