import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, PRIYA, RAMESH, type Fixture } from './insights-fixture';

const FROM = '2026-12-01';
const TO = '2026-12-31';
const run = (f: Fixture, id: string) => runFlags(f.build(), FROM, TO, { rules: [ruleById(id)!] });

/** A customer, a sales ledger and one sales bill of `amount` dated `date`. */
function sale(f: Fixture, date = '2026-12-01', amount = 50000) {
  const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const id = f.voucher(
    'Sales',
    date,
    [
      [cust, amount, [{ type: 'new', name: 'INV-1', amount }]],
      [sales, -amount],
    ],
    { partyLedgerId: cust },
  );
  return { cust, sales, id };
}

/** The bill's data with every amount scaled (an older version). */
function scaled(f: Fixture, id: string, k: number) {
  const d = f.dataCopy(id);
  for (const e of d.ledgerEntries as { amount: number; billAllocations?: { amount: number }[] }[]) {
    e.amount *= k;
    for (const a of e.billAllocations ?? []) a.amount *= k;
  }
  return d;
}

describe('flag: deleted-bills', () => {
  it('flags a deleted bill (critical) with its last amount and who deleted it', () => {
    const f = makeFixture();
    const { id } = sale(f);
    const before = f.dataCopy(id);
    f.remove(id);
    f.hist(id, 'create', '2026-12-01T05:00:00Z', RAMESH, before);
    f.hist(id, 'delete', '2026-12-04T09:00:00Z', PRIYA, {}, before);
    const [hit] = run(f, 'deleted-bills');
    expect(hit!.severity).toBe('critical');
    expect(hit!.amount).toBe(50000);
    expect(hit!.personId).toBe(PRIYA);
    expect(hit!.sentence).toContain('Priya Shah');
  });

  it('a deleted payment is only a warning, and nothing deleted → no flag', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const p = f.voucher('Payment', '2026-12-02', [
      [exp, 100],
      [f.cash, -100],
    ]);
    expect(run(f, 'deleted-bills')).toEqual([]);
    const before = f.dataCopy(p);
    f.remove(p);
    f.hist(p, 'delete', '2026-12-04T09:00:00Z', RAMESH, {}, before);
    expect(run(f, 'deleted-bills')[0]!.severity).toBe('warning');
  });
});

describe('flag: cancelled-bills', () => {
  it('flags a cancelled bill, naming who cancelled it', () => {
    const f = makeFixture();
    const { id } = sale(f);
    const before = f.dataCopy(id);
    f.alter(id, (d) => (d.isCancelled = true));
    f.hist(id, 'alter', '2026-12-03T05:00:00Z', PRIYA, undefined, before);
    const [hit] = run(f, 'cancelled-bills');
    expect(hit!.personId).toBe(PRIYA);
    expect(hit!.amount).toBe(50000);
  });

  it('ignores live bills', () => {
    const f = makeFixture();
    sale(f);
    expect(run(f, 'cancelled-bills')).toEqual([]);
  });
});

describe('flag: altered-after-creation', () => {
  it('an amount change is critical', () => {
    const f = makeFixture();
    const { id } = sale(f);
    f.hist(id, 'alter', '2026-12-03T05:00:00Z', RAMESH, undefined, scaled(f, id, 1.2));
    const [hit] = run(f, 'altered-after-creation');
    expect(hit!.severity).toBe('critical');
    expect(hit!.sentence).toContain('₹60,000');
  });

  it('a narration change is a warning; saved with no change is ignored', () => {
    const f = makeFixture();
    const { id } = sale(f);
    const before = f.dataCopy(id);
    f.hist(id, 'alter', '2026-12-02T05:00:00Z', RAMESH, undefined, before);
    expect(run(f, 'altered-after-creation')).toEqual([]);
    f.alter(id, (d) => (d.narration = 'Rate as per PO'));
    f.hist(id, 'alter', '2026-12-03T05:00:00Z', RAMESH, undefined, before);
    expect(run(f, 'altered-after-creation')[0]!.severity).toBe('warning');
  });
});

