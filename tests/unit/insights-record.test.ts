import { describe, expect, it } from 'vitest';
import { parseQuery } from '@/lib/insights/query';
import type { Dataset } from '@/lib/insights/types';
import { buildRecordVM, deviceOf } from '@/lib/insights/views/record';
import type { BillAllocation } from '@/lib/tally/types';
import { makeFixture, PRIYA, RAMESH } from './insights-fixture';

const query = (ds: Dataset, params: Record<string, string> = {}) =>
  parseQuery({ period: 'custom', from: '2026-12-01', to: '2026-12-31', ...params }, ds.today, {
    fyStart: '2026-04-01',
  });

function setup() {
  const f = makeFixture();
  const cust = f.ledger('Mehta Traders', 'Sundry Debtors', { state: 'Maharashtra' });
  const sales = f.ledger('Sales', 'Sales Accounts');
  const bank = f.ledger('HDFC Bank', 'Bank Accounts');
  const shirt = f.item('Shirt');
  const jeans = f.item('Jeans');
  const a = f.inv(shirt, 10, 500, false, { ledgerId: sales });
  const b = f.inv(jeans, 2, 1000, false, { ledgerId: sales });
  const nb: BillAllocation = { type: 'new', name: '1', amount: 7000, creditDays: 30 };
  const bill = f.voucher(
    'Sales',
    '2026-12-01',
    [
      [cust, 7000, [nb]],
      [sales, -7000],
    ],
    { partyLedgerId: cust, inventoryEntries: [a, b] },
  );
  const v1 = f.dataCopy(bill);
  f.hist(bill, 'create', '2026-12-01T05:00:00.000Z', RAMESH, v1);
  // Priya removes the jeans: 7,000 → 5,000.
  f.alter(bill, (d) => {
    d.inventoryEntries = [a];
    d.ledgerEntries = [
      { id: 'x1', ledgerId: cust, amount: 5000, billAllocations: [{ ...nb, amount: 5000 }] },
      { id: 'x2', ledgerId: sales, amount: -5000 },
    ];
  });
  const v2 = f.dataCopy(bill);
  f.hist(bill, 'alter', '2026-12-03T05:00:00.000Z', PRIYA, v2, v1);
  const rcpt = f.voucher(
    'Receipt',
    '2026-12-05',
    [
      [bank, 2000],
      [cust, -2000, [{ type: 'agst', name: '1', amount: -2000 }]],
    ],
    { partyLedgerId: bank },
  );
  return { f, cust, sales, bank, shirt, jeans, bill, rcpt, v1, v2 };
}

describe('buildRecordVM: a bill', () => {
  it('summary: title, amount, party, who made and changed it', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds), s.bill);
    expect(vm.found).toBe(true);
    expect(vm.kind).toBe('voucher');
    expect(vm.title).toContain('Sales bill 1');
    expect(vm.amount!.value).toBe(5000);
    expect(vm.party!.label).toBe('Mehta Traders');
    expect(vm.madeBy!.name).toBe('Ramesh Kumar');
    expect(vm.changedBy!.name).toBe('Priya Shah');
    expect(vm.versions).toBe(2);
    expect(vm.tabs.map((t) => t.id)).toEqual(
      expect.arrayContaining(['summary', 'items', 'payments', 'history', 'related', 'print']),
    );
    for (const fig of vm.figures) {
      expect(fig.href).toBeTruthy();
      expect(fig.info).toBeTruthy();
    }
  });

  it('history tab: versions with the diff, and a snapshot of an old version', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds, { tab: 'history' }), s.bill);
    // Newest first.
    const versions = [...vm.history!.versions].reverse();
    expect(versions.map((v) => v.op)).toEqual(['create', 'alter']);
    expect(versions[0]!.amount).toBe(7000);
    expect(versions[1]!.amount).toBe(5000);
    expect(versions[1]!.summary).toMatch(/changed the amount from ₹7,000 to ₹5,000/);
    expect(versions[1]!.summary).toMatch(/removed item 'Jeans'/);
    expect(versions[1]!.diff!.items[0]).toMatchObject({ type: 'removed', name: 'Jeans' });
    expect(versions[1]!.by!.name).toBe('Priya Shah');
    expect(versions[0]!.href).toContain('v=1');

    const old = buildRecordVM(ds, query(ds, { tab: 'history', v: '1' }), s.bill);
    expect(old.history!.versions.find((v) => v.n === 1)!.selected).toBe(true);
    const snap = old.history!.snapshot!;
    expect(snap.n).toBe(1);
    expect(snap.total).toBe(7000);
    expect(snap.items.map((i) => i.item)).toEqual(['Shirt', 'Jeans']);
  });

  it('payments tab: paid, pending and the receipt line', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds, { tab: 'payments' }), s.bill);
    expect(vm.payments!.paid).toBe(2000);
    expect(vm.payments!.pending).toBe(3000);
    expect(vm.payments!.rows.some((r) => r.href?.includes(s.rcpt))).toBe(true);
  });

  it('print tab: an invoice with the amount in words', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds, { tab: 'print' }), s.bill);
    const p = vm.print!;
    expect(p.number).toBe('1');
    expect(p.party.name).toBe('Mehta Traders');
    expect(p.items.map((i) => i.sno)).toEqual([1]);
    expect(p.total).toBe(5000);
    expect(p.amountInWords.toLowerCase()).toContain('five thousand');
  });

  it('a deleted bill still opens from history', () => {
    const s = setup();
    s.f.remove(s.bill);
    s.f.hist(s.bill, 'delete', '2026-12-07T05:00:00.000Z', PRIYA, {}, s.v2);
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds), s.bill);
    expect(vm.found).toBe(true);
    expect(vm.deleted).toBe(true);
    expect(vm.badges.some((b) => /deleted/i.test(b.label))).toBe(true);
    expect(vm.sentences.join(' ')).toMatch(/Priya Shah/);
  });

  it('an unknown id is not found', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds), 'no-such-id');
    expect(vm.found).toBe(false);
    expect(vm.empty).toBeTruthy();
  });
});

describe('buildRecordVM: masters', () => {
  it('a customer shows the balance and links to the statement', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds), s.cust);
    expect(vm.kind).toBe('ledger');
    expect(vm.title).toContain('Mehta Traders');
    expect(vm.facts.some((f) => f.href?.includes(`/admin/insights/sales/statement/${s.cust}`))).toBe(true);
    expect(vm.amount!.value).toBe(3000);
  });

  it('a stock item lists its sales', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildRecordVM(ds, query(ds, { tab: 'items' }), s.shirt);
    expect(vm.kind).toBe('stockItem');
    expect(vm.items!.movements.length).toBeGreaterThan(0);
  });
});

describe('deviceOf', () => {
  it('reads the browser and system from a user agent', () => {
    expect(
      deviceOf(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      ),
    ).toMatch(/Chrome.*Windows|Windows.*Chrome/);
    expect(deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Version/17.0 Mobile Safari/604.1')).toBe(
      'Safari on iPhone/iPad',
    );
    expect(deviceOf(null)).toBe('');
  });
});
