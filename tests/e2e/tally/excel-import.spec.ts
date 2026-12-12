/**
 * Import from Excel (.xlsx): Alt+O → Transactions → Excel. A workbook with a Ledgers sheet whose
 * headers differ from the template (Map Columns) and a Vouchers sheet in the template layout;
 * the preview shows counts and row errors; only the valid rows are imported. Also: the template
 * download (Alt+T) and the screen's fit at 1366×768, 1920×1080 and 390×844.
 *
 *   TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts tests/e2e/tally/excel-import.spec.ts
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { tablesToXlsx } from '../../../lib/tally/export/xlsx';
import { readXlsx } from '../../../lib/tally/import/xlsx-read';
import {
  confirmBox,
  expectScreen,
  expectTitle,
  message,
  openTally,
  press,
  seedSample,
  withTally,
} from './support';

test.describe.configure({ mode: 'parallel' });

/** dd-mm-yyyy text of the company's first day (a date inside its books). */
async function firstDay(page: Page): Promise<string> {
  const from = await withTally(page, (t) => t.app.period.from);
  const [y, m, d] = from.split('-');
  return `${d}-${m}-${y}`;
}

async function workbook(date: string): Promise<Buffer> {
  const bytes = await tablesToXlsx([
    {
      name: 'Ledgers',
      table: {
        title: 'Party master',
        columns: ['Ledger Name', 'Group', 'Op Bal', 'Side'],
        rows: [
          ['Excel Mart', 'Sundry Debtors', '15,000', 'Dr'],
          ['Excel Sales', 'Sales Accounts', '', ''],
          ['Ghost Party', 'No Such Group', '', ''],
        ],
      },
    },
    {
      name: 'Vouchers',
      table: {
        title: 'Vouchers',
        columns: ['Voucher Type', 'Date', 'Voucher No.', 'Ledger', 'Dr/Cr', 'Amount', 'Narration'],
        rows: [
          ['Sales', date, 'XL-1', 'Excel Mart', 'Dr', '1,18,000.00', 'Excel sale'],
          ['', '', '', 'Excel Sales', 'Cr', '1,18,000.00', ''],
          ['Receipt', date, 'XL-R1', 'Cash', 'Dr', 5000, ''],
          ['', '', '', 'Excel Mart', 'Cr', 5000, ''],
          ['Journal', date, 'XL-J1', 'Cash', 'Dr', 100, ''],
          ['', '', '', 'Excel Mart', 'Cr', 90, ''],
        ],
      },
    },
  ]);
  return Buffer.from(bytes);
}

async function openExcelImport(page: Page) {
  await press(page, 'Alt+O');
  await expect(page.getByTestId('t-dropdown')).toBeVisible();
  await press(page, 't');
  await expectScreen(page, 'data.import');
  await expectTitle(page, 'Import Transactions');
  await expect(page.getByTestId('t-import-format')).toBeFocused();
  await page.keyboard.type('excel');
  await press(page, 'Enter');
  await expect(page.getByTestId('t-import-format')).toHaveValue(/Excel \(\.xlsx\)/);
  await expect(page.getByTestId('t-import-file')).toBeFocused();
}

async function chooseFile(page: Page, buffer: Buffer) {
  const chooser = page.waitForEvent('filechooser');
  await page.getByTestId('t-import-file').focus();
  await press(page, 'Enter');
  await (
    await chooser
  ).setFiles({
    name: 'books.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer,
  });
}

