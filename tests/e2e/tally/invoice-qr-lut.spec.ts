/**
 * Invoice UPI payment QR and export under LUT / bond (lib/tally/upi.ts, lib/tally/engine/lut.ts):
 *   · Company Alteration: UPI ID (validated) + payee, LUT / Bond No. with its validity
 *   · print preview of a sales invoice: QR (SVG) for upi://pay…&am=<total> and "Scan to pay Rs. …"
 *   · Sales to an overseas party while the LUT is valid: no GST rows, IGST 0, LUT endorsement
 *   · Ctrl+I Party Details → Export Type "With payment of IGST": IGST charged and endorsed
 *   · a LUT chosen on an invoice dated outside its validity warns
 *
 *   TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts invoice-qr-lut.spec
 */
import { expect, test, type Page } from '@playwright/test';
import {
  expectScreen,
  expectTitle,
  listPopup,
  message,
  openTally,
  press,
  seedSample,
  typeText,
} from './support';

test.describe.configure({ timeout: 120_000 });

type Rec = { id: string; kind: string; companyId: string; data: Record<string, unknown> };
type Hook = {
  store: {
    get(id: string): Rec | undefined;
    list(companyId: string, kind: string): Rec[];
    put(r: unknown): unknown;
  };
  nav: { push(screen: string, params?: unknown): void; home(): void };
};

const LUT_NO = 'AD2703260012345';

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    if (
      /favicon|Failed to load resource|Download the React DevTools|\[HMR\]|\[Fast Refresh\]/i.test(m.text())
    )
      return;
    errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

const focused = (page: Page, testId: string) => expect(page.getByTestId(testId)).toBeFocused();

async function pick(page: Page, testId: string, typed: string, full: string) {
  await focused(page, testId);
  await typeText(page, typed);
  await expect(listPopup(page)).toContainText(full);
  await press(page, 'Enter');
  await expect(page.getByTestId(testId)).toHaveValue(full);
}

/** Merge fields into the company record. */
async function patchCompany(page: Page, companyId: string, patch: Record<string, unknown>) {
  await page.evaluate(
    ([cid, p]) => {
      const t = (window as unknown as { __tally: Hook }).__tally;
      const c = t.store.get(cid)!;
      t.store.put({ ...c, data: { ...c.data, ...p } });
    },
    [companyId, patch] as const,
  );
}

/** An overseas buyer (USA, registration Overseas) under Sundry Debtors, not bill-wise. */
async function addOverseasParty(page: Page, companyId: string) {
  await page.evaluate((cid) => {
    const t = (window as unknown as { __tally: Hook }).__tally;
    const group = t.store.list(cid, 'group').find((g) => g.data.name === 'Sundry Debtors')!;
    t.store.put({
      id: crypto.randomUUID(),
      companyId: cid,
      kind: 'ledger',
      deleted: false,
      updatedAt: '',
      data: {
        name: 'Global Apparel Inc',
        groupId: group.id,
        openingBalance: 0,
        billWise: false,
        inventoryAffected: false,
        costCentresApplicable: false,
        country: 'United States of America',
        gstRegistrationType: 'overseas',
        address: '12 Fashion Ave\nNew York',
      },
    });
  }, companyId);
}

async function sales(page: Page, companyId: string): Promise<Rec[]> {
  return page.evaluate((cid) => {
    const t = (window as unknown as { __tally: Hook }).__tally;
    const vt = t.store.list(cid, 'voucherType').find((v) => v.data.name === 'Sales')!;
    return t.store.list(cid, 'voucher').filter((v) => v.data.voucherTypeId === vt.id);
  }, companyId);
}

async function printVoucher(page: Page, voucherId: string) {
  await page.evaluate((id) => {
    (window as unknown as { __tally: Hook }).__tally.nav.push('voucher.entry', { voucherId: id });
  }, voucherId);
  await expectScreen(page, 'voucher.entry');
  await press(page, 'Ctrl+P');
  await expect(page.getByTestId('t-print-doc')).toBeVisible();
}

/** Sales (F8) of 10 m Cotton Poplin Fabric @ 300 to the party; stops at the End of List of items. */
async function salesItems(page: Page, partyTyped: string, party: string, beforeItems?: () => Promise<void>) {
  await press(page, 'v');
  await expect(page.getByTestId('t-vch')).toBeVisible();
  await press(page, 'F8');
  await expect(page.getByTestId('t-vch-type')).toHaveText('Sales');
  await expectTitle(page, 'Accounting Voucher Creation');
  const no = ((await page.getByTestId('t-vch-number').textContent()) ?? '').trim();
  await pick(page, 't-vch-party', partyTyped, party);
  await focused(page, 't-vch-item-ledger');
  if (beforeItems) await beforeItems();
  await focused(page, 't-vch-item-ledger');
  await press(page, 'Enter');
  await pick(page, 't-vch-item-0', 'Cotton Pop', 'Cotton Poplin Fabric');
  await press(page, 'Enter'); // godown
  await typeText(page, '10');
  await press(page, 'Enter');
  await typeText(page, '300');
  await press(page, 'Enter');
  await expect(page.getByTestId('t-vch-item-amount-0')).toHaveValue('3,000.00');
  await press(page, 'Enter');
  await focused(page, 't-vch-item-1');
  await press(page, 'Enter'); // ♦ End of List → GST rows (if any)
  return no;
}

