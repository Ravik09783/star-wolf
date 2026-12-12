/**
 * RLS · owner insights (migration 0013) — `tally_record_history`, `tally_events` +
 * `tally_log_event()`, `insights_flag_reviews`, `insights_settings`, `insights_people()`.
 *
 * The history is written ONLY by the trigger on tally_records (every tally_push leaves a
 * row with the right op and the pusher's id), it is append-only for everybody, and only
 * holders of the 'insights' permission (admins implicitly) can read it. The accountant
 * ('accounts' only) can write the books and log events but never read any of this.
 */
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestUser } from '@/scripts/lib/local-db';
import { ANON, bootWorld, expectDenied, run, SERVICE, truth, user, type Actor, type World } from './helpers';

let db: PGlite;
let w: World;
let accountant: Actor;
let owner: Actor;

const COMPANY = '11111111-1111-4111-8111-111111111111';
const LEDGER = '22222222-2222-4222-8222-222222222222';
const VOUCHER = '33333333-3333-4333-8333-333333333333';
const PURGED = '44444444-4444-4444-8444-444444444444';

type PushResult = { applied: { id: string; seq: number }[]; conflicts: unknown[] };
type HistoryRow = {
  op: string;
  seq: string;
  data: Record<string, unknown> | null;
  old_data: Record<string, unknown> | null;
  changed_by: string | null;
  kind: string;
  company_id: string;
};

const row = (id: string, kind: string, data: Record<string, unknown>, base_seq = 0, deleted = false) => ({
  id,
  company_id: COMPANY,
  kind,
  data,
  deleted,
  base_seq,
});

async function push(actor: Actor, rows: ReturnType<typeof row>[]): Promise<PushResult> {
  const [res] = await run<{ r: PushResult }>(db, actor, `select public.tally_push($1::jsonb) as r`, [
    JSON.stringify(rows),
  ]);
  return res!.r;
}

async function seqOf(id: string): Promise<number> {
  const [r] = await truth<{ seq: string }>(db, `select seq::text from public.tally_records where id = $1`, [
    id,
  ]);
  return Number(r!.seq);
}

async function historyOf(id: string): Promise<HistoryRow[]> {
  return truth<HistoryRow>(
    db,
    `select op, seq::text, data, old_data, changed_by::text, kind, company_id::text
       from public.tally_record_history where record_id = $1 order by id`,
    [id],
  );
}

async function visibleCount(actor: Actor, table: string): Promise<number> {
  const [r] = await run<{ n: number }>(db, actor, `select count(*)::int as n from public.${table}`);
  return r!.n;
}

beforeAll(async () => {
  ({ db, w } = await bootWorld());
  accountant = user(
    'staff (accounts)',
    await createTestUser(db, {
      email: 'accountant@factory.example',
      role: 'staff',
      staffPermissions: ['accounts'],
    }),
  );
  owner = user(
    'staff (insights)',
    await createTestUser(db, {
      email: 'partner@factory.example',
      role: 'staff',
      staffPermissions: ['insights'],
    }),
  );
  await truth(db, `update public.profiles set full_name = 'Ramesh Accounts' where id = $1`, [accountant.id]);
});
afterAll(async () => {
  await db.close();
});

