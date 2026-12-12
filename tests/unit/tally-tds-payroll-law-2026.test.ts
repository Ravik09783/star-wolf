/**
 * TDS / TCS and payroll statutory law as in force in December 2026, by voucher / wage-month date.
 *
 * Sources (checked 12-Dec-2026):
 *  · Income-tax Act 2025 (in force 1-Apr-2026): s.392 salary, s.393 TDS tables with payment codes
 *    (TallyHelp "TDS Nature of Payments as per Income Tax Act 2025"), s.394 TCS, s.395(4)
 *    certificates (Forms 131 / 133, incometaxindia.gov.in FAQs), s.397(2) no-PAN rate,
 *    s.398(3)(a) interest 1% / 1.5% for TDS and TCS alike.
 *  · Income-tax Rules 2026 (G.S.R. 198(E), 20-Mar-2026): Forms 138 / 140 / 144 / 143 replace
 *    24Q / 26Q / 27Q / 27EQ; Form 143 is due on the TDS dates (31st), not the 15th.
 *  · Finance Act 2026: TCS on liquor, scrap, coal/lignite/iron ore 1% → 2%, tendu leaves 5% → 2%,
 *    (timber / forest produce were cut 2.5% → 2% by the Finance Act 2025 from 1-Apr-2025); supply of
 *    manpower is "work" for contractors' TDS.
 *  · Finance (No. 2) Act 2024 / Finance Act 2025: FY 2024-25 → 2025-26 TDS rates and thresholds.
 *  · MoLE S.O. 5109(E), 17-Sep-2026: EPF / EPS / EDLI wage ceiling ₹25,000 from 17-Sep-2026
 *    (EPFO FAQ: September 2026 split 1–16 / 17–30).
 *  · Code on Social Security 2020 s.2(88) / Code on Wages 2019 s.2(y), in force 21-Nov-2025:
 *    the 50% wage rule.
 *  · New-regime slabs: Finance Act 2023 (FY 2023-24), Finance (No. 2) Act 2024 (FY 2024-25),
 *    Finance Act 2025 (FY 2025-26, kept for tax year 2026-27).
 */
import { describe, expect, it } from 'vitest';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks } from '@/lib/tally/engine/books';
import {
  codeWages,
  incomeTaxOn,
  newRegimeRules,
  pfCappedWages,
  pfCeilingOn,
  pfContribution,
  PF_DEFAULTS,
  salaryLaw,
  taxableSalary,
} from '@/lib/tally/engine/payroll-statutory';
import {
  certificateFormName,
  certificateTitle,
  computeTcs,
  computeTds,
  interestRates,
  interestSection,
  noPanSection,
  returnDueDate,
  returnFormName,
  statBook,
  statReturn,
  TCS_NATURE_SEEDS,
  tcsNatureOn,
  tcsSectionOn,
  TDS_NATURE_SEEDS,
  tdsNatureOn,
  tdsOnBase,
  tdsSectionOn,
} from '@/lib/tally/engine/tds';
import { newId } from '@/lib/tally/ids';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type { Ledger, TallyRecord, TcsNature, TdsNature, Voucher } from '@/lib/tally/types';

const tds = (name: string) => TDS_NATURE_SEEDS.find((n) => n.name === name)!;
const tcs = (name: string) => TCS_NATURE_SEEDS.find((n) => n.name === name)!;
/** A nature as stored by a company created before Dec 2026 (seeded with FY 2025-26 TCS rates). */
const oldScrap: TcsNature = { ...tcs('Scrap'), rate: 1 };

/* ================================================================== TDS / TCS */

