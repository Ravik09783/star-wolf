import { expect, test, type Locator, type Page } from '@playwright/test';
import { inr } from '../../../lib/insights/format';
import type { InsightsCheck } from './harness/insights-routes-check';

/**
 * Owner pages (/admin/insights) on the demo books: the numbers match the accounting engine, a bill's detail
 * and history, the activity timeline and recycle bin, the red-flags inbox, and a layout sweep of every page
 * at 1366×768, 1920×1080 and 390×844 (no sideways scroll, nothing off-screen, popovers on screen, no errors).
 * Engine numbers come from window.__insightsCheck() (tests/e2e/tally/harness/insights-routes-check.ts).
 *
 *   TALLY_HARNESS=1 TALLY_HARNESS_PORT=4518 npx playwright test -c playwright.tally.config.ts \
 *     tests/e2e/tally/insights.spec.ts --reporter=line --workers=1
 */

const BASE = '/admin/insights';

async function insightsCheck(page: Page): Promise<InsightsCheck> {
  return (await page.evaluate(() =>
    (window as unknown as { __insightsCheck: () => unknown }).__insightsCheck(),
  )) as InsightsCheck;
}

/** The Money component's accessible name: the exact amount in words-friendly form. */
const moneyLabel = (n: number) => (n < 0 ? `minus ${inr(-n)}` : inr(n));