describe('tally_record_history: written by the trigger on every push', () => {
  it('a create is logged with the pusher and no previous version', async () => {
    const res = await push(accountant, [
      row(COMPANY, 'company', { name: 'History Garments' }),
      row(LEDGER, 'ledger', { name: 'Cash' }),
    ]);
    expect(res.applied).toHaveLength(2);
    const h = await historyOf(LEDGER);
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({
      op: 'create',
      kind: 'ledger',
      company_id: COMPANY,
      data: { name: 'Cash' },
      old_data: null,
      changed_by: accountant.id,
      seq: String(res.applied[1]!.seq),
    });
  });

  it('an alter keeps the previous version in old_data', async () => {
    const res = await push(w.actors.admin, [
      row(LEDGER, 'ledger', { name: 'Cash in Hand' }, await seqOf(LEDGER)),
    ]);
    expect(res.applied).toHaveLength(1);
    const h = await historyOf(LEDGER);
    expect(h).toHaveLength(2);
    expect(h[1]).toMatchObject({
      op: 'alter',
      data: { name: 'Cash in Hand' },
      old_data: { name: 'Cash' },
      changed_by: w.actors.admin.id,
    });
  });

  it('a delete keeps the last content even though the tombstone keeps none', async () => {
    await push(accountant, [row(VOUCHER, 'voucher', { number: '45', amount: 50000 })]);
    await push(accountant, [
      row(VOUCHER, 'voucher', { number: '45', amount: 50000 }, await seqOf(VOUCHER), true),
    ]);
    const [stored] = await truth<{ data: unknown; deleted: boolean }>(
      db,
      `select data, deleted from public.tally_records where id = $1`,
      [VOUCHER],
    );
    expect(stored).toEqual({ data: {}, deleted: true });
    const h = await historyOf(VOUCHER);
    expect(h.map((r) => r.op)).toEqual(['create', 'delete']);
    expect(h[1]).toMatchObject({
      data: {},
      old_data: { number: '45', amount: 50000 },
      changed_by: accountant.id,
    });
  });

  it('a re-sent tombstone adds nothing; a restore is logged as restore', async () => {
    await push(accountant, [row(VOUCHER, 'voucher', {}, await seqOf(VOUCHER), true)]);
    expect((await historyOf(VOUCHER)).map((r) => r.op)).toEqual(['create', 'delete']);
    await push(w.actors.admin, [
      row(VOUCHER, 'voucher', { number: '45', amount: 45000 }, await seqOf(VOUCHER)),
    ]);
    const h = await historyOf(VOUCHER);
    expect(h.map((r) => r.op)).toEqual(['create', 'delete', 'restore']);
    expect(h[2]).toMatchObject({
      data: { number: '45', amount: 45000 },
      old_data: {},
      changed_by: w.actors.admin.id,
    });
  });

  it('a row first pushed as a tombstone is logged as a delete', async () => {
    const id = '55555555-5555-4555-8555-555555555555';
    await push(accountant, [row(id, 'voucher', { number: '9' }, 0, true)]);
    const h = await historyOf(id);
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({ op: 'delete', data: {}, old_data: null });
  });

  it('a physical removal (service-role cleanup) is logged as purge with the last content', async () => {
    await push(accountant, [row(PURGED, 'ledger', { name: 'Shah Fabrics' })]);
    await truth(db, `delete from public.tally_records where id = $1`, [PURGED]);
    const h = await historyOf(PURGED);
    expect(h.map((r) => r.op)).toEqual(['create', 'purge']);
    expect(h[1]).toMatchObject({ data: null, old_data: { name: 'Shah Fabrics' } });
  });
});

describe('tally_record_history: who can read it', () => {
  it('anonymous visitors cannot read at all', async () => {
    await expectDenied(run(db, ANON, `select id from public.tally_record_history`));
  });

  it.each(['alice', 'bob', 'b2b', 'staff', 'manager'] as const)('%s sees nothing', async (key) => {
    expect(await visibleCount(w.actors[key], 'tally_record_history')).toBe(0);
  });

  it('the accountant (accounts only) sees nothing', async () => {
    expect(await visibleCount(accountant, 'tally_record_history')).toBe(0);
  });

  it('insights staff, the admin and the service role see every row', async () => {
    const [all] = await truth<{ n: number }>(
      db,
      `select count(*)::int as n from public.tally_record_history`,
    );
    expect(all!.n).toBeGreaterThan(5);
    for (const actor of [owner, w.actors.admin, SERVICE]) {
      expect(await visibleCount(actor, 'tally_record_history')).toBe(all!.n);
    }
  });
});

