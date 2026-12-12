/**
 * Help (F1): Keyboard Shortcuts filter and explain each key (Enter / click / Alt+F1), start with
 * "Keys on this screen" for the screen they were opened from (voucher, report), and the Feature
 * Guide filters features and opens their screens with Enter.
 */
import { expect, test, type Page } from '@playwright/test';
import { confirmBox, expectScreen, openTally, press, seedSample, title, typeText } from './support';

test.describe.configure({ mode: 'parallel' });

async function openHelpMenu(page: Page, item: string) {
  await press(page, 'F1');
  await expect(page.getByTestId('t-dropdown')).toBeVisible();
  await press(page, item);
}

test('Keyboard Shortcuts: filter, move, Enter / click open the explanation, Alt+F1 opens all', async ({
  page,
}) => {
  await openTally(page);
  await openHelpMenu(page, 'k');
  await expectScreen(page, 'help.shortcuts');
  const list = page.getByTestId('t-shortcuts');
  const rows = list.getByTestId('t-shortcuts-row');
  expect(await rows.count()).toBeGreaterThan(150);
  // Opened from the Gateway: its keys come first, then every shortcut.
  await expect(list.getByTestId('t-shortcuts-screen')).toContainText('Keys on this screen: Gateway of Tally');
  await expect(list.getByTestId('t-shortcuts-all')).toContainText('All shortcuts');

  // Words find what to do; the first match is highlighted.
  await typeText(page, 'calculator');
  await expect(page.getByTestId('t-shortcuts-find')).toHaveValue('calculator');
  await expect(rows.first()).toHaveClass(/is-active/);
  await expect(list).toContainText('Ctrl+N');
  await expect(list.getByTestId('t-shortcuts-how')).toHaveCount(0);

  // Enter opens the explanation of the highlighted key, Enter again closes it.
  const ctrlN = rows.filter({ hasText: 'Ctrl+N' });
  await expect(ctrlN).toHaveClass(/is-active/);
  await press(page, 'Enter');
  await expect(ctrlN.getByTestId('t-shortcuts-how')).toContainText('calculator pane');
  await expect(ctrlN).toHaveAttribute('aria-expanded', 'true');
  await press(page, 'Enter');
  await expect(list.getByTestId('t-shortcuts-how')).toHaveCount(0);

  // A key query matches keys only; Down moves; a click opens the row.
  await press(page, 'Esc'); // clears the text first
  await expectScreen(page, 'help.shortcuts');
  await expect(page.getByTestId('t-shortcuts-find')).toHaveValue('');
  await typeText(page, 'ctrl+alt+');
  for (const text of await rows.locator('.t-shortcuts-key').allTextContents())
    expect(text).toMatch(/Ctrl\+Alt\+/);
  await press(page, 'Down');
  await expect(rows.nth(1)).toHaveClass(/is-active/);
  await rows.filter({ hasText: 'Rewrite data' }).click();
  await expect(rows.filter({ hasText: 'Rewrite data' }).getByTestId('t-shortcuts-how')).toContainText(
    'Rewrite data?',
  );

  // Alt+F1 opens every explanation.
  await press(page, 'Alt+F1');
  await expect(list.getByTestId('t-shortcuts-how')).toHaveCount(await rows.count());
  await press(page, 'Alt+F1');
  await expect(list.getByTestId('t-shortcuts-how')).toHaveCount(1);

  await press(page, 'Esc');
  await press(page, 'Esc');
  await expectScreen(page, 'gateway');
});

test('Keys on this screen: from a voucher (Ctrl+F1) and from a report (F1 → K)', async ({ page }) => {
  await openTally(page);
  await seedSample(page);

  // Voucher: its button bar and the voucher keys come first.
  await press(page, 'v');
  await expectScreen(page, 'voucher.entry');
  const voucherTitle = (await title(page).textContent())!.trim();
  await press(page, 'Ctrl+F1');
  await expectScreen(page, 'help.shortcuts');
  const screenKeys = page.getByTestId('t-shortcuts-screen');
  await expect(screenKeys).toContainText(`Keys on this screen: ${voucherTitle}`);
  await expect(screenKeys).toContainText('Buttons on the right');
  await expect(screenKeys).toContainText('Voucher entry');
  await expect(screenKeys).toContainText('Ctrl+H');
  await expect(screenKeys).not.toContainText('Reports: moving and drilling down');
  await expect(page.getByTestId('t-shortcuts-all')).toContainText('Reports: moving and drilling down');
  // A button row explains itself.
  await screenKeys.getByTestId('t-shortcuts-row').filter({ hasText: 'Ctrl+H' }).first().click();
  await expect(screenKeys.getByTestId('t-shortcuts-how')).toContainText('Change Mode');
  await press(page, 'Esc');
  await expectScreen(page, 'voucher.entry');
  await press(page, 'Esc');
  if (await confirmBox(page).isVisible()) await press(page, 'y');
  await expectScreen(page, 'gateway');

  // Report: Balance Sheet through the Help menu.
  await press(page, 'b');
  await expectScreen(page, 'report.balance-sheet');
  const reportTitle = (await title(page).textContent())!.trim();
  await openHelpMenu(page, 'k');
  await expectScreen(page, 'help.shortcuts');
  await expect(screenKeys).toContainText(`Keys on this screen: ${reportTitle}`);
  await expect(screenKeys).toContainText('Reports: moving and drilling down');
  await expect(screenKeys).toContainText('Alt+F1');
  await expect(screenKeys).not.toContainText('Voucher entry');
  // Filtering applies to both lists.
  await typeText(page, 'drill');
  await expect(screenKeys).toContainText('Drill down');
  await expect(screenKeys).not.toContainText('Detailed / condensed');
  await press(page, 'Esc');
  await press(page, 'Esc');
  await expectScreen(page, 'report.balance-sheet');
});

test('Feature Guide: search, details of the highlighted feature, Enter opens its screen', async ({
  page,
}) => {
  await openTally(page);
  await seedSample(page);
  await openHelpMenu(page, 'f');
  await expectScreen(page, 'help.features');
  const guide = page.getByTestId('t-guide');
  const rows = guide.getByTestId('t-guide-row');
  expect(await rows.count()).toBeGreaterThan(100);
  for (const group of ['Masters', 'Vouchers', 'GST', 'Payroll', 'Banking', 'Security', 'Import / export'])
    await expect(guide).toContainText(group);
  // The highlighted feature shows what it is for and how to open it.
  await expect(guide.getByTestId('t-guide-detail')).toHaveCount(1);

  await typeText(page, 'trial balance');
  await expect(rows.first()).toContainText('Trial Balance');
  await expect(rows.first().getByTestId('t-guide-detail')).toContainText('Open:');
  await press(page, 'Enter');
  await expectScreen(page, 'report.trial-balance');
  await press(page, 'Esc');
  await expectScreen(page, 'help.features');
  await expect(page.getByTestId('t-guide-find')).toHaveValue('trial balance');

  // No match.
  await page.getByTestId('t-guide-find').fill('zzzz no such feature');
  await expect(guide).toContainText('No feature matches');
  await press(page, 'Esc');
  await press(page, 'Esc');
  await expectScreen(page, 'gateway');

  // Go To lists it too.
  await press(page, 'Alt+G');
  await expect(page.getByTestId('t-goto')).toBeVisible();
  await typeText(page, 'Feature Guide');
  await press(page, 'Enter');
  await expectScreen(page, 'help.features');
});
