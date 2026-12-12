import { describe, expect, it } from 'vitest';
import { deriveOp, diffRecord, displayOp, versionsOf } from '@/lib/insights/history';
import type { HistoryRow } from '@/lib/insights/types';
import { makeFixture, PRIYA, RAMESH } from './insights-fixture';

const row = (over: Partial<HistoryRow>): HistoryRow => ({
  id: 1,
  recordId: 'r1',
  companyId: 'c1',
  kind: 'voucher',
  op: 'alter',
  seq: 1,
  data: {},
  oldData: {},
  changedBy: null,
  changedAt: '2026-12-01T05:00:00.000Z',
  ...over,
});

describe('deriveOp', () => {
  const live = { deleted: false };
  const dead = { deleted: true };
  it('new row → create, or delete when it arrives already deleted', () => {
    expect(deriveOp(null, live)).toBe('create');
    expect(deriveOp(null, dead)).toBe('delete');
  });
  it('live → deleted is a delete, deleted → live is a restore', () => {
    expect(deriveOp(live, dead)).toBe('delete');
    expect(deriveOp(dead, live)).toBe('restore');
  });
  it('live → live is an alter', () => {
    expect(deriveOp(live, live)).toBe('alter');
  });
  it('a re-sent tombstone writes nothing', () => {
    expect(deriveOp(dead, dead)).toBeNull();
  });
  it('a removed row is a purge; nothing → nothing writes nothing', () => {
    expect(deriveOp(live, null)).toBe('purge');
    expect(deriveOp(dead, null)).toBe('purge');
    expect(deriveOp(null, null)).toBeNull();
  });
});

describe('displayOp', () => {
  it('an alter that sets isCancelled is a cancel, and back is an un-cancel', () => {
    expect(displayOp(row({ oldData: { isCancelled: false }, data: { isCancelled: true } }))).toBe('cancel');
    expect(displayOp(row({ oldData: { isCancelled: true }, data: {} }))).toBe('uncancel');
  });
  it('keeps other ops and master alters as they are', () => {
    expect(displayOp(row({ oldData: { a: 1 }, data: { a: 2 } }))).toBe('alter');
    expect(
      displayOp(row({ kind: 'ledger', oldData: { isCancelled: false }, data: { isCancelled: true } })),
    ).toBe('alter');
    expect(displayOp(row({ op: 'delete' }))).toBe('delete');
    expect(displayOp(row({ op: 'create', oldData: null }))).toBe('create');
  });
});

describe('versionsOf + diffRecord', () => {
  it('lists the versions oldest first and diffs the amount and the items', () => {
    const f = makeFixture();
    const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
    const sales = f.ledger('Sales', 'Sales Accounts');
    const shirt = f.item('Shirt');
    const jeans = f.item('Jeans');
    const a = f.inv(shirt, 10, 500, false, { ledgerId: sales });
    const b = f.inv(jeans, 2, 1000, false, { ledgerId: sales });
    const id = f.voucher(
      'Sales',
      '2026-12-01',
      [
        [cust, 7000],
        [sales, -7000],
      ],
      { partyLedgerId: cust, inventoryEntries: [a, b] },
    );
    const v1 = f.dataCopy(id);
    f.hist(id, 'create', '2026-12-01T05:00:00.000Z', RAMESH, v1);
    f.alter(id, (d) => {
      d.inventoryEntries = [a];
      d.ledgerEntries = [
        { id: 'x1', ledgerId: cust, amount: 5000 },
        { id: 'x2', ledgerId: sales, amount: -5000 },
      ];
    });
    const v2 = f.dataCopy(id);
    f.hist(id, 'alter', '2026-12-03T05:00:00.000Z', PRIYA, v2, v1);
    const ds = f.build();
    const versions = versionsOf(ds, id);
    expect(versions.map((v) => v.op)).toEqual(['create', 'alter']);
    const d = diffRecord(ds.books, 'voucher', v1, v2);
    expect(d.amountBefore).toBe(7000);
    expect(d.amountAfter).toBe(5000);
    expect(d.items).toEqual([expect.objectContaining({ type: 'removed', name: 'Jeans' })]);
    expect(d.parts[0]).toBe('changed the amount from ₹7,000 to ₹5,000');
    expect(d.parts).toContain("removed item 'Jeans'");
    expect(d.same).toBe(false);
  });

  it('a save with the same content is "same"', () => {
    const f = makeFixture();
    const ds = f.build();
    const data = { name: 'Cash', groupId: 'g', updatedAt: '1' };
    const d = diffRecord(ds.books, 'ledger', data, { ...data, updatedAt: '2' });
    expect(d.same).toBe(true);
    expect(d.parts).toEqual(['saved it again with no change']);
  });
});
