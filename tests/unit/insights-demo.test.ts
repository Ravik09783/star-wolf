import { describe, expect, it } from 'vitest';
import { demoDataset, DEMO_PEOPLE } from '@/lib/insights/demo';
import { FLAG_RULES, runRule } from '@/lib/insights/flags';
import { fyStartOf } from '@/lib/insights/periods';

const NOW = '2026-12-12T08:30:00.000Z';

describe('demo dataset', () => {
  it('builds quickly and deterministically, with history for every record', () => {
    const t0 = performance.now();
    const ds = demoDataset({ now: NOW });
    const ms = performance.now() - t0;
    console.log(
      `[insights-demo] first build ${Math.round(ms)} ms, ${ds.books.vouchers.length} vouchers, ${ds.history.length} history rows, ${ds.events.length} events`,
    );
    expect(ms).toBeLessThan(6000);
    const t1 = performance.now();
    const again = demoDataset({ now: NOW });
    console.log(`[insights-demo] cached build ${Math.round(performance.now() - t1)} ms`);
    expect(again.companyId).toBe(ds.companyId);
    expect(ds.source).toBe('demo');
    expect(ds.people.size).toBe(DEMO_PEOPLE.length);
    for (const id of ds.meta.keys()) expect(ds.historyByRecord.has(id)).toBe(true);
    expect(ds.companyId).toMatch(/^de300000-/);
    expect(ds.history.every((h) => h.changedAt <= ds.now)).toBe(true);
    expect(ds.settings.targets?.sales).toBeGreaterThan(0);
  });

  it('every registered red-flag rule fires at least once in the current financial year', () => {
    const ds = demoDataset({ now: NOW });
    const from = fyStartOf(ds.today, ds.books.data.fyStart);
    const silent: string[] = [];
    const t0 = performance.now();
    for (const rule of FLAG_RULES) if (!runRule(ds, rule, from, ds.today).length) silent.push(rule.id);
    console.log(`[insights-demo] all rules ${Math.round(performance.now() - t0)} ms`);
    expect(silent).toEqual([]);
  });
});
