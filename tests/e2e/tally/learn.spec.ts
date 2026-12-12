/**
 * Learn Tally for beginners: the first-visit welcome (once), the Gateway's hint line, a lesson
 * that ticks itself when its task is done (create a customer ledger), the Glossary search and
 * "What is this screen?" on Ctrl+F1 from a voucher.
 *
 * Automated browsers skip the welcome (so the other specs open the Gateway directly); the
 * welcome tests ask for it with localStorage "tally-learn-welcome-test" = "1".
 */
import { expect, test, type Page } from '@playwright/test';
import {
  barButton,
  expectScreen,
  message,
  openTally,
  press,
  seedSample,
  typeText,
  waitReady,
} from './support';

test.describe.configure({ mode: 'parallel' });

async function wantWelcome(page: Page) {
  await page.addInitScript(() => localStorage.setItem('tally-learn-welcome-test', '1'));
}

const dock = (page: Page) => page.getByTestId('t-learn-dock');
const checks = (page: Page) => dock(page).getByTestId('t-learn-check');

test('welcome shows on the first visit only; "Not now" leaves the Gateway as it was', async ({ page }) => {
  await wantWelcome(page);
  await openTally(page);
  const welcome = page.getByTestId('t-welcome');
  await expect(welcome).toBeVisible();
  for (const idea of ['Company', 'Ledgers', 'Vouchers', 'Reports']) await expect(welcome).toContainText(idea);
  await expect(page.getByTestId('t-welcome-menu')).toContainText('Take the guided tour');
  await expect(page.getByTestId('t-welcome-menu')).toContainText('Load sample company to practise');
  await press(page, 'n');
  await expect(welcome).toHaveCount(0);
  await expect(message(page)).toContainText('Learn Tally');

  // Not again: after a reload the Gateway menu has the keyboard at once.
  await page.reload();
  await waitReady(page);
  await press(page, 'Down');
  await expect(page.locator('[data-testid="t-gateway-menu"] .t-menu-item.is-active')).toHaveText(
    'Select Company',
  );
  await expect(welcome).toHaveCount(0);
  // The hint line explains the highlighted item.
  await expect(page.getByTestId('t-gw-hint')).toContainText('Open a company you made before');
  await press(page, 'Up');
  await expect(page.getByTestId('t-gw-hint')).toContainText('Start the books of your business');
});

test('welcome → guided tour: lesson 1 ticks itself, Next goes on, ✕ closes and F1 → Learn Tally reopens', async ({
  page,
}) => {
  await wantWelcome(page);
  await openTally(page);
  await expect(page.getByTestId('t-welcome')).toBeVisible();
  await press(page, 't');
  await expect(dock(page)).toBeVisible();
  await expect(dock(page)).toContainText('Lesson 1 of 11: Moving around');
  await expect(checks(page)).toHaveCount(2);
  await expect(checks(page).first()).toHaveAttribute('data-done', 'no');

  // The panel is a row of the window: the work area ends where it begins.
  const main = (await page.getByTestId('t-main').boundingBox())!;
  const panel = (await dock(page).boundingBox())!;
  expect(main.y + main.height).toBeLessThanOrEqual(panel.y + 1);

  // Open a screen and come back: both checks tick, the lesson is done.
  await press(page, 's'); // Gateway (no company) → Select Company
  await expectScreen(page, 'company.select');
  await expect(checks(page).first()).toHaveAttribute('data-done', 'yes');
  await press(page, 'Esc');
  await expectScreen(page, 'gateway');
  await expect(checks(page).nth(1)).toHaveAttribute('data-done', 'yes');
  await expect(dock(page).getByTestId('t-learn-done')).toBeVisible();
  await expect(page.getByTestId('t-learn-title')).toContainText('✓');

  await page.getByTestId('t-learn-next').click();
  await expect(dock(page)).toContainText('Lesson 2 of 11: Your company');
  await page.getByTestId('t-learn-close').click();
  await expect(dock(page)).toHaveCount(0);

  // F1 → Learn Tally: lesson 1 has its ✓; Enter continues with the highlighted lesson.
  await press(page, 'F1');
  await press(page, 'l');
  await expectScreen(page, 'help.learn');
  const rows = page.getByTestId('t-learn-row');
  await expect(rows).toHaveCount(11);
  await expect(rows.first()).toHaveAttribute('data-done', 'yes');
  await expect(page.getByTestId('t-learn-progress')).toHaveText('1 of 11 done');
  await expect(rows.nth(1)).toHaveClass(/is-active/);
  await press(page, 'Enter');
  await expectScreen(page, 'gateway');
  await expect(dock(page)).toContainText('Lesson 2 of 11: Your company');
});

