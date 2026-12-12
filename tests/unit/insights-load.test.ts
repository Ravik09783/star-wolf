import { describe, expect, it, vi } from 'vitest';
import { buildDemo, demoDataset } from '@/lib/insights/demo';

/* A chainable stand-in for the Supabase client: each table returns fixed rows (one page), filtered by
   `.eq(k, v)` and `.or('k.eq.v,k.is.null')` so per-company queries and head counts behave. */
const tables: Record<string, unknown[]> = {};
let configured = false;
const calls: string[] = [];

type Row = Record<string, unknown>;
type Test = (row: Row) => boolean;
/** One alternative of an `.or()` filter: `k.eq.v` or `k.is.null`. */
function orTest(alt: string): Test {
  const m = /^(\w+)\.(eq|is)\.(.*)$/.exec(alt);
  if (!m) return () => true;
  const [, k, op, v] = m;
  return op === 'is' ? (row) => row[k!] == null : (row) => String(row[k!]) === v;
}

function builder(table: string) {
  let head = false;
  let sort: [key: string, ascending: boolean] | null = null;
  let lim = Infinity;
  const tests: Test[] = [];
  const rows = () => ((tables[table] ?? []) as Row[]).filter((r) => tests.every((t) => t(r)));
  const page = () => {
    const list = rows();
    if (sort) {
      const [k, asc] = sort;
      list.sort((a, b2) => (Number(a[k]) - Number(b2[k])) * (asc ? 1 : -1));
    }
    return list.slice(0, lim);
  };
  const b = {
    select(_cols: string, opts?: { head?: boolean }) {
      head = Boolean(opts?.head);
      return b;
    },
    eq: (k: string, v: unknown) => (tests.push((r) => r[k] === v), b),
    neq: () => b,
    gt: (k: string, v: unknown) => (tests.push((r) => Number(r[k]) > Number(v)), b),
    gte: () => b,
    or: (f: string) => {
      calls.push(`${table}.or(${f})`);
      const alts = f.split(',').map(orTest);
      tests.push((r) => alts.some((t) => t(r)));
      return b;
    },
    in: () => b,
    order: (k: string, o?: { ascending?: boolean }) => ((sort = [k, o?.ascending !== false]), b),
    limit: (n: number) => ((lim = n), b),
    then(resolve: (v: unknown) => void) {
      resolve(head ? { count: rows().length, error: null } : { data: page(), error: null });
    },
  };
  return b;
}

vi.mock('@/lib/env', () => ({
  get isSupabaseConfigured() {
    return configured;
  },
}));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    from: (t: string) => builder(t),
    rpc: async () => ({ data: tables.people ?? [], error: null }),
  }),
}));

const load = await import('@/lib/insights/server/load');

describe('insights loader — mapping', () => {
  it('maps history rows, keeping unloaded data undefined', () => {
    const light = load.mapHistoryRow({
      id: '7',
      record_id: 'r1',
      company_id: 'c1',
      kind: 'voucher',
      op: 'create',
      seq: '12',
      changed_by: null,
      changed_at: '2026-12-01T05:00:00Z',
    });
    expect(light).toMatchObject({ id: 7, seq: 12, recordId: 'r1', op: 'create' });
    expect(light.data).toBeUndefined();
    expect(light.oldData).toBeUndefined();
    const full = load.mapHistoryRow({
      ...light,
      record_id: 'r1',
      company_id: 'c1',
      changed_by: 'u',
      changed_at: 'x',
      data: { a: 1 },
      old_data: null,
    } as never);
    expect(full.data).toEqual({ a: 1 });
    expect(full.oldData).toBeNull();
  });

  it('maps events, reviews, settings and people', () => {
    expect(
      load.mapEventRow({
        id: 3,
        company_id: null,
        user_id: 'u',
        event: 'print',
        detail: null,
        user_agent: null,
        ip: null,
        at: 't',
      }).detail,
    ).toEqual({});
    expect(
      load.mapReviewRow({
        flag_key: 'k',
        rule_id: 'r',
        status: 'bogus',
        note: null,
        fingerprint: null,
        reviewed_by: null,
        reviewed_at: 't',
      }),
    ).toBeNull();
    expect(
      load.mapReviewRow({
        flag_key: 'k',
        rule_id: 'r',
        status: 'ok',
        note: null,
        fingerprint: 'f',
        reviewed_by: 'u',
        reviewed_at: 't',
      }),
    ).toMatchObject({ status: 'ok', note: '' });
    const s = load.mapSettings([
      { key: 'flags', value: { thresholds: { 'cash.limit': 5000, bad: 'x' }, disabled: ['a', 3] } },
      { key: 'targets', value: { sales: 900000, collections: -1 } },
      { key: 'other', value: 1 },
    ]);
    expect(s).toEqual({
      thresholds: { 'cash.limit': 5000 },
      disabled: ['a'],
      targets: { sales: 900000, collections: undefined },
    });
    expect(
      load.mapPeople([{ id: 'u1', full_name: 'Ramesh Kumar', email: 'r@x.in', role: 'staff' }, { nope: 1 }]),
    ).toEqual([{ id: 'u1', name: 'Ramesh Kumar', email: 'r@x.in', role: 'staff', initials: 'RK' }]);
    expect(load.defaultHistorySince('2026-12-12')).toBe('2025-04-01T00:00:00+05:30');
  });
});

