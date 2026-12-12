import { describe, expect, it } from 'vitest';
import { parseQuery } from '@/lib/insights/query';
import type { Dataset, FlagReview } from '@/lib/insights/types';
import { FLAG_RULES } from '@/lib/insights/flags';
import { buildFlagsVM } from '@/lib/insights/views/flags';
import { buildHelpVM } from '@/lib/insights/views/help';
import { makeFixture, PRIYA, RAMESH } from './insights-fixture';

const query = (ds: Dataset, params: Record<string, string> = {}) =>
  parseQuery({ period: 'custom', from: '2026-12-01', to: '2026-12-31', ...params }, ds.today, {
    fyStart: '2026-04-01',
    defaultPeriod: 'fy',
  });

function setup() {
  const f = makeFixture();
  const supplier = f.ledger('Shah Fabrics', 'Sundry Creditors');
  const purchase = f.ledger('Purchase', 'Purchase Accounts');
  const buy = (date: string, ref: string, amount = 1000) =>
    f.voucher(
      'Purchase',
      date,
      [
        [supplier, -amount],
        [purchase, amount],
      ],
      { partyLedgerId: supplier, reference: ref },
    );
  // The same supplier bill twice (warning, bills).
  const d1 = buy('2026-12-01', 'SF/2291');
  const d2 = buy('2026-12-04', 'SF 2291');
  f.hist(d1, 'create', '2026-12-01T05:00:00.000Z', RAMESH);
  f.hist(d2, 'create', '2026-12-04T05:00:00.000Z', RAMESH);
  // Entered 40 days after its date by Priya (warning, edits).
  const late = buy('2026-11-01', 'SF/7', 2000);
  f.hist(late, 'create', '2026-12-11T05:00:00.000Z', PRIYA);
  return { f, d1, d2, late };
}

const ruleIds = (vm: ReturnType<typeof buildFlagsVM>) => [...new Set(vm.items.map((i) => i.ruleId))].sort();

describe('buildFlagsVM', () => {
  it('lists open flags with links, words and counts', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildFlagsVM(ds, query(ds));
    expect(ruleIds(vm)).toEqual(expect.arrayContaining(['back-dated-entry', 'duplicate-bill-number']));
    expect(vm.counts.open).toBe(vm.items.length);
    expect(vm.counts.all).toBeGreaterThanOrEqual(2);
    for (const i of vm.items) {
      expect(i.href).toMatch(/^\/admin\/insights\//);
      expect(i.ruleHref).toBeTruthy();
      expect(i.statusWord).toBeTruthy();
      expect(i.severityWord).toBeTruthy();
    }
    expect(vm.statusChips.find((c) => c.id === 'open')!.active).toBe(true);
    expect(vm.historyMissing).toBe(false);
  });

  it('filters by rule, person, category, severity and text', () => {
    const s = setup();
    const ds = s.f.build();
    const byRule = buildFlagsVM(ds, query(ds, { rule: 'back-dated-entry' }));
    expect(ruleIds(byRule)).toEqual(['back-dated-entry']);
    expect(byRule.items[0]!.records.some((r) => r.href.includes(s.late))).toBe(true);

    const byPerson = buildFlagsVM(ds, query(ds, { person: PRIYA }));
    expect(byPerson.items.length).toBeGreaterThan(0);
    expect(byPerson.items.every((i) => i.person?.id === PRIYA)).toBe(true);

    const byCat = buildFlagsVM(ds, query(ds, { category: 'bills' }));
    expect(byCat.items.every((i) => i.category === 'bills')).toBe(true);
    expect(byCat.categoryChips.find((c) => c.id === 'bills')!.active).toBe(true);

    const crit = buildFlagsVM(ds, query(ds, { severity: 'critical' }));
    expect(crit.items.every((i) => i.severity === 'critical')).toBe(true);
    // The severity chips count without the severity filter itself.
    const all = buildFlagsVM(ds, query(ds));
    expect(crit.severityChips.find((c) => c.id === 'all')!.count).toBe(all.items.length);

    const text = buildFlagsVM(ds, query(ds, { q: '2291' }));
    expect(ruleIds(text)).toEqual(['duplicate-bill-number']);
  });

  it('a reviewed flag leaves the open list and comes back under its status', () => {
    const s = setup();
    let ds = s.f.build();
    const dup = buildFlagsVM(ds, query(ds, { rule: 'duplicate-bill-number' })).items[0]!;
    const review: FlagReview = {
      flagKey: dup.flagKey,
      ruleId: dup.ruleId,
      status: 'ok',
      note: 'Checked: two different bills',
      fingerprint: dup.fingerprint,
      reviewedBy: RAMESH,
      reviewedAt: '2026-12-11T10:00:00.000Z',
    };
    ds = s.f.build({ reviews: [review] });
    const open = buildFlagsVM(ds, query(ds));
    expect(open.items.some((i) => i.flagKey === dup.flagKey)).toBe(false);
    expect(open.counts.ok).toBe(1);
    const ok = buildFlagsVM(ds, query(ds, { status: 'ok' }));
    expect(ok.items.map((i) => i.flagKey)).toEqual([dup.flagKey]);
    expect(ok.items[0]!.review).toBeTruthy();
    const everything = buildFlagsVM(ds, query(ds, { status: 'all' }));
    expect(everything.items.length).toBe(open.items.length + 1);
  });
});

describe('buildHelpVM', () => {
  it('has the glossary, every flag rule with its thresholds, and Tally words', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildHelpVM(ds, query(ds));
    expect(vm.glossary.length).toBeGreaterThan(20);
    expect(vm.rules.length).toBe(FLAG_RULES.length);
    const back = vm.rules.find((r) => r.id === 'back-dated-entry')!;
    expect(JSON.stringify(back)).toContain('15');
    expect(vm.entries.length).toBeGreaterThan(5);
  });
});
