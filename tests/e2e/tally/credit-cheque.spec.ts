/**
 * Credit limits, cheque printing and reminder letters (TallyPrime behaviour):
 *
 *  · F12 "Use credit limits" shows "Credit limit" on a Sundry Debtor; a Sales voucher that
 *    takes the party past it is stopped on Accept ("Credit Limit Exceeded"), saved only when
 *    F12 "Allow saving vouchers beyond credit limit" is on; Credit Limits report lists it.
 *  · Bank ledger: cheque book + "Enable cheque printing" (CTS-2010 configuration); the Payment
 *    takes the next cheque number; Banking → Cheque Printing previews the cheque (amount in
 *    words, DDMMYYYY), the PDF marks it printed; Ctrl+P on the voucher offers Voucher / Cheque.
 *  · Bills Receivable → F9 Reminder Letter: one letter per party with the overdue bills.
 *
 *   TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts credit-cheque.spec
 */
import { expect, test, type Page } from '@playwright/test';
import {
  expectScreen,
  listPopup,
  message,
  openTally,
  press,
  seedSample,
  typeText,
  withTally,
} from './support';

test.describe.configure({ timeout: 180_000 });

type Rec = { id: string; data: Record<string, unknown> };
type Hook = {
  store: {
    list(companyId: string, kind: string): Rec[];
    get(id: string): Rec | undefined;
    put(r: unknown): unknown;
  };
  engine: {
    getBooks(store: unknown, companyId: string): { ledgerBalance(id: string, date: string): number };
  };
  app: { companyId: string; date: string };
  nav: { push(screen: string, params?: unknown): void };
};

const vis = (page: Page, testId: string) => page.locator(`[data-testid="${testId}"]:visible`);
const focused = (page: Page, testId: string) => expect(vis(page, testId)).toBeFocused();

async function push(page: Page, screen: string, params: Record<string, unknown> = {}) {
  await page.evaluate(([s, p]) => (window as unknown as { __tally: Hook }).__tally.nav.push(s, p), [
    screen,
    params,
  ] as const);
  await expectScreen(page, screen);
}

async function ledgerId(page: Page, name: string): Promise<string> {
  return page.evaluate((n) => {
    const t = (window as unknown as { __tally: Hook }).__tally;
    return t.store.list(t.app.companyId, 'ledger').find((r) => r.data.name === n)!.id;
  }, name);
}

async function ledgerData(page: Page, name: string): Promise<Record<string, unknown>> {
  return page.evaluate((n) => {
    const t = (window as unknown as { __tally: Hook }).__tally;
    return t.store.list(t.app.companyId, 'ledger').find((r) => r.data.name === n)!.data;
  }, name);
}

async function setConfig(page: Page, patch: Record<string, unknown>) {
  await page.evaluate((p) => {
    const t = (window as unknown as { __tally: Hook }).__tally;
    const c = t.store.get(t.app.companyId)!;
    t.store.put({ ...c, data: { ...c.data, config: { ...(c.data.config as object), ...p } } });
  }, patch);
}

async function countVouchers(page: Page, typeName: string): Promise<number> {
  return page.evaluate((name) => {
    const t = (window as unknown as { __tally: Hook }).__tally;
    const vt = t.store.list(t.app.companyId, 'voucherType').find((v) => v.data.name === name)!;
    return t.store.list(t.app.companyId, 'voucher').filter((v) => v.data.voucherTypeId === vt.id).length;
  }, typeName);
}

/** Esc back to the Gateway (an altered master already returns there; Esc there would ask "Quit?"). */
async function toGateway(page: Page) {
  const gateway = page.locator('[data-testid="t-screen"][data-screen="gateway"]');
  for (let i = 0; i < 5 && !(await gateway.isVisible()); i++) {
    await press(page, 'Esc');
    await page.waitForTimeout(150);
  }
  await expectScreen(page, 'gateway');
}

/** Type into the focused list field and pick the match. */
async function pick(page: Page, testId: string, typed: string, full: string) {
  await focused(page, testId);
  await typeText(page, typed);
  await expect(listPopup(page)).toContainText(full);
  await press(page, 'Enter');
  await expect(vis(page, testId)).toHaveValue(full);
}

/* ------------------------------------------------------------ credit limit */