describe('insights loader — load', () => {
  it('falls back to the demo company without Supabase keys', async () => {
    configured = false;
    const r = await load.loadInsights({ demo: false });
    expect('ds' in r && r.ds.source).toBe('demo');
  });

  it('says so when no company was saved to the cloud', async () => {
    configured = true;
    for (const k of Object.keys(tables)) delete tables[k];
    const r = await load.loadInsights({ company: 'none-1' });
    expect('kind' in r && r.kind).toBe('no-company');
  });

  it('builds a cloud dataset from the rows, history, people, reviews and settings', async () => {
    configured = true;
    const NOW = '2026-12-12T08:30:00.000Z';
    const demo = demoDataset({ now: NOW });
    const rows = buildDemo('2026-12-12', NOW).rows;
    const company = rows.find((r) => r.kind === 'company' && r.id === demo.companyId)!;
    // The company list query reads data->>name; the fake returns whole rows, so give them a name column.
    tables.tally_records = rows.map((r) =>
      r.kind === 'company' ? { ...r, name: (r.data as { name?: string }).name } : r,
    );
    tables.tally_record_history = [
      {
        id: 1,
        record_id: company.id,
        company_id: demo.companyId,
        kind: 'company',
        op: 'alter',
        seq: 1,
        data: {},
        old_data: {},
        changed_by: 'u1',
        changed_at: '2026-11-01T05:00:00Z',
      },
    ];
    tables.insights_flag_reviews = [
      {
        company_id: demo.companyId,
        flag_key: 'k',
        rule_id: 'r',
        status: 'action',
        note: 'see',
        fingerprint: 'f',
        reviewed_by: 'u1',
        reviewed_at: 't',
      },
    ];
    tables.insights_settings = [{ key: 'targets', value: { sales: 1000000 } }];
    tables.people = [{ id: 'u1', full_name: 'Priya Shah', email: null, role: null }];
    const r = await load.loadInsights({ company: demo.companyId, historySince: '2026-01-01T00:00:00Z' });
    if (!('ds' in r)) throw new Error(r.error);
    expect(r.ds.source).toBe('cloud');
    expect(r.ds.companyId).toBe(demo.companyId);
    expect(r.ds.books.vouchers.length).toBe(demo.books.vouchers.length);
    expect(r.ds.history).toHaveLength(1);
    expect(r.ds.people.get('u1')?.name).toBe('Priya Shah');
    expect(r.ds.reviews.get('k')?.status).toBe('action');
    expect(r.ds.settings.targets?.sales).toBe(1000000);
    expect(calls.some((c) => c.includes(`id.eq.${demo.companyId}`))).toBe(true);
  });

  it('counts the other companies’ vouchers for the picker (their rows are not loaded)', async () => {
    configured = true;
    const NOW = '2026-12-12T08:30:00.000Z';
    const demo = demoDataset({ now: NOW });
    const rows = buildDemo('2026-12-12', NOW).rows;
    const at = '2026-12-10T05:00:00.000Z';
    const other = (i: number, deleted = false) => ({
      id: `co-2-v${i}`,
      company_id: 'co-2',
      kind: 'voucher',
      data: deleted ? {} : { number: String(i) },
      deleted,
      seq: 900000 + i,
      updated_at: at,
      updated_by: null,
      created_at: at,
    });
    tables.tally_records = [
      ...rows.map((r) => (r.kind === 'company' ? { ...r, name: (r.data as { name?: string }).name } : r)),
      {
        id: 'co-2',
        company_id: 'co-2',
        kind: 'company',
        data: { name: 'Second Co', fyStart: '2026-04-01' },
        name: 'Second Co',
        deleted: false,
        seq: 899999,
        updated_at: at,
        updated_by: null,
        created_at: at,
      },
      other(1),
      other(2),
      other(3),
      other(4, true),
    ];
    delete tables.tally_record_history;
    delete tables.insights_flag_reviews;
    delete tables.insights_settings;
    const r = await load.loadInsights({ company: demo.companyId, historySince: '2026-01-01T00:00:00Z' });
    if (!('ds' in r)) throw new Error(r.error);
    expect(r.ds.companyId).toBe(demo.companyId);
    // Only the chosen company's rows are loaded; the others keep the counts the server gave.
    expect(r.ds.companies.find((c) => c.id === 'co-2')).toEqual({
      id: 'co-2',
      name: 'Second Co',
      vouchers: 3,
    });
    expect(r.ds.companies.find((c) => c.id === demo.companyId)?.vouchers).toBe(
      rows.filter((x) => x.kind === 'voucher' && !x.deleted && x.company_id === demo.companyId).length,
    );
  });
});
