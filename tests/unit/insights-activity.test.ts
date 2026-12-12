import { describe, expect, it } from 'vitest';
import { buildDataset, personFrom, rowsFromRecords } from '@/lib/insights/dataset';
import { ist } from '@/lib/insights/format';
import { parseQuery } from '@/lib/insights/query';
import type { Dataset, EventRow } from '@/lib/insights/types';
import { buildActivityVM, deviceRows, filteredHistory, numberingRows } from '@/lib/insights/views/activity';
import { makeFixture, PRIYA, RAMESH, type Fixture } from './insights-fixture';

const query = (ds: Dataset, params: Record<string, string> = {}) =>
  parseQuery({ period: 'custom', from: '2026-12-01', to: '2026-12-31', ...params }, ds.today, {
    fyStart: '2026-04-01',
    defaultPeriod: 'week',
  });

/** Like f.build(), with audit events. */
const withEvents = (f: Fixture, events: EventRow[]): Dataset =>
  buildDataset({
    source: 'demo',
    rows: rowsFromRecords(f.records),
    companyId: f.companyId,
    history: f.history,
    events,
    people: [
      personFrom({ id: RAMESH, full_name: 'Ramesh Kumar', email: 'ramesh@example.test' }),
      personFrom({ id: PRIYA, full_name: 'Priya Shah', email: 'priya@example.test' }),
    ],
    now: '2026-12-12T06:30:00.000Z',
  });

function setup() {
  const f = makeFixture();
  const cust = f.ledger('Mehta Traders', 'Sundry Debtors');
  const sales = f.ledger('Sales', 'Sales Accounts');
  const sell = (date: string, amount: number, number: string, extra = {}) =>
    f.voucher(
      'Sales',
      date,
      [
        [cust, amount],
        [sales, -amount],
      ],
      { partyLedgerId: cust, number, ...extra },
    );
  // Ramesh makes three bills; Priya changes one, cancels one and deletes one.
  const a = sell('2026-12-01', 1000, '1');
  const b = sell('2026-12-02', 2000, '2');
  const c = sell('2026-12-03', 3000, '3');
  f.hist(a, 'create', '2026-12-01T05:00:00.000Z', RAMESH);
  f.hist(b, 'create', '2026-12-02T05:00:00.000Z', RAMESH);
  f.hist(c, 'create', '2026-12-03T05:00:00.000Z', RAMESH);
  const a1 = f.dataCopy(a);
  f.alter(a, (d) => (d.narration = 'corrected'));
  f.hist(a, 'alter', '2026-12-04T05:00:00.000Z', PRIYA, f.dataCopy(a), a1);
  const b1 = f.dataCopy(b);
  f.alter(b, (d) => (d.isCancelled = true));
  f.hist(b, 'alter', '2026-12-05T05:00:00.000Z', PRIYA, f.dataCopy(b), b1);
  const c1 = f.dataCopy(c);
  f.remove(c);
  f.hist(c, 'delete', '2026-12-06T05:00:00.000Z', PRIYA, {}, c1);
  return { f, cust, sales, sell, a, b, c };
}

describe('activity: timeline filters', () => {
  it('lists every change newest first, and filters by action, person and kind', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildActivityVM(ds, query(ds));
    expect(vm.tab).toBe('timeline');
    const items = vm.timeline!.items;
    expect(items.map((i) => i.action)).toEqual(['delete', 'cancel', 'alter', 'create', 'create', 'create']);
    expect(items[0]!.sentence).toBe('Deleted Sales bill 3 (it was for ₹3,000)');
    expect(items[0]!.person.name).toBe('Priya Shah');
    expect(items[2]!.diff).not.toBeNull();

    expect(filteredHistory(ds, query(ds, { action: 'create' }))).toHaveLength(3);
    expect(filteredHistory(ds, query(ds, { action: 'delete' }))).toHaveLength(1);
    expect(filteredHistory(ds, query(ds, { person: PRIYA }))).toHaveLength(3);
    expect(filteredHistory(ds, query(ds, { kind: 'masters' }))).toHaveLength(0);
    expect(
      filteredHistory(ds, query(ds, { period: 'custom', from: '2026-12-05', to: '2026-12-05' })),
    ).toHaveLength(1);

    const chips = vm.timeline!.actionChips;
    expect(chips.find((c) => c.id === 'create')!.count).toBe(3);
    expect(vm.timeline!.personChips.find((c) => c.label.startsWith('Priya'))!.count).toBe(3);
  });
});

