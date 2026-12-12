import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, type Fixture } from './insights-fixture';

const FROM = '2026-12-01';
const TO = '2026-12-31';
const run = (f: Fixture, id: string) => runFlags(f.build(), FROM, TO, { rules: [ruleById(id)!] });

function setup() {
  const f = makeFixture();
  const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
  const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
  const purchase = f.ledger('Purchase', 'Purchase Accounts');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const item = f.item('Denim 12 oz');
  const buy = (date: string, qty: number, rate: number) =>
    f.voucher(
      'Purchase',
      date,
      [
        [supplier, -qty * rate],
        [purchase, qty * rate],
      ],
      {
        partyLedgerId: supplier,
        inventoryEntries: [f.inv(item, qty, rate, true, { ledgerId: purchase })],
      },
    );
  const sell = (date: string, qty: number, rate: number) =>
    f.voucher(
      'Sales',
      date,
      [
        [cust, qty * rate],
        [sales, -qty * rate],
      ],
      {
        partyLedgerId: cust,
        inventoryEntries: [f.inv(item, qty, rate, false, { ledgerId: sales })],
      },
    );
  return { f, item, buy, sell };
}

describe('flag: negative-stock', () => {
  it('flags an item sold without stock', () => {
    const s = setup();
    s.sell('2026-12-05', 5, 100);
    expect(run(s.f, 'negative-stock')[0]!.recordIds).toEqual([s.item]);
  });

  it('ignores items with stock', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 100);
    s.sell('2026-12-05', 5, 150);
    expect(run(s.f, 'negative-stock')).toEqual([]);
  });
});

describe('flag: stock-written-off', () => {
  it('flags a stock count that found 6 of 10 pieces missing', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 1000);
    s.f.voucher('Physical Stock', '2026-12-05', [], { inventoryEntries: [s.f.inv(s.item, 4, 0, true)] });
    expect(run(s.f, 'stock-written-off')[0]!.amount).toBe(6000);
  });

  it('ignores a small shortage and a write-off journal for bad debts', () => {
    const s = setup();
    s.buy('2026-11-01', 10, 1000);
    s.f.voucher('Physical Stock', '2026-12-05', [], { inventoryEntries: [s.f.inv(s.item, 9, 0, true)] });
    const bad = s.f.ledger('Bad Debts Written Off', 'Indirect Expenses');
    const cust = s.f.ledger('Gupta Stores', 'Sundry Debtors');
    s.f.voucher('Journal', '2026-12-06', [
      [bad, 9000],
      [cust, -9000],
    ]);
    expect(run(s.f, 'stock-written-off')).toEqual([]);
  });
});