test('credit limit: the field, a sale over the limit is stopped (or asked), the Credit Limits report', async ({
  page,
}) => {
  await openTally(page);
  await seedSample(page);

  // F12: Use credit limits → the ledger master shows "Credit limit".
  await press(page, 'F12');
  await expectScreen(page, 'configure');
  await page.getByTestId('t-config-useCreditLimits').focus();
  await press(page, 'y');
  await press(page, 'Ctrl+A');
  await expect(message(page)).toContainText('Configuration saved');

  const party = 'Nashik Uniform Centre';
  const id = await ledgerId(page, party);
  const balance = await withTally(
    page,
    (t, lid: string) => {
      const h = t as unknown as Hook;
      return h.engine.getBooks(h.store, h.app.companyId).ledgerBalance(lid, h.app.date);
    },
    id,
  );
  const limit = Math.max(0, Math.round(balance)) + 5000;

  await push(page, 'ledger.alter', { id });
  const field = vis(page, 't-ledger-credit-limit');
  await field.focus();
  await page.waitForTimeout(100); // amount fields select their text on the next frame
  await typeText(page, String(limit));
  await press(page, 'Enter');
  await press(page, 'Ctrl+A');
  await expect(message(page)).toContainText('altered');
  expect((await ledgerData(page, party)).creditLimit).toBe(limit);

  // Sales (accounting invoice) of 10,000: the balance goes 5,000 past the limit.
  await toGateway(page);
  const before = await countVouchers(page, 'Sales');
  await press(page, 'v');
  await expect(page.getByTestId('t-vch')).toBeVisible();
  await press(page, 'F8');
  await expect(page.getByTestId('t-vch-type')).toHaveText('Sales');
  await press(page, 'Ctrl+H');
  await typeText(page, 'Accounting');
  await press(page, 'Enter');
  await expect(page.locator('.t-vch[data-mode="accounting-invoice"]')).toBeVisible();
  await pick(page, 't-vch-party', 'Nashik', party);
  await pick(page, 't-vch-ledger-inv-0', 'Sales A', 'Sales A/c');
  await typeText(page, '10000');
  await press(page, 'Enter');
  await focused(page, 't-vch-ledger-inv-1');
  await press(page, 'Enter'); // End of List → bill-wise
  await expect(page.getByTestId('t-bill-type-0')).toHaveValue('New Ref');
  await press(page, 'Ctrl+A');
  await focused(page, 't-vch-narration');
  await press(page, 'Ctrl+A');

  const box = page.getByTestId('t-credit-limit-box');
  await expect(box).toBeVisible();
  await expect(box).toContainText(party);
  await expect(box).toContainText('Exceeded by');
  await expect(box).toContainText('5,000.00');
  await expect(box).toContainText('cannot be saved');
  await press(page, 'Enter'); // back to the voucher
  await expect(box).toHaveCount(0);
  await expect(page.getByTestId('t-vch')).toBeVisible();
  expect(await countVouchers(page, 'Sales')).toBe(before);

  // F12 "Allow saving vouchers beyond credit limit": asked, N goes back, Y saves.
  await setConfig(page, { allowBeyondCreditLimit: true });
  await press(page, 'Ctrl+A');
  await expect(box).toContainText('Accept anyway?');
  await press(page, 'n');
  await expect(box).toHaveCount(0);
  expect(await countVouchers(page, 'Sales')).toBe(before);
  await press(page, 'Ctrl+A');
  await expect(box).toBeVisible();
  await press(page, 'y');
  await expect(message(page)).toContainText('saved');
  expect(await countVouchers(page, 'Sales')).toBe(before + 1);

  // Credit Limits report (Go To): the party is listed, highlighted as exceeded.
  await press(page, 'Alt+G');
  await expect(page.getByTestId('t-goto')).toBeVisible();
  await typeText(page, 'Credit Limits');
  await press(page, 'Enter');
  await expectScreen(page, 'report.credit-limits');
  const row = page.locator('[data-testid="t-credit-limits"] .t-report-row', { hasText: party });
  await expect(row).toHaveCount(1);
  await expect(row).toHaveClass(/t-rb-exceeded/);
  await expect(row).toContainText('Exceeded');
});

/* --------------------------------------------------------- cheque printing */