describe('activity: person filter', () => {
  it('the figures and sentence above the timeline follow ?person=', () => {
    const s = setup();
    const ds = s.f.build();
    const all = buildActivityVM(ds, query(ds));
    expect(all.summary.map((f) => f.value)).toEqual([6, 2, 2, 1]);
    const priya = buildActivityVM(ds, query(ds, { person: PRIYA }));
    expect(priya.summary.map((f) => f.value)).toEqual([3, 1, 2, 1]);
    expect(priya.sentences[0]).toMatch(/^3 changes saved .* by 1 person; most by Priya Shah \(3\)\.$/);
    expect(priya.timeline!.items).toHaveLength(3);
  });
});

describe('activity: recycle bin', () => {
  it('shows deleted entries with the amount, party and who deleted them', () => {
    const s = setup();
    const ds = s.f.build();
    const rows = buildActivityVM(ds, query(ds, { tab: 'deleted' })).deleted!.rows;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      recordId: s.c,
      label: 'Sales bill 3',
      amount: 3000,
      party: 'Mehta Traders',
      entryDate: '2026-12-03',
    });
    expect(rows[0]!.deletedBy.name).toBe('Priya Shah');
    expect(rows[0]!.madeBy!.name).toBe('Ramesh Kumar');
  });

  it('a restored entry leaves the bin', () => {
    const s = setup();
    s.f.hist(s.c, 'restore', '2026-12-07T05:00:00.000Z', PRIYA);
    const ds = s.f.build();
    expect(buildActivityVM(ds, query(ds, { tab: 'deleted' })).deleted!.rows).toEqual([]);
  });
});

describe('activity: people', () => {
  it('counts per person and fills the IST heatmap', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildActivityVM(ds, query(ds, { tab: 'people' }));
    const ramesh = vm.people!.rows.find((r) => r.person.id === RAMESH)!;
    const priya = vm.people!.rows.find((r) => r.person.id === PRIYA)!;
    expect([ramesh.created, ramesh.altered, ramesh.deleted, ramesh.cancelled]).toEqual([3, 0, 0, 0]);
    expect([priya.created, priya.altered, priya.deleted, priya.cancelled]).toEqual([0, 1, 1, 1]);
    expect(priya.days).toHaveLength(3);
    const t = ist('2026-12-01T05:00:00.000Z');
    expect(t.hour).toBe(10);
    expect(ramesh.heatmap[t.weekday]![10]).toBeGreaterThanOrEqual(1);
    expect(ramesh.heatmap.flat().reduce((x, y) => x + y, 0)).toBe(3);
    expect(ramesh.sentence).toMatch(/^Ramesh Kumar made 3 entries/);

    const one = buildActivityVM(ds, query(ds, { tab: 'people', person: PRIYA }));
    expect(one.people!.selected!.person.id).toBe(PRIYA);
    expect(one.people!.selected!.timeline).toHaveLength(3);
  });

  it('each day of a person says what was done, cancellations included', () => {
    const s = setup();
    const ds = s.f.build();
    const vm = buildActivityVM(ds, query(ds, { tab: 'people' }));
    const priya = vm.people!.rows.find((r) => r.person.id === PRIYA)!;
    // Newest day first: 6 Dec deleted, 5 Dec cancelled, 4 Dec changed.
    expect(priya.days.map((d) => d.summary)).toEqual(['1 deleted', '1 cancelled', '1 changed']);
    expect(priya.sentence).toMatch(/^Priya Shah changed 1, cancelled 1, deleted 1 /);
    const ramesh = vm.people!.rows.find((r) => r.person.id === RAMESH)!;
    expect(ramesh.days.map((d) => d.summary)).toEqual(['1 new', '1 new', '1 new']);
  });
});

describe('activity: dates and closed periods', () => {
  it('finds back-dated and future-dated entries', () => {
    const s = setup();
    const back = s.sell('2026-11-01', 500, '4');
    s.f.hist(back, 'create', '2026-12-10T05:00:00.000Z', RAMESH); // 39 days late
    const fut = s.sell('2026-12-25', 700, '5');
    s.f.hist(fut, 'create', '2026-12-10T06:00:00.000Z', PRIYA); // 15 days ahead
    const ok = s.sell('2026-12-08', 900, '6');
    s.f.hist(ok, 'create', '2026-12-10T07:00:00.000Z', RAMESH); // 2 days: fine
    const ds = s.f.build();
    const vm = buildActivityVM(ds, query(ds, { tab: 'dates' }));
    const rows = vm.dates!.rows;
    expect(rows.map((r) => [r.recordId, r.direction, r.days])).toEqual([
      [back, 'back', 39],
      [fut, 'future', 15],
    ]);
    expect(vm.dates!.backDays).toBeGreaterThan(2);
    expect(rows[0]!.sentence).toMatch(/typed it in on 10 Dec 2026 — 39 days later/);
  });

  it('flags changes to entries of an ended year or a filed GST month', () => {
    const s = setup();
    const old = s.sell('2026-03-15', 800, '1');
    const nov = s.sell('2026-11-05', 900, '7');
    s.f.alter(s.f.companyId, (d) => {
      d.gstFilings = [{ ret: 'GSTR-1', period: '112026', arn: 'AA1', filedOn: '2026-12-09' }];
    });
    const o1 = s.f.dataCopy(old);
    s.f.alter(old, (d) => (d.narration = 'late fix'));
    s.f.hist(old, 'alter', '2026-12-08T05:00:00.000Z', PRIYA, s.f.dataCopy(old), o1);
    const n1 = s.f.dataCopy(nov);
    s.f.alter(nov, (d) => (d.narration = 'after filing'));
    s.f.hist(nov, 'alter', '2026-12-11T05:00:00.000Z', PRIYA, s.f.dataCopy(nov), n1);
    const ds = s.f.build();
    const rows = buildActivityVM(ds, query(ds, { tab: 'closed' })).closed!.rows;
    const byId = new Map(rows.map((r) => [r.recordId, r]));
    expect(byId.get(old)!.reason).toMatch(/2025-26 had already ended/);
    expect(byId.get(nov)!.reason).toMatch(/GSTR-1 return for that month was filed on 9 Dec 2026/);
    expect(byId.has(s.a)).toBe(false);
  });
});