test('Excel import: map columns, preview errors, import the valid rows', async ({ page }) => {
  await openTally(page);
  const { companyId } = await seedSample(page);
  const date = await firstDay(page);
  await openExcelImport(page);

  // Alt+T: the template workbook (a Vouchers sheet with the template captions).
  const dl = page.waitForEvent('download');
  await press(page, 'Alt+T');
  const template = await dl;
  expect(template.suggestedFilename()).toBe('Vouchers-Template.xlsx');
  const tbook = await readXlsx(new Uint8Array(readFileSync((await template.path())!)));
  expect(tbook.sheets.map((s) => s.name)).toEqual(['Vouchers']);
  expect(tbook.sheets[0]!.rows.flat()).toEqual(
    expect.arrayContaining(['Voucher Type', 'Date', 'Ledger', 'Amount']),
  );

  await chooseFile(page, await workbook(date));

  // Ledgers sheet: its headers differ from the template → Map Columns; "Op Bal" is not known yet.
  await expect(page.getByTestId('t-excel-type-0')).toHaveValue('Ledgers');
  await expect(page.getByTestId('t-excel-type-1')).toHaveValue('Vouchers');
  await expect(page.getByTestId('t-excel-map-0')).toBeVisible();
  await expect(page.getByTestId('t-excel-map-1')).toHaveCount(0); // template headers: no mapping needed
  const opening = page.getByTestId('t-excel-col-0-opening');
  await expect(opening).toHaveValue('Not mapped');
  await expect(page.getByTestId('t-excel-col-0-name')).toHaveValue('A: Ledger Name');
  await opening.focus();
  await page.keyboard.type('op bal');
  await press(page, 'Enter');
  await expect(opening).toHaveValue('C: Op Bal');

  // Preview: counts per sheet and the row errors.
  const summary = page.getByTestId('t-excel-summary');
  await expect(summary).toContainText('Ledgers');
  await expect(summary).toContainText('Vouchers');
  const errors = page.getByTestId('t-excel-errors');
  await expect(errors).toContainText('Ledgers, row 5');
  await expect(errors).toContainText('group "No Such Group" not found');
  await expect(errors).toContainText('Vouchers, row 7');
  await expect(errors).toContainText('not balanced: Dr 100.00, Cr 90.00');
  const onError = page.getByTestId('t-excel-onerror');
  await expect(onError).toHaveValue('Import valid rows only');

  // "Import nothing": Accept refuses while there are row errors.
  await onError.selectText();
  await page.keyboard.type('nothing');
  await press(page, 'Enter'); // last field → "Import?"
  await expect(confirmBox(page)).toBeVisible();
  await press(page, 'y');
  await expect(message(page)).toContainText('row error(s)');
  await expectScreen(page, 'data.import');

  // "Import valid rows only": the good rows go in.
  await onError.selectText();
  await page.keyboard.type('valid');
  await press(page, 'Enter');
  await expect(confirmBox(page)).toBeVisible();
  await press(page, 'y');
  await expect(message(page)).toContainText('4 created, 0 altered, 2 skipped');

  const result = await withTally(
    page,
    (t, id) => {
      const ledgers = t.store.list(id, 'ledger') as {
        id: string;
        data: { name: string; openingBalance: number };
      }[];
      const byName = (n: string) => ledgers.find((l) => l.data.name === n);
      const vouchers = t.store.list(id, 'voucher') as unknown as {
        data: { number: string; narration?: string; ledgerEntries: { ledgerId: string; amount: number }[] };
      }[];
      const v = (no: string) => vouchers.find((x) => x.data.number === no)?.data;
      const lines = (no: string) =>
        v(no)?.ledgerEntries.map((e) => [ledgers.find((l) => l.id === e.ledgerId)?.data.name, e.amount]);
      return {
        mart: byName('Excel Mart')?.data.openingBalance,
        ghost: Boolean(byName('Ghost Party')),
        sale: lines('XL-1'),
        narration: v('XL-1')?.narration,
        receipt: lines('XL-R1'),
        journal: Boolean(v('XL-J1')),
      };
    },
    companyId,
  );
  expect(result.mart).toBe(15000);
  expect(result.ghost).toBe(false);
  expect(result.sale).toEqual([
    ['Excel Mart', 118000],
    ['Excel Sales', -118000],
  ]);
  expect(result.narration).toBe('Excel sale');
  expect(result.receipt).toEqual([
    ['Cash', 5000],
    ['Excel Mart', -5000],
  ]);
  expect(result.journal).toBe(false);

  // The map is remembered: the same headers map "Op Bal" by themselves next time.
  await openExcelImport(page);
  await chooseFile(page, await workbook(date));
  await expect(page.getByTestId('t-excel-col-0-opening')).toHaveValue('C: Op Bal');
});

test('Excel import screen fits at 1366×768, 1920×1080 and 390×844', async ({ page }, testInfo) => {
  await openTally(page);
  await seedSample(page);
  const date = await firstDay(page);
  await openExcelImport(page);
  await chooseFile(page, await workbook(date));
  await expect(page.getByTestId('t-excel-errors')).toBeVisible();
  for (const [w, h] of [
    [1366, 768],
    [1920, 1080],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    // The list popup of the focused mapping field and the preview must stay inside the screen.
    await page.getByTestId('t-excel-col-0-opening').focus();
    await expect(page.getByTestId('t-list')).toBeVisible();
    const boxes = await page.evaluate(() => {
      const pick = (sel: string) =>
        Array.from(document.querySelectorAll<HTMLElement>(sel)).map((el) => {
          const r = el.getBoundingClientRect();
          return { sel, left: r.left, right: r.right, top: r.top, width: r.width };
        });
      return [
        ...pick('[data-testid="t-list"]'),
        ...pick('[data-testid="t-excel-summary"]'),
        ...pick('[data-testid="t-excel-errors"]'),
        ...pick('[data-testid^="t-excel-col-0-"]'),
      ];
    });
    for (const b of boxes) {
      expect(b.left, `${b.sel} at ${w}×${h}`).toBeGreaterThanOrEqual(0);
      expect(b.right, `${b.sel} at ${w}×${h}`).toBeLessThanOrEqual(w + 0.5);
    }
    await page.screenshot({ path: testInfo.outputPath(`excel-import-${w}x${h}.png`) });
    // No list field focused: the preview itself (summary + errors) on screen.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await expect(page.getByTestId('t-list')).toHaveCount(0);
    await page.getByTestId('t-excel-errors').scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath(`excel-import-${w}x${h}-summary.png`) });
  }
});