test('cheque printing: bank set-up, next cheque no., preview with amount in words, PDF marks it printed', async ({
  page,
}) => {
  await openTally(page);
  await seedSample(page);
  const bank = 'HDFC Bank A/c';

  // Bank ledger: cheque book 000101–000150, cheque printing with the CTS-2010 configuration.
  await push(page, 'ledger.alter', { id: await ledgerId(page, bank) });
  await vis(page, 't-ledger-cheque-books').focus();
  await press(page, 'y');
  await press(page, 'Enter');
  await focused(page, 't-ledger-cheque-from');
  await typeText(page, '000101');
  await press(page, 'Enter');
  await typeText(page, '000150');
  await press(page, 'Enter');
  await expect(page.getByText('Number of cheques : 50')).toBeVisible();
  await focused(page, 't-ledger-cheque-printing');
  await press(page, 'y');
  await press(page, 'Enter');
  await focused(page, 't-ledger-cheque-config');
  await press(page, 'y');
  await press(page, 'Enter');
  const config = page.getByTestId('t-chq-config');
  await expect(config).toBeVisible();
  await expect(page.getByTestId('t-chq-width')).toHaveValue('202');
  await expect(page.getByTestId('t-chq-height')).toHaveValue('92');
  await press(page, 'Ctrl+A');
  await expect(config).toHaveCount(0);
  await press(page, 'Ctrl+A');
  await expect(message(page)).toContainText('altered');
  const hdfc = await ledgerData(page, bank);
  expect(hdfc.chequeBooks).toEqual([{ from: '000101', to: '000150' }]);
  expect(hdfc.chequePrinting).toMatchObject({ enabled: true, width: 202, height: 92, accountPayee: true });
  await toGateway(page);

  // Payment from HDFC to Rent 1,25,000: Inst No. starts at the cheque book's first number.
  await press(page, 'v');
  await press(page, 'F5');
  await expect(page.getByTestId('t-vch-type')).toHaveText('Payment');
  await pick(page, 't-vch-account', 'HDFC Bank', bank);
  await pick(page, 't-vch-ledger-lines-0', 'Rent', 'Rent');
  await typeText(page, '125000');
  await press(page, 'Enter');
  await focused(page, 't-vch-ledger-lines-1');
  await press(page, 'Enter'); // End of List → Bank Allocations
  await expect(page.getByTestId('t-bankalloc')).toBeVisible();
  await expect(page.getByTestId('t-bank-instno')).toHaveValue('000101');
  await press(page, 'Ctrl+A');
  await expect(page.getByTestId('t-bankalloc')).toHaveCount(0);
  await focused(page, 't-vch-narration');
  await press(page, 'Ctrl+A');
  await expect(message(page)).toContainText('saved');
  await toGateway(page);

  // Banking → Cheque Printing → HDFC: the cheque waits to be printed.
  await press(page, 'n');
  await expectScreen(page, 'utility.banking');
  await press(page, 'h');
  await expectScreen(page, 'utility.cheque-printing');
  await typeText(page, 'HDFC');
  await press(page, 'Enter');
  const table = page.getByTestId('t-cheque-print-table');
  await expect(table).toBeVisible();
  const row = table.locator('.t-vt-row', { hasText: '000101' });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('1,25,000.00');
  await row.click(); // the sample books have other HDFC cheques too: put the bar on ours
  await expect(row).toHaveClass(/is-active/);
  await press(page, 'Enter');

  const preview = page.getByTestId('t-chq-preview');
  await expect(preview).toBeVisible();
  const words = await page.getByTestId('t-chq-words').innerText();
  const words2 = await page.getByTestId('t-chq-words2').innerText();
  // Amount in words, Indian system, after the cheque's printed "Rupees".
  expect(`${words} ${words2}`.trim()).toBe('One Lakh Twenty Five Thousand Only');
  await expect(preview.locator('.t-chq-label', { hasText: 'Rupees' })).toBeVisible();
  await expect(page.getByTestId('t-chq-figures')).toHaveText('**1,25,000.00');
  await expect(page.getByTestId('t-chq-payee')).toHaveText('Rent');
  await expect(page.getByTestId('t-chq-cross')).toBeVisible();
  const digits = await page.getByTestId('t-chq-digit').allInnerTexts();
  expect(digits).toHaveLength(8);
  const date = await withTally(page, (t) => (t as unknown as Hook).app.date);
  const [y, m, d] = date.split('-');
  expect(digits.join('')).toBe(`${d}${m}${y}`);

  const download = page.waitForEvent('download');
  await press(page, 'd');
  const file = await download;
  expect(file.suggestedFilename()).toBe('Cheque-000101.pdf');
  await expect(message(page)).toContainText('marked printed');
  await press(page, 'Esc');
  await expect(preview).toHaveCount(0);
  await expect(table.locator('.t-vt-row', { hasText: '000101' })).toHaveCount(0);
  await press(page, 'F8'); // show printed cheques
  await expect(table.locator('.t-vt-row', { hasText: '000101' })).toHaveCount(1);

  // The voucher: Ctrl+P offers Voucher / Cheque.
  const voucherId = await page.evaluate(() => {
    const t = (window as unknown as { __tally: Hook }).__tally;
    const v = t.store
      .list(t.app.companyId, 'voucher')
      .find((x) =>
        (x.data.ledgerEntries as { instrumentNo?: string; chequePrintedOn?: string }[]).some(
          (e) => e.instrumentNo === '000101' && e.chequePrintedOn,
        ),
      );
    return v?.id ?? null;
  });
  expect(voucherId).toBeTruthy();
  await push(page, 'voucher.entry', { voucherId });
  await press(page, 'Ctrl+P');
  const choice = page.getByTestId('t-vch-pick');
  await expect(choice).toContainText('Voucher');
  await expect(choice.locator('.t-list-item.is-active')).toHaveText('Cheque');
  await press(page, 'Enter'); // Cheque (the default)
  await expect(preview).toBeVisible();
  await expect(page.getByTestId('t-chq-payee')).toHaveText('Rent');
  await press(page, 'Esc');
  await expect(preview).toHaveCount(0);

  // Cheque Register shows the printed date.
  await push(page, 'utility.cheque-register', { ledgerId: await ledgerId(page, bank) });
  await expect(page.getByTestId('t-cheque-table').locator('.t-vt-row', { hasText: '000101' })).toContainText(
    `${Number(d)}-`,
  );
});

