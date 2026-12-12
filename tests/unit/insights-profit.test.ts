import { describe, expect, it } from 'vitest';
import { profitAndLoss } from '@/lib/tally/engine/statements';
import { demoDataset } from '@/lib/insights/demo';
import { parseQuery } from '@/lib/insights/query';
import { buildProfitVM } from '@/lib/insights/views/profit';

const NOW = '2026-12-12T08:30:00.000Z';
const ds = demoDataset({ now: NOW });

describe('profit view model', () => {
  for (const period of ['month', 'fy', 'lastfy']) {
    it(`equals Tally's Profit & Loss (${period})`, () => {
      const q = parseQuery({ period }, ds.today, { fyStart: ds.books.data.fyStart });
      const vm = buildProfitVM(ds, q);
      const pl = profitAndLoss(ds.books, q.period.from, q.period.to);
      expect(vm.netProfit).toBeCloseTo(pl.netProfit, 2);
      expect(vm.grossProfit).toBeCloseTo(pl.grossProfit, 2);
      // Steps add up: every add / less line from the top gives the net profit.
      const sum = vm.steps
        .filter((s) => s.effect !== 'total')
        .reduce((t, s) => t + (s.effect === 'add' ? s.amount : -s.amount), 0);
      expect(sum).toBeCloseTo(pl.netProfit, 1);
      const sales = pl.tradingCr.find((l) => l.name === 'Sales Accounts')?.display ?? 0;
      expect(vm.steps.find((s) => s.tallyName === 'Sales Accounts')?.amount ?? 0).toBeCloseTo(sales, 2);
      expect(vm.steps.at(-1)!.id).toBe('net');
      expect(vm.sentences.length).toBeGreaterThanOrEqual(4);
      for (const s of vm.steps) expect(s.href).toMatch(/^\/admin\/insights/);
      expect(JSON.parse(JSON.stringify(vm))).toEqual(vm);
    });
  }

  it('months and expenses', () => {
    const q = parseQuery({}, ds.today, { fyStart: ds.books.data.fyStart });
    const vm = buildProfitVM(ds, q);
    expect(vm.months).toHaveLength(12);
    const m = vm.months.at(-1)!;
    expect(m.netProfit).toBeCloseTo(profitAndLoss(ds.books, m.from, m.to).netProfit, 2);
    expect(vm.expenses.length).toBeGreaterThan(0);
    expect(vm.expenses[0]!.href).toMatch(/^\/admin\/insights\/record\//);
  });
});
