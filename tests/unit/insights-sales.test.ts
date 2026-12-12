import { describe, expect, it } from 'vitest';
import { parseQuery } from '@/lib/insights/query';
import type { Dataset } from '@/lib/insights/types';
import { buildPurchasesVM, dueRows } from '@/lib/insights/views/purchases';
import { amountQuery, billMatches, buildSalesVM, buildStatementVM } from '@/lib/insights/views/sales';
import { billById } from '@/lib/insights/bills';
import type { BillAllocation } from '@/lib/tally/types';
import { makeFixture } from './insights-fixture';

const nb = (name: string, amount: number, creditDays = 30): BillAllocation => ({
  type: 'new',
  name,
  amount,
  creditDays,
});
const ag = (name: string, amount: number): BillAllocation => ({ type: 'agst', name, amount });

const query = (ds: Dataset, params: Record<string, string> = {}) =>
  parseQuery({ period: 'custom', from: '2026-12-01', to: '2026-12-31', ...params }, ds.today, {
    fyStart: '2026-04-01',
  });

function setup() {
  const f = makeFixture();
  const mehta = f.ledger('Mehta Traders', 'Sundry Debtors', { state: 'Maharashtra', creditLimit: 10000 });
  const gupta = f.ledger('Gupta Stores', 'Sundry Debtors', { state: 'Gujarat' });
  const shah = f.ledger('Shah Fabrics', 'Sundry Creditors');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const purchase = f.ledger('Purchase', 'Purchase Accounts');
  const bank = f.ledger('HDFC Bank', 'Bank Accounts');
  const shirt = f.item('Shirt');
  const jeans = f.item('Jeans');
  const sell = (party: string, date: string, name: string, lines: [string, number, number][]) => {
    const inv = lines.map(([item, qty, rate]) => f.inv(item, qty, rate, false, { ledgerId: sales }));
    const total = inv.reduce((s, e) => s + e.amount, 0);
    return f.voucher(
      'Sales',
      date,
      [
        [party, total, [nb(name, total)]],
        [sales, -total],
      ],
      { partyLedgerId: party, inventoryEntries: inv },
    );
  };
  const receive = (party: string, date: string, amount: number, name: string) =>
    f.voucher(
      'Receipt',
      date,
      [
        [bank, amount],
        [party, -amount, [ag(name, -amount)]],
      ],
      { partyLedgerId: bank },
    );
  return { f, mehta, gupta, shah, sales, purchase, bank, shirt, jeans, sell, receive };
}

