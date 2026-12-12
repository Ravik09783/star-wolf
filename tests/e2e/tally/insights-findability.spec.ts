import { expect, test, type Locator, type Page } from '@playwright/test';
import { inr } from '../../../lib/insights/format';
import type { InsightsCheck } from './harness/insights-routes-check';

/**
 * Owner pages (/admin/insights) findability: every everyday owner question is answered from the start page
 * in at most 3 clicks, or with ONE search (toolbar search + Enter) and at most 1 click. Expected answers come
 * from window.__insightsCheck() (tests/e2e/tally/harness/insights-routes-check.ts), worked out from the demo
 * books on their own, not from the page builders.
 *
 *   TALLY_HARNESS=1 TALLY_HARNESS_PORT=4518 npx playwright test -c playwright.tally.config.ts \
 *     tests/e2e/tally/insights-findability.spec.ts --reporter=line --workers=1
 */

const HOME = '/admin/insights';

/** Counts what the owner does: clicks, and searches typed into the toolbar box. */
class Steps {
  clicks = 0;
  searches = 0;
  constructor(private readonly page: Page) {}

  async click(target: Locator) {
    this.clicks++;
    await target.click();
  }

  async search(text: string) {
    this.searches++;
    const box = this.page.locator('form[role="search"] input[name="q"]').first();
    await box.fill(text);
    await box.press('Enter');
    await expect(this.page).toHaveURL(/\/admin\/insights\/search\?/);
  }

  /** ≤ 3 clicks with no search, or one search and ≤ 1 click. */
  expectFindable() {
    if (this.searches === 0) expect(this.clicks, 'clicks from the start page').toBeLessThanOrEqual(3);
    else {
      expect(this.searches, 'searches').toBe(1);
      expect(this.clicks, 'clicks after the search').toBeLessThanOrEqual(1);
    }
  }
}

async function start(page: Page): Promise<{ steps: Steps; check: InsightsCheck }> {
  await page.goto(HOME);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const check = (await page.evaluate(() =>
    (window as unknown as { __insightsCheck: () => unknown }).__insightsCheck(),
  )) as InsightsCheck;
  return { steps: new Steps(page), check };
}

/** A visible link whose accessible name starts with `name`. */
const link = (page: Page, name: string | RegExp) =>
  page
    .getByRole('link', { name: typeof name === 'string' ? new RegExp(`^${escape(name)}`) : name })
    .filter({ visible: true })
    .first();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const num = (n: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);

