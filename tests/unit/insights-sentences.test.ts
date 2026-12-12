import { describe, expect, it } from 'vitest';
import { describeChange } from '@/lib/insights/history';
import { enteredBy, voucherSentence } from '@/lib/insights/sentences';
import { makeFixture, PRIYA, RAMESH } from './insights-fixture';

function setup() {
  const f = makeFixture();
  const mehta = f.ledger('Mehta Traders', 'Sundry Debtors');
  const gupta = f.ledger('Gupta Stores', 'Sundry Debtors');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const bank = f.ledger('HDFC Bank', 'Bank Accounts');
  const shirt = f.item('Shirt');
  const jeans = f.item('Jeans');
  const a = f.inv(shirt, 10, 500, false, { ledgerId: sales });
  const b = f.inv(jeans, 2, 1000, false, { ledgerId: sales });
  const bill = f.voucher(
    'Sales',
    '2026-12-01',
    [
      [mehta, 7000, [{ type: 'new', name: '1', amount: 7000 } as never]],
      [sales, -7000],
    ],
    { partyLedgerId: mehta, inventoryEntries: [a, b] },
  );
  const v1 = f.dataCopy(bill);
  f.hist(bill, 'create', '2026-12-01T05:00:00.000Z', RAMESH, v1);
  return { f, mehta, gupta, sales, bank, shirt, jeans, a, b, bill, v1 };
}

const lastRow = (s: ReturnType<typeof setup>) => {
  const ds = s.f.build();
  const rows = ds.historyByRecord.get(s.bill)!;
  return { ds, h: rows[rows.length - 1]! };
};

describe('describeChange', () => {
  it('create carries the amount', () => {
    const s = setup();
    const { ds, h } = lastRow(s);
    expect(describeChange(ds, h)).toBe('Created Sales bill 1 for ₹7,000');
  });

  it('amount changed + item removed', () => {
    const s = setup();
    s.f.alter(s.bill, (d) => {
      d.inventoryEntries = [s.a];
      d.ledgerEntries = [
        { id: 'x1', ledgerId: s.mehta, amount: 5000 },
        { id: 'x2', ledgerId: s.sales, amount: -5000 },
      ];
    });
    s.f.hist(s.bill, 'alter', '2026-12-03T05:00:00.000Z', PRIYA, s.f.dataCopy(s.bill), s.v1);
    const { ds, h } = lastRow(s);
    expect(describeChange(ds, h)).toBe(
      "Changed the amount of Sales bill 1 from ₹7,000 to ₹5,000; removed item 'Jeans'",
    );
  });

  it('party changed', () => {
    const s = setup();
    s.f.alter(s.bill, (d) => {
      d.partyLedgerId = s.gupta;
      (d.ledgerEntries as { ledgerId: string }[])[0]!.ledgerId = s.gupta;
    });
    s.f.hist(s.bill, 'alter', '2026-12-03T05:00:00.000Z', PRIYA, s.f.dataCopy(s.bill), s.v1);
    const { ds, h } = lastRow(s);
    const text = describeChange(ds, h);
    expect(text).toMatch(/^Changed Sales bill 1: changed the party from Mehta Traders to Gupta Stores/);
  });

  it('cancelled, with the old amount', () => {
    const s = setup();
    s.f.alter(s.bill, (d) => (d.isCancelled = true));
    s.f.hist(s.bill, 'alter', '2026-12-03T05:00:00.000Z', PRIYA, s.f.dataCopy(s.bill), s.v1);
    const { ds, h } = lastRow(s);
    expect(describeChange(ds, h)).toBe('Cancelled Sales bill 1 (it was for ₹7,000)');
  });

  it('deleted, with the amount it had', () => {
    const s = setup();
    s.f.remove(s.bill);
    s.f.hist(s.bill, 'delete', '2026-12-04T05:00:00.000Z', PRIYA, {}, s.v1);
    const { ds, h } = lastRow(s);
    expect(describeChange(ds, h)).toBe('Deleted Sales bill 1 (it was for ₹7,000)');
  });

  it('saved again with no change; restore and purge', () => {
    const s = setup();
    s.f.hist(s.bill, 'alter', '2026-12-03T05:00:00.000Z', PRIYA, s.f.dataCopy(s.bill), s.v1);
    let { ds, h } = lastRow(s);
    expect(describeChange(ds, h)).toBe('Saved Sales bill 1 again with no change');
    s.f.hist(s.bill, 'restore', '2026-12-05T05:00:00.000Z');
    ({ ds, h } = lastRow(s));
    expect(describeChange(ds, h)).toBe('Brought back Sales bill 1');
    s.f.hist(s.bill, 'purge', '2026-12-06T05:00:00.000Z', null, null, s.v1);
    ({ ds, h } = lastRow(s));
    expect(describeChange(ds, h)).toBe('Removed Sales bill 1 from the cloud copy');
  });

  it('master changes name the master', () => {
    const s = setup();
    const before = s.f.dataCopy(s.mehta);
    s.f.alter(s.mehta, (d) => (d.creditLimit = 50000));
    s.f.hist(s.mehta, 'alter', '2026-12-03T05:00:00.000Z', PRIYA, s.f.dataCopy(s.mehta), before);
    const ds = s.f.build();
    const h = ds.historyByRecord.get(s.mehta)!.at(-1)!;
    expect(describeChange(ds, h)).toMatch(/^Changed .*'Mehta Traders': changed credit limit/i);
  });
});

describe('voucherSentence + enteredBy', () => {
  it('describes a sale and a receipt in plain words', () => {
    const s = setup();
    const rcpt = s.f.voucher(
      'Receipt',
      '2026-12-05',
      [
        [s.bank, 4000],
        [s.mehta, -4000, [{ type: 'agst', name: '1', amount: -4000 } as never]],
      ],
      { partyLedgerId: s.bank },
    );
    const ds = s.f.build();
    const sale = ds.books.voucherById.get(s.bill)!;
    expect(voucherSentence(ds, sale)).toBe('Sold goods worth ₹7,000 to Mehta Traders (bill 1, 2 item lines)');
    const r = ds.books.voucherById.get(rcpt)!;
    expect(voucherSentence(ds, r)).toBe('Received ₹4,000 from Mehta Traders into HDFC Bank (against bill 1)');
    expect(enteredBy(ds, s.bill)).toMatch(/^entered by Ramesh Kumar on /);
  });
});
