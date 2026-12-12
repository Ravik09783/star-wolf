/**
 * Cloud sync between computers (/admin/tally, cloud mode), end to end.
 *
 * Two browser contexts are two computers; they share the harness's fake cloud
 * (harness/fake-cloud.mjs: the tally_push rules, kept by serve.mjs), opened with
 * `?cloud=<namespace>` so parallel tests never share books.
 *
 *  · a new computer downloads all the books before showing them;
 *  · every change goes to the cloud by itself (no Ctrl+S) and reaches the other computer;
 *  · offline, work goes on, the status bar counts what is waiting, and it all goes up
 *    as soon as the network is back;
 *  · a first download that fails retries by itself, and "Try again now" works;
 *  · back after a long time, the missing changes arrive before the books show;
 *  · signed out in a browser that holds cloud books: the app offers to sign in.
 *
 *   TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts cloud-sync
 */
import { createHash } from 'node:crypto';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { confirmBox, press, seedSample, TALLY_URL, waitReady, withTally } from './support';

test.skip(!process.env.TALLY_HARNESS, 'needs the harness fake cloud (TALLY_HARNESS=1)');

type Row = { id: string; kind: string; data: Record<string, unknown>; deleted: boolean; seq: number };

/** JSON with sorted keys (undefined dropped), so equal records give equal text whatever the key order. */
function stable(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${stable(o[k])}`)
    .join(',')}}`;
}

/** SHA-256 over every cloud row (id, seq, deleted, data): what each computer must hold exactly. */
function cloudPrint(rows: Row[]): string {
  const text = [...rows]
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map((r) => `${r.id}|${r.seq}|${r.deleted}|${r.deleted ? '' : stable(r.data)}`)
    .join('\n');
  return createHash('sha256').update(text).digest('hex');
}

/** The same fingerprint computed inside the page from its local copy, for the cloud's ids. */
async function localPrint(page: Page, ids: string[]) {
  return page.evaluate(async (list) => {
    type LocalRow = { seq: number; deleted: boolean; data: unknown };
    const t = (
      window as unknown as {
        __tally: {
          store: { getRow(id: string): LocalRow | undefined; size(): number; dirtyCount(): number };
        };
      }
    ).__tally;
    const st = (v: unknown): string => {
      if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
      if (Array.isArray(v)) return `[${v.map(st).join(',')}]`;
      const o = v as Record<string, unknown>;
      return `{${Object.keys(o)
        .filter((k) => o[k] !== undefined)
        .sort()
        .map((k) => `${JSON.stringify(k)}:${st(o[k])}`)
        .join(',')}}`;
    };
    let missing = 0;
    const parts: string[] = [];
    for (const id of [...list].sort()) {
      const r = t.store.getRow(id);
      if (!r) {
        missing++;
        continue;
      }
      parts.push(`${id}|${r.seq}|${r.deleted}|${r.deleted ? '' : st(r.data)}`);
    }
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(parts.join('\n')));
    const hash = [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
    return { hash, missing, size: t.store.size(), dirty: t.store.dirtyCount() };
  }, ids);
}

/** This computer holds exactly the cloud copy: every row, same seq, same data, nothing unsaved. */
async function expectSameAsCloud(page: Page, cloud: string) {
  const rows = await cloudRows(page, cloud);
  const mine = await localPrint(
    page,
    rows.map((r) => r.id),
  );
  expect(mine).toEqual({ hash: cloudPrint(rows), missing: 0, size: rows.length, dirty: 0 });
}

const conflictCount = (page: Page) =>
  withTally(page, (t) => (t.sync as unknown as { status: { conflicts: unknown[] } }).status.conflicts.length);

const poke = (page: Page) => withTally(page, (t) => (t as unknown as { auto: { poke(): void } }).auto.poke());

const newCloud = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

async function computer(browser: Browser, baseURL: string, cloud: string) {
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  return { context, page, open: () => page.goto(`${TALLY_URL}?cloud=${cloud}`, { waitUntil: 'commit' }) };
}