describe('TDS rates and thresholds by voucher date (FY 2024-25 → 2026-27)', () => {
  it('194H commission: 5% and ₹15,000 to 30-Sep-2024, 2% from 1-Oct-2024, ₹20,000 from 1-Apr-2025', () => {
    const c = tds('Commission or Brokerage');
    const at = (d: string) => {
      const n = tdsNatureOn(c, d);
      return [n.rateOther, n.thresholdAnnual];
    };
    expect(at('2024-08-01')).toEqual([5, 15_000]);
    expect(at('2024-11-01')).toEqual([2, 15_000]);
    expect(at('2025-06-01')).toEqual([2, 20_000]);
    expect(at('2026-06-01')).toEqual([2, 20_000]);
  });
  it('194-I rent: ₹2,40,000 a year up to FY 2024-25, ₹50,000 a month from 1-Apr-2025', () => {
    const r = tds('Rent - Land, Building or Furniture');
    expect(tdsNatureOn(r, '2025-03-01')).toMatchObject({
      thresholdAnnual: 2_40_000,
      thresholdSingle: 0,
      thresholdPerMonth: false,
    });
    expect(tdsNatureOn(r, '2025-04-01')).toMatchObject({ thresholdSingle: 50_000, thresholdPerMonth: true });
  });
  it('194J ₹30,000 → ₹50,000; 194D 5% → 2%; 194-O 1% → 0.1% (1-Oct-2024); 194T only from 1-Apr-2025', () => {
    expect(tdsNatureOn(tds('Fees for Professional Services'), '2025-01-10').thresholdAnnual).toBe(30_000);
    expect(tdsNatureOn(tds('Fees for Professional Services'), '2026-01-10').thresholdAnnual).toBe(50_000);
    expect(tdsNatureOn(tds('Insurance Commission'), '2025-03-31')).toMatchObject({
      rateOther: 5,
      rateCompany: 10,
    });
    expect(tdsNatureOn(tds('Payment by E-commerce Operator'), '2024-09-30').rateOther).toBe(1);
    expect(tdsNatureOn(tds('Payment by E-commerce Operator'), '2024-10-01').rateOther).toBe(0.1);
    expect(tdsNatureOn(tds('Payments to Partners'), '2025-03-31').rateOther).toBe(0);
    expect(tdsNatureOn(tds('Payments to Partners'), '2025-04-01').rateOther).toBe(10);
  });
  it('a nature the user changed keeps his own rates on every date', () => {
    const mine: TdsNature = { ...tds('Commission or Brokerage'), rateOther: 3 };
    expect(tdsNatureOn(mine, '2024-08-01').rateOther).toBe(3);
  });
});

describe('TCS rates by date (Finance Act 2026, s.394(1))', () => {
  it('scrap 1% to 31-Mar-2026, 2% from 1-Apr-2026 — for old stored masters and new seeds alike', () => {
    expect(tcsNatureOn(oldScrap, '2026-03-31').rate).toBe(1);
    expect(tcsNatureOn(oldScrap, '2026-04-01').rate).toBe(2);
    expect(tcsNatureOn(tcs('Scrap'), '2025-12-01').rate).toBe(1);
    expect(tcsNatureOn(tcs('Scrap'), '2026-12-01').rate).toBe(2);
  });
  it('tendu leaves 5% (no PAN 10%) → 2% (no PAN 5%); timber 2.5% to 31-Mar-2025, 2% from 1-Apr-2025; liquor and minerals 1% → 2%', () => {
    expect(tcsNatureOn(tcs('Tendu Leaves'), '2026-01-01')).toMatchObject({ rate: 5, rateNoPan: 10 });
    expect(tcsNatureOn(tcs('Tendu Leaves'), '2026-05-01')).toMatchObject({ rate: 2, rateNoPan: 5 });
    expect(tcsNatureOn(tcs('Timber obtained under a Forest Lease'), '2025-03-31').rate).toBe(2.5);
    expect(tcsNatureOn(tcs('Timber obtained under a Forest Lease'), '2025-04-01').rate).toBe(2);
    expect(tcsNatureOn(tcs('Any other Forest Produce (not Timber or Tendu Leaves)'), '2024-10-01').rate).toBe(
      2.5,
    );
    expect(tcsNatureOn(tcs('Any other Forest Produce (not Timber or Tendu Leaves)'), '2025-10-01').rate).toBe(
      2,
    );
    expect(tcsNatureOn(tcs('Timber obtained under a Forest Lease'), '2026-06-01').rate).toBe(2);
    expect(tcsNatureOn(tcs('Alcoholic Liquor for Human Consumption'), '2026-06-01').rate).toBe(2);
    expect(tcsNatureOn(tcs('Minerals, being Coal or Lignite or Iron Ore'), '2026-02-01').rate).toBe(1);
    expect(tcsNatureOn(tcs('Sale of Motor Vehicle'), '2026-06-01')).toMatchObject({
      rate: 1,
      threshold: 10_00_000,
    });
  });
});

