import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, type Fixture } from './insights-fixture';

const FROM = '2026-12-01';
const TO = '2026-12-31';
const run = (f: Fixture, id: string) => runFlags(f.build(), FROM, TO, { rules: [ruleById(id)!] });

function setup() {
  const f = makeFixture();
  const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
  const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const purchase = f.ledger('Purchase', 'Purchase Accounts');
  const item = f.item('Denim 12 oz');
  const buy = (date: string, qty: number, rate: number, ref = 'SF/1') =>
    f.voucher(
      'Purchase',
      date,
      [
        [supplier, -qty * rate],
        [purchase, qty * rate],
      ],
      {
        partyLedgerId: supplier,
        reference: ref,
        inventoryEntries: [f.inv(item, qty, rate, true, { ledgerId: purchase })],
      },
    );
  const sell = (date: string, qty: number, rate: number, discountPct = 0) => {
    const e = f.inv(item, qty, rate, false, { ledgerId: sales, discountPct });
    return f.voucher(
      'Sales',
      date,
      [
        [cust, e.amount],
        [sales, -e.amount],
      ],
      { partyLedgerId: cust, inventoryEntries: [e] },
    );
  };
  return { f, cust, supplier, sales, purchase, item, buy, sell };
}

describe('flag: duplicate-bill-number', () => {
  it('flags the same supplier bill entered twice', () => {
    const s = setup();
    s.buy('2026-12-01', 10, 100, 'SF/2291');
    s.buy('2026-12-04', 10, 100, 'SF 2291');
    expect(run(s.f, 'duplicate-bill-number')).toHaveLength(1);
  });

  it('ignores different bill numbers', () => {
    const s = setup();
    s.buy('2026-12-01', 10, 100, 'SF/1');
    s.buy('2026-12-04', 10, 100, 'SF/2');
    s.sell('2026-12-05', 1, 100);
    s.sell('2026-12-06', 1, 100);
    expect(run(s.f, 'duplicate-bill-number')).toEqual([]);
  });
});

describe('flag: large-discount', () => {
  it('flags a 20% discount', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 100);
    s.sell('2026-12-05', 5, 200, 20);
    expect(run(s.f, 'large-discount')[0]!.amount).toBe(200);
  });

  it('ignores a 10% discount', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 100);
    s.sell('2026-12-05', 5, 200, 10);
    expect(run(s.f, 'large-discount')).toEqual([]);
  });
});

describe('flag: sale-below-cost', () => {
  it('flags a sale 20% below cost', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 100);
    s.sell('2026-12-05', 5, 80);
    expect(run(s.f, 'sale-below-cost')[0]!.amount).toBe(100);
  });

  it('ignores a sale 2% below cost or above it', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 100);
    s.sell('2026-12-05', 2, 98);
    s.sell('2026-12-06', 2, 150);
    expect(run(s.f, 'sale-below-cost')).toEqual([]);
  });
});

describe('flag: credit-note-after-sale', () => {
  it('flags a credit note 4 days after a sale to the same customer', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 100);
    const sale = s.sell('2026-12-01', 5, 200);
    const cn = s.f.voucher(
      'Credit Note',
      '2026-12-05',
      [
        [s.sales, 500],
        [s.cust, -500],
      ],
      { partyLedgerId: s.cust },
    );
    expect(run(s.f, 'credit-note-after-sale')[0]!.recordIds).toEqual([cn, sale]);
  });

  it('ignores a credit note a month later', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 100);
    s.sell('2026-11-20', 5, 200);
    s.f.voucher(
      'Credit Note',
      '2026-12-28',
      [
        [s.sales, 500],
        [s.cust, -500],
      ],
      { partyLedgerId: s.cust },
    );
    expect(run(s.f, 'credit-note-after-sale')).toEqual([]);
  });
});

describe('flag: suspense-usage', () => {
  it('flags an amount parked in Suspense', () => {
    const s = setup();
    const susp = s.f.ledger('Suspense', 'Suspense A/c');
    s.f.voucher('Journal', '2026-12-05', [
      [susp, 1000],
      [s.cust, -1000],
    ]);
    expect(run(s.f, 'suspense-usage')[0]!.amount).toBe(1000);
  });

  it('ignores books without suspense entries', () => {
    const s = setup();
    s.f.ledger('Suspense', 'Suspense A/c');
    s.f.voucher('Journal', '2026-12-05', [
      [s.supplier, 1000],
      [s.cust, -1000],
    ]);
    expect(run(s.f, 'suspense-usage')).toEqual([]);
  });
});

describe('flag: expense-spike', () => {
  const months = ['2026-09-10', '2026-10-10', '2026-11-10'];
  it('flags a head at 4× its usual spend (warning)', () => {
    const f = makeFixture();
    const rent = f.ledger('Repairs', 'Indirect Expenses');
    for (const d of months)
      f.voucher('Payment', d, [
        [rent, 10000],
        [f.cash, -10000],
      ]);
    f.voucher('Payment', '2026-12-10', [
      [rent, 40000],
      [f.cash, -40000],
    ]);
    const [hit] = run(f, 'expense-spike');
    expect(hit!.amount).toBe(40000);
    expect(hit!.severity).toBe('warning');
  });

  it('ignores a normal month', () => {
    const f = makeFixture();
    const rent = f.ledger('Repairs', 'Indirect Expenses');
    for (const d of months)
      f.voucher('Payment', d, [
        [rent, 10000],
        [f.cash, -10000],
      ]);
    f.voucher('Payment', '2026-12-10', [
      [rent, 12000],
      [f.cash, -12000],
    ]);
    expect(run(f, 'expense-spike')).toEqual([]);
  });
});