describe('buildSalesVM', () => {
  it('summary, invoices with status chips and filters', () => {
    const s = setup();
    s.sell(s.mehta, '2026-12-02', 'S1', [[s.shirt, 10, 500]]);
    s.sell(s.gupta, '2026-12-04', 'S2', [
      [s.shirt, 4, 500],
      [s.jeans, 2, 1500],
    ]);
    s.receive(s.mehta, '2026-12-06', 5000, 'S1');
    s.sell(s.mehta, '2026-10-01', 'OLD', [[s.jeans, 1, 1000]]); // overdue, outside the period
    const ds = s.f.build();
    const vm = buildSalesVM(ds, query(ds));
    expect(vm.tab).toBe('invoices');
    expect(vm.frame).toBeTruthy();
    const fig = (label: string) => vm.summary.find((x) => x.label === label)!;
    expect(fig('Billed').value).toBe(10000);
    expect(fig('Received from customers').value).toBe(5000);
    expect(fig('Customers owe you now').value).toBe(6000);
    expect(fig('Overdue now').value).toBe(1000);
    for (const x of vm.summary) {
      expect(x.href).toMatch(/^\/admin\/insights\//);
      expect(x.info.length).toBeGreaterThan(10);
    }
    expect(vm.invoices!.rows).toHaveLength(2);
    const chip = (id: string) => vm.invoices!.chips.find((c) => c.id === id)!;
    expect(chip('paid').count).toBe(1);
    expect(chip('unpaid').count).toBe(1);
    expect(chip('all').active).toBe(true);

    const paidOnly = buildSalesVM(ds, query(ds, { status: 'paid' }));
    expect(paidOnly.invoices!.rows.map((r) => r.party)).toEqual(['Mehta Traders']);
    const byParty = buildSalesVM(ds, query(ds, { party: s.gupta }));
    expect(byParty.invoices!.rows).toHaveLength(1);
    expect(byParty.invoices!.partyFilter).toBe('Gupta Stores');
    const byAmount = buildSalesVM(ds, query(ds, { q: '₹5,000' }));
    expect(byAmount.invoices!.rows.map((r) => r.party)).toEqual(['Gupta Stores', 'Mehta Traders']);
    const byName = buildSalesVM(ds, query(ds, { q: 'gupta' }));
    expect(byName.invoices!.rows).toHaveLength(1);
  });

  it('groups by product, state and month', () => {
    const s = setup();
    s.sell(s.mehta, '2026-12-02', 'S1', [[s.shirt, 10, 500]]);
    s.sell(s.gupta, '2026-12-04', 'S2', [
      [s.shirt, 4, 500],
      [s.jeans, 2, 2000],
    ]);
    s.sell(s.gupta, '2026-11-10', 'S3', [[s.jeans, 1, 1500]]);
    const ds = s.f.build();
    const products = buildSalesVM(ds, query(ds, { tab: 'products' })).products!.rows;
    const shirt = products.find((r) => r.name === 'Shirt')!;
    expect(shirt.qty).toBe(14);
    expect(shirt.value).toBe(7000);
    expect(shirt.bills).toBe(2);
    expect(shirt.avgRate).toBe(500);
    expect(products.find((r) => r.name === 'Jeans')!.qty).toBe(2);

    const states = buildSalesVM(ds, query(ds, { tab: 'states' })).states!.rows;
    expect(states.map((r) => [r.label, r.value])).toEqual([
      ['Gujarat', 6000],
      ['Maharashtra', 5000],
    ]);
    expect(states.reduce((t, r) => t + r.share, 0)).toBeCloseTo(100, 0);

    const months = buildSalesVM(ds, query(ds, { tab: 'months' })).months!.rows;
    const dec = months.find((m) => m.from === '2026-12-01')!;
    const nov = months.find((m) => m.from === '2026-11-01')!;
    expect(dec.sales).toBe(11000);
    expect(nov.sales).toBe(1500);
    expect(dec.bills).toBe(2);
  });

  it('late customers with ageing, and the credit limit crossing', () => {
    const s = setup();
    const first = s.sell(s.mehta, '2026-09-01', 'L1', [[s.shirt, 8, 500]]); // 4,000, 102 days old
    s.sell(s.mehta, '2026-11-01', 'L2', [[s.shirt, 10, 500]]); // 5,000 → 9,000
    const crossing = s.sell(s.mehta, '2026-12-05', 'L3', [[s.shirt, 6, 500]]); // 3,000 → 12,000 > 10,000
    const ds = s.f.build();
    const late = buildSalesVM(ds, query(ds, { tab: 'late' })).late!.rows;
    expect(late).toHaveLength(1);
    expect(late[0]!.overdue).toBe(9000);
    expect(late[0]!.ageing.d0_30).toBe(3000);
    expect(late[0]!.ageing.d31_60).toBe(5000);
    expect(late[0]!.ageing.d90).toBe(4000);
    expect(late[0]!.oldestOverdueDays).toBe(72);
    const limit = buildSalesVM(ds, query(ds, { tab: 'credit-limit' })).creditLimit!.rows;
    expect(limit).toHaveLength(1);
    expect(limit[0]!.party.overLimit).toBe(2000);
    expect(limit[0]!.crossedBy!.href).toContain(crossing);
    expect(limit[0]!.crossedBy!.date).toBe('2026-12-05');
    expect(first).toBeTruthy();
  });

  it('pending orders and unbilled delivery notes', () => {
    const s = setup();
    s.f.voucher('Sales Order', '2026-12-01', [], {
      partyLedgerId: s.mehta,
      number: 'SO-1',
      inventoryEntries: [s.f.inv(s.shirt, 10, 500, false, { orderNo: 'SO-1', dueOn: '2026-12-08' })],
    });
    s.f.voucher('Delivery Note', '2026-12-03', [], {
      partyLedgerId: s.mehta,
      number: 'DN-1',
      inventoryEntries: [s.f.inv(s.shirt, 4, 500, false, { orderNo: 'SO-1' })],
    });
    s.f.voucher('Delivery Note', '2026-12-04', [], {
      partyLedgerId: s.mehta,
      number: 'DN-2',
      inventoryEntries: [s.f.inv(s.shirt, 2, 500, false, { orderNo: 'SO-1' })],
    });
    // DN-1 is billed (the bill line tracks it and does not count against the order again).
    s.f.voucher(
      'Sales',
      '2026-12-05',
      [
        [s.mehta, 2000],
        [s.sales, -2000],
      ],
      {
        partyLedgerId: s.mehta,
        inventoryEntries: [
          s.f.inv(s.shirt, 4, 500, false, { ledgerId: s.sales, orderNo: 'SO-1', trackingNo: 'DN-1' }),
        ],
      },
    );
    const ds = s.f.build();
    const orders = buildSalesVM(ds, query(ds, { tab: 'orders' })).orders!.rows;
    expect(orders).toHaveLength(1);
    expect(orders[0]!.ordered).toBe(10);
    expect(orders[0]!.done).toBe(6);
    expect(orders[0]!.pending).toBe(4);
    expect(orders[0]!.overdueDays).toBe(4);
    expect(orders[0]!.value).toBe(2000);
    const dns = buildSalesVM(ds, query(ds, { tab: 'delivery-notes' })).deliveryNotes!.rows;
    expect(dns.map((r) => r.number)).toEqual(['DN-2']);
    expect(dns[0]!.days).toBe(8);
  });
});

describe('buildStatementVM', () => {
  it('opening, running balance and closing', () => {
    const s = setup();
    s.sell(s.mehta, '2026-11-10', 'P1', [[s.shirt, 4, 500]]); // opening 2,000
    s.sell(s.mehta, '2026-12-02', 'P2', [[s.shirt, 10, 500]]); // +5,000
    s.receive(s.mehta, '2026-12-06', 3000, 'P1'); // −3,000
    s.f.voucher(
      'Credit Note',
      '2026-12-08',
      [
        [s.sales, 500],
        [s.mehta, -500, [ag('P2', -500)]],
      ],
      { partyLedgerId: s.mehta },
    );
    const ds = s.f.build();
    const vm = buildStatementVM(ds, query(ds), s.mehta)!;
    expect(vm.opening).toBe(2000);
    expect(vm.lines.map((l) => l.amount)).toEqual([5000, -3000, -500]);
    expect(vm.lines.map((l) => l.balance)).toEqual([7000, 4000, 3500]);
    expect(vm.closing).toBe(3500);
    expect(vm.billed).toBe(5000);
    expect(vm.paid).toBe(3500);
    expect(vm.shareText).toContain('Opening balance: ₹2,000');
    expect(vm.lines[0]!.href).toContain(vm.lines[0]!.voucherId);
    expect(buildStatementVM(ds, query(ds), 'nope')).toBeNull();
  });
});

describe('amount search', () => {
  it('reads ₹, commas and Rs.', () => {
    expect(amountQuery('45000')).toBe(45000);
    expect(amountQuery('₹45,000.50')).toBe(45000.5);
    expect(amountQuery('Rs. 1,200')).toBe(1200);
    expect(amountQuery('Mehta')).toBeNull();
  });
  it('matches bill total, number and party', () => {
    const s = setup();
    const id = s.sell(s.mehta, '2026-12-02', 'M1', [[s.shirt, 10, 500]]);
    const b = billById(s.f.build(), id)!;
    expect(billMatches(b, '5000')).toBe(true);
    expect(billMatches(b, '5,001')).toBe(true);
    expect(billMatches(b, '5,010')).toBe(false);
    expect(billMatches(b, 'mehta')).toBe(true);
    expect(billMatches(b, 'gupta')).toBe(false);
  });
});

describe('buildPurchasesVM', () => {
  it('due list sorts overdue first and buckets the week', () => {
    const s = setup();
    const bill = (date: string, amount: number, name: string, days: number) =>
      s.f.voucher(
        'Purchase',
        date,
        [
          [s.shah, -amount, [nb(name, -amount, days)]],
          [s.purchase, amount],
        ],
        { partyLedgerId: s.shah, reference: name },
      );
    bill('2026-11-01', 4000, 'SF/1', 30); // due 1 Dec: overdue
    bill('2026-12-01', 3000, 'SF/2', 15); // due 16 Dec: this week
    bill('2026-12-01', 2000, 'SF/3', 60); // due 30 Jan: later
    const ds = s.f.build();
    const rows = dueRows(ds, query(ds));
    expect(rows.map((r) => [r.bill, r.when])).toEqual([
      ['SF/1', 'overdue'],
      ['SF/2', 'week'],
      ['SF/3', 'later'],
    ]);
    const vm = buildPurchasesVM(ds, query(ds));
    expect(vm.tab).toBe('due');
    expect(vm.summary.every((x) => x.href && x.info)).toBe(true);
  });
});