/** Console errors and uncaught page errors seen since the call. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}

test.describe('insights pages', () => {
  test('home numbers equal the books', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(BASE);
    const c = await insightsCheck(page);
    const table = page.locator('main table').filter({ hasText: 'This financial year' }).first();
    const cell = (row: RegExp, col: number) =>
      table
        .locator('tbody tr')
        .filter({ hasText: row })
        .first()
        .locator('td')
        .nth(col)
        .locator('[aria-label]')
        .first();
    await expect(cell(/^This month/, 1), 'sales this month').toHaveAttribute(
      'aria-label',
      moneyLabel(c.salesMonth),
    );
    await expect(cell(/^This financial year/, 1), 'sales this FY').toHaveAttribute(
      'aria-label',
      moneyLabel(c.salesFy),
    );
    await expect(cell(/^This financial year/, 4), 'profit this FY').toHaveAttribute(
      'aria-label',
      moneyLabel(c.profitFy),
    );
    const cash = page
      .locator('section[aria-label="Key numbers"] article')
      .filter({ has: page.getByRole('heading', { name: 'Cash and bank', exact: true }) });
    await expect(cash, 'cash + bank').toContainText(inr(c.cashBank));
    expect(errors).toEqual([]);
  });

  test('a sales bill: items, payments and history with what changed', async ({ page }) => {
    await page.goto(BASE);
    const c = await insightsCheck(page);
    const bill = c.alteredBill!;
    expect(bill, 'the demo has an altered sales bill').not.toBeNull();
    const at = (tab: string) => page.goto(`${BASE}/record/${bill.id}?tab=${tab}`);

    await at('items');
    await expect(page.getByRole('link', { name: 'Items', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const rows = page
      .locator('main table')
      .filter({ has: page.getByRole('columnheader', { name: 'Item', exact: true }) })
      .locator('tbody tr');
    await expect(rows).toHaveCount(bill.items.length);
    for (const name of bill.items) await expect(rows.filter({ hasText: name })).toHaveCount(1);
    await expect(page.locator('main')).toContainText(inr(bill.after));

    await at('payments');
    const pay = page.locator('main table tbody tr');
    await expect(pay.first()).toContainText(`Sales ${bill.number}`);
    await expect(pay.first()).toContainText(inr(bill.after));

    await at('history');
    await expect(page.getByText(/^\d+ saved versions\./)).toBeVisible();
    await expect(page.getByText(/^Version 2 — see it as it was/)).toBeVisible();
    await expect(page.getByText(/^Version 1 — see it as it was/)).toBeVisible();
    await page
      .getByRole('button', { name: /Show what changed/ })
      .first()
      .click();
    const diff = page.locator('main').getByText('Before:').first().locator('..');
    await expect(diff).toContainText(inr(bill.before));
    await expect(page.locator('main').getByText('After:').first().locator('..')).toContainText(
      inr(bill.after),
    );
    await expect(page.getByRole('button', { name: /Hide changes/ }).first()).toBeVisible();
  });

  test('activity: a change opens to before → after; the recycle bin lists the deleted bill', async ({
    page,
  }) => {
    await page.goto(BASE);
    const c = await insightsCheck(page);
    const bill = c.alteredBill!;
    await page.goto(`${BASE}/activity?period=custom&from=${bill.date}&to=${bill.date}`);
    const item = page
      .locator('main li')
      .filter({ hasText: `Sales bill ${bill.number}` })
      .filter({
        has: page.getByRole('button', { name: /Show what changed|Hide changes/ }),
      });
    await expect(item.first()).toBeVisible();
    await item
      .first()
      .getByRole('button', { name: /Show what changed/ })
      .click();
    await expect(item.first().getByText('Before:').first().locator('..')).toContainText(inr(bill.before));
    await expect(item.first().getByText('After:').first().locator('..')).toContainText(inr(bill.after));
    await expect(item.first()).toContainText(bill.person);

    const d = c.deletedBill!;
    expect(d, 'the demo has a deleted sales bill').not.toBeNull();
    await page.goto(`${BASE}/activity?tab=deleted`);
    await expect(page.getByText(/Recycle bin/).first()).toBeVisible();
    const gone = page
      .locator('main li, main tr')
      .filter({ hasText: `Sales bill ${d.number}` })
      .first();
    await expect(gone).toBeVisible();
    await expect(gone).toContainText(inr(d.amount));
    await expect(gone).toContainText(d.person);
  });

  test('red flags: planted critical flags, severity filter, a review', async ({ page }) => {
    await page.goto(`${BASE}/flags`);
    const c = await insightsCheck(page);
    const items = page.locator('main li').filter({ has: page.locator('button[aria-expanded]') });
    await page
      .getByRole('link', { name: /^Critical\s*\d+$/ })
      .first()
      .click();
    await expect(page).toHaveURL(/severity=critical/);
    await expect(items.first()).toBeVisible();
    expect(await items.count()).toBe(Math.min(c.criticalOpen, 25));
    for (const title of [
      'Bill or entry deleted',
      'Supplier bank account changed before a payment',
      'New employee paid in the same month',
    ])
      await expect(items.filter({ hasText: title }).first(), title).toBeVisible();
    for (const t of await items.allTextContents()) expect(t).toContain('Critical');

    await page
      .getByRole('link', { name: /^Warning\s*\d+$/ })
      .first()
      .click();
    await expect(page).toHaveURL(/severity=warning/);
    await expect(items.first()).toBeVisible();
    for (const t of await items.allTextContents()) {
      expect(t).toContain('Warning');
      expect(t).not.toContain('Critical');
    }

    // Review the first critical flag: Checked – OK with a note.
    await page
      .getByRole('link', { name: /^Critical\s*\d+$/ })
      .first()
      .click();
    await expect(page).toHaveURL(/severity=critical/);
    const first = items.first();
    const toggle = first.locator('button[aria-expanded]').first();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await first.getByText('Checked – OK', { exact: true }).click();
    await first.getByRole('textbox', { name: /Note/ }).fill('Checked with Ramesh: the bill was a duplicate.');
    await first.getByRole('button', { name: 'Save review' }).click();
    await expect(first.getByRole('status')).toHaveText('Saved.');
    await expect(toggle).toContainText('Checked – OK');
  });
});

// ---------------------------------------------------------------------------------------------------------
// Layout sweep.

const VIEWPORTS = [
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '390x844', width: 390, height: 844 },
] as const;

const MONEY_TABS = ['summary', 'book', 'forecast', 'bank', 'cheques', 'owner', 'large', 'modes'];
const SALES_TABS = [
  'invoices',
  'customers',
  'late',
  'products',
  'categories',
  'months',
  'states',
  'returns',
  'discounts',
  'below-cost',
  'orders',
  'delivery-notes',
  'credit-limit',
];
const ACTIVITY_TABS = [
  'timeline',
  'people',
  'deleted',
  'events',
  'sessions',
  'dates',
  'closed',
  'masters',
  'numbering',
  'exports',
  'security',
  'devices',
];

/** Pages where the toolbar popovers and an InfoTip are opened and checked. */
const POPOVER_PAGES = [
  '/admin/insights',
  '/money?tab=summary',
  '/sales?tab=late',
  '/flags',
  '/activity?tab=timeline',
  '?tab=history',
];

