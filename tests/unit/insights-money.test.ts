import { describe, expect, it } from 'vitest';
import { classify } from '@/lib/insights/ledgers';
import { demoDataset } from '@/lib/insights/demo';
import { parseQuery } from '@/lib/insights/query';
import { buildMoneyVM, MONEY_TABS } from '@/lib/insights/views/money';

const NOW = '2026-12-12T08:30:00.000Z';
const ds = demoDataset({ now: NOW });
const q = (params: Record<string, string> = {}) =>
  parseQuery(params, ds.today, { fyStart: ds.books.data.fyStart });

describe('money view model', () => {
  it('summary agrees with the cash and bank ledgers', () => {
    const vm = buildMoneyVM(ds, q());
    const c = classify(ds.books);
    let cash = 0;
    for (const id of c.money) cash += ds.books.ledgerBalance(id, ds.today);
    expect(vm.summary[0]!.value).toBeCloseTo(cash, 2);
    const net = vm.summary.find((f) => f.label === 'Net')!.value;
    const opening = vm.accounts.reduce((s, a) => s + a.opening, 0);
    const closing = vm.accounts.reduce((s, a) => s + a.closing, 0);
    expect(closing - opening).toBeCloseTo(net, 1);
    expect(vm.inOut!.rows.length).toBeGreaterThan(0);
    expect(JSON.parse(JSON.stringify(vm))).toEqual(vm);
  });

  it('filters by direction, category and account', () => {
    const vin = buildMoneyVM(ds, q({ dir: 'in' }));
    expect(vin.inOut!.rows.every((r) => r.dir === 'in')).toBe(true);
    const vcat = buildMoneyVM(ds, q({ dir: 'out', cat: 'suppliers' }));
    expect(vcat.inOut!.rows.every((r) => r.categoryKey === 'suppliers')).toBe(true);
    const acc = vin.accounts[0]!;
    const book = buildMoneyVM(ds, q({ tab: 'book', account: acc.id }));
    expect(book.book!.account!.id).toBe(acc.id);
    expect(book.book!.closing).toBeCloseTo(acc.closing, 2);
    expect(book.book!.rows[0]?.balance ?? book.book!.closing).toBeCloseTo(book.book!.closing, 2);
  });

  it('every tab builds, with links', () => {
    for (const tab of MONEY_TABS) {
      const vm = buildMoneyVM(ds, q({ tab, period: 'fy' }));
      expect(vm.tab).toBe(tab);
      for (const t of vm.tabs) expect(t.href).toMatch(/^\/admin\/insights\/money/);
    }
    const large = buildMoneyVM(ds, q({ tab: 'large', period: 'fy' }));
    expect(large.large!.min).toBe(100000);
    expect(large.large!.rows.every((r) => r.amount >= 100000)).toBe(true);
    expect(large.large!.rows.length).toBeGreaterThan(0);
    const fc = buildMoneyVM(ds, q({ tab: 'forecast' }));
    expect(fc.forecast!.rows).toHaveLength(4);
    const modes = buildMoneyVM(ds, q({ tab: 'modes', period: 'fy' }));
    expect(modes.modes!.rows.reduce((s, r) => s + r.share, 0)).toBeCloseTo(100, 0);
    const owner = buildMoneyVM(ds, q({ tab: 'owner', period: 'fy' }));
    expect(owner.owner).toBeDefined();
  });
});