describe('activity: numbering', () => {
  it('finds gaps, duplicates and a deleted number used again', () => {
    const s = setup(); // Sales 1, 2 live; 3 deleted
    s.sell('2026-12-07', 100, '5'); // 4 missing
    s.sell('2026-12-08', 100, '5'); // 5 twice
    s.sell('2026-12-09', 100, '3'); // 3 belonged to the deleted bill
    const ds = s.f.build();
    const rows = numberingRows(ds, query(ds)).filter((r) => r.voucherType === 'Sales');
    const issue = (k: string) => rows.filter((r) => r.issue === k);
    expect(issue('reused')).toHaveLength(1);
    expect(issue('reused')[0]!.numbers).toBe('3');
    expect(issue('reused')[0]!.links).toHaveLength(2);
    expect(issue('duplicate')[0]!.numbers).toBe('5');
    expect(issue('gap')[0]!.numbers).toBe('4');
    expect(rows[0]!.issue).toBe('reused');
  });

  it('counts deleted numbers inside a gap', () => {
    const s = setup();
    s.sell('2026-12-07', 100, '4');
    // 1, 2, 4 live and 3 deleted: the gap is explained by the deletion.
    const ds = s.f.build();
    const gap = numberingRows(ds, query(ds)).find((r) => r.voucherType === 'Sales' && r.issue === 'gap')!;
    expect(gap.numbers).toBe('3');
    expect(gap.sentence).toMatch(/1 of them belonged to deleted entries/);
    expect(gap.links[0]!.href).toContain(s.c);
  });
});

describe('activity: devices and events', () => {
  it('lists devices from heartbeat events, unsynced first', () => {
    const s = setup();
    const ev = (
      id: number,
      userId: string,
      at: string,
      detail: Record<string, unknown>,
      event = 'heartbeat',
    ): EventRow => ({
      id,
      companyId: s.f.companyId,
      userId,
      event,
      detail,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36',
      ip: '10.0.0.1',
      at,
    });
    const ds = withEvents(s.f, [
      ev(1, RAMESH, '2026-12-10T05:00:00.000Z', { deviceId: 'pc-1', deviceName: 'Office PC', unsynced: 0 }),
      ev(2, PRIYA, '2026-12-11T05:00:00.000Z', {
        deviceId: 'lap-2',
        dirty: 4,
        lastSync: '2026-12-09T05:00:00.000Z',
      }),
      ev(3, RAMESH, '2026-12-11T06:00:00.000Z', { deviceId: 'pc-1', deviceName: 'Office PC', unsynced: 0 }),
      ev(4, PRIYA, '2026-12-11T07:00:00.000Z', {}, 'login'),
    ]);
    const rows = deviceRows(ds);
    expect(rows).toHaveLength(2);
    expect(rows[0]!.unsynced).toBe(4);
    expect(rows[0]!.person.name).toBe('Priya Shah');
    expect(rows[0]!.lastSyncAt).toBe('2026-12-09T05:00:00.000Z');
    expect(rows[1]!.lastSeen).toBe('2026-12-11T06:00:00.000Z');
    const vm = buildActivityVM(ds, query(ds, { tab: 'devices' }));
    expect(vm.devices!.unsyncedDevices).toBe(1);
    // Heartbeats feed the devices tab only; the events list shows the rest.
    const events = buildActivityVM(ds, query(ds, { tab: 'events' })).events!;
    expect(events.total).toBe(1);
    expect(events.rows[0]!.event).toBe('login');
    expect(events.rows[0]!.device).toBe('Chrome on Windows');
  });
});
