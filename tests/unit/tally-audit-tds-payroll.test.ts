/**
 * Audit (Dec 2026) of the TDS / TCS and payroll law-by-date change: pins the spots the audit
 * found or checked by hand. Sources as in tally-tds-payroll-law-2026.test.ts.
 */
import { describe, expect, it } from 'vitest';
import '@/components/tally/screens/tds'; // registers the TDS / TCS Stat Payment providers
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { getBooks, type Books } from '@/lib/tally/engine/books';
import { getPayroll, payrollLedgerEntries } from '@/lib/tally/engine/payroll';
import { payrollStatutoryAutoFill, pfMonthly } from '@/lib/tally/engine/payroll-statutory';
import { statTax } from '@/lib/tally/engine/stat-payment';
import { natureLabel, TCS_NATURE_SEEDS, TDS_NATURE_SEEDS } from '@/lib/tally/engine/tds';
import { newId } from '@/lib/tally/ids';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type { KindData, Ledger, PayHead, TallyRecord, Voucher } from '@/lib/tally/types';

/** Books with just the natures (natureLabel / natureSection read nothing else). */
function booksWith(): Books {
  const tds = TDS_NATURE_SEEDS.find((n) => n.name === 'Payment to Contractors')!;
  const tcs = TCS_NATURE_SEEDS.find((n) => n.name === 'Scrap')!;
  return {
    tdsNatures: new Map([
      ['c', { id: 'c', data: tds }],
      ['u', { id: 'u', data: { ...tds, name: 'Site Work', section: '393(1) Sl. 6(i)', code: '1024' } }],
    ]),
    tcsNatures: new Map([['s', { id: 's', data: tcs }]]),
    ledgers: new Map(),
  } as unknown as Books;
}

/** A company with one contractor and a TDS journal in May 2026 (FY 2026-27). */
async function tdsSetup() {
  const store = new TallyStore();
  await store.open('audit-tds', { db: memoryDb() });
  const company = defaultCompany({ name: 'Audit TDS Co', fyStart: '2026-04-01', state: 'Maharashtra' });
  company.features = { ...company.features, tds: true };
  company.tdsDetails = { tan: 'MUMT12345A', deductorType: 'others' };
  const records = seedCompany(company);
  store.putMany(records);
  const companyId = records[0]!.id;
  const put = <K extends keyof KindData>(kind: K, data: KindData[K]) => {
    const id = newId();
    store.put({ id, companyId, kind, deleted: false, updatedAt: '', data } as TallyRecord<K>);
    return id;
  };
  const books0 = getBooks(store, companyId);
  const gid = (name: string) => books0.groupByName(name)!.id;
  const ledger = (name: string, group: string, extra: Partial<Ledger> = {}) =>
    put('ledger', {
      name,
      groupId: gid(group),
      openingBalance: 0,
      billWise: false,
      inventoryAffected: false,
      costCentresApplicable: false,
      ...extra,
    });
  const c = put('tdsNature', { ...TDS_NATURE_SEEDS.find((n) => n.name === 'Payment to Contractors')! });
  const work = ledger('Job Work', 'Direct Expenses', { tdsApplicable: true, tdsNatureId: c });
  const tdsLed = ledger('TDS on Contractors', 'Duties & Taxes', { taxType: 'tds', tdsNatureId: c });
  const party = ledger('Ravi Tailoring Works', 'Sundry Creditors', {
    tdsDeductible: true,
    deducteeType: 'individual',
    tdsNatureId: c,
    pan: 'ABCPR1234K',
  });
  put('voucher', {
    voucherTypeId: [...books0.voucherTypes.values()].find((v) => v.data.name === 'Journal')!.id,
    number: '1',
    date: '2026-05-10',
    mode: 'double-entry',
    ledgerEntries: [
      { id: newId(), ledgerId: work, amount: 50_000 },
      { id: newId(), ledgerId: party, amount: -49_500 },
      { id: newId(), ledgerId: tdsLed, amount: -500 },
    ],
    inventoryEntries: [],
  } as Voucher);
  return { companyId, books: () => getBooks(store, companyId) };
}

