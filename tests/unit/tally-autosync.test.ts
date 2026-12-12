/**
 * Accounts books (/admin/tally) — auto-save and background sync (lib/tally/store/autosync.ts).
 *
 * Real TallyStore + SyncEngine + AutoSync against an in-memory cloud that keeps the
 * tally_push rules (seq per write, base_seq conflict check). The SQL side itself is
 * covered by tests/unit/tally-sync.test.ts (PGlite).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { newId } from '@/lib/tally/ids';
import { createSampleCompany } from '@/lib/tally/sample';
import { AutoSync, type AutoSyncOptions } from '@/lib/tally/store/autosync';
import { memoryDb, type LocalDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import {
  MAX_ROW_BYTES,
  SyncEngine,
  type PushResult,
  type PushRow,
  type TallyRemote,
} from '@/lib/tally/store/sync';
import type { Ledger, RemoteRow, TallyRecord } from '@/lib/tally/types';

/* ------------------------------------------------------------ in-memory cloud -- */

function memoryCloud() {
  const rows = new Map<string, RemoteRow>();
  let seq = 0;
  const pushes: PushRow[][] = [];
  const state = { failNext: 0, calls: 0 };
  const check = () => {
    state.calls++;
    if (state.failNext > 0) {
      state.failNext--;
      throw new Error('network down');
    }
  };
  const remote: TallyRemote = {
    async pull(since, limit) {
      check();
      return [...rows.values()]
        .filter((r) => r.seq > since)
        .sort((a, b) => a.seq - b.seq)
        .slice(0, limit)
        .map((r) => structuredClone(r));
    },
    async count(since) {
      check();
      return [...rows.values()].filter((r) => r.seq > since).length;
    },
    async push(batch): Promise<PushResult> {
      check();
      pushes.push(batch);
      const applied: { id: string; seq: number }[] = [];
      const conflicts: RemoteRow[] = [];
      for (const r of batch) {
        const cur = rows.get(r.id);
        if (cur && cur.seq !== r.base_seq) {
          conflicts.push(structuredClone(cur));
          continue;
        }
        seq++;
        rows.set(r.id, {
          id: r.id,
          company_id: r.company_id,
          kind: r.kind as RemoteRow['kind'],
          data: structuredClone(r.data) as Record<string, unknown>,
          deleted: r.deleted,
          seq,
          updated_at: new Date().toISOString(),
        });
        applied.push({ id: r.id, seq });
      }
      return { applied, conflicts };
    },
  };
  return { remote, rows, pushes, state };
}

type Cloud = ReturnType<typeof memoryCloud>;

const running: AutoSync[] = [];
afterEach(() => {
  for (const a of running.splice(0)) a.stop();
});

const FAST: AutoSyncOptions = { debounceMs: 20, maxWaitMs: 200, retryMs: [20, 40, 80] };

async function device(cloud: Cloud, opts: AutoSyncOptions = {}, db: LocalDb = memoryDb()) {
  const store = new TallyStore();
  await store.open(`dev-${newId()}`, { db });
  const sync = new SyncEngine(store, cloud.remote);
  const auto = new AutoSync(sync, store, { ...FAST, ...opts });
  running.push(auto);
  return { store, sync, auto };
}

