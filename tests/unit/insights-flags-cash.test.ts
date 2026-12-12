import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, RAMESH, type Fixture } from './insights-fixture';

const FROM = '2026-12-01';
const TO = '2026-12-31';
const run = (f: Fixture, id: string, o?: Parameters<Fixture['build']>[0]) =>
  runFlags(f.build(o), FROM, TO, { rules: [ruleById(id)!] });

describe('flag: cash-payment-limit (s.40A(3))', () => {
  const rule = ruleById('cash-payment-limit')!;

  it('flags cash paid to one party above ₹10,000 in a day (two payments add up)', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const a = f.voucher('Payment', '2026-12-03', [
      [supplier, 6000],
      [f.cash, -6000],
    ]);
    const b = f.voucher('Payment', '2026-12-03', [
      [supplier, 5000],
      [f.cash, -5000],
    ]);
    f.hist(a, 'create', '2026-12-03T13:12:00.000Z');
    const flags = runFlags(f.build(), FROM, TO, { rules: [rule] });
    expect(flags).toHaveLength(1);
    expect(flags[0]!.amount).toBe(11000);
    expect(flags[0]!.recordIds.sort()).toEqual([a, b].sort());
    expect(flags[0]!.personId).toBe(RAMESH);
    expect(flags[0]!.sentence).toContain('Shah Fabrics');
    expect(flags[0]!.status).toBe('open');
  });

  it('does not flag bank payments, small cash payments or a cash deposit', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Payment', '2026-12-03', [
      [supplier, 50000],
      [bank, -50000],
    ]);
    f.voucher('Payment', '2026-12-04', [
      [supplier, 9000],
      [f.cash, -9000],
    ]);
    f.voucher('Contra', '2026-12-05', [
      [bank, 80000],
      [f.cash, -80000],
    ]);
    expect(runFlags(f.build(), FROM, TO, { rules: [rule] })).toEqual([]);
  });

  it('respects the owner threshold and reviews (until the record changes)', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    f.voucher('Payment', '2026-12-03', [
      [supplier, 15000],
      [f.cash, -15000],
    ]);
    expect(
      runFlags(
        f.build({ settings: { thresholds: { 'cash-payment-limit.amount': 20000 }, disabled: [] } }),
        FROM,
        TO,
        {
          rules: [rule],
        },
      ),
    ).toEqual([]);
    const [flag] = runFlags(f.build(), FROM, TO, { rules: [rule] });
    const review = {
      flagKey: flag!.flagKey,
      ruleId: rule.id,
      status: 'ok' as const,
      note: 'Transporter',
      fingerprint: flag!.fingerprint,
      reviewedBy: RAMESH,
      reviewedAt: '2026-12-04T00:00:00Z',
    };
    expect(runFlags(f.build({ reviews: [review] }), FROM, TO, { rules: [rule] })[0]!.status).toBe('ok');
    expect(
      runFlags(f.build({ reviews: [{ ...review, fingerprint: 'old' }] }), FROM, TO, { rules: [rule] })[0]!
        .status,
    ).toBe('open');
  });
});

describe('flag: cash-receipt-limit (s.269ST)', () => {
  it('flags ₹2 lakh or more received in cash from one customer in a day, or for one bill', () => {
    const f = makeFixture();
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    f.voucher('Receipt', '2026-12-03', [
      [f.cash, 200000],
      [cust, -200000],
    ]);
    f.voucher('Receipt', '2026-12-10', [
      [f.cash, 120000],
      [cust, -120000, [{ type: 'agst', name: 'INV-9', amount: -120000 }]],
    ]);
    f.voucher('Receipt', '2026-12-11', [
      [f.cash, 100000],
      [cust, -100000, [{ type: 'agst', name: 'INV-9', amount: -100000 }]],
    ]);
    const flags = run(f, 'cash-receipt-limit');
    expect(flags.map((x) => x.amount).sort()).toEqual([200000, 220000]);
    expect(flags[0]!.severity).toBe('critical');
  });

  it('ignores smaller cash and big bank receipts', () => {
    const f = makeFixture();
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Receipt', '2026-12-03', [
      [f.cash, 150000],
      [cust, -150000],
    ]);
    f.voucher('Receipt', '2026-12-04', [
      [bank, 500000],
      [cust, -500000],
    ]);
    expect(run(f, 'cash-receipt-limit')).toEqual([]);
  });
});

describe('flag: cash-loan-limit (s.269SS / 269T)', () => {
  it('flags a loan taken in cash of ₹20,000 or more', () => {
    const f = makeFixture();
    const loan = f.ledger('Loan from Mr. Rao', 'Unsecured Loans');
    f.voucher('Receipt', '2026-12-03', [
      [f.cash, 25000],
      [loan, -25000],
    ]);
    const flags = run(f, 'cash-loan-limit');
    expect(flags).toHaveLength(1);
    expect(flags[0]!.sentence).toContain('taken as a loan in cash');
  });

  it('ignores a loan through the bank and a small cash loan', () => {
    const f = makeFixture();
    const loan = f.ledger('Loan from Mr. Rao', 'Unsecured Loans');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Receipt', '2026-12-03', [
      [bank, 500000],
      [loan, -500000],
    ]);
    f.voucher('Payment', '2026-12-04', [
      [loan, 15000],
      [f.cash, -15000],
    ]);
    expect(run(f, 'cash-loan-limit')).toEqual([]);
  });
});