describe('Sections, payment codes and forms by date (Income-tax Act 2025 from 1-Apr-2026)', () => {
  it('contractors: 194C / 94C to 31-Mar-2026; s.393(1) Table Sl. 6(i), code 1023 individual/HUF, 1024 others', () => {
    const c = tds('Payment to Contractors');
    expect(tdsSectionOn(c, '2026-03-31', 'individual')).toEqual({ section: '194C', code: '94C' });
    expect(tdsSectionOn(c, '2026-04-01', 'individual')).toEqual({ section: '393(1) Sl. 6(i)', code: '1023' });
    expect(tdsSectionOn(c, '2026-04-01', 'firm')).toEqual({ section: '393(1) Sl. 6(i)', code: '1024' });
    expect(tdsSectionOn(c, '2026-04-01').code).toBe('1023/1024');
  });
  it('payment codes of the other natures (TallyHelp / Income-tax Rules 2026)', () => {
    const code = (name: string) => tdsSectionOn(tds(name), '2026-06-01', 'company').code;
    expect(code('Fees for Professional Services')).toBe('1027');
    expect(code('Fees for Technical Services')).toBe('1026');
    expect(code('Remuneration or Commission to Directors')).toBe('1028');
    expect(code('Commission or Brokerage')).toBe('1006');
    expect(code('Insurance Commission')).toBe('1005');
    expect(code('Rent - Plant and Machinery')).toBe('1008');
    expect(code('Rent - Land, Building or Furniture')).toBe('1009');
    expect(code('Interest other than Interest on Securities')).toBe('1022');
    expect(code('Purchase of Goods')).toBe('1031');
    expect(code('Dividend')).toBe('1029');
    expect(code('Payment by E-commerce Operator')).toBe('1035');
    expect(tdsSectionOn(tds('Payments to Partners'), '2026-06-01')).toEqual({
      section: '393(3) Sl. 7',
      code: '1067',
    });
    expect(tdsSectionOn(tds('Royalty - Non Resident'), '2026-06-01')).toEqual({
      section: '393(2) Sl. 17',
      code: '1057',
    });
    // A nature the user made with a 1961 code maps by that code.
    expect(tdsSectionOn({ name: 'Agents', section: '194H', code: '94H' }, '2026-06-01').code).toBe('1006');
  });
  it('TCS: 206C(1) / 6CE before, s.394(1) code 1073 after', () => {
    expect(tcsSectionOn(tcs('Scrap'), '2026-03-01')).toEqual({ section: '206C(1)', code: '6CE' });
    expect(tcsSectionOn(tcs('Scrap'), '2026-04-01')).toEqual({ section: '394(1)', code: '1073' });
  });
  it('forms: 26Q / 27Q / 27EQ / 16A / 27D up to Jan–Mar 2026; 140 / 144 / 143 / 131 / 133 from Apr–Jun 2026', () => {
    expect(['26Q', '27Q', '27EQ'].map((f) => returnFormName(f as '26Q', '2026-01-01'))).toEqual([
      'Form 26Q',
      'Form 27Q',
      'Form 27EQ',
    ]);
    expect(['26Q', '27Q', '27EQ'].map((f) => returnFormName(f as '26Q', '2026-04-01'))).toEqual([
      'Form 140',
      'Form 144',
      'Form 143',
    ]);
    expect([certificateFormName('TDS', '2026-01-01'), certificateFormName('TCS', '2026-01-01')]).toEqual([
      'Form 16A',
      'Form 27D',
    ]);
    expect([certificateFormName('TDS', '2026-07-01'), certificateFormName('TCS', '2026-07-01')]).toEqual([
      'Form 131',
      'Form 133',
    ]);
    expect(certificateTitle('TDS', '2026-07-01')).toContain('section 395(4) of the Income-tax Act, 2025');
    expect([noPanSection('TDS', '2026-03-31'), noPanSection('TCS', '2026-03-31')]).toEqual([
      '206AA',
      '206CC',
    ]);
    expect(noPanSection('TDS', '2026-04-01')).toBe('397(2)');
    expect([interestSection('TCS', '2026-01-01'), interestSection('TCS', '2026-05-01')]).toEqual([
      '206C(7)',
      '398(3)',
    ]);
  });
  it('statement due dates: TCS 15th up to Jan–Mar 2026 (27EQ), 31st from tax year 2026-27 (Form 143)', () => {
    expect(returnDueDate('TCS', '2025-05-10')).toBe('2025-07-15');
    expect(returnDueDate('TCS', '2026-02-10')).toBe('2026-05-15');
    expect(returnDueDate('TCS', '2026-05-10')).toBe('2026-07-31');
    expect(returnDueDate('TCS', '2027-02-10')).toBe('2027-05-31');
    expect(returnDueDate('TDS', '2026-11-10')).toBe('2027-01-31');
  });
  it('interest: TCS collected but not paid 1% a month to 31-Mar-2026 (206C(7)), 1.5% from 1-Apr-2026 (s.398(3))', () => {
    expect(interestRates('TCS', '2026-03-31')).toEqual({ lateDeduction: 1, latePayment: 1 });
    expect(interestRates('TCS', '2026-04-01')).toEqual({ lateDeduction: 1, latePayment: 1.5 });
    expect(interestRates('TDS', '2025-04-01')).toEqual({ lateDeduction: 1, latePayment: 1.5 });
  });
});

