/**
 * Activity events for the owner's Insights pages (components/tally/core/events.ts).
 *
 * In cloud mode (`?cloud=<ns>`, the harness fake cloud) opening Tally, loading the sample
 * company and printing a voucher record `open`, `company.load` and `print`: on
 * window.__tally.events (dev hook, last 50) and in the cloud (`tally_log_event`, here
 * /__cloud/<ns>/events). Local mode records nothing.
 *
 *   TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts events
 */
import { expect, test, type Page } from '@playwright/test';
import { expectScreen, openTally, press, seedSample, TALLY_URL, waitReady, withTally } from './support';

test.skip(!process.env.TALLY_HARNESS, 'needs the harness fake cloud (TALLY_HARNESS=1)');

type Logged = { at: string; event: string; companyId: string | null; detail: Record<string, unknown> };

const newCloud = () => `ev${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const logged = (page: Page) => withTally(page, (t) => (t as unknown as { events: Logged[] }).events);

type Sent = { p_company: string | null; p_event: string; p_detail: Record<string, unknown> };

/**
 * What the page sends to the `tally_log_event` RPC (harness: POST /__cloud/<ns>/event), captured
 * in the page so the test does not depend on the running serve.mjs holding the /events route.
 */
async function captureCloud(page: Page, cloud: string, status = 200): Promise<Sent[]> {
  const sent: Sent[] = [];
  await page.route(`**/__cloud/${cloud}/event`, async (route) => {
    sent.push(route.request().postDataJSON() as Sent);
    await route.fulfill({
      status,
      contentType: 'application/json',
      body: status === 200 ? '{"ok":true}' : 'no',
    });
  });
  return sent;
}

test('cloud mode: open, company.load and print reach window.__tally.events and the cloud', async ({
  page,
}) => {
  const cloud = newCloud();
  const sent = await captureCloud(page, cloud);
  await page.goto(`${TALLY_URL}?cloud=${cloud}`, { waitUntil: 'commit' });
  await waitReady(page);

  // open: once per page load, with the screen size class and whether this is the offline app.
  await expect.poll(async () => (await logged(page)).filter((e) => e.event === 'open').length).toBe(1);
  const open = (await logged(page)).find((e) => e.event === 'open')!;
  expect(open.companyId).toBeNull();
  expect(open.detail.screen).toBe('desktop');
  expect(open.detail.offlineApp).toBe(false);
  expect(open.detail.online).toBe(true);

  // company.load: the sample company becomes current (through the dev hook → app.selectCompany).
  const { companyId, name } = await seedSample(page);
  const load = (await logged(page)).find((e) => e.event === 'company.load');
  expect(load).toMatchObject({ companyId, detail: { name } });
  expect((await logged(page)).some((e) => e.event === 'company.select')).toBe(false);

  // print: the voucher print preview, P (window.print is stubbed: headless has no print box).
  const sales = await withTally(
    page,
    (t, id) => {
      const types = new Map(t.store.list(id, 'voucherType').map((v) => [v.id, v.data]));
      const v = t.store
        .list(id, 'voucher')
        .find((x) => (types.get(x.data.voucherTypeId as string)?.base as string) === 'Sales')!;
      return {
        id: v.id,
        number: v.data.number as string,
        date: v.data.date as string,
        type: types.get(v.data.voucherTypeId as string)?.name as string,
      };
    },
    companyId,
  );
  await page.evaluate(() => {
    (window as unknown as { print: () => void }).print = () => undefined;
  });
  await withTally(
    page,
    (t, id) =>
      (t as unknown as { nav: { push(screen: string, params: unknown): void } }).nav.push('voucher.entry', {
        voucherId: id,
      }),
    sales.id,
  );
  await expectScreen(page, 'voucher.entry');
  await press(page, 'Ctrl+P');
  await expect(page.getByTestId('t-print-preview')).toBeVisible();
  await press(page, 'p');
  const print = (await logged(page)).find((e) => e.event === 'print')!;
  expect(print).toMatchObject({
    companyId,
    detail: { voucher: sales.type, number: sales.number, date: sales.date, format: 'browser' },
  });
  // Only the voucher's identity: no party, no amounts, no lines.
  expect(Object.keys(print.detail).sort()).toEqual(['date', 'format', 'number', 'voucher']);
  await press(page, 'Esc');

  // The same three events reached the cloud (fire-and-forget, so poll).
  await expect
    .poll(() => sent.map((e) => e.p_event))
    .toEqual(expect.arrayContaining(['open', 'company.load', 'print']));
  expect(sent.find((e) => e.p_event === 'company.load')).toMatchObject({
    p_company: companyId,
    p_detail: { name },
  });
  expect(sent.find((e) => e.p_event === 'open')?.p_company).toBeNull();
  expect(sent.find((e) => e.p_event === 'print')).toMatchObject({
    p_company: companyId,
    p_detail: { number: sales.number, format: 'browser' },
  });
});

test('a failing event RPC never reaches the user', async ({ page }) => {
  const cloud = newCloud();
  const sent = await captureCloud(page, cloud, 500); // the cloud refuses every event
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${TALLY_URL}?cloud=${cloud}`, { waitUntil: 'commit' });
  await waitReady(page);
  await seedSample(page);
  await expect
    .poll(async () => (await logged(page)).map((e) => e.event))
    .toEqual(expect.arrayContaining(['open', 'company.load']));
  await expect.poll(() => sent.length).toBeGreaterThanOrEqual(2);
  expect(errors).toEqual([]);
  await expect(page.getByTestId('t-gateway')).toBeVisible();
});

test('local mode records nothing', async ({ page }) => {
  await openTally(page);
  await seedSample(page);
  await expectScreen(page, 'gateway');
  expect(await logged(page)).toEqual([]);
});