/** Pages to sweep, by group (one test per group and screen size keeps each test short). */
function routes(c: InsightsCheck, statementId: string): Record<string, string[]> {
  return {
    'home, money': [BASE, ...MONEY_TABS.map((t) => `${BASE}/money?tab=${t}`)],
    sales: SALES_TABS.map((t) => `${BASE}/sales?tab=${t}`),
    'purchases, profit, taxes, stock, search, help, flags': [
      `${BASE}/purchases`,
      `${BASE}/profit`,
      `${BASE}/taxes`,
      `${BASE}/stock`,
      `${BASE}/search?q=45`,
      `${BASE}/help`,
      `${BASE}/flags`,
    ],
    'records, statement': [
      `${BASE}/record/${c.alteredBill!.id}`,
      `${BASE}/record/${c.alteredBill!.id}?tab=history`,
      `${BASE}/record/${c.bill45!.id}?tab=print`,
      `${BASE}/record/${c.supplier!.id}`,
      `${BASE}/record/${c.item!.id}`,
      `${BASE}/record/${c.deletedBill!.id}`,
      `${BASE}/sales/statement/${statementId}`,
    ],
    activity: ACTIVITY_TABS.map((t) => `${BASE}/activity?tab=${t}`),
  };
}

/** Sideways scroll, and visible controls that sit outside the screen width (outside any scroll box). */
async function layoutProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const out: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > vw + 1) out.push(`page scrolls sideways (${root.scrollWidth} > ${vw})`);
    const scroller = (el: Element): Element | null => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return p;
      }
      return null;
    };
    const sel =
      'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
      const box = scroller(el)?.getBoundingClientRect() ?? r;
      if (box.left >= -1 && box.right <= vw + 1) continue;
      const name = (el.getAttribute('aria-label') ?? el.textContent ?? '')
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, 40);
      out.push(`${el.tagName.toLowerCase()} "${name}" at ${Math.round(box.left)}..${Math.round(box.right)}`);
    }
    return out;
  });
}

/** Null when the box is fully inside the screen, else where it is. */
async function offScreen(box: Locator, what: string): Promise<string | null> {
  await expect(box, what).toBeVisible();
  const r = await box.evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: window.innerWidth, h: window.innerHeight };
  });
  if (r.l >= -1 && r.t >= -1 && r.r <= r.w + 1 && r.b <= r.h + 1) return null;
  return `${what} off screen: ${Math.round(r.l)},${Math.round(r.t)} → ${Math.round(r.r)},${Math.round(r.b)} on ${r.w}×${r.h}`;
}

