import { describe, expect, it } from 'vitest';
import { demoDataset } from '@/lib/insights/demo';
import { parseQuery } from '@/lib/insights/query';
import { buildStockVM } from '@/lib/insights/views/stock';

const NOW = '2026-12-12T08:30:00.000Z';
const ds = demoDataset({ now: NOW });
const q = (params: Record<string, string> = {}) =>
  parseQuery(params, ds.today, { fyStart: ds.books.data.fyStart });

describe('stock view model', () => {
  it('total equals the engine stock value', () => {
    const vm = buildStockVM(ds, q());
    expect(vm.totals.value).toBe(ds.books.stockValue(ds.today));
    expect(vm.rows.reduce((s, r) => s + r.value, 0)).toBeCloseTo(vm.totals.value, 0);
    expect(vm.rows.length).toBe(ds.books.stockItems.size);
    for (const r of vm.rows) expect(r.href).toMatch(/^\/admin\/insights\/record\//);
    expect(JSON.parse(JSON.stringify(vm))).toEqual(vm);
  });

  it('filters and search', () => {
    const neg = buildStockVM(ds, q({ filter: 'negative' }));
    expect(neg.rows.length).toBeGreaterThan(0); // demo plants Embroidered Patches below zero
    expect(neg.rows.every((r) => r.qty < 0 && r.badge === 'negative')).toBe(true);
    const low = buildStockVM(ds, q({ filter: 'low' }));
    expect(low.rows.every((r) => r.badge === 'low')).toBe(true);
    const name = neg.rows[0]!.name;
    const found = buildStockVM(ds, q({ q: name.slice(0, 6) }));
    expect(found.rows.some((r) => r.name === name)).toBe(true);
    const byName = buildStockVM(ds, q({ sort: 'name' }));
    expect(byName.rows.map((r) => r.name)).toEqual(
      [...byName.rows.map((r) => r.name)].sort((a, b) => a.localeCompare(b)),
    );
  });
});
