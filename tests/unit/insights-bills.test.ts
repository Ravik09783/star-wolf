import { describe, expect, it } from 'vitest';
import { billById, billCounts, billIndex } from '@/lib/insights/bills';
import type { BillAllocation } from '@/lib/tally/types';
import { makeFixture, PRIYA, RAMESH } from './insights-fixture';

// Dataset "today" is 2026-12-12 (IST).
const nb = (name: string, amount: number, creditDays = 30): BillAllocation => ({
  type: 'new',
  name,
  amount,
  creditDays,
});
const ag = (name: string, amount: number): BillAllocation => ({ type: 'agst', name, amount });

function setup() {
  const f = makeFixture();
  const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
  const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const purchase = f.ledger('Purchase', 'Purchase Accounts');
  const bank = f.ledger('HDFC Bank', 'Bank Accounts');
  const sell = (date: string, amount: number, name: string, extra = {}) =>
    f.voucher(
      'Sales',
      date,
      [
        [cust, amount, [nb(name, amount)]],
        [sales, -amount],
      ],
      { partyLedgerId: cust, ...extra },
    );
  const receive = (date: string, amount: number, name: string) =>
    f.voucher(
      'Receipt',
      date,
      [
        [bank, amount],
        [cust, -amount, [ag(name, -amount)]],
      ],
      { partyLedgerId: bank },
    );
  return { f, cust, supplier, sales, purchase, bank, sell, receive };
}

describe('billIndex: status', () => {
  it('paid, part paid, not paid and overdue (with days)', () => {
    const s = setup();
    const paid = s.sell('2026-11-01', 10000, 'A1');
    s.receive('2026-11-20', 10000, 'A1');
    const part = s.sell('2026-12-01', 8000, 'A2');
    s.receive('2026-12-05', 3000, 'A2');
    const unpaid = s.sell('2026-12-05', 5000, 'A3');
    const overdue = s.sell('2026-11-01', 6000, 'A4'); // due 1 Dec → 11 days late on 12 Dec
    const ds = s.f.build();

    const p = billById(ds, paid)!;
    expect(p.status).toBe('paid');
    expect(p.pending).toBe(0);
    expect(p.paid).toBe(10000);
    expect(p.lastPaymentDate).toBe('2026-11-20');

    const pt = billById(ds, part)!;
    expect(pt.status).toBe('part');
    expect(pt.paid).toBe(3000);
    expect(pt.pending).toBe(5000);
    expect(pt.dueInDays).toBe(19);

    const u = billById(ds, unpaid)!;
    expect(u.status).toBe('unpaid');
    expect(u.dueDate).toBe('2027-01-04');
    expect(u.statusText).toMatch(/due in 23 days/);

    const o = billById(ds, overdue)!;
    expect(o.status).toBe('overdue');
    expect(o.overdueDays).toBe(11);
    expect(o.pending).toBe(6000);
    expect(o.statusText).toMatch(/^Overdue by 11 days/);
  });

  it('a payment dated after today does not count yet', () => {
    const s = setup();
    const id = s.sell('2026-12-01', 4000, 'F1');
    s.receive('2026-12-20', 4000, 'F1');
    expect(billById(s.f.build(), id)!.status).toBe('unpaid');
  });

  it('cash sale, cancelled bill, bill without a bill reference', () => {
    const s = setup();
    const cashSale = s.f.voucher('Sales', '2026-12-02', [
      [s.f.cash, 1200],
      [s.sales, -1200],
    ]);
    const cancelled = s.sell('2026-12-03', 900, 'C1', { isCancelled: true });
    const untracked = s.f.voucher(
      'Sales',
      '2026-12-04',
      [
        [s.cust, 700],
        [s.sales, -700],
      ],
      { partyLedgerId: s.cust },
    );
    const ds = s.f.build();
    expect(billById(ds, cashSale)!.status).toBe('cash');
    expect(billById(ds, cashSale)!.paid).toBe(1200);
    const c = billById(ds, cancelled)!;
    expect(c.status).toBe('cancelled');
    expect(billCounts(c)).toBe(false);
    expect(billById(ds, untracked)!.status).toBe('untracked');
  });

  it('purchase bills are on the purchase side and carry the supplier bill number', () => {
    const s = setup();
    const id = s.f.voucher(
      'Purchase',
      '2026-12-01',
      [
        [s.supplier, -5000, [nb('SF/9', -5000, 15)]],
        [s.purchase, 5000],
      ],
      { partyLedgerId: s.supplier, reference: 'SF/9' },
    );
    const b = billById(s.f.build(), id)!;
    expect(b.side).toBe('purchase');
    expect(b.reference).toBe('SF/9');
    expect(b.status).toBe('unpaid');
    expect(b.dueDate).toBe('2026-12-16');
  });

  it('a credit note with its own pending reference is an open note', () => {
    const s = setup();
    const id = s.f.voucher(
      'Credit Note',
      '2026-12-02',
      [
        [s.sales, 500],
        [s.cust, -500, [nb('CN1', -500)]],
      ],
      { partyLedgerId: s.cust },
    );
    const b = billById(s.f.build(), id)!;
    expect(b.note).toBe(true);
    expect(b.side).toBe('sales');
    expect(b.status).toBe('open-note');
  });

  it('a deleted bill comes back from history with who deleted it', () => {
    const s = setup();
    const id = s.sell('2026-12-06', 2500, 'D1');
    const before = s.f.dataCopy(id);
    s.f.hist(id, 'create', '2026-12-06T05:00:00.000Z', RAMESH, before);
    s.f.remove(id);
    s.f.hist(id, 'delete', '2026-12-07T05:00:00.000Z', PRIYA, {}, before);
    const ds = s.f.build();
    const b = billById(ds, id)!;
    expect(b.deleted).toBe(true);
    expect(b.status).toBe('deleted');
    expect(b.total).toBe(2500);
    expect(b.partyName).toBe('Mehta Traders');
    expect(b.deletedBy).toBe(PRIYA);
    expect(b.madeBy).toBe(RAMESH);
    expect(billCounts(b)).toBe(false);
    expect(billIndex(ds).some((x) => x.id === id)).toBe(true);
  });

  it('is newest first and memoised per dataset', () => {
    const s = setup();
    s.sell('2026-12-01', 100, 'N1');
    s.sell('2026-12-05', 100, 'N2');
    const ds = s.f.build();
    const list = billIndex(ds);
    expect(list.map((b) => b.date)).toEqual(['2026-12-05', '2026-12-01']);
    expect(billIndex(ds)).toBe(list);
  });
});
