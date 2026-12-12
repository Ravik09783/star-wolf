/**
 * GST composition scheme end-to-end on the sample company (keyboard first):
 *   a regular company → CMP-08 / GSTR-4 say so; the GST Reports menu opens them;
 *   switched to Composition → CMP-08 Table 3 at the category rate, F4 quarter, F12 category,
 *   drill-down to vouchers, Ctrl+J exceptions, Alt+E JSON, Ctrl+E export;
 *   GSTR-4 Table 5 = the four CMP-08s, Table 4A → Alt+R moves a purchase to 4B.
 *
 *   TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts gst-composition.spec --workers=1 --output=test-results/tally-cmp
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { expectScreen, message, openTally, press, seedSample, typeText, withTally } from './support';

test.describe.configure({ timeout: 180_000 });

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (/favicon|Failed to load resource|Download the React DevTools|\[HMR\]|\[Fast Refresh\]/i.test(text))
      return;
    errors.push(text);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

/** "1,17,869.70" / "(-)36.40" → number. */
function num(text: string | null | undefined): number {
  const s = (text ?? '').trim();
  const n = Number(s.replace(/[^\d.]/g, '') || 0);
  return s.startsWith('(-)') || s.startsWith('-') ? -n : n;
}

function top(page: Page, testId: string): Locator {
  return page.getByTestId('t-screen').getByTestId(testId);
}

function row(page: Page, key: string): Locator {
  return page.locator(`[data-testid="t-screen"] [data-row="${key}"]`);
}

function active(page: Page): Locator {
  return page.locator('[data-testid="t-screen"] [data-row].is-active');
}

/** Cells: Particulars | Value | Integrated | Central | State/UT | Cess. */
async function amounts(r: Locator) {
  const c = (i: number) => r.locator('[role="gridcell"]').nth(i).innerText();
  return { value: num(await c(1)), igst: num(await c(2)), cgst: num(await c(3)), sgst: num(await c(4)) };
}

/** Value of a voucher-list line: Date | Particulars | GSTIN | Vch Type | Vch No. | Value … */
async function docValue(r: Locator): Promise<number> {
  return num(await r.locator('[role="gridcell"]').nth(5).innerText());
}

/** Footer cell `i` of a voucher list (the Total cell spans the text columns). */
function foot(page: Page, i: number): Locator {
  return page.locator('[data-testid="t-screen"] .t-report-foot [class*="t-report-td"]').nth(i);
}

async function cursorToKey(page: Page, key: string, dir: 'Down' | 'Up' = 'Down', max = 80): Promise<void> {
  for (let i = 0; i < max; i++) {
    if ((await active(page).getAttribute('data-row')) === key) return;
    await press(page, dir);
  }
  await expect(active(page)).toHaveAttribute('data-row', key);
}

async function goTo(page: Page, label: string, screenId: string): Promise<void> {
  await press(page, 'Alt+G');
  await expect(page.getByTestId('t-goto')).toBeVisible();
  await typeText(page, label);
  await press(page, 'Enter');
  await expect(page.getByTestId('t-goto')).toHaveCount(0);
  await expectScreen(page, screenId);
}

/** Make the open company a composition dealer (optionally of a category). */
async function makeComposition(page: Page, companyId: string, category = 'manufacturer'): Promise<void> {
  await withTally(
    page,
    (t, a: { id: string; category: string }) => {
      const rec = t.store.get(a.id)!;
      t.store.putMany([
        {
          ...rec,
          data: { ...rec.data, gstRegistrationType: 'composition', gstCompositionCategory: a.category },
        },
      ]);
    },
    { id: companyId, category },
  );
}