describe('flag: altered-after-payment', () => {
  it('flags a bill changed after a receipt against it', () => {
    const f = makeFixture();
    const { cust, id } = sale(f);
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    const r = f.voucher('Receipt', '2026-12-02', [
      [bank, 20000],
      [cust, -20000, [{ type: 'agst', name: 'INV-1', amount: -20000 }]],
    ]);
    f.hist(r, 'create', '2026-12-02T05:00:00Z');
    f.hist(id, 'alter', '2026-12-05T05:00:00Z', RAMESH, undefined, scaled(f, id, 1.2));
    const [hit] = run(f, 'altered-after-payment');
    expect(hit!.recordIds).toEqual([id, r]);
  });

  it('ignores a change made before any payment', () => {
    const f = makeFixture();
    const { cust, id } = sale(f);
    const bank = f.ledger('HDFC Bank', 'Bank Accounts');
    const r = f.voucher('Receipt', '2026-12-10', [
      [bank, 20000],
      [cust, -20000, [{ type: 'agst', name: 'INV-1', amount: -20000 }]],
    ]);
    f.hist(r, 'create', '2026-12-10T05:00:00Z');
    f.hist(id, 'alter', '2026-12-05T05:00:00Z', RAMESH, undefined, scaled(f, id, 1.2));
    expect(run(f, 'altered-after-payment')).toEqual([]);
  });
});

describe('flag: back-dated-entry / future-dated-entry', () => {
  it('flags an entry typed 34 days after its date, and future dates', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const old = f.voucher('Payment', '2026-11-01', [
      [exp, 100],
      [f.cash, -100],
    ]);
    const soon = f.voucher('Payment', '2026-12-20', [
      [exp, 100],
      [f.cash, -100],
    ]);
    const far = f.voucher('Payment', '2027-02-01', [
      [exp, 100],
      [f.cash, -100],
    ]);
    for (const id of [old, soon, far]) f.hist(id, 'create', '2026-12-05T05:00:00Z');
    expect(run(f, 'back-dated-entry').map((h) => h.key)).toEqual([old]);
    const future = run(f, 'future-dated-entry');
    expect(Object.fromEntries(future.map((h) => [h.key, h.severity]))).toEqual({
      [soon]: 'info',
      [far]: 'warning',
    });
  });

  it('ignores entries typed within a few days of their date', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const v = f.voucher('Payment', '2026-12-01', [
      [exp, 100],
      [f.cash, -100],
    ]);
    f.hist(v, 'create', '2026-12-05T05:00:00Z');
    expect(run(f, 'back-dated-entry')).toEqual([]);
    expect(run(f, 'future-dated-entry')).toEqual([]);
  });
});

describe('flag: opening-balance-changed', () => {
  it('flags a changed opening balance', () => {
    const f = makeFixture();
    const bank = f.ledger('HDFC Bank', 'Bank Accounts', { openingBalance: 5000 });
    f.hist(bank, 'alter', '2026-12-03T05:00:00Z', RAMESH, undefined, {
      ...f.dataCopy(bank),
      openingBalance: 1000,
    });
    const [hit] = run(f, 'opening-balance-changed');
    expect(hit!.amount).toBe(4000);
    expect(hit!.sentence).toContain('HDFC Bank');
  });

  it('ignores other ledger changes', () => {
    const f = makeFixture();
    const bank = f.ledger('HDFC Bank', 'Bank Accounts', { openingBalance: 5000 });
    f.hist(bank, 'alter', '2026-12-03T05:00:00Z', RAMESH, undefined, { ...f.dataCopy(bank), phone: '99' });
    expect(run(f, 'opening-balance-changed')).toEqual([]);
  });
});