test('lesson "Groups and ledgers" completes when a customer ledger is created, and stays done', async ({
  page,
}) => {
  await openTally(page);
  await expect(page.getByTestId('t-welcome')).toHaveCount(0); // automated browser: no welcome
  await seedSample(page);

  await press(page, 'F1');
  await press(page, 'l');
  await expectScreen(page, 'help.learn');
  await press(page, 'Down');
  await press(page, 'Down');
  await expect(page.getByTestId('t-learn-detail')).toContainText('Sundry Debtors');
  await press(page, 'Enter');
  await expectScreen(page, 'gateway');
  await expect(dock(page)).toContainText('Lesson 3 of 11: Groups and ledgers');
  await expect(checks(page)).toHaveAttribute('data-done', 'no');

  // Gateway → Create → Ledger, under Sundry Debtors, Ctrl+A.
  await press(page, 'c');
  await expectScreen(page, 'masters.create');
  await press(page, 'l');
  await expectScreen(page, 'ledger.create');
  await typeText(page, 'Learner Boutique');
  await press(page, 'Enter');
  await press(page, 'Enter'); // alias
  await typeText(page, 'sundry deb');
  await press(page, 'Enter');
  await press(page, 'Ctrl+A');
  await expect(checks(page)).toHaveAttribute('data-done', 'yes');
  await expect(dock(page).getByTestId('t-learn-done')).toBeVisible();
  await expect(message(page)).toContainText('Well done! Lesson 3');

  // Saved in this browser: still ticked after a reload.
  await page.reload();
  await waitReady(page);
  await expect(dock(page)).toContainText('Lesson 3 of 11: Groups and ledgers ✓');
  await expect(checks(page)).toHaveAttribute('data-done', 'yes');
  // Folded to its title line, and back.
  await page.getByTestId('t-learn-fold').click();
  await expect(checks(page)).toHaveCount(0);
  await page.getByTestId('t-learn-fold').click();
  await expect(checks(page)).toHaveCount(1);
});

test('Glossary: search the words, the highlighted word shows an example; also in Go To', async ({ page }) => {
  await openTally(page);
  await press(page, 'F1');
  await press(page, 'g');
  await expectScreen(page, 'help.glossary');
  const rows = page.getByTestId('t-glossary-row');
  expect(await rows.count()).toBeGreaterThanOrEqual(40);
  await typeText(page, 'agst');
  await expect(page.getByTestId('t-glossary-find')).toHaveValue('agst');
  await expect(rows.first()).toContainText('Agst Ref');
  await expect(rows.first()).toHaveClass(/is-active/);
  await expect(page.getByTestId('t-glossary-example')).toContainText('invoice 12');
  await page.getByTestId('t-glossary-find').fill('zzzz no such word');
  await expect(page.getByTestId('t-glossary')).toContainText('No word matches');
  await press(page, 'Esc');
  await expect(page.getByTestId('t-glossary-find')).toHaveValue('');
  await press(page, 'Esc');
  await expectScreen(page, 'gateway');

  await press(page, 'Alt+G');
  await expect(page.getByTestId('t-goto')).toBeVisible();
  await typeText(page, 'Glossary');
  await press(page, 'Enter');
  await expectScreen(page, 'help.glossary');
});

test('"What is this screen?" on Ctrl+F1 from a voucher explains it above its keys', async ({ page }) => {
  await openTally(page);
  await seedSample(page);
  await press(page, 'v');
  await expectScreen(page, 'voucher.entry');
  await press(page, 'Ctrl+F1');
  await expectScreen(page, 'help.shortcuts');
  const about = page.getByTestId('t-shortcuts-about');
  await expect(about).toContainText('What is this screen?');
  await expect(about).toContainText('Sales:');
  await expect(about).toContainText('What to do here');
  await expect(about).toContainText('Ctrl+A saves');
  // It comes before "Keys on this screen"; typing a search hides it.
  const [aboutBox, keysBox] = await Promise.all([
    about.boundingBox(),
    page.getByTestId('t-shortcuts-screen').boundingBox(),
  ]);
  expect(aboutBox!.y).toBeLessThan(keysBox!.y);
  await typeText(page, 'ctrl');
  await expect(about).toHaveCount(0);
});

test('keyboard only: Alt+L opens the Glossary from Learn Tally; Alt+X closes the lesson panel', async ({
  page,
}) => {
  await openTally(page);
  await press(page, 'F1');
  await press(page, 'l');
  await expectScreen(page, 'help.learn');
  await press(page, 'Enter'); // start lesson 1: the panel opens, back on the Gateway
  await expectScreen(page, 'gateway');
  await expect(dock(page)).toBeVisible();

  await press(page, 'F1');
  await press(page, 'l');
  await expectScreen(page, 'help.learn');
  // Alt+L is the Glossary here, not the global "Validate a GSTIN" box.
  await press(page, 'Alt+L');
  await expectScreen(page, 'help.glossary');
  await expect(page.locator('.t-dialog')).toHaveCount(0);
  await press(page, 'Esc');
  await expectScreen(page, 'help.learn');
  await expect(barButton(page, 'Alt+X')).toContainText('Close Tour');
  await press(page, 'Alt+X');
  await expect(dock(page)).toHaveCount(0);
  await expect(message(page)).toContainText('Tour closed');
  await expect(barButton(page, 'Alt+X')).toHaveCount(0);
  await press(page, 'Esc');
  await expectScreen(page, 'gateway');
});
