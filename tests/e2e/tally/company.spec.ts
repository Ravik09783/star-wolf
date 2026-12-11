/**
 * Company screens: create / alter / select / shut / delete from the keyboard,
 * persistence in IndexedDB, live updates between tabs, the sample company.
 */
import { expect, test, type Page } from '@playwright/test';
import {
  confirmBox,
  createCompanyViaUI,
  expectScreen,
  expectTitle,
  openTally,
  press,
  SAMPLE_COMPANY_NAME,
  waitReady,
} from './support';

type Hook = {
  store: {
    companies(): {
      id: string;
      data: {
        name: string;
        mailingName: string;
        pincode: string;
        state: string;
        gstin: string;
        features: { billWise: boolean };
      };
    }[];
    list(companyId: string, kind: string): unknown[];
    flushed(): Promise<void>;
  };
  app: { companyId: string | null };
};

const companies = (page: Page) =>
  page.evaluate(() => (window as unknown as { __tally: Hook }).__tally.store.companies().map((c) => c.data));
const openCompanyId = (page: Page) =>
  page.evaluate(() => (window as unknown as { __tally: Hook }).__tally.app.companyId);

test.describe('company', () => {
  test('create, alter and select companies with the keyboard', async ({ page }) => {
    await openTally(page);
    await expect(page.locator('.t-gw-company')).toHaveCount(0);

    // Alt+K → Create: Company Creation form, cursor on Company Name.
    await press(page, 'Alt+K');
    await press(page, 'c');
    await expectScreen(page, 'company.create');
    await expectTitle(page, 'Company Creation');
    const name = page.getByTestId('t-company-name');
    await expect(name).toBeFocused();
    await page.keyboard.type('Kiran Knitwear');
    await press(page, 'Enter');
    // Mailing Name follows the company name until it is typed over.
    await expect(page.getByTestId('t-company-mailing')).toBeFocused();
    await expect(page.getByTestId('t-company-mailing')).toHaveValue('Kiran Knitwear');
    await press(page, 'Enter');
    await page.keyboard.type('Plot 7, MIDC');
    await press(page, 'Enter');
    await page.keyboard.type('Tiruppur Road');
    await press(page, 'Enter');
    await press(page, 'Enter'); // empty address line → State
    await expect(page.getByTestId('t-company-state')).toBeFocused();
    await page.keyboard.type('tamil');
    await press(page, 'Enter');
    await expect(page.getByTestId('t-company-state')).toHaveValue('Tamil Nadu');
    await expect(page.getByTestId('t-company-country')).toBeFocused();
    await press(page, 'Enter');
    await page.keyboard.type('641603');
    // GSTIN must match the state (33 = Tamil Nadu).
    await page.getByTestId('t-company-gstin').fill('27AAPFK1234L1Z5');
    await press(page, 'Ctrl+A');
    await expect(page.getByTestId('t-message')).toContainText('must begin with 33');
    await expect(page.getByTestId('t-company-gstin')).toBeFocused();
    await page.getByTestId('t-company-gstin').fill('33AAPFK1234L1Z5');
    await press(page, 'Ctrl+A');

    // Accepting opens Company Features with "Company created successfully."
    await expectScreen(page, 'features');
    await expect(page.getByTestId('t-screen')).toContainText('Company created successfully.');
    await press(page, 'Ctrl+A');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
    await expect(page.locator('.t-gw-company.is-open')).toContainText('Kiran Knitwear');
    let all = await companies(page);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({
      name: 'Kiran Knitwear',
      mailingName: 'Kiran Knitwear',
      state: 'Tamil Nadu',
      pincode: '641603',
      gstin: '33AAPFK1234L1Z5',
    });

    // Alt+K → Alter: change the mailing name.
    await press(page, 'Alt+K');
    await press(page, 'a');
    await expectScreen(page, 'company.alter');
    await expectTitle(page, 'Company Alteration');
    await expect(page.getByTestId('t-company-name')).toHaveValue('Kiran Knitwear');
    await press(page, 'Enter');
    await expect(page.getByTestId('t-company-mailing')).toBeFocused();
    await page.getByTestId('t-company-mailing').fill('Kiran Knitwear Pvt. Ltd.');
    await press(page, 'Ctrl+A');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
    all = await companies(page);
    expect(all[0]!.mailingName).toBe('Kiran Knitwear Pvt. Ltd.');

    // A second company (both are now loaded), then F3 Change Company → type to filter → Enter makes it current.
    await createCompanyViaUI(page, 'Second Apparels');
    expect(await companies(page)).toHaveLength(2);
    await press(page, 'F3');
    await expectScreen(page, 'company.change');
    await expectTitle(page, 'Change Company');
    await expect(page.getByTestId('t-company-row')).toHaveCount(2);
    await page.keyboard.type('kir');
    await expect(page.getByTestId('t-company-row')).toHaveCount(1);
    await expect(page.locator('[data-testid="t-company-row"].is-active')).toContainText('Kiran Knitwear');
    await press(page, 'Enter');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
    await expect(page.locator('.t-gw-company.is-open')).toContainText('Kiran Knitwear');

    // Duplicate names are refused.
    await press(page, 'Alt+K');
    await press(page, 'c');
    // Wait for the form: keys typed before it mounts would land on the Gateway.
    await expect(page.getByTestId('t-company-name')).toBeFocused();
    await page.keyboard.type('second apparels');
    await press(page, 'Ctrl+A');
    await expect(page.getByTestId('t-message')).toContainText('already exists');
    await expectScreen(page, 'company.create');
    // SPEC §6.3: the first Esc removes the typed name; on the changed form the next Esc
    // asks "Quit ?"; Yes leaves without saving.
    await press(page, 'Esc');
    await expect(page.getByTestId('t-company-name')).toHaveValue('');
    await press(page, 'Esc');
    await expect(confirmBox(page)).toBeVisible();
    await press(page, 'y');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
    expect(await companies(page)).toHaveLength(2);
  });

  test('select company works with the mouse too', async ({ page }) => {
    await openTally(page);
    await createCompanyViaUI(page, 'Alpha Garments');
    await createCompanyViaUI(page, 'Beta Garments');
    await press(page, 'F3');
    await page.locator('[data-testid="t-company-row"]', { hasText: 'Alpha Garments' }).click();
    await expect(page.locator('.t-gw-company.is-open')).toContainText('Alpha Garments');
  });

  test('several companies loaded at once: F3 change, Alt+F3 load, Ctrl+F3 shut, kept on reload', async ({
    page,
  }) => {
    await openTally(page);
    for (const name of ['North Mills', 'South Mills', 'East Mills']) await createCompanyViaUI(page, name);
    const rows = page.locator('.t-gw-company');
    await expect(rows).toHaveCount(3);
    await expect(page.locator('.t-gw-company.is-open')).toContainText('East Mills');

    // F3: Change Company among the loaded ones.
    await press(page, 'F3');
    await expectScreen(page, 'company.change');
    await expect(page.getByTestId('t-company-row')).toHaveCount(3);
    await page.keyboard.type('north');
    await press(page, 'Enter');
    await expect(page.locator('.t-gw-company.is-open')).toContainText('North Mills');
    await expect(rows).toHaveCount(3);

    // Ctrl+F3: shut a company in the background; the current one stays.
    await press(page, 'Ctrl+F3');
    await expectScreen(page, 'company.shut');
    await page.keyboard.type('south');
    await press(page, 'Enter');
    await expectScreen(page, 'gateway');
    await expect(rows).toHaveCount(2);
    await expect(page.locator('.t-gw-company.is-open')).toContainText('North Mills');
    expect(await companies(page)).toHaveLength(3);

    // Alt+F3: Select Company lists every company; the chosen one is loaded next to the others.
    await press(page, 'Alt+F3');
    await expectScreen(page, 'company.select');
    await expect(page.getByTestId('t-company-row')).toHaveCount(3);
    await page.keyboard.type('south');
    await press(page, 'Enter');
    await expect(rows).toHaveCount(3);
    await expect(page.locator('.t-gw-company.is-open')).toContainText('South Mills');

    // A click on another loaded company makes it current.
    await rows.filter({ hasText: 'East Mills' }).click();
    await expect(page.locator('.t-gw-company.is-open')).toContainText('East Mills');

    // The loaded companies and the current one come back after a reload.
    await page.evaluate(() => (window as unknown as { __tally: Hook }).__tally.store.flushed());
    await page.reload();
    await waitReady(page);
    await expect(rows).toHaveCount(3);
    await expect(page.locator('.t-gw-company.is-open')).toContainText('East Mills');
  });

  test('shut (Ctrl+F3) and delete (Alt+D) a company', async ({ page }) => {
    await openTally(page);
    await createCompanyViaUI(page, 'Temporary Traders');
    await createCompanyViaUI(page, 'Keeper Exports');

    // Both are loaded: Ctrl+F3 lists them; Enter shuts the current one and the other becomes current.
    await press(page, 'Ctrl+F3');
    await expectScreen(page, 'company.shut');
    await expect(page.getByTestId('t-company-row')).toHaveCount(2);
    await press(page, 'Enter');
    await expect(page.locator('.t-gw-company.is-open')).toContainText('Temporary Traders');
    await expect(page.locator('.t-gw-company')).toHaveCount(1);

    // The last loaded company shuts at once: no company open any more, the data stays.
    await press(page, 'Ctrl+F3');
    await expect(page.locator('.t-gw-company.is-open')).toHaveCount(0);
    expect(await openCompanyId(page)).toBeNull();
    expect(await companies(page)).toHaveLength(2);

    // Open it again (F3 is Select Company when none is loaded) and delete it from Company Alteration.
    await press(page, 'F3');
    await page.keyboard.type('temporary');
    await press(page, 'Enter');
    await expect(page.locator('.t-gw-company.is-open')).toContainText('Temporary Traders');
    await press(page, 'Alt+K');
    await press(page, 'a');
    await expectScreen(page, 'company.alter');
    await press(page, 'Alt+D');
    await expect(confirmBox(page)).toBeVisible();
    await press(page, 'n');
    await expectScreen(page, 'company.alter');
    await press(page, 'Alt+D');
    await press(page, 'y');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
    const left = await companies(page);
    expect(left.map((c) => c.name)).toEqual(['Keeper Exports']);
    expect(await openCompanyId(page)).toBeNull();
  });

  test('books survive a reload (IndexedDB)', async ({ page }) => {
    await openTally(page);
    await createCompanyViaUI(page, 'Persistent Prints');
    await page.evaluate(() => (window as unknown as { __tally: Hook }).__tally.store.flushed());
    await page.reload();
    await waitReady(page);
    await expect(page.locator('.t-gw-company.is-open')).toContainText('Persistent Prints');
    expect((await companies(page)).map((c) => c.name)).toEqual(['Persistent Prints']);
  });

  test('two tabs see each other’s changes', async ({ page, context }) => {
    await openTally(page);
    const other = await context.newPage();
    await openTally(other);
    await expect(other.locator('.t-gw-company')).toHaveCount(0);

    await createCompanyViaUI(page, 'Shared Tab Textiles');
    // The other tab gets it at once; it is loaded there only when selected (F3 → Enter).
    await expect.poll(() => companies(other)).toHaveLength(1);

    // And back: the other tab alters it, the first tab sees the new mailing name.
    await press(other, 'F3');
    await press(other, 'Enter');
    await expect(other.locator('.t-gw-company.is-open')).toContainText('Shared Tab Textiles');
    await press(other, 'Alt+K');
    await press(other, 'a');
    await expectScreen(other, 'company.alter');
    await press(other, 'Enter');
    await other.getByTestId('t-company-mailing').fill('Shared Tab Textiles LLP');
    await press(other, 'Ctrl+A');
    await expect.poll(async () => (await companies(page))[0]?.mailingName).toBe('Shared Tab Textiles LLP');
  });

  test('conflicts from a save are shown and resolved from the keyboard', async ({ page }) => {
    await openTally(page);
    await createCompanyViaUI(page, 'Conflict Cottons');
    // Pretend a cloud save reported two rows changed on another computer.
    await page.evaluate(() => {
      type Row = { id: string; companyId: string; kind: string; data: Record<string, unknown> };
      const h = (
        window as unknown as {
          __tally: {
            app: { companyId: string };
            store: { list(c: string, k: string): Row[] };
            sync: { status: { conflicts: unknown[] }; resolve(c: unknown, k: string): void };
          };
        }
      ).__tally;
      const ledgers = h.store.list(h.app.companyId, 'ledger');
      const cash = ledgers.find((l) => l.data.name === 'Cash')!;
      const pl = ledgers.find((l) => l.data.name === 'Profit & Loss A/c')!;
      const theirs = (r: Row, name: string) => ({
        id: r.id,
        company_id: r.companyId,
        kind: r.kind,
        data: { ...r.data, name },
        deleted: false,
        seq: 42,
        updated_at: new Date().toISOString(),
      });
      h.sync.status.conflicts = [theirs(cash, 'Cash (their version)'), theirs(pl, 'P&L (their version)')];
      // Any status change notifies the UI; resolving an unknown row is a harmless way to emit one.
      h.sync.resolve({ id: 'none', seq: 0 }, 'mine');
    });
    const box = page.getByTestId('t-conflicts');
    await expect(box).toBeVisible();
    await expect(page.getByTestId('t-conflict-row')).toHaveCount(2);
    await expect(page.getByTestId('t-conflict-row').first()).toContainText('changed on another computer');
    await expect(page.getByTestId('t-conflict-row').first()).toContainText('Ledger');
    // T on the first row takes their version; Alt+M keeps mine for the rest.
    await press(page, 't');
    await expect(page.getByTestId('t-conflict-row')).toHaveCount(1);
    await press(page, 'Alt+M');
    await expect(box).toBeHidden();
    const names = await page.evaluate(() => {
      const h = (
        window as unknown as {
          __tally: {
            app: { companyId: string };
            store: { list(c: string, k: string): { data: { name: string } }[] };
          };
        }
      ).__tally;
      return h.store
        .list(h.app.companyId, 'ledger')
        .map((l) => l.data.name)
        .sort();
    });
    expect(names).toEqual(['Cash (their version)', 'Profit & Loss A/c']);
  });

  test('load the sample company (Alt+S on Select Company, Gateway menu)', async ({ page }) => {
    await openTally(page);
    await press(page, 'F3');
    await expectScreen(page, 'company.select');
    await press(page, 'Alt+S');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
    await expect(page.locator('.t-gw-company.is-open')).toContainText(SAMPLE_COMPANY_NAME);
    const counts = await page.evaluate(() => {
      const h = (window as unknown as { __tally: Hook }).__tally;
      const id = h.app.companyId!;
      return { vouchers: h.store.list(id, 'voucher').length, ledgers: h.store.list(id, 'ledger').length };
    });
    expect(counts.vouchers).toBe(300);
    expect(counts.ledgers).toBeGreaterThanOrEqual(40);

    // From the Gateway's no-company menu (after Shut) a second copy gets a new name.
    await press(page, 'Ctrl+F3');
    await page.getByTestId('t-gateway-menu').getByText('Load Sample Company').click();
    await expect(page.locator('.t-gw-company.is-open')).toContainText(`${SAMPLE_COMPANY_NAME} (2)`);
  });

  test('load the 2-year sample (Alt+T on Select Company, Gateway menu)', async ({ page }) => {
    await openTally(page);
    await press(page, 'F3');
    await expectScreen(page, 'company.select');
    await press(page, 'Alt+T');
    await expect(page.getByTestId('t-gateway')).toBeVisible();
    await expect(page.locator('.t-gw-company.is-open')).toContainText('Sample Garments Pvt. Ltd. (2 Years)');
    const info = await page.evaluate(() => {
      type H = {
        app: { companyId: string | null };
        store: {
          get(id: string): { data: { booksFrom: string } } | undefined;
          list(id: string, kind: string): { data: { date: string } }[];
        };
      };
      const h = (window as unknown as { __tally: H }).__tally;
      const id = h.app.companyId!;
      const dates = h.store.list(id, 'voucher').map((v) => v.data.date);
      return { booksFrom: h.store.get(id)!.data.booksFrom, count: dates.length, first: dates.sort()[0] };
    });
    // Two whole financial years before the current one, ~500 vouchers a year.
    const now = new Date();
    const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    expect(info.booksFrom).toBe(`${fy - 2}-04-01`);
    expect(info.first).toBe(`${fy - 2}-04-01`);
    expect(info.count).toBeGreaterThan(1000);

    // From the Gateway's no-company menu a second copy gets a new name.
    await press(page, 'Ctrl+F3');
    await page.getByTestId('t-gateway-menu').getByText('Load 2-Year Sample').click();
    await expect(page.locator('.t-gw-company.is-open')).toContainText(
      'Sample Garments Pvt. Ltd. (2 Years) (2)',
    );
  });
});