test.describe('insights findability', () => {
  test('who changed bill X and what changed? (one search + 1 click)', async ({ page }) => {
    const { steps, check } = await start(page);
    const bill = check.alteredBill!;
    expect(bill, 'the demo has an altered sales bill').not.toBeNull();
    await steps.search(bill.number);
    await steps.click(link(page, `Sales bill ${bill.number}`));
    await expect(page).toHaveURL(new RegExp(`/record/${bill.id}`));
    const said = page.getByText(new RegExp(`^Last change, by ${escape(bill.person)} on `));
    await expect(said).toBeVisible();
    await expect(said).toContainText(`from ${inr(bill.before)} to ${inr(bill.after)}`);
    steps.expectFindable();
  });

  test('how much did we pay a supplier this month? (1 click)', async ({ page }) => {
    const { steps, check } = await start(page);
    const s = check.supplier!;
    expect(s, 'a supplier was paid this month').not.toBeNull();
    await steps.click(link(page, 'How much money do I have?'));
    await expect(page).toHaveURL(/\/admin\/insights\/money/);
    const rows = page
      .locator('main tr')
      .filter({ hasText: s.name })
      .filter({ hasText: /Paid to suppliers/ });
    await expect(rows.first()).toBeVisible();
    const paid = await rows.evaluateAll((trs) =>
      trs.reduce((sum, tr) => {
        const cell = tr.lastElementChild?.textContent ?? '';
        const v = Number(cell.replace(/[^\d.]/g, ''));
        return sum + (cell.includes('−') ? v : 0);
      }, 0),
    );
    expect(paid).toBeCloseTo(s.paidMonth, 0);
    await expect(rows.first()).toContainText(inr(-s.paidMonth));
    steps.expectFindable();
  });

  test('which customers are late? (2 clicks)', async ({ page }) => {
    const { steps } = await start(page);
    await steps.click(link(page, 'What did I sell, and who owes me money?'));
    await steps.click(link(page, 'Late payers'));
    await expect(page).toHaveURL(/tab=late/);
    await expect(page.getByText('Customers who are late').first()).toBeVisible();
    await expect(
      page
        .locator('main')
        .getByText(/^\d[\d,]* days?$/)
        .first(),
    ).toBeVisible();
    steps.expectFindable();
  });

  test('what was deleted this week? (2 clicks)', async ({ page }) => {
    const { steps, check } = await start(page);
    const d = check.deletedBill!;
    expect(d?.thisWeek, 'a bill was deleted this week').toBe(true);
    await steps.click(link(page, 'What did my accountant do?'));
    await steps.click(link(page, 'Deleted'));
    await expect(page).toHaveURL(/tab=deleted/);
    await expect(page.getByText(/Recycle bin/).first()).toBeVisible();
    const row = page.locator('main').getByText(`Sales bill ${d.number}`).first();
    await expect(row).toBeVisible();
    steps.expectFindable();
  });

  test('how much GST is due? (1 click)', async ({ page }) => {
    const { steps } = await start(page);
    await steps.click(link(page, 'What tax do I have to pay, and by when?'));
    await expect(page).toHaveURL(/\/admin\/insights\/taxes/);
    const next = page
      .locator('main')
      .getByText(/^Next: GST for /i)
      .first();
    await expect(next).toBeVisible();
    await expect(
      page
        .locator('main')
        .getByText(/Due in \d+ days?|due today|days? late/i)
        .first(),
    ).toBeVisible();
    steps.expectFindable();
  });

  test('what is the stock of a denim item? (1 click)', async ({ page }) => {
    const { steps, check } = await start(page);
    const it = check.item!;
    expect(it.name).toMatch(/denim/i);
    await steps.click(link(page, "What's in stock?"));
    await expect(page).toHaveURL(/\/admin\/insights\/stock/);
    const row = page.locator('main tr, main li').filter({ hasText: it.name }).first();
    await expect(row).toBeVisible();
    await expect(row).toContainText(num(it.qty));
    steps.expectFindable();
  });

  test('what did a person do yesterday? (3 clicks)', async ({ page }) => {
    const { steps, check } = await start(page);
    const p = check.personYesterday!;
    expect(p, 'someone worked yesterday').not.toBeNull();
    const yesterday = new Date(`${check.today}T00:00:00Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const y = yesterday.toISOString().slice(0, 10);
    // The People tab lists the days of the page's period (this week); on a Monday yesterday is last week.
    test.skip(y < check.weekFrom, 'yesterday falls in last week on a Monday');
    await steps.click(link(page, 'What did my accountant do?'));
    await steps.click(link(page, 'People'));
    const dayLink = page.locator(`main a[href*="person=${p.id}"][href*="from=${y}"]`).first();
    await steps.click(dayLink);
    await expect(page).toHaveURL(new RegExp(`person=${p.id}.*from=${y}&to=${y}`));
    await expect(page.getByRole('heading', { name: /^Yesterday · / })).toBeVisible();
    const said = page.locator('main').getByText(new RegExp(`^${p.count} changes? saved .* by 1 person`));
    await expect(said).toBeVisible();
    await expect(said).toContainText(`${p.name} (${p.count})`);
    steps.expectFindable();
  });

  test("show today's cash payments (3 clicks)", async ({ page }) => {
    const { steps, check } = await start(page);
    await steps.click(
      page
        .getByRole('button', { name: /^Change the period/ })
        .filter({ visible: true })
        .first(),
    );
    const panel = page.locator('[data-popover-panel]').filter({ visible: true }).first();
    await steps.click(panel.getByRole('link', { name: /^Today/ }).first());
    await expect(page).toHaveURL(/period=today/);
    await steps.click(link(page, 'How much money do I have?'));
    await expect(page).toHaveURL(/\/admin\/insights\/money\?.*period=today/);
    await expect(page.getByRole('button', { name: /^Change the period: Today/ }).first()).toBeVisible();
    // Cash payments made today, as the cash / bank book lists them.
    const shown = await page.locator('main table tbody tr').evaluateAll(
      (trs) =>
        trs.filter((tr) => {
          const c = [...tr.children].map((td) => td.textContent?.trim() ?? '');
          return /^Payment\b/.test(c[1] ?? '') && c[5] === 'Cash';
        }).length,
    );
    expect(shown).toBe(check.cashPaymentsToday);
    if (check.cashPaymentsToday === 0) {
      await expect(
        page
          .locator('main')
          .getByText(/^No money came in or went out|went out today/)
          .first(),
      ).toBeVisible();
    }
    steps.expectFindable();
  });

  test('open the full bill 45 as printed (one search + 1 click)', async ({ page }) => {
    const { steps, check } = await start(page);
    expect(check.bill45, 'the demo has sales bill 45').not.toBeNull();
    await steps.search('print 45');
    await steps.click(link(page, 'Sales bill 45'));
    await expect(page).toHaveURL(new RegExp(`/record/${check.bill45!.id}\\?.*tab=print`));
    await expect(
      page
        .locator('main')
        .getByText(/^Tax invoice$/i)
        .first(),
    ).toBeVisible();
    await expect(
      page
        .locator('main')
        .getByText(/^Amount in words$/i)
        .first(),
    ).toBeVisible();
    await expect(
      page
        .locator('main')
        .getByText(/^INR [A-Z][a-z]+.* Only$/)
        .first(),
    ).toBeVisible();
    steps.expectFindable();
  });

  test('which flags are critical? (1 click)', async ({ page }) => {
    const { steps, check } = await start(page);
    expect(check.criticalOpen).toBeGreaterThan(0);
    await steps.click(link(page, /^See all critical flags/));
    await expect(page).toHaveURL(/\/admin\/insights\/flags\?.*severity=critical/);
    const items = page.locator('main li').filter({ has: page.locator('button[aria-expanded]') });
    await expect(items.first()).toBeVisible();
    const n = await items.count();
    expect(n).toBe(Math.min(check.criticalOpen, 25));
    for (let i = 0; i < n; i++) await expect(items.nth(i)).toContainText('Critical');
    await expect(page.locator('main').getByText('Bill or entry deleted').first()).toBeVisible();
    steps.expectFindable();
  });
});