describe('TDS rate in force: non-residents and no PAN', () => {
  const party = (extra: Partial<Ledger>): Ledger => ({
    name: 'P',
    groupId: 'g',
    openingBalance: 0,
    billWise: false,
    inventoryAffected: false,
    costCentresApplicable: false,
    ...extra,
  });
  it('royalty to a non-resident: 20% + 4% cess = 20.8%', () => {
    const r = tdsOnBase(
      tds('Royalty - Non Resident'),
      party({ pan: 'AAACX1234Q', deducteeType: 'company-nr' }),
      '2026-06-01',
      1_00_000,
    );
    expect([r.rate, r.amount]).toEqual([20.8, 20_800]);
  });
  it('194Q without PAN: 5% (s.397(2) Table Sl. 8(ii)); 194C without PAN: 20%', () => {
    expect(tdsOnBase(tds('Purchase of Goods'), party({}), '2026-06-01', 1_00_000).rate).toBe(5);
    expect(
      tdsOnBase(tds('Payment to Contractors'), party({ deducteeType: 'firm' }), '2026-06-01', 1_00_000).rate,
    ).toBe(20);
  });
});

/* ------------------------------------------------------------ books replay */

async function setup() {
  const store = new TallyStore();
  await store.open('law2026', { db: memoryDb() });
  const company = defaultCompany({ name: 'Law 2026 Co', fyStart: '2024-04-01', state: 'Maharashtra' });
  company.features = { ...company.features, tds: true, tcs: true };
  company.tdsDetails = { tan: 'MUMT12345A', deductorType: 'others' };
  const records = seedCompany(company);
  store.putMany(records);
  const companyId = records[0]!.id;
  const put = (kind: 'tdsNature' | 'tcsNature', data: TdsNature | TcsNature) => {
    const id = newId();
    store.put({ id, companyId, kind, deleted: false, updatedAt: '', data } as TallyRecord<'tdsNature'>);
    return id;
  };
  const books0 = getBooks(store, companyId);
  const gid = (name: string) => books0.groupByName(name)!.id;
  const vt = (name: string) => [...books0.voucherTypes.values()].find((v) => v.data.name === name)!.id;
  const ledger = (name: string, group: string, extra: Partial<Ledger> = {}) => {
    const id = newId();
    store.put({
      id,
      companyId,
      kind: 'ledger',
      deleted: false,
      updatedAt: '',
      data: {
        name,
        groupId: gid(group),
        openingBalance: 0,
        billWise: false,
        inventoryAffected: false,
        costCentresApplicable: false,
        ...extra,
      },
    });
    return id;
  };
  let n = 0;
  const voucher = (type: string, date: string, entries: [string, number][], extra: Partial<Voucher> = {}) => {
    n++;
    store.put({
      id: newId(),
      companyId,
      kind: 'voucher',
      deleted: false,
      updatedAt: '',
      data: {
        voucherTypeId: vt(type),
        number: String(n),
        date,
        mode: 'double-entry',
        ledgerEntries: entries.map(([ledgerId, amount]) => ({ id: newId(), ledgerId, amount })),
        inventoryEntries: [],
        createdAt: `2026-01-01T00:00:${String(n).padStart(2, '0')}.000Z`,
        ...extra,
      },
    });
  };
  return { put, ledger, voucher, books: () => getBooks(store, companyId) };
}