async function cloudRows(page: Page, cloud: string): Promise<Row[]> {
  const res = await page.request.get(`/__cloud/${cloud}/state`);
  return ((await res.json()) as { rows: Row[] }).rows;
}

const dirty = (page: Page) => withTally(page, (t) => t.store.dirtyCount());
const size = (page: Page) => withTally(page, (t) => t.store.size());

/** Rename a ledger the way an edit screen does (store.putMany of the changed record). */
function renameLedger(page: Page, companyId: string, from: string, to: string) {
  return withTally(
    page,
    (t, a) => {
      const l = t.store.list(a.companyId, 'ledger').find((x) => x.data.name === a.from)!;
      t.store.putMany([{ ...l, data: { ...l.data, name: a.to } }]);
    },
    { companyId, from, to },
  );
}

function addLedgers(page: Page, companyId: string, names: string[]) {
  return withTally(
    page,
    (t, a) => {
      // Template: the Salaries ledger (a test may have renamed it).
      const like = t.store
        .list(a.companyId, 'ledger')
        .find((x) => String(x.data.name).startsWith('Salaries'))!;
      t.store.putMany(
        a.names.map((name) => ({ ...like, id: crypto.randomUUID(), data: { ...like.data, name } })),
      );
    },
    { companyId, names },
  );
}

const hasLedger = (page: Page, companyId: string, name: string) =>
  withTally(page, (t, a) => t.store.list(a.companyId, 'ledger').some((x) => x.data.name === a.name), {
    companyId,
    name,
  });

/** Computer A with the sample company, already in the cloud (saved by auto-save alone). */
async function seeded(browser: Browser, baseURL: string, cloud: string) {
  const a = await computer(browser, baseURL, cloud);
  await a.open();
  await waitReady(a.page);
  const sample = await seedSample(a.page);
  await expect.poll(() => dirty(a.page), { timeout: 30_000 }).toBe(0);
  return { ...a, companyId: sample.companyId };
}

