import { describe, expect, it } from 'vitest';
import { ruleById, runFlags } from '@/lib/insights/flags';
import { makeFixture, RAMESH } from './insights-fixture';

function setup() {
  const f = makeFixture();
  f.alter(f.companyId, (d) => {
    d.gstFilings = [{ ret: 'GSTR-1', period: '112026', arn: 'AA27112026', filedOn: '2026-12-11' }];
  });
  const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const v = f.voucher(
    'Sales',
    '2026-11-20',
    [
      [cust, 5000],
      [sales, -5000],
    ],
    { partyLedgerId: cust },
  );
  return { f, v };
}
const run = (f: ReturnType<typeof makeFixture>) =>
  runFlags(f.build(), '2026-12-01', '2026-12-31', { rules: [ruleById('altered-after-gst-filed')!] });

describe('flag: altered-after-gst-filed', () => {
  it('flags a November bill changed after GSTR-1 for November was filed', () => {
    const { f, v } = setup();
    f.hist(v, 'alter', '2026-12-15T05:00:00Z', RAMESH, undefined, f.dataCopy(v));
    const [hit] = run(f);
    expect(hit!.severity).toBe('critical');
    expect(hit!.sentence).toContain('GSTR-1');
  });

  it('ignores a change made before the filing', () => {
    const { f, v } = setup();
    f.hist(v, 'alter', '2026-12-05T05:00:00Z', RAMESH, undefined, f.dataCopy(v));
    expect(run(f)).toEqual([]);
  });
});