/** Open each toolbar popover (and one InfoTip); list any that is not fully on screen. */
async function popoverProblems(page: Page): Promise<string[]> {
  const out: string[] = [];
  const note = (x: string | null) => {
    if (x) out.push(x);
  };
  await page.evaluate(() => window.scrollTo(0, 0));
  for (const label of ['Change the period', 'Download this page as Excel or PDF', 'Go to another section']) {
    const btn = page.getByRole('button', { name: new RegExp(`^${label}`) }).filter({ visible: true });
    if (!(await btn.count())) continue; // the sections menu is the side bar on wide screens
    await btn.first().click();
    await expect(btn.first()).toHaveAttribute('aria-expanded', 'true');
    note(await offScreen(page.locator(`[data-popover-panel][aria-label="${label}"]`), label));
    await page.keyboard.press('Escape');
    await expect(btn.first()).toHaveAttribute('aria-expanded', 'false');
  }
  // Company picker: a native select, shown only with two or more companies (the demo has one).
  const company = page.getByLabel('Company', { exact: true }).filter({ visible: true });
  if (await company.count()) note(await offScreen(company.first(), 'company picker'));

  const tip = page.getByRole('button', { name: 'What does this mean?' }).filter({ visible: true }).first();
  await tip.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await tip.click();
  note(await offScreen(page.getByRole('tooltip').filter({ visible: true }).first(), 'InfoTip'));
  await page.keyboard.press('Escape');
  return out;
}

for (const vp of VIEWPORTS) {
  test.describe(`insights layout ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('sales tabs: wrap on desktop, scroll only on phones', async ({ page }) => {
      await page.goto(`${BASE}/sales?tab=credit-limit`);
      const nav = page.getByRole('navigation', { name: 'Sales sections' });
      await expect(nav).toBeVisible();
      const m = await nav.evaluate((e) => ({ scroll: e.scrollWidth, client: e.clientWidth }));
      if (vp.width >= 768) {
        expect(m.scroll, 'tabs fit without sideways scroll').toBeLessThanOrEqual(m.client + 1);
      } else {
        expect(m.scroll, 'phones keep the scrolling strip').toBeGreaterThan(m.client + 1);
      }
      // Every tab is on screen horizontally and the active one is visible.
      const active = nav.locator('[aria-current="page"]');
      await expect(active).toHaveText(/Credit limit/);
      const off = await nav.locator('a').evaluateAll(
        (els) =>
          els.filter((el) => {
            const r = el.getBoundingClientRect();
            return r.right > window.innerWidth + 1 && el.getAttribute('aria-current') === 'page';
          }).length,
      );
      expect(off).toBe(0);
    });

    test('help: no demo badge, last-saved line or data notices', async ({ page }) => {
      await page.goto(`${BASE}/help`);
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.locator('main h1').getByText('Demo data', { exact: true })).toHaveCount(0);
      await expect(page.getByText(/This page refreshes every minute/)).toHaveCount(0);
      await expect(page.getByText(/^Demo data: a sample garment company/)).toHaveCount(0);
      // The money pages still show them.
      await page.goto(`${BASE}/money`);
      await expect(page.getByText(/This page refreshes every minute/)).toBeVisible();
    });

    for (const group of [
      'home, money',
      'sales',
      'purchases, profit, taxes, stock, search, help, flags',
      'records, statement',
      'activity',
    ]) {
      test(`${group}: no sideways scroll, nothing off-screen, no errors`, async ({ page }) => {
        test.setTimeout(180_000);
        const errors = watchErrors(page);
        await page.goto(`${BASE}/sales?tab=late`);
        const c = await insightsCheck(page);
        const statement = await page
          .locator('main a[href*="/sales/statement/"]')
          .first()
          .getAttribute('href');
        const statementId = statement!.split('/').pop()!.split('?')[0]!;
        const problems: string[] = [];
        for (const url of routes(c, statementId)[group]!) {
          await page.goto(url);
          await expect(page.locator('main h1, main h2').first()).toBeVisible();
          for (const p of await layoutProblems(page)) problems.push(`${url}: ${p}`);
          if (POPOVER_PAGES.some((x) => url.endsWith(x)))
            for (const p of await popoverProblems(page)) problems.push(`${url}: ${p}`);
        }
        expect(problems).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}
