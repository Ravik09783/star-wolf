/**
 * Phone layout (390×844): wide screens scroll sideways inside their own area
 * instead of running past the window or squeezing their text column.
 *   - the invoice print preview keeps its A4 paper and a wrapping toolbar;
 *   - GSTR-9 and CMP-08 keep a readable Particulars column and reach Cess by scrolling.
 */
import { expect, test, type Page } from '@playwright/test';
import { expectScreen, openTally, press, seedSample, typeText, withTally } from './support';

test.use({ viewport: { width: 390, height: 844 } });

/** Elements whose box runs past the window with no scrolling ancestor to reach them. */
async function overflowing(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const scrolls = (el: Element) => {
      for (let p = el.parentElement; p; p = p.parentElement)
        if (/(auto|scroll)/.test(getComputedStyle(p).overflowX)) return true;
      return false;
    };
    const out: string[] = [];
    for (const el of document.querySelectorAll('.tally-root *')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || (r.right <= vw + 1 && r.left >= -1)) continue;
      if (getComputedStyle(el).visibility === 'hidden' || scrolls(el)) continue;
      out.push(
        `${el.tagName.toLowerCase()}.${String(el.className)} ${Math.round(r.left)}–${Math.round(r.right)}`,
      );
    }
    return out;
  });
}

async function goTo(page: Page, label: string, screenId: string): Promise<void> {
  await press(page, 'Alt+G');
  await expect(page.getByTestId('t-goto')).toBeVisible();
  await typeText(page, label);
  // The highlighted entry must be the one asked for before Enter (the list filters as you type).
  await expect(page.getByTestId('t-goto').locator('.t-list-item.is-active')).toContainText(label);
  await press(page, 'Enter');
  await expect(page.getByTestId('t-goto')).toHaveCount(0);
  await expectScreen(page, screenId);
}

/** First-column width of the report lines, and whether the last header cell can be scrolled into view. */
async function reportFit(page: Page, testId: string) {
  return page.evaluate((id) => {
    const table = document.querySelector(`[data-testid="t-screen"] [data-testid="${id}"]`)!;
    const firstCells = [...table.querySelectorAll('[role="row"] > [role="gridcell"]:first-child')];
    const widths = firstCells.map((c) => c.getBoundingClientRect().width);
    const screen = table.closest('[data-testid="t-screen"]') as HTMLElement;
    screen.scrollLeft = screen.scrollWidth;
    const head = table.querySelector('.t-report-head')!;
    // The right-most column caption (the company caption spans several columns, so compare left edges).
    const last = [...head.children].reduce((a, b) =>
      b.getBoundingClientRect().left > a.getBoundingClientRect().left ? b : a,
    );
    const r = last.getBoundingClientRect();
    const out = {
      minFirst: Math.min(...widths),
      rows: widths.length,
      lastText: (last.textContent ?? '').trim(),
      lastRight: r.right,
      lastLeft: r.left,
      vw: document.documentElement.clientWidth,
    };
    screen.scrollLeft = 0;
    return out;
  }, testId);
}

test('invoice print preview fits a phone: toolbar wraps, the paper scrolls inside the preview', async ({
  page,
}) => {
  await openTally(page);
  const { companyId } = await seedSample(page);
  const salesId = await withTally(
    page,
    (t, id: string) => {
      const types = new Map(t.store.list(id, 'voucherType').map((v) => [v.id, v.data.base as string]));
      return t.store.list(id, 'voucher').find((v) => types.get(v.data.voucherTypeId as string) === 'Sales')!
        .id;
    },
    companyId,
  );
  await page.evaluate(
    (id) =>
      (window as unknown as { __tally: { nav: { push(s: string, x: unknown): void } } }).__tally.nav.push(
        'voucher.entry',
        { voucherId: id },
      ),
    salesId,
  );
  await expectScreen(page, 'voucher.entry');
  await press(page, 'Ctrl+P');
  const preview = page.getByTestId('t-print-preview');
  await expect(preview).toBeVisible();

  expect(await overflowing(page)).toEqual([]);
  // Every toolbar button is on screen.
  for (const id of ['t-print-go', 't-print-save-pdf', 't-close-x']) {
    const box = (await preview.getByTestId(id).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
  // The paper keeps its A4 width (readable), and the item description column is not squeezed.
  const doc = (await page.getByTestId('t-print-doc').boundingBox())!;
  expect(doc.width).toBeGreaterThan(700);
  const desc = (await page.locator('.t-pd-items thead th').nth(1).boundingBox())!;
  expect(desc.width).toBeGreaterThanOrEqual(110);
  // …and the preview scrolls sideways to reach the Amount column.
  const scroll = await page.evaluate(() => {
    const el = document.querySelector('.t-print-scroll') as HTMLElement;
    return { sw: el.scrollWidth, cw: el.clientWidth };
  });
  expect(scroll.sw).toBeGreaterThan(scroll.cw);

  await press(page, 'Esc');
  await expect(preview).toHaveCount(0);
});

test('GSTR-9 and CMP-08 on a phone: readable Particulars, Cess reached by scrolling', async ({ page }) => {
  await openTally(page);
  const { companyId } = await seedSample(page);

  await goTo(page, 'GSTR-9', 'report.gstr9');
  await expect(page.getByTestId('t-gstr9-table')).toBeVisible();
  expect(await overflowing(page)).toEqual([]);
  let fit = await reportFit(page, 't-gstr9-table');
  expect(fit.rows).toBeGreaterThan(5);
  expect(fit.minFirst).toBeGreaterThanOrEqual(110);
  expect(fit.lastText).toContain('Cess');
  expect(fit.lastLeft).toBeGreaterThanOrEqual(0);
  expect(fit.lastRight).toBeLessThanOrEqual(fit.vw + 1);

  // A composition dealer's CMP-08.
  await withTally(
    page,
    (t, id: string) => {
      const rec = t.store.get(id)!;
      t.store.putMany([
        {
          ...rec,
          data: { ...rec.data, gstRegistrationType: 'composition', gstCompositionCategory: 'manufacturer' },
        },
      ]);
    },
    companyId,
  );
  await press(page, 'Esc');
  await goTo(page, 'CMP-08', 'report.cmp08');
  const cmp = page.locator('[data-testid="t-screen"] [data-testid="t-cmp08"] .t-report');
  await expect(cmp).toBeVisible();
  const cmpId = await cmp.getAttribute('data-testid');
  expect(cmpId).toBeTruthy();
  expect(await overflowing(page)).toEqual([]);
  fit = await reportFit(page, cmpId!);
  expect(fit.rows).toBeGreaterThan(3);
  expect(fit.minFirst).toBeGreaterThanOrEqual(110);
  expect(fit.lastText).toContain('Cess');
  expect(fit.lastRight).toBeLessThanOrEqual(fit.vw + 1);
});
