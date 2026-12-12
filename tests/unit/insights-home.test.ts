import { describe, expect, it } from 'vitest';
import { profitAndLoss } from '@/lib/tally/engine/statements';
import { classify } from '@/lib/insights/ledgers';
import { demoDataset } from '@/lib/insights/demo';
import { parseQuery } from '@/lib/insights/query';
import { buildHomeVM } from '@/lib/insights/views/home';
import { buildGlanceVM } from '@/lib/insights/views/glance';

const NOW = '2026-12-12T08:30:00.000Z';

function setup(params: Record<string, string> = {}) {
  const ds = demoDataset({ now: NOW });
  const q = parseQuery(params, ds.today, { fyStart: ds.books.data.fyStart });
  return { ds, q };
}

describe('home view model', () => {
  it('builds within the time budget and is plain JSON', () => {
    const { ds, q } = setup();
    const t0 = performance.now();
    const vm = buildHomeVM(ds, q);
    const ms = performance.now() - t0;
    console.log(`[perf] home VM (cold dataset): ${ms.toFixed(0)} ms`);
    const { ds: ds2, q: q2 } = setup({ period: 'fy' });
    const t1 = performance.now();
    buildHomeVM(ds2, q2);
    console.log(`[perf] home VM (period=fy, same books): ${(performance.now() - t1).toFixed(0)} ms`);
    expect(ms).toBeLessThan(700 * 2.5); // CI machines vary; the logged figure is the one to watch
    expect(JSON.parse(JSON.stringify(vm))).toEqual(vm);
    expect(vm.tiles).toHaveLength(10);
    expect(vm.tiles.find((t) => t.id === 'flags')?.badge).toBeGreaterThan(0);
    expect(vm.kpis.map((k) => k.id)).toEqual([
      'cash',
      'receivables',
      'payables',
      'sales',
      'profit',
      'tax',
      'flags',
    ]);
    expect(vm.sentences.length).toBeGreaterThanOrEqual(5);
    expect(vm.sentences.length).toBeLessThanOrEqual(8);
    expect(vm.feed.length).toBe(15);
    expect(vm.periods.map((p) => p.key)).toEqual(['today', 'week', 'month', 'fy']);
    expect(vm.presets.map((p) => p.id)).toEqual(['overview', 'money', 'sales', 'audit']);
    const ids = new Set(vm.widgets.map((w) => w.id));
    for (const p of vm.presets) for (const w of p.widgets) expect(ids.has(w), w).toBe(true);
  });

  it('every number has a link and an explanation', () => {
    const { ds, q } = setup();
    const vm = buildHomeVM(ds, q);
    for (const k of vm.kpis) {
      expect(k.href, k.id).toMatch(/^\/admin\/insights/);
      expect(k.info.length, k.id).toBeGreaterThan(20);
      expect(k.spark.length, k.id).toBeGreaterThan(0);
      for (const p of k.spark) expect(p.href).toMatch(/^\/admin\/insights/);
    }
    for (const c of Object.values(vm.charts)) {
      for (const s of c.series)
        for (const p of s.points) expect(p.href, `${c.id}/${s.id}`).toMatch(/^\/admin\/insights/);
    }
    for (const r of vm.periods) for (const c of r.cells) expect(c.href).toMatch(/^\/admin\/insights/);
    expect(vm.flags.items.length).toBeGreaterThan(0);
    expect(vm.flags.items.length).toBeLessThanOrEqual(5);
    expect(vm.taxDue.some((t) => t.kind === 'gstr3b')).toBe(true);
    expect(vm.targets.length).toBe(2);
  });

  it('matches the Tally engine', () => {
    const { ds, q } = setup();
    const vm = buildHomeVM(ds, q);
    const b = ds.books;
    const pl = profitAndLoss(b, q.period.from, q.period.to);
    expect(vm.kpis.find((k) => k.id === 'profit')!.value).toBeCloseTo(pl.netProfit, 2);
    const salesLine = pl.tradingCr.find((l) => l.name === 'Sales Accounts');
    expect(vm.kpis.find((k) => k.id === 'sales')!.value).toBeCloseTo(salesLine?.display ?? 0, 2);
    const c = classify(b);
    let cash = 0;
    for (const id of c.money) cash += b.ledgerBalance(id, ds.today);
    expect(vm.kpis.find((k) => k.id === 'cash')!.value).toBeCloseTo(cash, 2);
    let recv = 0;
    for (const id of c.customers) recv += Math.max(0, b.ledgerBalance(id, ds.today));
    expect(vm.kpis.find((k) => k.id === 'receivables')!.value).toBeCloseTo(recv, 2);
    for (const a of vm.accounts) expect(a.balance).toBeCloseTo(b.ledgerBalance(a.id, ds.today), 2);
    const fyRow = vm.periods.find((p) => p.key === 'fy')!;
    const fyPl = profitAndLoss(b, fyRow.from, fyRow.to);
    expect(fyRow.cells.find((x) => x.metric === 'profit')!.value).toBeCloseTo(fyPl.netProfit, 2);
  });

  it('glance widget', () => {
    const { ds, q } = setup();
    const g = buildGlanceVM(ds, q);
    expect(g.kpis).toHaveLength(4);
    for (const k of g.kpis) expect(k.href).toMatch(/^\/admin\/insights/);
    expect(g.critical).toBeGreaterThan(0);
    expect(g.flags.length).toBeLessThanOrEqual(3);
    expect(JSON.parse(JSON.stringify(g))).toEqual(g);
  });
});
