import { describe, expect, it } from 'vitest';
import { demoDataset } from '@/lib/insights/demo';
import { parseQuery } from '@/lib/insights/query';
import { buildTaxesVM } from '@/lib/insights/views/taxes';
import { gstr1Due, gstr3bDue, nextMonthDay } from '@/lib/insights/analytics/tax';

const NOW = '2026-12-12T08:30:00.000Z';
const ds = demoDataset({ now: NOW });
const q = (params: Record<string, string> = {}) =>
  parseQuery(params, ds.today, { fyStart: ds.books.data.fyStart });

describe('taxes view model', () => {
  it('due dates follow the law', () => {
    expect(gstr1Due('2026-11-01')).toBe('2026-12-11');
    expect(gstr3bDue('2026-11-01')).toBe('2026-12-20');
    expect(gstr3bDue('2026-12-01')).toBe('2027-01-20');
    expect(nextMonthDay('2027-03-15', 7)).toBe('2027-04-07');
  });

  it('due list and GST months', () => {
    const due = buildTaxesVM(ds, q());
    expect(due.due!.rows.some((r) => r.kind === 'gstr3b')).toBe(true);
    for (const r of due.due!.rows) expect(r.href).toMatch(/^\/admin\/insights\/taxes/);
    const gst = buildTaxesVM(ds, q({ tab: 'gst' }));
    expect(gst.gst!.months).toHaveLength(12);
    const nov = gst.gst!.months.find((m) => m.from === '2026-11-01')!;
    expect(nov.net).toBeCloseTo(nov.output - nov.input, 2);
    expect(nov.gstr1.status).toMatch(/filed/);
    expect(gst.gst!.months[0]!.gstr3b.status).toBe('open');
    const one = buildTaxesVM(ds, q({ tab: 'gst', month: '2026-11-01' }));
    expect(one.gst!.month?.from).toBe('2026-11-01');
    const lines = one.gst!.lines!.rows;
    expect(lines.reduce((s, r) => s + r.out, 0)).toBeCloseTo(nov.output, 1);
    expect(lines.reduce((s, r) => s + r.in, 0)).toBeCloseTo(nov.input, 1);
    expect(JSON.parse(JSON.stringify(one))).toEqual(one);
  });

  it('TDS months: deducted, deposited, pending, interest', () => {
    const vm = buildTaxesVM(ds, q({ tab: 'tds' }));
    const t = vm.tds!;
    expect(t.months.length).toBeGreaterThan(0);
    for (const m of t.months) {
      expect(m.pending).toBeLessThanOrEqual(Math.max(0, m.deducted) + 0.01);
      if (m.interestIfPaidToday > 0) expect(m.late).toBe(true);
    }
    expect(t.pending).toBeCloseTo(
      t.months.reduce((s, m) => s + m.pending, 0),
      2,
    );
  });
});