/* -------------------------------------------------------- reminder letters */

test('reminder letters: Bills Receivable → F9 prints a letter per party with the overdue bills', async ({
  page,
}) => {
  await openTally(page);
  await seedSample(page);
  await press(page, 'Alt+G');
  await typeText(page, 'Bills Receivable');
  await press(page, 'Enter');
  await expectScreen(page, 'report.outstanding');
  await press(page, 'F9');
  // Several parties are overdue: All Parties is offered first.
  await expect(page.getByText(/All Parties \(\d+\)/)).toBeVisible();
  await press(page, 'Enter');
  const preview = page.getByTestId('t-reminder-preview');
  await expect(preview).toBeVisible();
  const letters = page.getByTestId('t-reminder-letter');
  expect(await letters.count()).toBeGreaterThan(1);
  const first = letters.first();
  await expect(first).toContainText('Subject: Reminder: payment overdue');
  await expect(first).toContainText('Overdue (days)');
  await expect(first).toContainText('Authorised Signatory');
  await expect(first.getByTestId('t-reminder-total')).toHaveText(/^\d[\d,]*\.\d\d$/);
  await expect(page.getByTestId('t-reminder-email')).toBeVisible();
  await expect(page.getByTestId('t-reminder-whatsapp')).toBeVisible();
  const download = page.waitForEvent('download');
  await press(page, 'd');
  expect((await download).suggestedFilename()).toBe('Reminder-Letters.pdf');
  await press(page, 'Esc');
  await expect(preview).toHaveCount(0);

  // Ctrl+P → Reminder Letters → one party only.
  await press(page, 'Ctrl+P');
  await typeText(page, 'Reminder');
  await press(page, 'Enter');
  await typeText(page, 'Mumbai Fash');
  await press(page, 'Enter');
  await expect(preview).toBeVisible();
  await expect(letters).toHaveCount(1);
  await expect(letters.first()).toHaveAttribute('data-party', 'Mumbai Fashion House');
  const one = page.waitForEvent('download');
  await press(page, 'd');
  expect((await one).suggestedFilename()).toBe('Reminder-Mumbai_Fashion_House.pdf');
  await press(page, 'Esc');
  await expectScreen(page, 'report.outstanding');
});