test('UPI ID in Company Alteration → QR with the amount on the printed sales invoice', async ({ page }) => {
  const errors = trackErrors(page);
  await openTally(page);
  const { companyId } = await seedSample(page);

  await press(page, 'Alt+K');
  await press(page, 'a');
  await expectScreen(page, 'company.alter');
  // A UPI ID without a handle is refused.
  await page.getByTestId('t-company-upi').fill('starwolf');
  await press(page, 'Ctrl+A');
  await expect(message(page)).toContainText('name@bank');
  await expectScreen(page, 'company.alter');
  await page.getByTestId('t-company-upi').fill('starwolf.garments@okhdfcbank');
  await expect(page.getByTestId('t-company-upi-payee')).toBeVisible();
  await page.getByTestId('t-company-upi-payee').fill('Star Wolf Garments');
  // LUT / Bond No.: its validity defaults to the current financial year.
  await page.getByTestId('t-company-lut-no').fill(LUT_NO.toLowerCase());
  await expect(page.getByTestId('t-company-lut-from')).toHaveValue(/^1-Apr-\d\d$/);
  await expect(page.getByTestId('t-company-lut-to')).toHaveValue(/^31-Mar-\d\d$/);
  await press(page, 'Ctrl+A');
  await expect(page.getByTestId('t-gateway')).toBeVisible();
  const company = await page.evaluate(
    (cid) => (window as unknown as { __tally: Hook }).__tally.store.get(cid)!.data,
    companyId,
  );
  expect(company.upi).toEqual({ vpa: 'starwolf.garments@okhdfcbank', payee: 'Star Wolf Garments' });
  expect(company.lut).toMatchObject({ number: LUT_NO });
  expect(String((company.lut as { from: string }).from)).toMatch(/-04-01$/);

  // A domestic sales invoice of the sample books.
  const list = await sales(page, companyId);
  const v = list.find((x) => (x.data.ledgerEntries as unknown[]).length > 1 && !x.data.isCancelled)!;
  await printVoucher(page, v.id);
  const total = ((await page.getByTestId('t-print-total').textContent()) ?? '').replace(/^\D+/, '').trim();
  const qr = page.getByTestId('t-print-upi-qr');
  await expect(qr).toBeVisible();
  await expect(page.getByTestId('t-print-upi-text')).toHaveText(`Scan to pay Rs. ${total} via any UPI app`);
  const uri = (await qr.getAttribute('data-uri')) ?? '';
  expect(uri).toContain('upi://pay?pa=starwolf.garments@okhdfcbank&pn=Star%20Wolf%20Garments');
  expect(uri).toContain(`&am=${total.replace(/,/g, '')}&cu=INR&tn=`);
  expect(await qr.locator('path').getAttribute('d')).toMatch(/^M4 4h7v1h-7z/);
  await expect(page.getByTestId('t-print-lut')).toHaveCount(0); // a domestic sale is not endorsed
  await press(page, 'Esc');
  await expect(page.getByTestId('t-print-preview')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Export under LUT: no IGST and the LUT line on print; with payment of IGST charges it', async ({
  page,
}) => {
  const errors = trackErrors(page);
  await openTally(page);
  const { companyId } = await seedSample(page);
  const fy = await page.evaluate(
    (cid) => String((window as unknown as { __tally: Hook }).__tally.store.get(cid)!.data.fyStart),
    companyId,
  );
  const fyEnd = `${Number(fy.slice(0, 4)) + 1}-03-31`;
  await patchCompany(page, companyId, {
    lut: { number: LUT_NO, date: fy, from: fy, to: fyEnd },
    upi: { vpa: 'starwolf@okhdfcbank' },
  });
  await addOverseasParty(page, companyId);

  // 1. Under the company's LUT: Party Details shows it, no GST rows come.
  const no1 = await salesItems(page, 'Global App', 'Global Apparel Inc', async () => {
    await press(page, 'Ctrl+I');
    await expect(page.getByTestId('t-party-details')).toBeVisible();
    await expect(page.getByTestId('t-pd-export')).toHaveValue('Under LUT / Bond');
    await expect(page.getByTestId('t-pd-lut-warn')).toHaveCount(0);
    await press(page, 'Esc');
    await expect(page.getByTestId('t-party-details')).toHaveCount(0);
  });
  await focused(page, 't-vch-ledger-inv-0');
  await expect(page.getByTestId('t-vch-ledger-inv-0')).toHaveValue('');
  await expect(page.getByTestId('t-vch-total')).toHaveText('3,000.00');
  await press(page, 'Enter'); // End of List of ledgers → narration
  await press(page, 'Ctrl+A');
  await expect(message(page)).toContainText(`Sales No. ${no1} saved`);
  let list = await sales(page, companyId);
  const v1 = list.find((v) => v.data.number === no1)!;
  const igstLedger = await page.evaluate(
    (cid) =>
      (window as unknown as { __tally: Hook }).__tally.store
        .list(cid, 'ledger')
        .find((l) => l.data.name === 'Output IGST')!.id,
    companyId,
  );
  const entries1 = v1.data.ledgerEntries as { ledgerId: string; amount: number }[];
  expect(entries1.some((e) => e.ledgerId === igstLedger)).toBe(false);
  await printVoucher(page, v1.id);
  await expect(page.getByTestId('t-print-lut')).toContainText(
    `SUPPLY MEANT FOR EXPORT UNDER LUT NO. ${LUT_NO} DATED 1-Apr-${fy.slice(0, 4)} WITHOUT PAYMENT OF INTEGRATED TAX`,
  );
  await expect(page.getByTestId('t-print-doc')).not.toContainText('Integrated Tax');
  await expect(page.getByTestId('t-print-total')).toContainText('3,000.00');
  await expect(page.getByTestId('t-print-upi')).toHaveCount(0); // no UPI QR on exports
  await press(page, 'Esc');
  await expect(page.getByTestId('t-print-preview')).toHaveCount(0);
  await page.evaluate(() => (window as unknown as { __tally: Hook }).__tally.nav.home());
  await expect(page.getByTestId('t-gateway')).toBeVisible();

  // 2. Ctrl+I → Export Type "With payment of IGST": IGST 5 % comes by itself.
  const no2 = await salesItems(page, 'Global App', 'Global Apparel Inc', async () => {
    await press(page, 'Ctrl+I');
    await expect(page.getByTestId('t-party-details')).toBeVisible();
    await page.getByTestId('t-pd-export').click();
    await page.mouse.move(0, 0); // keep the pointer off the item list that opens later
    await typeText(page, 'With');
    await press(page, 'Enter');
    await expect(page.getByTestId('t-pd-export')).toHaveValue('With payment of IGST');
    await expect(page.getByTestId('t-pd-pos')).toHaveValue('Other Countries');
    await press(page, 'Ctrl+A');
    await expect(page.getByTestId('t-party-details')).toHaveCount(0);
  });
  await focused(page, 't-vch-ledger-inv-0');
  await expect(page.getByTestId('t-vch-ledger-inv-0')).toHaveValue('Output IGST');
  await expect(page.getByTestId('t-vch-amount-inv-0')).toHaveValue('150.00');
  await expect(page.getByTestId('t-vch-total')).toHaveText('3,150.00');
  await press(page, 'Ctrl+A');
  await expect(message(page)).toContainText(`Sales No. ${no2} saved`);
  list = await sales(page, companyId);
  const v2 = list.find((v) => v.data.number === no2)!;
  expect(v2.data.party).toMatchObject({ exportType: 'igst', placeOfSupply: 'Other Countries' });
  expect(
    (v2.data.ledgerEntries as { ledgerId: string; amount: number }[]).find((e) => e.ledgerId === igstLedger)
      ?.amount,
  ).toBe(-150);
  await printVoucher(page, v2.id);
  await expect(page.getByTestId('t-print-lut')).toHaveText(
    'SUPPLY MEANT FOR EXPORT ON PAYMENT OF INTEGRATED TAX',
  );
  await expect(page.getByTestId('t-print-doc')).toContainText('Integrated Tax');
  await press(page, 'Esc');
  expect(errors).toEqual([]);
});

test('LUT chosen on an invoice dated outside its validity warns', async ({ page }) => {
  const errors = trackErrors(page);
  await openTally(page);
  const { companyId } = await seedSample(page);
  await patchCompany(page, companyId, { lut: { number: LUT_NO, from: '2020-04-01', to: '2021-03-31' } });
  await addOverseasParty(page, companyId);
  await press(page, 'v');
  await press(page, 'F8');
  await expect(page.getByTestId('t-vch-type')).toHaveText('Sales');
  await pick(page, 't-vch-party', 'Global App', 'Global Apparel Inc');
  await press(page, 'Ctrl+I');
  await expect(page.getByTestId('t-party-details')).toBeVisible();
  await expect(page.getByTestId('t-pd-export')).toHaveValue(''); // LUT expired: not applied by itself
  await page.getByTestId('t-pd-export').click();
  await typeText(page, 'Under');
  await press(page, 'Enter');
  await expect(page.getByTestId('t-pd-export')).toHaveValue('Under LUT / Bond');
  await expect(page.getByTestId('t-pd-lut-warn')).toContainText('outside the LUT / Bond validity');
  await expect(message(page)).toContainText('outside the LUT / Bond validity');
  expect(errors).toEqual([]);
});
