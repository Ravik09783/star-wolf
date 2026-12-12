import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, PRIYA, RAMESH, type Fixture } from './insights-fixture';

const FROM = '2026-12-01';
const TO = '2026-12-31';
const run = (f: Fixture, id: string) => runFlags(f.build(), FROM, TO, { rules: [ruleById(id)!] });

function setup() {
  const f = makeFixture();
  const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors', {
    bank: { accountNo: '111', ifsc: 'HDFC0001' } as never,
  });
  const bank = f.ledger('HDFC Bank', 'Bank Accounts');
  return { f, supplier, bank };
}

describe('flag: supplier-bank-changed', () => {
  it('flags a payment soon after the supplier’s bank account changed', () => {
    const { f, supplier, bank } = setup();
    const before = { ...f.dataCopy(supplier), bank: { accountNo: '999', ifsc: 'SBIN0001' } };
    f.hist(supplier, 'alter', '2026-12-01T05:00:00Z', PRIYA, undefined, before);
    const p = f.voucher('Payment', '2026-12-03', [
      [supplier, 80000],
      [bank, -80000],
    ]);
    const [hit] = run(f, 'supplier-bank-changed');
    expect(hit!.severity).toBe('critical');
    expect(hit!.recordIds).toEqual([supplier, p]);
    expect(hit!.personId).toBe(PRIYA);
  });

  it('ignores other changes to the supplier', () => {
    const { f, supplier, bank } = setup();
    f.hist(supplier, 'alter', '2026-12-01T05:00:00Z', PRIYA, undefined, {
      ...f.dataCopy(supplier),
      phone: '1',
    });
    f.voucher('Payment', '2026-12-03', [
      [supplier, 80000],
      [bank, -80000],
    ]);
    expect(run(f, 'supplier-bank-changed')).toEqual([]);
  });
});

describe('flag: new-party-paid-same-day / new-party-large-first-payment', () => {
  it('flags a party created and paid the same day, with a large first payment', () => {
    const { f, supplier, bank } = setup();
    f.hist(supplier, 'create', '2026-12-03T04:00:00Z', RAMESH);
    const p = f.voucher('Payment', '2026-12-03', [
      [supplier, 150000],
      [bank, -150000],
    ]);
    f.hist(p, 'create', '2026-12-03T06:00:00Z', RAMESH);
    expect(run(f, 'new-party-paid-same-day').map((h) => h.key)).toEqual([p]);
    expect(run(f, 'new-party-large-first-payment')[0]!.amount).toBe(150000);
  });

  it('ignores old parties and small first payments', () => {
    const { f, supplier, bank } = setup();
    f.hist(supplier, 'create', '2026-08-03T04:00:00Z', RAMESH);
    const p = f.voucher('Payment', '2026-12-03', [
      [supplier, 150000],
      [bank, -150000],
    ]);
    f.hist(p, 'create', '2026-12-03T06:00:00Z', RAMESH);
    expect(run(f, 'new-party-paid-same-day')).toEqual([]);
    expect(run(f, 'new-party-large-first-payment')).toEqual([]);
    const g = setup();
    g.f.hist(g.supplier, 'create', '2026-12-02T04:00:00Z', RAMESH);
    g.f.voucher('Payment', '2026-12-10', [
      [g.supplier, 5000],
      [g.bank, -5000],
    ]);
    expect(run(g.f, 'new-party-large-first-payment')).toEqual([]);
  });
});

describe('flag: deleted-masters', () => {
  it('flags a deleted party', () => {
    const { f, supplier } = setup();
    const before = f.dataCopy(supplier);
    f.remove(supplier);
    f.hist(supplier, 'delete', '2026-12-03T05:00:00Z', PRIYA, {}, before);
    expect(run(f, 'deleted-masters')[0]!.sentence).toContain("'Shah Fabrics'");
  });

  it('ignores a deleted voucher', () => {
    const { f, supplier, bank } = setup();
    const p = f.voucher('Payment', '2026-12-03', [
      [supplier, 100],
      [bank, -100],
    ]);
    f.hist(p, 'delete', '2026-12-03T05:00:00Z', PRIYA, {}, f.dataCopy(p));
    expect(run(f, 'deleted-masters')).toEqual([]);
  });
});

describe('flag: journal-write-off', () => {
  it('flags a customer balance written off to an expense', () => {
    const f = makeFixture();
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const bad = f.ledger('Bad Debts', 'Indirect Expenses');
    f.voucher('Journal', '2026-12-05', [
      [bad, 5000],
      [cust, -5000],
    ]);
    expect(run(f, 'journal-write-off')[0]!.amount).toBe(5000);
  });

  it('ignores journals between two customers and tiny amounts', () => {
    const f = makeFixture();
    const a = f.ledger('Mehta Traders', 'Sundry Debtors');
    const b = f.ledger('Mehta & Sons', 'Sundry Debtors');
    const bad = f.ledger('Bad Debts', 'Indirect Expenses');
    f.voucher('Journal', '2026-12-05', [
      [b, 5000],
      [a, -5000],
    ]);
    f.voucher('Journal', '2026-12-06', [
      [bad, 500],
      [a, -500],
    ]);
    expect(run(f, 'journal-write-off')).toEqual([]);
  });
});

describe('flag: unadjusted-on-account', () => {
  it('flags old money not matched to a bill', () => {
    const f = makeFixture();
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Receipt', '2026-10-01', [
      [bank, 10000],
      [cust, -10000, [{ type: 'on-account', name: '', amount: -10000 }]],
    ]);
    expect(run(f, 'unadjusted-on-account')[0]!.amount).toBe(10000);
  });

  it('ignores recent on-account money', () => {
    const f = makeFixture();
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Receipt', '2026-12-20', [
      [bank, 10000],
      [cust, -10000, [{ type: 'on-account', name: '', amount: -10000 }]],
    ]);
    expect(run(f, 'unadjusted-on-account')).toEqual([]);
  });
});

describe('flag: supplier-advance-unadjusted', () => {
  it('flags an old supplier advance with no bill against it', () => {
    const { f, supplier, bank } = setup();
    f.voucher('Payment', '2026-09-01', [
      [supplier, 30000, [{ type: 'advance', name: 'ADV-1', amount: 30000 }]],
      [bank, -30000],
    ]);
    expect(run(f, 'supplier-advance-unadjusted')[0]!.amount).toBe(30000);
  });

  it('ignores an advance used by a bill', () => {
    const { f, supplier, bank } = setup();
    const purchase = f.ledger('Purchase', 'Purchase Accounts');
    f.voucher('Payment', '2026-09-01', [
      [supplier, 30000, [{ type: 'advance', name: 'ADV-1', amount: 30000 }]],
      [bank, -30000],
    ]);
    f.voucher('Purchase', '2026-09-10', [
      [supplier, -30000, [{ type: 'agst', name: 'ADV-1', amount: -30000 }]],
      [purchase, 30000],
    ]);
    expect(run(f, 'supplier-advance-unadjusted')).toEqual([]);
  });
});