describe('Books: the law of the voucher date', () => {
  it('TCS on scrap (master seeded before 2026-27): ₹1,000 in March 2026, ₹2,000 in April 2026; interest 1% vs 1.5%', async () => {
    const s = await setup();
    const scrap = s.put('tcsNature', { ...oldScrap, reserved: true });
    const buyer = s.ledger('Kabadi Traders', 'Sundry Debtors', {
      tcsApplicable: true,
      collecteeType: 'firm',
      pan: 'AAFFK1234M',
    });
    const sales = s.ledger('Scrap Sales', 'Sales Accounts', { tcsNatureId: scrap });
    const tcsLed = s.ledger('TCS on Scrap', 'Duties & Taxes', { taxType: 'tcs', tcsNatureId: scrap });
    const tcsOn = (date: string) =>
      computeTcs(s.books(), { partyId: buyer, natureId: scrap, value: 1_00_000, date })!.amount;
    expect([tcsOn('2026-03-20'), tcsOn('2026-04-10')]).toEqual([1_000, 2_000]);
    // Collected and never paid: 3 months (Apr, May, Jun) at 1.5% on 2,000 = 90; a year earlier 1% on 1,000 = 30.
    s.voucher('Sales', '2025-04-10', [
      [buyer, 1_01_000],
      [sales, -1_00_000],
      [tcsLed, -1_000],
    ]);
    s.voucher('Sales', '2026-04-10', [
      [buyer, 1_02_000],
      [sales, -1_00_000],
      [tcsLed, -2_000],
    ]);
    const late = (asOn: string, date: string) =>
      statBook(s.books(), 'TCS', asOn).deductions.find((d) => d.date === date)!.interest;
    expect(late('2026-06-20', '2026-04-10')).toBe(90);
    expect(late('2025-06-20', '2025-04-10')).toBe(30);
  });

  it('194H: ₹16,000 commission is above the ₹15,000 limit in FY 2024-25 (5% = ₹800), below ₹20,000 in FY 2025-26', async () => {
    const s = await setup();
    const c = s.put('tdsNature', { ...tds('Commission or Brokerage') });
    const agent = s.ledger('Sales Agent', 'Sundry Creditors', {
      tdsDeductible: true,
      deducteeType: 'individual',
      pan: 'ABCPA1234K',
      tdsNatureId: c,
    });
    const at = (date: string) =>
      computeTds(s.books(), { partyId: agent, natureId: c, amount: 16_000, date })!;
    expect([at('2024-08-10').amount, at('2024-08-10').rate]).toEqual([800, 5]);
    expect(at('2024-12-10').amount).toBe(320);
    expect(at('2025-08-10').amount).toBe(0);
  });

  it('Form 26Q (Q1 2025-26) shows 94C; Form 140 (Q1 2026-27) shows s.393(1) Sl. 6(i), code 1023', async () => {
    const s = await setup();
    const c = s.put('tdsNature', { ...tds('Payment to Contractors') });
    const work = s.ledger('Job Work', 'Direct Expenses', { tdsApplicable: true, tdsNatureId: c });
    const tdsLed = s.ledger('TDS on Contractors', 'Duties & Taxes', { taxType: 'tds', tdsNatureId: c });
    const party = s.ledger('Ravi Tailoring Works', 'Sundry Creditors', {
      tdsDeductible: true,
      deducteeType: 'individual',
      tdsNatureId: c,
      pan: 'ABCPR1234K',
    });
    for (const date of ['2025-05-10', '2026-05-10'])
      s.voucher('Journal', date, [
        [work, 50_000],
        [party, -49_500],
        [tdsLed, -500],
      ]);
    const row = (from: string, to: string) => statReturn(s.books(), '26Q', from, to, to).deductees[0]!;
    expect(row('2025-04-01', '2025-06-30')).toMatchObject({ section: '194C', sectionCode: '94C', tax: 500 });
    expect(row('2026-04-01', '2026-06-30')).toMatchObject({
      section: '393(1) Sl. 6(i)',
      sectionCode: '1023',
      tax: 500,
    });
  });
});

/* ================================================================== payroll */

