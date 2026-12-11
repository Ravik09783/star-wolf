/**
 * Accounts books (/admin/tally) — the multi-year sample company ("Load 2-Year Sample"):
 * every financial year must be a consistent, balanced set of books on its own.
 */
import { describe, expect, it } from 'vitest';
import { getBooks } from '@/lib/tally/engine/books';
import { balanceSheet, profitAndLoss, trialBalance } from '@/lib/tally/engine/statements';
import { createMultiYearSample, MULTI_YEAR_SAMPLE_NAME } from '@/lib/tally/sample';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type { TallyRecord } from '@/lib/tally/types';

const UNTIL = '2026-12-11';
const YEARS: [string, string][] = [
  ['2024-04-01', '2025-03-31'],
  ['2025-04-01', '2026-03-31'],
  ['2026-04-01', UNTIL],
];

async function load() {
  const records = createMultiYearSample({ until: UNTIL });
  const store = new TallyStore();
  await store.open('test-multi-year', { db: memoryDb() });
  store.putMany(records);
  const companyId = records[0]!.id;
  const vouchers = records.filter((r) => r.kind === 'voucher') as TallyRecord<'voucher'>[];
  return { books: getBooks(store, companyId), vouchers };
}

describe('multi-year sample company', () => {
  it('runs from two financial years back up to the given date', async () => {
    const { books, vouchers } = await load();
    expect(books.company.data.name).toBe(MULTI_YEAR_SAMPLE_NAME);
    expect(books.company.data.booksFrom).toBe('2024-04-01');
    // ~500 a year over 985 days.
    expect(vouchers.length).toBeGreaterThan(1300);
    expect(vouchers.length).toBeLessThan(1400);
    for (const v of vouchers) {
      expect(v.data.date >= '2024-04-01' && v.data.date <= UNTIL, v.data.date).toBe(true);
      const sum = Math.abs(Math.round(v.data.ledgerEntries.reduce((s, e) => s + e.amount, 0) * 100));
      expect(sum, `${books.voucherTypeName(v)} ${v.data.number}`).toBe(0);
    }
    // Numbers run on across the years: never twice in one voucher type.
    const seen = new Set<string>();
    for (const v of vouchers) {
      const key = `${v.data.voucherTypeId}|${v.data.number}`;
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }
    expect(books.openingDifference()).toBe(0);
  });

  it('every year has the full mix of vouchers and balanced statements', async () => {
    const { books, vouchers } = await load();
    for (const [from, to] of YEARS) {
      const types = new Set(
        vouchers.filter((v) => v.data.date >= from && v.data.date <= to).map((v) => books.voucherTypeName(v)),
      );
      for (const t of [
        'Sales',
        'Purchase',
        'Receipt',
        'Payment',
        'Contra',
        'Journal',
        'Credit Note',
        'Debit Note',
      ]) {
        expect(types, `${t} in ${from}`).toContain(t);
      }
      const tb = trialBalance(books, from, to);
      expect(tb.totalDebit, `trial balance ${from}`).toBe(tb.totalCredit);
      const bs = balanceSheet(books, from, to);
      expect(bs.totalAssets, `balance sheet ${from}`).toBe(bs.totalLiabilities);
      const pl = profitAndLoss(books, from, to);
      expect(pl.netProfit, `profit ${from}`).toBeGreaterThan(0);
      // Business keeps going: sales of at least ₹1 crore a year (pro rata), stock not piling up.
      const sales = -(pl.tradingCr.find((l) => l.name === 'Sales Accounts')?.signed ?? 0);
      const months = (Date.parse(to) - Date.parse(from)) / (30.4 * 86_400_000);
      expect(sales / months, `sales a month ${from}`).toBeGreaterThan(10_000_000 / 12);
      expect(pl.closingStock, `closing stock ${from}`).toBeLessThan(pl.openingStock * 3);
      // No overdrawn bank or negative cash at a year end.
      for (const name of ['Cash', 'HDFC Bank A/c', 'State Bank of India A/c']) {
        expect(books.ledgerBalance(books.ledgerByName(name)!.id, to), `${name} ${to}`).toBeGreaterThan(0);
      }
      for (const id of books.stockItems.keys()) {
        expect(books.stockBalance(id, to).qty, books.stockItems.get(id)!.data.name).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