describe('flag: split-under-limit', () => {
  it('flags cash payments split under ₹10,000 and bills split under the e-way bill limit', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const sales = f.ledger('Sales', 'Sales Accounts');
    const item = f.item('Denim');
    f.voucher('Payment', '2026-12-03', [
      [supplier, 6000],
      [f.cash, -6000],
    ]);
    f.voucher('Payment', '2026-12-03', [
      [supplier, 5000],
      [f.cash, -5000],
    ]);
    for (let i = 0; i < 2; i++) {
      f.voucher(
        'Sales',
        '2026-12-04',
        [
          [cust, 30000],
          [sales, -30000],
        ],
        {
          partyLedgerId: cust,
          inventoryEntries: [f.inv(item, 10, 3000, false, { ledgerId: sales })],
        },
      );
    }
    const keys = run(f, 'split-under-limit').map((x) => x.key.split(':')[0]);
    expect(keys.sort()).toEqual(['bill', 'cash']);
  });

  it('ignores one small payment and bills that are each over the limit', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const sales = f.ledger('Sales', 'Sales Accounts');
    const item = f.item('Denim');
    f.voucher('Payment', '2026-12-03', [
      [supplier, 9000],
      [f.cash, -9000],
    ]);
    f.voucher(
      'Sales',
      '2026-12-04',
      [
        [cust, 60000],
        [sales, -60000],
      ],
      {
        partyLedgerId: cust,
        inventoryEntries: [f.inv(item, 20, 3000, false, { ledgerId: sales })],
      },
    );
    expect(run(f, 'split-under-limit')).toEqual([]);
  });
});

describe('flag: duplicate-payment', () => {
  it('flags the same amount paid to one party twice within 7 days', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Payment', '2026-12-01', [
      [supplier, 25000],
      [bank, -25000],
    ]);
    f.voucher('Payment', '2026-12-05', [
      [supplier, 25000],
      [bank, -25000],
    ]);
    expect(run(f, 'duplicate-payment')).toHaveLength(1);
  });

  it('ignores equal payments far apart or of different amounts', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Payment', '2026-12-01', [
      [supplier, 25000],
      [bank, -25000],
    ]);
    f.voucher('Payment', '2026-12-20', [
      [supplier, 25000],
      [bank, -25000],
    ]);
    f.voucher('Payment', '2026-12-21', [
      [supplier, 25001],
      [bank, -25001],
    ]);
    expect(run(f, 'duplicate-payment')).toEqual([]);
  });
});

describe('flag: round-amount-payments', () => {
  it('flags big round payments', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Payment', '2026-12-01', [
      [supplier, 50000],
      [bank, -50000],
    ]);
    const [hit] = run(f, 'round-amount-payments');
    expect(hit!.amount).toBe(50000);
    expect(hit!.severity).toBe('info');
  });

  it('ignores odd amounts and small round ones', () => {
    const f = makeFixture();
    const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Payment', '2026-12-01', [
      [supplier, 49750],
      [bank, -49750],
    ]);
    f.voucher('Payment', '2026-12-02', [
      [supplier, 20000],
      [bank, -20000],
    ]);
    expect(run(f, 'round-amount-payments')).toEqual([]);
  });
});

describe('flag: journal-moves-cash', () => {
  it('flags a journal touching cash', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    f.voucher('Receipt', '2026-12-01', [
      [f.cash, 5000],
      [exp, -5000],
    ]);
    f.voucher('Journal', '2026-12-02', [
      [exp, 1000],
      [f.cash, -1000],
    ]);
    expect(run(f, 'journal-moves-cash')).toHaveLength(1);
  });

  it('ignores journals without cash or bank and ordinary payments', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const prov = f.ledger('Expenses Payable', 'Provisions');
    f.voucher('Journal', '2026-12-02', [
      [exp, 1000],
      [prov, -1000],
    ]);
    f.voucher('Payment', '2026-12-03', [
      [exp, 100],
      [f.cash, -100],
    ]);
    expect(run(f, 'journal-moves-cash')).toEqual([]);
  });
});

describe('flag: negative-cash', () => {
  it('flags cash going below zero', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    f.voucher('Payment', '2026-12-03', [
      [exp, 5000],
      [f.cash, -5000],
    ]);
    const [hit] = run(f, 'negative-cash');
    expect(hit!.amount).toBe(5000);
    expect(hit!.date).toBe('2026-12-03');
  });

  it('ignores cash that stays positive', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const cap = f.ledger('Capital', 'Capital Account');
    f.voucher('Receipt', '2026-12-01', [
      [f.cash, 10000],
      [cap, -10000],
    ]);
    f.voucher('Payment', '2026-12-03', [
      [exp, 5000],
      [f.cash, -5000],
    ]);
    expect(run(f, 'negative-cash')).toEqual([]);
  });
});

describe('flag: cash-sales-not-deposited', () => {
  it('flags cash sales still in the cash box after 3 days', () => {
    const f = makeFixture();
    const sales = f.ledger('Sales', 'Sales Accounts');
    f.voucher('Sales', '2026-12-01', [
      [f.cash, 20000],
      [sales, -20000],
    ]);
    const [hit] = run(f, 'cash-sales-not-deposited');
    expect(hit!.amount).toBe(20000);
  });

  it('ignores cash deposited the next day', () => {
    const f = makeFixture();
    const sales = f.ledger('Sales', 'Sales Accounts');
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    f.voucher('Sales', '2026-12-01', [
      [f.cash, 20000],
      [sales, -20000],
    ]);
    f.voucher('Contra', '2026-12-02', [
      [bank, 20000],
      [f.cash, -20000],
    ]);
    expect(run(f, 'cash-sales-not-deposited')).toEqual([]);
  });
});