describe('EPF wage ceiling ₹25,000 from 17-Sep-2026 (S.O. 5109(E))', () => {
  it('ceiling by date', () => {
    expect([pfCeilingOn('2026-09-16'), pfCeilingOn('2026-09-17'), pfCeilingOn('2026-12-01')]).toEqual([
      15000, 25000, 25000,
    ]);
    expect(PF_DEFAULTS.wageCeiling).toBe(25000);
  });
  it('capped wages: Aug 2026 ₹15,000; Oct 2026 ₹25,000; Sept 2026 split 16/30 at ₹15,000 + 14/30 at ₹25,000', () => {
    expect(pfCappedWages(30000, 25000, '2026-08-01')).toBe(15000);
    expect(pfCappedWages(30000, 15000, '2026-10-01')).toBe(25000);
    // ₹20,000: 10,666.67 capped 8,000 + 9,333.33 under 11,666.67 = 17,333.33 (EPFO FAQ example: 9,333.33).
    expect(pfCappedWages(20000, 25000, '2026-09-01')).toBe(17333.33);
    expect(pfCappedWages(30000, 25000, '2026-09-01')).toBe(19666.67);
    // A company ceiling that is not statutory is used as it is.
    expect(pfCappedWages(30000, 18000, '2026-10-01')).toBe(18000);
  });
  it('October 2026, wages ₹30,000: EE 3,000; EPS 8.33% of 25,000 = 2,082.50 → 2,083; ER EPF 917; EDLI 125; admin 125', () => {
    const r = pfContribution(30000, PF_DEFAULTS, { month: '2026-10-01' });
    expect([r.epfWages, r.epsWages, r.edliWages, r.ee, r.eps, r.erEpf, r.edli, r.admin]).toEqual([
      25000, 25000, 25000, 3000, 2083, 917, 125, 125,
    ]);
  });
  it('September 2026, wages ₹20,000: PF wages 17,333; EE 2,080; EPS 1,444; ER EPF 636; EDLI 87', () => {
    const r = pfContribution(20000, PF_DEFAULTS, { month: '2026-09-01' });
    expect([r.epfWages, r.ee, r.eps, r.erEpf, r.edli]).toEqual([17333, 2080, 1444, 636, 87]);
  });
});

describe('Labour Codes 50% wage rule (Code on Social Security s.2(88), from 21-Nov-2025)', () => {
  it('Basic + DA ₹10,000 of ₹30,000 gross → wages ₹15,000 from Dec 2025; Oct 2025 unchanged; Nov 2025 10/30 of the add-back', () => {
    expect(codeWages(10000, 30000, '2025-12-01')).toBe(15000);
    expect(codeWages(10000, 30000, '2025-10-01')).toBe(10000);
    expect(codeWages(10000, 30000, '2025-11-01')).toBe(11666.67);
  });
  it('Basic + DA already half or more of the gross: no add-back', () => {
    expect(codeWages(20000, 30000, '2026-05-01')).toBe(20000);
  });
});

describe('Salary income tax by financial year (new regime)', () => {
  it('FY 2024-25: slabs 3/7/10/12/15 lakh, rebate up to ₹7 lakh with marginal relief', () => {
    expect(incomeTaxOn(700000, 'new', 0, '2024-04-01').total).toBe(0);
    // 20,000 + 1,000 = 21,000 limited to the 10,000 above ₹7 lakh, + 4% cess = 10,400.
    expect(incomeTaxOn(710000, 'new', 0, '2024-04-01')).toMatchObject({
      tax: 21000,
      rebate: 11000,
      total: 10400,
    });
    // ₹15 lakh: 20,000 + 30,000 + 30,000 + 60,000 = 1,40,000 + cess 5,600.
    expect(incomeTaxOn(1500000, 'new', 0, '2025-01-15').total).toBe(145600);
  });
  it('FY 2023-24: slabs 3/6/9/12/15 lakh; ₹9 lakh → 45,000 + cess 1,800; standard deduction ₹50,000', () => {
    expect(incomeTaxOn(900000, 'new', 0, '2023-04-01').total).toBe(46800);
    expect(taxableSalary({ gross: 1000000, regime: 'new', fy: '2023-04-01' }).standardDeduction).toBe(50000);
    expect(taxableSalary({ gross: 1000000, regime: 'new', fy: '2024-04-01' }).standardDeduction).toBe(75000);
  });
  it('FY 2025-26 and tax year 2026-27 (unchanged by the Finance Act 2026): ₹12 lakh rebate', () => {
    expect(incomeTaxOn(1200000, 'new', 0, '2026-04-01').total).toBe(0);
    expect(incomeTaxOn(710000, 'new', 0, '2025-04-01').total).toBe(0);
    expect(newRegimeRules('2026-12-12')).toMatchObject({ standardDeduction: 75000, rebateLimit: 1200000 });
  });
  it('names: s.192 / Form 24Q / Form 16 up to FY 2025-26; s.392 / Form 138 / Form 130 from tax year 2026-27', () => {
    expect(salaryLaw('2025-04-01')).toMatchObject({
      section: '192',
      statement: 'Form 24Q',
      certificate: 'Form 16',
    });
    expect(salaryLaw('2026-04-01')).toMatchObject({
      section: '392',
      statement: 'Form 138',
      certificate: 'Form 130',
    });
  });
});
