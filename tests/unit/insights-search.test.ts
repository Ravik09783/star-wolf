import { describe, expect, it } from 'vitest';
import { parseQuery } from '@/lib/insights/query';
import type { Dataset } from '@/lib/insights/types';
import { buildSearchVM, highlight, SEARCH_LIMIT } from '@/lib/insights/views/search';
import { makeFixture, PRIYA, RAMESH } from './insights-fixture';

const query = (ds: Dataset, q: string) => parseQuery({ q }, ds.today, { fyStart: '2026-04-01' });

function setup() {
  const f = makeFixture();
  const shah = f.ledger('Shah Fabrics', 'Sundry Creditors', { gstin: '27ABCDE1234F1Z5' });
  const mehta = f.ledger('Mehta Traders', 'Sundry Debtors');
  const purchase = f.ledger('Purchase', 'Purchase Accounts');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const bank = f.ledger('HDFC Bank', 'Bank Accounts');
  const denim = f.item('Denim 12 oz', { hsn: '5209' });
  const buy = f.voucher(
    'Purchase',
    '2026-12-01',
    [
      [shah, -45000],
      [purchase, 45000],
    ],
    { partyLedgerId: shah, reference: 'SF/2291' },
  );
  const sale = f.voucher(
    'Sales',
    '2026-12-02',
    [
      [mehta, 12500],
      [sales, -12500],
    ],
    { partyLedgerId: mehta, number: '45' },
  );
  const pay = f.voucher(
    'Payment',
    '2026-12-05',
    [
      [shah, 45000],
      [bank, -45000],
    ],
    { partyLedgerId: bank, narration: 'cheque 000123' },
  );
  // A stock transfer: no money moves, so it is a Stock entry, not a payment.
  const move = f.voucher('Stock Journal', '2026-12-07', [], {
    narration: 'Moved to Pune godown',
    inventoryEntries: [f.inv(denim, 10, 500, false), f.inv(denim, 10, 500, true)],
  });
  f.hist(buy, 'create', '2026-12-01T05:00:00.000Z', RAMESH);
  const before = f.dataCopy(sale);
  f.remove(sale);
  f.hist(sale, 'delete', '2026-12-06T05:00:00.000Z', PRIYA, {}, before);
  return { f, shah, mehta, buy, sale, pay, move };
}

describe('highlight', () => {
  it('marks every word, case-insensitive, merged', () => {
    // The whole phrase is one range; words in another order are marked one by one.
    expect(highlight('Shah Fabrics', 'shah fab')).toEqual([[0, 8]]);
    expect(highlight('Shah Fabrics', 'fab SHAH')).toEqual([
      [0, 4],
      [5, 8],
    ]);
    expect(highlight('Shah Fabrics', 'shah fabrics')).toEqual([[0, 12]]);
    expect(highlight('abcabc', 'abc')).toEqual([[0, 6]]);
    expect(highlight('', 'x')).toEqual([]);
    expect(highlight('text', '  ')).toEqual([]);
  });
  it('an amount typed without commas marks the formatted amount', () => {
    const text = 'Shah Fabrics — ₹45,000 on 1 Dec 2026';
    const [r] = highlight(text, '45000');
    expect(text.slice(r![0], r![1])).toBe('45,000');
  });
});

describe('buildSearchVM', () => {
  it('empty query: tips, no groups', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildSearchVM(ds, query(ds, ''));
    expect(vm.groups).toEqual([]);
    expect(vm.tips.length).toBeGreaterThan(0);
    expect(vm.empty).toBeTruthy();
  });

  it('a supplier bill number finds the bill', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildSearchVM(ds, query(ds, 'SF/2291'));
    const bills = vm.groups.find((g) => g.group === 'Bills')!;
    expect(bills.items.map((i) => i.key)).toEqual([s.buy]);
    expect(bills.items[0]!.match.length).toBeGreaterThan(0);
    expect(bills.items[0]!.href).toContain(s.buy);
  });

  it('a partial name finds the party, its bills and payments; every word must match', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildSearchVM(ds, query(ds, 'shah fab'));
    const groups = Object.fromEntries(vm.groups.map((g) => [g.group, g.items.map((i) => i.key)]));
    expect(groups.Parties).toEqual([s.shah]);
    expect(groups.Bills).toEqual([s.buy]);
    expect(groups.Payments).toEqual([s.pay]);
    expect(vm.groups.find((g) => g.group === 'Parties')!.items[0]!.labelMatch).toEqual([[0, 8]]);
    expect(buildSearchVM(ds, query(ds, 'shah zebra')).total).toBe(0);
  });

  it('a stock transfer is listed under Stock, not Payments', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildSearchVM(ds, query(ds, 'Pune godown'));
    const groups = Object.fromEntries(vm.groups.map((g) => [g.group, g.items.map((i) => i.key)]));
    expect(groups.Stock).toEqual([s.move]);
    expect(groups.Payments).toBeUndefined();
    expect(vm.groups.find((g) => g.group === 'Stock')!.items[0]!.label).toMatch(/^Stock transfer/);
  });

  it('an amount finds bills and payments within ₹1', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildSearchVM(ds, query(ds, '45,000'));
    const keys = vm.groups.flatMap((g) => g.items.map((i) => i.key));
    expect(keys).toEqual(expect.arrayContaining([s.buy, s.pay]));
    expect(buildSearchVM(ds, query(ds, '45001')).groups.flatMap((g) => g.items.map((i) => i.key))).toEqual(
      expect.arrayContaining([s.buy, s.pay]),
    );
  });

  it('finds deleted bills, changes by person, items by HSN and GSTIN', () => {
    const s = setup();
    const ds = s.f.build();
    const deleted = buildSearchVM(ds, query(ds, '12500'));
    expect(deleted.groups.find((g) => g.group === 'Bills')!.items[0]!.key).toBe(s.sale);
    const changes = buildSearchVM(ds, query(ds, 'priya deleted'));
    expect(changes.groups.find((g) => g.group === 'Changes')!.items[0]!.sentence).toMatch(
      /^Deleted Sales bill 45/,
    );
    expect(buildSearchVM(ds, query(ds, '5209')).groups.find((g) => g.group === 'Items')!.count).toBe(1);
    expect(
      buildSearchVM(ds, query(ds, '27ABCDE')).groups.find((g) => g.group === 'Parties')!.items[0]!.key,
    ).toBe(s.shah);
  });

  it('caps each group and puts the exact number first', () => {
    const f = makeFixture();
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const sales = f.ledger('Sales', 'Sales Accounts');
    for (let i = 1; i <= 30; i++)
      f.voucher(
        'Sales',
        '2026-12-01',
        [
          [cust, 100 + i],
          [sales, -(100 + i)],
        ],
        { partyLedgerId: cust, number: String(i) },
      );
    const ds = f.build();
    const vm = buildSearchVM(ds, query(ds, 'Mehta'));
    const bills = vm.groups.find((g) => g.group === 'Bills')!;
    expect(bills.count).toBe(30);
    expect(bills.items).toHaveLength(SEARCH_LIMIT);
    const exact = buildSearchVM(ds, query(ds, 'Sales bill 7'));
    expect(exact.groups.find((g) => g.group === 'Bills')!.items[0]!.label).toBe('Sales bill 7');
  });
});
