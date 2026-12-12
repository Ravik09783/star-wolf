/**
 * Offline app (PWA): after one online visit /admin/tally opens with no network at all.
 *
 * components/tally/pwa/TallyPwa.tsx registers public/tally-sw.js (harness: `?pwa` flag, see
 * harness/entry.tsx). To prove "offline" without trusting browser emulation (Chromium's
 * offline mode may not cover the worker's own requests), the app is opened through a small
 * proxy in front of the harness on its own origin; going offline closes that proxy, so the
 * origin is really unreachable. context.setOffline is applied as well.
 */
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Page } from '@playwright/test';
import { seedSample, waitReady } from './support';

const HARNESS_PORT = Number(process.env.TALLY_HARNESS_PORT || 4517);

/** A pass-through proxy to the harness on 127.0.0.1:<random port>; close() makes the origin unreachable. */
async function startProxy(): Promise<{ origin: string; close(): Promise<void> }> {
  const server = http.createServer((req, res) => {
    const upstream = http.request(
      { host: '127.0.0.1', port: HARNESS_PORT, method: req.method, path: req.url, headers: req.headers },
      (up) => {
        res.writeHead(up.statusCode ?? 502, up.headers);
        up.pipe(res);
      },
    );
    upstream.on('error', () => {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    });
    req.pipe(upstream);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

/** Does anything still answer on `origin` (checked from Node, outside the browser)? */
const reachable = (origin: string) =>
  new Promise<boolean>((resolve) => {
    http
      .get(`${origin}/__status`, (res) => {
        res.resume();
        resolve(true);
      })
      .on('error', () => resolve(false));
  });

/** Paths of everything in the tally-* caches. */
const cachedPaths = (page: Page) =>
  page.evaluate(async () => {
    const paths: string[] = [];
    for (const name of await caches.keys()) {
      if (!name.startsWith('tally-')) continue;
      for (const req of await (await caches.open(name)).keys()) paths.push(new URL(req.url).pathname);
    }
    return paths;
  });

/** The open company's name and voucher count, read through the dev hook. */
const books = (page: Page) =>
  page.evaluate(() => {
    const t = (
      window as unknown as {
        __tally: {
          store: {
            get(id: string): { data: { name?: string } } | undefined;
            list(c: string, k: string): unknown[];
          };
        };
      }
    ).__tally;
    const prefs = JSON.parse(localStorage.getItem('tally-prefs') ?? '{}') as { companyId?: string };
    const cid = prefs.companyId ?? '';
    return { name: t.store.get(cid)?.data.name ?? null, vouchers: t.store.list(cid, 'voucher').length };
  });

test.skip(!process.env.TALLY_HARNESS, 'needs the esbuild harness (the ?pwa flag)');

test('after one online visit the books open offline: reload, a new tab, and a page never opened', async ({
  page,
  context,
}) => {
  const proxy = await startProxy();
  try {
    const url = `${proxy.origin}/admin/tally?pwa=1`;
    await page.goto(url, { waitUntil: 'commit' });
    await waitReady(page);

    // The worker takes over this very page (clients.claim); reload once if it has not.
    const controlled = () => page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    await expect
      .poll(() =>
        page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration())?.active)),
      )
      .toBe(true);
    if (!(await controlled())) {
      await page.reload({ waitUntil: 'commit' });
      await waitReady(page);
    }
    await expect.poll(controlled).toBe(true);

    // The first visit's page and files reach the cache ('tally-warm').
    await expect
      .poll(() => cachedPaths(page), { timeout: 20_000 })
      .toEqual(expect.arrayContaining(['/admin/tally', '/dist/entry.js', '/dist/entry.css']));

    const seeded = await seedSample(page);
    expect(seeded.vouchers).toBeGreaterThan(0);

    // Offline for real: the origin stops answering.
    await proxy.close();
    await context.setOffline(true);
    expect(await reachable(proxy.origin)).toBe(false);
    expect(
      await page.evaluate(() =>
        fetch('/__status').then(
          () => 'answered',
          () => 'failed',
        ),
      ),
    ).toBe('failed');

    const reloaded = await page.reload({ waitUntil: 'commit' });
    expect(reloaded?.fromServiceWorker()).toBe(true);
    await waitReady(page);
    await expect(page.locator('.t-gw-company.is-open')).toContainText(seeded.name);
    expect(await books(page)).toEqual({ name: seeded.name, vouchers: seeded.vouchers });

    const tab = await context.newPage();
    const opened = await tab.goto(url, { waitUntil: 'commit' });
    expect(opened?.fromServiceWorker()).toBe(true);
    await waitReady(tab);
    await expect(tab.locator('.t-gw-company.is-open')).toContainText(seeded.name);
    expect(await books(tab)).toEqual({ name: seeded.name, vouchers: seeded.vouchers });

    // A page of the app that was never opened online explains what to do.
    const never = await context.newPage();
    await never.goto(`${proxy.origin}/admin/tally/never-opened`, { waitUntil: 'commit' });
    await expect(never.locator('body')).toContainText('has not been opened on this computer yet');

    // 'tally-forget' (and sign-out) leaves no copy of the page behind.
    await page.evaluate(() => navigator.serviceWorker.controller?.postMessage({ type: 'tally-forget' }));
    await expect.poll(() => cachedPaths(page)).toEqual([]);
  } finally {
    await context.setOffline(false);
    await proxy.close();
  }
});