/** Polls until `cond` holds (auto-save works on timers). */
async function until(cond: () => boolean, ms = 3000): Promise<void> {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error('timed out');
    await new Promise((r) => setTimeout(r, 5));
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function companyOf(store: TallyStore): string {
  return store.companies()[0]!.id;
}

function ledger(store: TallyStore, name: string): TallyRecord<'ledger'> {
  return store.list(companyOf(store), 'ledger').find((l) => l.data.name === name)!;
}

function addLedger(store: TallyStore, name: string, extra: Partial<Ledger> = {}): TallyRecord<'ledger'> {
  // Template: the Salaries ledger (some tests have renamed it).
  const like = store.list(companyOf(store), 'ledger').find((l) => l.data.name.startsWith('Salaries'))!;
  return store.put({
    id: newId(),
    companyId: companyOf(store),
    kind: 'ledger',
    deleted: false,
    updatedAt: '',
    data: { ...like.data, name, ...extra } as Ledger,
  });
}

function rename(store: TallyStore, record: TallyRecord<'ledger'>, name: string) {
  store.put({ ...record, data: { ...record.data, name } as Ledger });
}

/** A device whose books (the sample company) are already in the cloud. */
async function seeded(cloud: Cloud, opts: AutoSyncOptions = {}) {
  const d = await device(cloud, opts);
  d.store.putMany(createSampleCompany({ fyStart: '2026-04-01' }));
  await d.sync.save();
  cloud.pushes.length = 0;
  return d;
}

/* ------------------------------------------------------------------- tests -- */

describe('auto-save (AutoSync)', () => {
  it('uploads a change a moment after it is made; a burst of edits is one upload', async () => {
    const cloud = memoryCloud();
    const a = await seeded(cloud);
    a.auto.start();
    for (let i = 0; i < 5; i++) addLedger(a.store, `Auto ${i}`);
    expect(a.store.dirtyCount()).toBe(5);
    await until(() => a.store.dirtyCount() === 0);
    expect(cloud.pushes).toHaveLength(1);
    expect(cloud.pushes[0]).toHaveLength(5);
    expect(a.sync.status.auto).toBe(true);
  });

  it('keeps uploading at least every maxWait while edits go on', async () => {
    const cloud = memoryCloud();
    const a = await seeded(cloud, { debounceMs: 60, maxWaitMs: 100 });
    a.auto.start();
    const end = Date.now() + 400;
    let i = 0;
    while (Date.now() < end) {
      addLedger(a.store, `Typing ${i++}`);
      await sleep(15);
    }
    // Edits never paused for 60 ms, yet uploads happened meanwhile (maxWait 100 ms).
    expect(cloud.pushes.length).toBeGreaterThanOrEqual(2);
    await until(() => a.store.dirtyCount() === 0);
  });

  it('offline: nothing is attempted, edits stay on disk; back online they go up at once', async () => {
    const cloud = memoryCloud();
    let online = false;
    const db = memoryDb();
    const a = await device(cloud, { isOnline: () => online }, db);
    a.store.putMany(createSampleCompany({ fyStart: '2026-04-01' }));
    a.auto.start();
    await sleep(80);
    expect(cloud.state.calls).toBe(0);
    expect(a.store.dirtyCount()).toBeGreaterThan(100);
    // A reload while offline keeps every unsaved row (IndexedDB).
    await a.store.flushed();
    const again = new TallyStore();
    await again.open(a.store.userKey, { db });
    expect(again.dirtyCount()).toBe(a.store.dirtyCount());
    online = true;
    a.auto.retryNow();
    await until(() => a.store.dirtyCount() === 0);
    expect(cloud.rows.size).toBe(again.size());
  });

  it('a failing connection is retried with back-off until the change is saved', async () => {
    const cloud = memoryCloud();
    const a = await seeded(cloud);
    a.auto.start();
    await until(() => a.sync.status.phase === 'idle' && a.sync.status.checkedAt !== null);
    cloud.state.failNext = 2;
    const retries: (number | null)[] = [];
    a.sync.subscribe(() => retries.push(a.sync.status.retryAt));
    addLedger(a.store, 'Flaky line');
    await until(() => a.store.dirtyCount() === 0);
    expect(retries.some((r) => r !== null)).toBe(true);
    expect(a.sync.status.retryAt).toBeNull();
    expect(a.sync.status.phase).toBe('idle');
    expect([...cloud.rows.values()].some((r) => r.data.name === 'Flaky line')).toBe(true);
  });

  it('another device gets the change on its next poke; a new device downloads everything with a count', async () => {
    const cloud = memoryCloud();
    const a = await seeded(cloud);
    const b = await device(cloud);
    const totals: (number | null)[] = [];
    b.sync.subscribe(() => totals.push(b.sync.status.total));
    expect(b.store.complete).toBe(false);
    b.auto.start({ catchUp: true });
    await until(() => b.store.size() === a.store.size());
    expect(totals).toContain(cloud.rows.size);
    expect(b.store.complete).toBe(true);

    a.auto.start();
    rename(a.store, ledger(a.store, 'Salaries'), 'Salaries & Wages');
    await until(() => a.store.dirtyCount() === 0);
    b.auto.poke();
    await until(() => Boolean(ledger(b.store, 'Salaries & Wages')));
  });

  it('a cut-off first download is not "complete"; the next pull finishes it', async () => {
    const cloud = memoryCloud();
    await seeded(cloud);
    const db = memoryDb();
    const b = await device(cloud, {}, db);
    const pull = cloud.remote.pull.bind(cloud.remote);
    let pages = 0;
    cloud.remote.pull = async (since, limit) => {
      if (++pages === 2) throw new Error('network down');
      return pull(since, Math.min(limit, 100));
    };
    await expect(b.sync.pull()).rejects.toThrow('network down');
    expect(b.store.size()).toBe(100);
    expect(b.store.complete).toBe(false);
    const reopened = new TallyStore();
    await b.store.flushed();
    await reopened.open(b.store.userKey, { db });
    expect(reopened.complete).toBe(false);
    await b.sync.pull();
    expect(b.store.size()).toBe(cloud.rows.size);
    expect(b.store.complete).toBe(true);
  });

  it('rows waiting in the conflicts screen are left out; other edits still upload', async () => {
    const cloud = memoryCloud();
    const a = await seeded(cloud);
    const b = await device(cloud);
    await b.sync.pull();
    rename(a.store, ledger(a.store, 'Salaries'), 'Salaries (A)');
    await a.sync.save();
    b.auto.start();
    rename(b.store, ledger(b.store, 'Salaries'), 'Salaries (B)');
    await until(() => b.sync.status.conflicts.length === 1);
    const conflictId = b.sync.status.conflicts[0]!.id;
    const sentBefore = cloud.pushes.flat().filter((r) => r.id === conflictId).length;
    addLedger(b.store, 'Unrelated');
    await until(() => [...cloud.rows.values()].some((r) => r.data.name === 'Unrelated'));
    await sleep(60);
    expect(cloud.pushes.flat().filter((r) => r.id === conflictId).length).toBe(sentBefore);
    // Still listed until the user picks a side.
    expect(b.sync.status.conflicts.map((c) => c.id)).toEqual([conflictId]);
    b.sync.resolve(b.sync.status.conflicts[0]!, 'mine');
    await until(() => b.store.dirtyCount() === 0);
    expect(cloud.rows.get(conflictId)!.data.name).toBe('Salaries (B)');
  });

  it('a row too large for the cloud is reported once and not retried until edited again', async () => {
    const cloud = memoryCloud();
    const a = await seeded(cloud);
    const rejected: string[] = [];
    const auto = new AutoSync(a.sync, a.store, { ...FAST, onRejected: (e) => rejected.push(e.message) });
    running.push(auto);
    auto.start();
    const big = addLedger(a.store, 'Huge', { notes: 'x'.repeat(MAX_ROW_BYTES + 10) } as Partial<Ledger>);
    await until(() => rejected.length === 1);
    addLedger(a.store, 'Small after huge');
    await until(() => [...cloud.rows.values()].some((r) => r.data.name === 'Small after huge'));
    await sleep(60);
    expect(rejected).toHaveLength(1);
    expect(cloud.pushes.flat().some((r) => r.id === big.id)).toBe(false);
    expect(a.store.getRow(big.id)?.dirty).toBe(1);
  });

  it('stop() ends all activity', async () => {
    const cloud = memoryCloud();
    const a = await seeded(cloud);
    a.auto.start();
    await until(() => a.sync.status.checkedAt !== null);
    a.auto.stop();
    const calls = cloud.state.calls;
    addLedger(a.store, 'After stop');
    a.auto.poke();
    await sleep(80);
    expect(cloud.state.calls).toBe(calls);
    expect(a.sync.status.auto).toBe(false);
  });
});

describe('freshness of the local copy', () => {
  it('a pull that finds nothing new still records the time on disk (no catch-up screen on the next visit)', async () => {
    const cloud = memoryCloud();
    await seeded(cloud);
    const disk = memoryDb();
    const b = await device(cloud, {}, disk);
    await b.sync.pull();
    const first = b.store.lastSyncAt!;
    await sleep(15);
    expect(await b.sync.pull()).toBe(0);
    expect(b.store.lastSyncAt! > first).toBe(true);
    const reopened = new TallyStore();
    await reopened.open(b.store.userKey, { db: disk });
    expect(reopened.lastSyncAt).toBe(b.store.lastSyncAt);
    expect(reopened.complete).toBe(true);
  });
});