test('a regular company: CMP-08 and GSTR-4 say so; the GST Reports menu lists them', async ({ page }) => {
  const errors = trackErrors(page);
  await openTally(page);
  await seedSample(page);
  for (const [label, id] of [
    ['CMP-08', 'report.cmp08'],
    ['GSTR-4', 'report.gstr4'],
  ] as const) {
    await goTo(page, label, id);
    await expect(top(page, 't-cmp-not-composition')).toBeVisible();
    await expect(top(page, 't-cmp-regtype')).toHaveText('Regular');
    await press(page, 'Esc');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
  }
  // Display More Reports → GST Reports → 8: CMP-08; Enter there opens the company GST details.
  await withTally(page, (t) =>
    (t as unknown as { nav: { push(s: string, p: unknown): void } }).nav.push('report.more', {
      path: 'gst-reports',
    }),
  );
  const menu = page.getByTestId('t-screen');
  for (const label of ['CMP-08', 'GSTR-4']) {
    const item = menu.locator('.t-menu-item', { hasText: label }).first();
    await expect(item).toBeVisible();
    await expect(item).not.toHaveClass(/is-disabled/);
  }
  await press(page, '8');
  await expectScreen(page, 'report.cmp08');
  await press(page, 'Enter');
  await expectScreen(page, 'company.alter');
  expect(errors).toEqual([]);
});

test('CMP-08: Table 3 at the category rate, quarter, drill-down, exceptions, JSON and Ctrl+E', async ({
  page,
}) => {
  const errors = trackErrors(page);
  await openTally(page);
  const { companyId } = await seedSample(page);
  await makeComposition(page, companyId);
  const fy = await withTally(
    page,
    (t, id: string) => (t.store.get(id)!.data as { fyStart: string }).fyStart,
    companyId,
  );
  const year = fy.slice(0, 4);

  await goTo(page, 'CMP-08', 'report.cmp08');
  await expect(top(page, 't-cmp08')).toBeVisible();
  // F4: the first quarter of the year.
  await press(page, 'F4');
  await expect(page.getByTestId('t-select-dialog')).toBeVisible();
  await typeText(page, `Apr-Jun ${year}`);
  await press(page, 'Enter');
  await expect(top(page, 't-cmp08-quarter')).toContainText(`Apr-Jun ${year}`);
  await expect(top(page, 't-cmp08-category')).toContainText('1%');

  // 1 Outward supplies: 1% of the turnover, half CGST, half SGST, no IGST.
  const out = await amounts(row(page, 'outward'));
  expect(out.value).toBeGreaterThan(0);
  expect(out.igst).toBe(0);
  expect(out.cgst).toBeCloseTo(Math.round((out.value / 200) * 100) / 100, 2);
  expect(out.sgst).toBe(out.cgst);
  const payable = await amounts(row(page, 'payable'));
  expect(payable.cgst).toBeGreaterThanOrEqual(out.cgst);

  // Enter on row 1 → its vouchers; the footer is the row's value; Enter → the voucher.
  await cursorToKey(page, 'outward');
  await press(page, 'Enter');
  await expect(top(page, 't-cmp-vouchers')).toBeVisible();
  expect(num(await foot(page, 1).innerText())).toBeCloseTo(out.value, 2);
  await press(page, 'Enter');
  await expectScreen(page, 'voucher.entry');
  await press(page, 'Esc');
  await press(page, 'Esc');
  await expect(top(page, 't-cmp08')).toBeVisible();

  // Ctrl+J: the sample is a regular dealer's books, so inter-State sales / ITC are exceptions.
  const issues = num(await top(page, 't-cmp08-issues').innerText());
  expect(issues).toBeGreaterThan(0);
  await press(page, 'Ctrl+J');
  await expect(top(page, 't-cmp-issues')).toBeVisible();
  await expect(page.locator('[data-testid="t-screen"] [data-row]')).toHaveCount(issues);
  await press(page, 'Esc');

  // Alt+E: the exceptions are shown first; Yes → the JSON with the Table 3 figures.
  await press(page, 'Alt+E');
  await expect(page.getByTestId('t-agst-issues')).toBeVisible();
  const download = page.waitForEvent('download');
  await press(page, 'y');
  const file = await download;
  expect(file.suggestedFilename()).toMatch(new RegExp(`^CMP08_27[0-9A-Z]{13}_06${year}\\.json$`));
  const json = JSON.parse(readFileSync((await file.path())!, 'utf8')) as {
    sec_dtls: { outward_supply: { txval: number; camt: number } };
  };
  expect(json.sec_dtls.outward_supply.txval).toBeCloseTo(out.value, 2);
  expect(json.sec_dtls.outward_supply.camt).toBeCloseTo(out.cgst, 2);

  // Ctrl+E: the report exports through the common export path.
  await press(page, 'Ctrl+E');
  await expect(page.getByTestId('t-export-dialog-format')).toBeFocused();
  await press(page, 'Esc');
  await expect(page.locator('.t-dialog-backdrop')).toHaveCount(0);

  // F12: Restaurant → 5% (2.5% CGST + 2.5% SGST on the same turnover).
  await press(page, 'F12');
  await expect(page.getByTestId('t-select-dialog')).toBeVisible();
  await typeText(page, 'Restaurant');
  await press(page, 'Enter');
  await expect(top(page, 't-cmp08-category')).toContainText('5%');
  const out5 = await amounts(row(page, 'outward'));
  expect(out5.value).toBeCloseTo(out.value, 2);
  expect(out5.cgst).toBeCloseTo(Math.round(out.value * 2.5) / 100, 2);
  expect(errors).toEqual([]);
});