describe('append-only: nobody writes the history or events directly', () => {
  it.each([
    ['admin', () => w.actors.admin],
    ['accountant', () => accountant],
    ['insights staff', () => owner],
    ['service_role', () => SERVICE],
  ] as const)('%s cannot insert, update or delete history / events', async (_label, actorOf) => {
    const actor = actorOf();
    await expectDenied(
      run(
        db,
        actor,
        `insert into public.tally_record_history (record_id, company_id, kind, op, seq) values ($1, $1, 'ledger', 'create', 1)`,
        [COMPANY],
      ),
    );
    await expectDenied(run(db, actor, `update public.tally_record_history set op = 'alter'`));
    await expectDenied(run(db, actor, `delete from public.tally_record_history`));
    await expectDenied(run(db, actor, `insert into public.tally_events (event) values ('open')`));
    await expectDenied(run(db, actor, `update public.tally_events set event = 'x'`));
    await expectDenied(run(db, actor, `delete from public.tally_events`));
  });

  it('even the database owner cannot update, delete or truncate them (guard triggers)', async () => {
    await expect(truth(db, `update public.tally_record_history set op = 'alter'`)).rejects.toThrow(
      /append-only/,
    );
    await expect(truth(db, `delete from public.tally_record_history`)).rejects.toThrow(/append-only/);
    await expect(truth(db, `truncate public.tally_record_history`)).rejects.toThrow(/append-only/);
    await truth(db, `insert into public.tally_events (event) values ('open')`);
    await expect(truth(db, `delete from public.tally_events`)).rejects.toThrow(/append-only/);
    await expect(truth(db, `truncate public.tally_events`)).rejects.toThrow(/append-only/);
  });
});

describe('tally_records: insights holders read the books but cannot write', () => {
  it('insights staff can read tally_records', async () => {
    expect(await visibleCount(owner, 'tally_records')).toBeGreaterThan(0);
  });

  it('tally_push is refused for insights-only staff', async () => {
    await expect(
      push(owner, [row(LEDGER, 'ledger', { name: 'Hacked' }, await seqOf(LEDGER))]),
    ).rejects.toThrow(/permission denied/i);
  });
});