describe('flag: closed-period-change', () => {
  it('flags a change to last year’s entry after the year closed', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const v = f.voucher('Payment', '2026-03-15', [
      [exp, 100],
      [f.cash, -100],
    ]);
    f.hist(v, 'alter', '2026-12-05T05:00:00Z', RAMESH, undefined, f.dataCopy(v));
    expect(run(f, 'closed-period-change')).toHaveLength(1);
  });

  it('ignores changes to this year’s entries', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const v = f.voucher('Payment', '2026-11-15', [
      [exp, 100],
      [f.cash, -100],
    ]);
    f.hist(v, 'alter', '2026-12-05T05:00:00Z', RAMESH, undefined, f.dataCopy(v));
    expect(run(f, 'closed-period-change')).toEqual([]);
  });
});

describe('flag: edit-log-tampering', () => {
  it('flags a deleted edit-log entry, not a new one', () => {
    const f = makeFixture();
    const log = f.put('editLog', {
      recordId: 'x',
      recordKind: 'voucher',
      action: 'create',
      version: 1,
      at: '',
      user: 'Guest',
      before: null,
    } as never);
    f.hist(log, 'create', '2026-12-02T05:00:00Z');
    expect(run(f, 'edit-log-tampering')).toEqual([]);
    f.hist(log, 'delete', '2026-12-03T05:00:00Z', PRIYA, {}, f.dataCopy(log));
    expect(run(f, 'edit-log-tampering')[0]!.severity).toBe('critical');
  });
});

describe('flag: edit-burst', () => {
  it('flags 20 changes by one person within 30 minutes, not 19', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const v = f.voucher('Payment', '2026-12-01', [
      [exp, 100],
      [f.cash, -100],
    ]);
    const at = (m: number) => new Date(Date.parse('2026-12-03T05:00:00Z') + m * 60000).toISOString();
    for (let i = 0; i < 19; i++) f.hist(v, 'alter', at(i), RAMESH, undefined, f.dataCopy(v));
    expect(run(f, 'edit-burst')).toEqual([]);
    f.hist(v, 'alter', at(25), RAMESH, undefined, f.dataCopy(v));
    expect(run(f, 'edit-burst')).toHaveLength(1);
  });
});

describe('flag: many-cancellations', () => {
  it('flags 5 deletions by one person in a week, not 4', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const ids = Array.from({ length: 5 }, () =>
      f.voucher('Payment', '2026-12-01', [
        [exp, 100],
        [f.cash, -100],
      ]),
    );
    ids
      .slice(0, 4)
      .forEach((id, i) => f.hist(id, 'delete', `2026-12-0${i + 2}T05:00:00Z`, PRIYA, {}, f.dataCopy(id)));
    expect(run(f, 'many-cancellations')).toEqual([]);
    f.hist(ids[4]!, 'delete', '2026-12-07T05:00:00Z', PRIYA, {}, f.dataCopy(ids[4]!));
    expect(run(f, 'many-cancellations')[0]!.personId).toBe(PRIYA);
  });
});

describe('flag: unusual-hours', () => {
  it('flags saves late at night and on Sundays, not office hours', () => {
    const f = makeFixture();
    const exp = f.ledger('Office Expenses', 'Indirect Expenses');
    const v = f.voucher('Payment', '2026-12-01', [
      [exp, 100],
      [f.cash, -100],
    ]);
    f.hist(v, 'create', '2026-12-08T05:00:00Z'); // Tue 10:30 IST
    expect(run(f, 'unusual-hours')).toEqual([]);
    f.hist(v, 'alter', '2026-12-08T17:45:00Z', RAMESH, undefined, f.dataCopy(v)); // Tue 23:15 IST
    f.hist(v, 'alter', '2026-12-06T06:00:00Z', PRIYA, undefined, f.dataCopy(v)); // Sun 11:30 IST
    expect(run(f, 'unusual-hours')).toHaveLength(2);
  });
});