test.describe('cloud sync between computers', () => {
  test('a new computer downloads everything first; each change then reaches the other one by itself', async ({
    browser,
    baseURL,
  }) => {
    const cloud = newCloud();
    const a = await seeded(browser, baseURL!, cloud);
    await expect(a.page.getByTestId('t-sync')).toContainText('Synced');
    const rows = await cloudRows(a.page, cloud);
    expect(rows.length).toBe(await size(a.page));

    const b = await computer(browser, baseURL!, cloud);
    await b.open();
    await waitReady(b.page);
    // The Gateway shows only once the full copy is on this computer.
    expect(await size(b.page)).toBe(rows.length);

    // B changes a ledger: no Save pressed, it goes up and A gets it.
    await renameLedger(b.page, a.companyId, 'Salaries', 'Salaries & Wages');
    await expect.poll(() => dirty(b.page), { timeout: 15_000 }).toBe(0);
    await withTally(a.page, (t) => (t as unknown as { auto: { poke(): void } }).auto.poke());
    await expect
      .poll(() => hasLedger(a.page, a.companyId, 'Salaries & Wages'), { timeout: 15_000 })
      .toBe(true);

    // And the other way round, through focus (what a user does when switching windows).
    await addLedgers(a.page, a.companyId, ['Courier Charges']);
    await expect.poll(() => dirty(a.page), { timeout: 15_000 }).toBe(0);
    await b.page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect
      .poll(() => hasLedger(b.page, a.companyId, 'Courier Charges'), { timeout: 15_000 })
      .toBe(true);

    // A deletes a voucher: the tombstone reaches B.
    const voucherId = await withTally(
      a.page,
      (t, id) => {
        const v = t.store.list(id, 'voucher')[0]!;
        t.store.remove(v.id);
        return v.id;
      },
      a.companyId,
    );
    await expect.poll(() => dirty(a.page), { timeout: 15_000 }).toBe(0);
    await poke(b.page);
    await expect
      .poll(
        () =>
          withTally(b.page, (t, a2) => t.store.list(a2.c, 'voucher').some((v) => v.id === a2.v), {
            c: a.companyId,
            v: voucherId,
          }),
        { timeout: 15_000 },
      )
      .toBe(false);

    // Both computers now hold exactly the cloud copy, record for record.
    await expect.poll(() => withTally(b.page, (t) => t.store.dirtyCount()), { timeout: 15_000 }).toBe(0);
    await poke(a.page);
    await expect
      .poll(
        async () =>
          (
            await localPrint(
              a.page,
              (await cloudRows(a.page, cloud)).map((r) => r.id),
            )
          ).hash,
        {
          timeout: 15_000,
        },
      )
      .toBe(cloudPrint(await cloudRows(a.page, cloud)));
    await expectSameAsCloud(a.page, cloud);
    await expectSameAsCloud(b.page, cloud);
    await a.context.close();
    await b.context.close();
  });

  test('offline: work goes on, the status bar counts what waits, and it goes up when back online', async ({
    browser,
    baseURL,
  }) => {
    const cloud = newCloud();
    const a = await seeded(browser, baseURL!, cloud);
    const before = (await cloudRows(a.page, cloud)).length;

    await a.context.setOffline(true);
    await expect(a.page.getByTestId('t-sync')).toContainText('Offline');
    await addLedgers(a.page, a.companyId, ['Offline One', 'Offline Two', 'Offline Three']);
    await expect(a.page.getByTestId('t-sync')).toContainText(/Offline · \d+ to save/);
    await a.page.waitForTimeout(2500);
    expect(await dirty(a.page)).toBeGreaterThanOrEqual(3);
    expect((await cloudRows(a.page, cloud)).length).toBe(before);

    await a.context.setOffline(false);
    await expect.poll(() => dirty(a.page), { timeout: 15_000 }).toBe(0);
    const names = (await cloudRows(a.page, cloud)).map((r) => r.data.name);
    expect(names).toEqual(expect.arrayContaining(['Offline One', 'Offline Two', 'Offline Three']));
    await expect(a.page.getByTestId('t-sync')).toContainText('Synced');
    await a.context.close();
  });

  test('a first download that fails retries by itself; "Try again now" works', async ({
    browser,
    baseURL,
  }) => {
    const cloud = newCloud();
    const a = await seeded(browser, baseURL!, cloud);
    const b = await computer(browser, baseURL!, cloud);
    let fail = true;
    await b.context.route('**/__cloud/*/pull*', (route) => (fail ? route.abort() : route.continue()));
    await b.open();
    await expect(b.page.getByTestId('t-boot-text')).toContainText('Could not download your books');
    await expect(b.page.getByTestId('t-boot-detail')).toContainText(/Trying again in \d+ s/);
    await expect(b.page.getByTestId('t-boot-skip')).toHaveText('Continue without them');
    fail = false;
    await b.page.getByTestId('t-boot-retry').click();
    await waitReady(b.page);
    expect(await size(b.page)).toBe(await size(a.page));
    await a.context.close();
    await b.context.close();
  });

  test('back after a long time: the missing changes arrive before the books show', async ({
    browser,
    baseURL,
  }) => {
    const cloud = newCloud();
    const a = await seeded(browser, baseURL!, cloud);
    const b = await computer(browser, baseURL!, cloud);
    await b.open();
    await waitReady(b.page);
    await b.page.close();

    // Meanwhile on A.
    const names = Array.from({ length: 25 }, (_, i) => `While away ${i + 1}`);
    await addLedgers(a.page, a.companyId, names);
    await expect.poll(() => dirty(a.page), { timeout: 15_000 }).toBe(0);

    // B comes back 13 hours later, on a slow network.
    const page = await b.context.newPage();
    await page.clock.setFixedTime(Date.now() + 13 * 60 * 60_000);
    await b.context.route('**/__cloud/*/pull*', async (route) => {
      await new Promise((r) => setTimeout(r, 800));
      await route.continue();
    });
    await page.goto(`${TALLY_URL}?cloud=${cloud}`, { waitUntil: 'commit' });
    await expect(page.getByTestId('t-boot-text')).toContainText('Bringing your books up to date');
    await waitReady(page);
    for (const name of [names[0]!, names[24]!]) expect(await hasLedger(page, a.companyId, name)).toBe(true);
    await a.context.close();
    await b.context.close();
  });

  test('signed out in a browser that holds cloud books: offers to sign in instead of other books', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL });
    await context.addInitScript(() =>
      localStorage.setItem('tally-cloud-user', JSON.stringify({ id: 'u-1', name: 'Asha Verma' })),
    );
    const page = await context.newPage();
    await page.goto(TALLY_URL, { waitUntil: 'commit' });
    await waitReady(page);
    await expect(confirmBox(page)).toBeVisible();
    await expect(confirmBox(page)).toContainText('Signed out');
    await expect(confirmBox(page)).toContainText('Asha Verma');
    await press(page, 'n');
    await expect(confirmBox(page)).toHaveCount(0);
    // Asked once per browser session.
    await page.reload();
    await waitReady(page);
    await page.waitForTimeout(500);
    await expect(confirmBox(page)).toHaveCount(0);
    await context.close();
  });

  test('two tabs of one browser auto-saving together: nothing lost, no conflicts, both equal the cloud', async ({
    browser,
    baseURL,
  }) => {
    const cloud = newCloud();
    const a = await seeded(browser, baseURL!, cloud);
    const tab2 = await a.context.newPage();
    await tab2.goto(`${TALLY_URL}?cloud=${cloud}`, { waitUntil: 'commit' });
    await waitReady(tab2);
    for (let i = 0; i < 10; i++) {
      await addLedgers(a.page, a.companyId, [`Tab One ${i}`]);
      await addLedgers(tab2, a.companyId, [`Tab Two ${i}`]);
      if (i % 3 === 0) await a.page.waitForTimeout(400);
    }
    await expect.poll(() => dirty(a.page), { timeout: 20_000 }).toBe(0);
    await expect.poll(() => dirty(tab2), { timeout: 20_000 }).toBe(0);
    const names = (await cloudRows(a.page, cloud)).map((r) => r.data.name);
    for (let i = 0; i < 10; i++)
      expect(names).toEqual(expect.arrayContaining([`Tab One ${i}`, `Tab Two ${i}`]));
    expect(await conflictCount(a.page)).toBe(0);
    expect(await conflictCount(tab2)).toBe(0);
    await poke(a.page);
    await poke(tab2);
    await expect
      .poll(
        async () =>
          (
            await localPrint(
              tab2,
              (await cloudRows(tab2, cloud)).map((r) => r.id),
            )
          ).hash,
        {
          timeout: 15_000,
        },
      )
      .toBe(cloudPrint(await cloudRows(tab2, cloud)));
    await expectSameAsCloud(a.page, cloud);
    await expectSameAsCloud(tab2, cloud);
    await a.context.close();
  });

  test('hiding the tab uploads at once (no 1.5 s pause); closing it offline keeps the edits for the next visit', async ({
    browser,
    baseURL,
  }) => {
    const cloud = newCloud();
    const a = await seeded(browser, baseURL!, cloud);
    const inCloud = async (name: string) =>
      (await cloudRows(a.page, cloud)).some((r) => r.data.name === name);

    // Tab hidden right after an edit: uploaded well before the usual pause would end.
    await addLedgers(a.page, a.companyId, ['Hidden Flush']);
    const t0 = Date.now();
    await a.page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect.poll(() => inCloud('Hidden Flush'), { timeout: 5_000, intervals: [50] }).toBe(true);
    expect(Date.now() - t0).toBeLessThan(1_200);
    await a.page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    });

    // pagehide (tab or browser closing) does the same.
    await addLedgers(a.page, a.companyId, ['Pagehide Flush']);
    const t1 = Date.now();
    await a.page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await expect.poll(() => inCloud('Pagehide Flush'), { timeout: 5_000, intervals: [50] }).toBe(true);
    expect(Date.now() - t1).toBeLessThan(1_200);

    // Offline: edits, then the tab is closed with them unsaved.
    await a.context.setOffline(true);
    await addLedgers(a.page, a.companyId, ['Closed Offline 1', 'Closed Offline 2']);
    await expect.poll(() => dirty(a.page)).toBeGreaterThanOrEqual(2);
    await withTally(a.page, (t) => t.store.flushed());
    await a.page.close();
    expect(await inCloud('Closed Offline 1')).toBe(false);

    // Next visit, online: they go up by themselves, no Save pressed.
    await a.context.setOffline(false);
    const again = await a.context.newPage();
    await again.goto(`${TALLY_URL}?cloud=${cloud}`, { waitUntil: 'commit' });
    await waitReady(again);
    await expect.poll(() => inCloud('Closed Offline 2'), { timeout: 15_000 }).toBe(true);
    await expect.poll(() => dirty(again), { timeout: 15_000 }).toBe(0);
    await expectSameAsCloud(again, cloud);
    await a.context.close();
  });

  test('the same ledger changed on two computers: the conflicts screen opens once, "keep mine" wins everywhere', async ({
    browser,
    baseURL,
  }) => {
    const cloud = newCloud();
    const a = await seeded(browser, baseURL!, cloud);
    const b = await computer(browser, baseURL!, cloud);
    await b.open();
    await waitReady(b.page);
    await b.context.setOffline(true);
    await renameLedger(a.page, a.companyId, 'Salaries', 'Salaries (A)');
    await expect.poll(() => dirty(a.page), { timeout: 15_000 }).toBe(0);
    await renameLedger(b.page, a.companyId, 'Salaries', 'Salaries (B)');
    await b.context.setOffline(false);
    await expect(b.page.getByTestId('t-conflicts')).toBeVisible({ timeout: 15_000 });
    // The cloud kept A's change: nothing was overwritten.
    expect((await cloudRows(a.page, cloud)).some((r) => r.data.name === 'Salaries (A)')).toBe(true);
    await press(b.page, 'm');
    await expect(b.page.getByTestId('t-conflicts')).toHaveCount(0);
    await expect
      .poll(async () => (await cloudRows(a.page, cloud)).some((r) => r.data.name === 'Salaries (B)'), {
        timeout: 15_000,
      })
      .toBe(true);
    await expect(b.page.getByTestId('t-conflicts')).toHaveCount(0);
    await poke(a.page);
    await expect.poll(() => hasLedger(a.page, a.companyId, 'Salaries (B)'), { timeout: 15_000 }).toBe(true);
    await expectSameAsCloud(b.page, cloud);
    await a.context.close();
    await b.context.close();
  });

  test('20,000 vouchers: uploaded by auto-save, then a new computer downloads all of it with "X of Y" progress', async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(300_000);
    const cloud = newCloud();
    const a = await computer(browser, baseURL!, cloud);
    await a.open();
    await waitReady(a.page);
    await seedSample(a.page, { vouchers: 20_000 });
    await expect.poll(() => dirty(a.page), { timeout: 180_000, intervals: [1000] }).toBe(0);
    const rows = await cloudRows(a.page, cloud);
    expect(rows.filter((r) => r.kind === 'voucher').length).toBe(20_000);

    const b = await computer(browser, baseURL!, cloud);
    const started = Date.now();
    await b.open();
    await expect(b.page.getByTestId('t-boot-detail')).toContainText(
      ` of ${rows.length.toLocaleString('en-IN')} records`,
      {
        timeout: 60_000,
      },
    );
    await waitReady(b.page);
    const seconds = (Date.now() - started) / 1000;
    test
      .info()
      .annotations.push({ type: 'download', description: `${rows.length} rows in ${seconds.toFixed(1)} s` });
    await expectSameAsCloud(b.page, cloud);
    await expectSameAsCloud(a.page, cloud);
    await a.context.close();
    await b.context.close();
  });
});