/** Payroll with PF on Basic: Dev has HRA *below* the PF line; Esha earns ₹30,000 Basic. */
async function payrollSetup() {
  const store = new TallyStore();
  await store.open('audit-pay', { db: memoryDb() });
  const company = defaultCompany({ name: 'Audit Payroll', fyStart: '2026-04-01', state: 'Maharashtra' });
  company.features.payroll = true;
  company.features.payrollStatutory = true;
  company.payrollStatutory = { pf: { establishmentCode: 'MHBAN0012345000' } };
  const records = seedCompany(company);
  store.putMany(records);
  const companyId = records[0]!.id;
  const books0 = getBooks(store, companyId);
  const gid = (name: string) => books0.groupByName(name)!.id;
  const put = <K extends keyof KindData>(kind: K, data: KindData[K]) => {
    const id = newId();
    store.put({ id, companyId, kind, deleted: false, updatedAt: '', data } as TallyRecord<K>);
    return id;
  };
  const ledger = (name: string, group: string) =>
    put('ledger', {
      name,
      groupId: gid(group),
      openingBalance: 0,
      billWise: false,
      inventoryAffected: false,
      costCentresApplicable: false,
    });
  const salaryPayable = ledger('Salary Payable', 'Current Liabilities');
  const head = (name: string, payHeadType: string, group: string, extra: Partial<PayHead>) =>
    put('payHead', { name, payHeadType, ledgerId: ledger(name, group), groupId: gid(group), ...extra });
  const flat: Partial<PayHead> = { calculation: 'flat-rate', calculationPeriod: 'months' };
  const basic = head('Basic Pay', 'Earnings for Employees', 'Indirect Expenses', flat);
  const hra = head('HRA', 'Earnings for Employees', 'Indirect Expenses', flat);
  const pfEe = head('Employee PF', "Employees' Statutory Deductions", 'Current Liabilities', {
    calculation: 'computed',
    computeOn: 'specified',
    computeAdd: [basic],
    statutoryType: 'pf-ee',
  });
  const employee = (name: string, uan: string, lines: { payHeadId: string; rate: number }[]) =>
    put('employee', {
      name,
      groupId: null,
      joinedOn: '2026-04-01',
      gender: 'male',
      uan,
      salary: [{ effectiveFrom: '2026-04-01', lines }],
    });
  const dev = employee('Dev', '100200300410', [
    { payHeadId: basic, rate: 10000 },
    { payHeadId: pfEe, rate: 0 },
    { payHeadId: hra, rate: 20000 },
  ]);
  const esha = employee('Esha', '100200300411', [
    { payHeadId: basic, rate: 30000 },
    { payHeadId: pfEe, rate: 0 },
  ]);
  const vt = [...books0.voucherTypes.values()].find((t) => t.data.base === 'Payroll')!.id;
  /** Auto fill a month and save it as a Payroll voucher. */
  const run = (from: string, to: string) => {
    const pay = getPayroll(store, companyId);
    const filled = payrollStatutoryAutoFill(pay, getBooks(store, companyId), { from, to });
    const { entries, error } = payrollLedgerEntries(pay, filled.employees, salaryPayable, newId);
    expect(error).toBeNull();
    put('voucher', {
      voucherTypeId: vt,
      number: from,
      date: to,
      mode: 'double-entry',
      partyLedgerId: salaryPayable,
      ledgerEntries: entries,
      inventoryEntries: [],
      payroll: filled,
    } as Voucher);
    return filled;
  };
  return {
    run,
    dev,
    esha,
    pfEe,
    books: () => getBooks(store, companyId),
    pay: () => getPayroll(store, companyId),
  };
}

describe('audit: nature labels on the TDS / TCS report screens follow the period', () => {
  const books = booksWith();
  it('"Payment to Contractors (194C)" up to 31-Mar-2026, "(393(1) Sl. 6(i))" from 1-Apr-2026; stored section when no date', () => {
    expect(natureLabel(books, 'TDS', 'c')).toBe('Payment to Contractors (194C)');
    expect(natureLabel(books, 'TDS', 'c', '2026-03-31')).toBe('Payment to Contractors (194C)');
    expect(natureLabel(books, 'TDS', 'c', '2026-04-01')).toBe('Payment to Contractors (393(1) Sl. 6(i))');
    expect(natureLabel(books, 'TCS', 's', '2026-01-01')).toBe('Scrap (206C(1))');
    expect(natureLabel(books, 'TCS', 's', '2026-06-30')).toBe('Scrap (394(1))');
  });
  it('a nature the user made under the 2025 Act keeps its section; unknown ids give ""', () => {
    expect(natureLabel(books, 'TDS', 'u', '2025-06-01')).toBe('Site Work (393(1) Sl. 6(i))');
    expect(natureLabel(books, 'TDS', 'x', '2026-06-01')).toBe('');
    expect(natureLabel(books, 'TDS', null)).toBe('');
  });
  it('Stat Payment "Section" list (TDS provider) names the section in force on the payment date', async () => {
    const s = await tdsSetup();
    const provider = statTax('TDS')!;
    const labels = (date?: string) => provider.options!(s.books(), s.companyId, date).map((o) => o.label);
    expect(labels()).toEqual(['194C - Payment to Contractors']);
    expect(labels('2026-06-07')).toEqual(['393(1) Sl. 6(i) - Payment to Contractors']);
  });
});

describe('audit: PF wages by wage month (Labour Codes 50% rule, ₹25,000 ceiling from 17-Sep-2026)', () => {
  it('the 50% test is on the whole gross even when an earning head sits below the PF line', async () => {
    const s = await payrollSetup();
    const filled = s.run('2026-10-01', '2026-10-31');
    const pf = filled.employees
      .find((e) => e.employeeId === s.dev)!
      .lines.find((l) => l.payHeadId === s.pfEe)!;
    // Basic 10,000 of a 30,000 gross → wages 15,000 (half the gross) → 12% = 1,800, not 1,200 on Basic alone.
    expect(pf.amount).toBe(1800);
  });
  it('PF Monthly Statement over Aug–Oct 2026 caps each wage month at its own ceiling', async () => {
    const s = await payrollSetup();
    s.run('2026-08-01', '2026-08-31');
    s.run('2026-09-01', '2026-09-30');
    s.run('2026-10-01', '2026-10-31');
    const st = pfMonthly(s.pay(), s.books(), '2026-08-01', '2026-10-31');
    const row = (id: string) => st.rows.find((r) => r.employeeId === id)!;
    // Esha ₹30,000: 15,000 + (8,000 + 11,666.67) + 25,000 = 59,666.67 → 59,667; EE 1,800 + 2,360 + 3,000.
    expect([row(s.esha).epfWages, row(s.esha).ee]).toEqual([59667, 7160]);
    // Dev: wages 15,000 every month (half of 30,000), under both ceilings.
    expect(row(s.dev).epfWages).toBe(45000);
  });
});