test('GSTR-4: Table 5 adds up the four CMP-08s; Alt+R moves a 4A purchase to 4B', async ({ page }) => {
  const errors = trackErrors(page);
  await openTally(page);
  const { companyId } = await seedSample(page);
  await makeComposition(page, companyId);
  await goTo(page, 'GSTR-4', 'report.gstr4');
  await expect(top(page, 't-gstr4')).toBeVisible();

  // Table 5 row 3 = the sum of the quarters' tax payable.
  const quarters = page.locator('[data-testid="t-screen"] [data-row^="q-"]');
  await expect(quarters).toHaveCount(4);
  let cgst = 0;
  let value = 0;
  for (let i = 0; i < 4; i++) {
    const a = await amounts(quarters.nth(i));
    cgst += a.cgst;
    value += a.value;
  }
  const t5 = await amounts(row(page, 't5-tax'));
  expect(t5.cgst).toBeCloseTo(cgst, 2);
  expect(t5.value).toBeCloseTo(value, 2);

  // A quarter row opens that quarter's CMP-08.
  const q1 = await amounts(quarters.first());
  await cursorToKey(page, (await quarters.first().getAttribute('data-row'))!);
  await press(page, 'Enter');
  await expect(top(page, 't-cmp08')).toBeVisible();
  expect((await amounts(row(page, 'payable'))).value).toBeCloseTo(q1.value, 2);
  await press(page, 'Esc');
  await expect(top(page, 't-gstr4')).toBeVisible();

  // 4A → vouchers → Alt+R on the first: reverse charge now applies, it leaves 4A for 4B.
  const a4 = await amounts(row(page, '4A'));
  const b4 = await amounts(row(page, '4B'));
  expect(a4.value).toBeGreaterThan(0);
  await cursorToKey(page, '4A', 'Up');
  await press(page, 'Enter');
  await expect(top(page, 't-cmp-vouchers')).toBeVisible();
  const lines = page.locator('[data-testid="t-screen"] [data-row]');
  const before = await lines.count();
  const first = await docValue(lines.first());
  await press(page, 'Alt+R');
  await expect(message(page)).toContainText('reverse charge applicable');
  await expect(lines).toHaveCount(before - 1);
  await press(page, 'Esc');
  await expect(top(page, 't-gstr4')).toBeVisible();
  expect((await amounts(row(page, '4A'))).value).toBeCloseTo(a4.value - first, 2);
  expect((await amounts(row(page, '4B'))).value).toBeCloseTo(b4.value + first, 2);
  expect(errors).toEqual([]);
});