describe('tally_events + tally_log_event()', () => {
  it('the accountant logs an event; user, detail, ip and user agent are recorded', async () => {
    await truth(db, `select set_config('request.headers', $1, false)`, [
      JSON.stringify({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1', 'user-agent': 'Mozilla/5.0 Test' }),
    ]);
    try {
      const [r] = await run<{ id: string }>(
        db,
        accountant,
        `select public.tally_log_event($1, 'print', $2::jsonb)::text as id`,
        [COMPANY, JSON.stringify({ voucher: '45' })],
      );
      const [ev] = await truth<Record<string, unknown>>(
        db,
        `select company_id::text, user_id::text, event, detail, ip, user_agent from public.tally_events where id = $1`,
        [r!.id],
      );
      expect(ev).toEqual({
        company_id: COMPANY,
        user_id: accountant.id,
        event: 'print',
        detail: { voucher: '45' },
        ip: '203.0.113.7',
        user_agent: 'Mozilla/5.0 Test',
      });
    } finally {
      await truth(db, `select set_config('request.headers', '', false)`);
    }
  });

  it('insights staff can log (page views); a null company and detail are fine', async () => {
    const [r] = await run<{ id: string }>(
      db,
      owner,
      `select public.tally_log_event(null, 'insights_view', null)::text as id`,
    );
    const [ev] = await truth<Record<string, unknown>>(
      db,
      `select company_id, user_id::text, detail, ip from public.tally_events where id = $1`,
      [r!.id],
    );
    expect(ev).toEqual({ company_id: null, user_id: owner.id, detail: {}, ip: null });
  });

  it('customers, other staff and anonymous visitors are refused', async () => {
    await expectDenied(run(db, ANON, `select public.tally_log_event(null, 'open', '{}'::jsonb)`));
    for (const actor of [w.actors.alice, w.actors.b2b, w.actors.staff]) {
      await expect(
        run(db, actor, `select public.tally_log_event(null, 'open', '{}'::jsonb)`),
      ).rejects.toThrow(/permission denied/i);
    }
  });

  it('rejects a bad event name or detail', async () => {
    await expect(
      run(db, accountant, `select public.tally_log_event(null, 'DROP TABLE', '{}'::jsonb)`),
    ).rejects.toThrow(/invalid event/);
    await expect(
      run(db, accountant, `select public.tally_log_event(null, 'open', '[1]'::jsonb)`),
    ).rejects.toThrow(/object/);
    await expect(
      run(db, accountant, `select public.tally_log_event(null, 'open', $1::jsonb)`, [
        JSON.stringify({ big: 'x'.repeat(9000) }),
      ]),
    ).rejects.toThrow(/too large/);
  });

  it('only insights holders can read events', async () => {
    await expectDenied(run(db, ANON, `select id from public.tally_events`));
    expect(await visibleCount(accountant, 'tally_events')).toBe(0);
    expect(await visibleCount(w.actors.alice, 'tally_events')).toBe(0);
    expect(await visibleCount(owner, 'tally_events')).toBeGreaterThan(0);
    expect(await visibleCount(w.actors.admin, 'tally_events')).toBeGreaterThan(0);
  });
});

describe('insights_flag_reviews and insights_settings', () => {
  it('insights staff can review a flag; reviewed_by is always the caller', async () => {
    await run(
      db,
      owner,
      `insert into public.insights_flag_reviews (company_id, flag_key, rule_id, status, note, reviewed_by)
       values ($1, 'cash-payment-limit:v1', 'cash-payment-limit', 'ok', 'Checked with Ramesh', $2)
       on conflict (company_id, flag_key) do update set status = excluded.status, note = excluded.note`,
      [COMPANY, accountant.id],
    );
    await run(
      db,
      owner,
      `insert into public.insights_flag_reviews (company_id, flag_key, rule_id, status, note)
       values ($1, 'cash-payment-limit:v1', 'cash-payment-limit', 'action', 'Ask the CA')
       on conflict (company_id, flag_key) do update set status = excluded.status, note = excluded.note`,
      [COMPANY],
    );
    const rows = await run<{ status: string; note: string; reviewed_by: string }>(
      db,
      w.actors.admin,
      `select status, note, reviewed_by::text from public.insights_flag_reviews`,
    );
    expect(rows).toEqual([{ status: 'action', note: 'Ask the CA', reviewed_by: owner.id }]);
  });

  it('the accountant and customers can neither read nor write reviews', async () => {
    expect(await visibleCount(accountant, 'insights_flag_reviews')).toBe(0);
    expect(await visibleCount(w.actors.alice, 'insights_flag_reviews')).toBe(0);
    await expectDenied(
      run(
        db,
        accountant,
        `insert into public.insights_flag_reviews (company_id, flag_key, rule_id, status) values ($1, 'x', 'x', 'ok')`,
        [COMPANY],
      ),
    );
    await expectDenied(run(db, ANON, `select id from public.insights_flag_reviews`));
  });

  it('insights staff save settings; the accountant cannot', async () => {
    await run(
      db,
      owner,
      `insert into public.insights_settings (key, value) values ('flags', $1::jsonb)
       on conflict (key) do update set value = excluded.value`,
      [JSON.stringify({ thresholds: { 'cash-payment-limit.amount': 10000 }, disabled: [] })],
    );
    const [s] = await run<{ updated_by: string }>(
      db,
      owner,
      `select updated_by::text from public.insights_settings where key = 'flags'`,
    );
    expect(s!.updated_by).toBe(owner.id);
    expect(await visibleCount(accountant, 'insights_settings')).toBe(0);
    await expectDenied(
      run(db, accountant, `insert into public.insights_settings (key, value) values ('notify', '{}'::jsonb)`),
    );
    await expect(
      run(db, owner, `insert into public.insights_settings (key, value) values ('Bad Key', '{}'::jsonb)`),
    ).rejects.toThrow(/check/i);
  });
});

describe('insights_people()', () => {
  it('returns names for insights holders', async () => {
    const rows = await run<{ id: string; full_name: string | null; email: string }>(
      db,
      owner,
      `select id::text, full_name, email from public.insights_people($1::uuid[])`,
      [[accountant.id]],
    );
    expect(rows).toEqual([
      { id: accountant.id, full_name: 'Ramesh Accounts', email: 'accountant@factory.example' },
    ]);
  });

  it('is refused for the accountant and anonymous visitors', async () => {
    await expect(
      run(db, accountant, `select * from public.insights_people($1::uuid[])`, [[accountant.id]]),
    ).rejects.toThrow(/permission denied/i);
    await expectDenied(run(db, ANON, `select * from public.insights_people($1::uuid[])`, [[accountant.id]]));
  });
});
