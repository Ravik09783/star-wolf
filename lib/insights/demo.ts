/**
 * Demo data for the owner pages (no Supabase keys, `?demo=1`, the e2e harness, unit tests): the Tally
 * two-year sample company + realistic, clearly labelled "Demo data" history, people and events.
 *
 *   · Every record gets a history: masters made at the books' start, entries saved on their date during
 *     office hours (India time) by Ramesh Kumar (accountant) or Priya Shah (assistant).
 *   · PLANTED cases make every red-flag rule fire at least once in the current financial year
 *     (a deleted bill, a bill changed after it was paid, a big cash payment, a supplier's bank account
 *     changed before a payment, an edit burst, night entries, …) so the owner can see what each looks like.
 *   · Events: sign-ins and sign-outs, prints, exports, WhatsApp shares, backups, sync conflicts, a security
 *     change, and device heartbeats (one laptop still holding unsaved entries).
 *
 * Deterministic for a given day: seeded random numbers, and every id is rewritten to a fixed id, so links
 * stay valid across requests and server restarts.
 */
import { addDays, round2 } from '@/lib/tally/format';
import { newId } from '@/lib/tally/ids';
import { createMultiYearSample } from '@/lib/tally/sample';
import type {
  BillAllocation,
  Company,
  EditLog,
  InventoryEntry,
  Kind,
  Ledger,
  LedgerEntry,
  StockItem,
  TallyRecord,
  Voucher,
  VoucherBase,
  VoucherType,
} from '@/lib/tally/types';
import { figures } from './analytics/core';
import { buildDataset, personFrom } from './dataset';
import { istToday } from './format';
import { fyStartOf, monthEnd, monthStart, shiftMonths } from './periods';
import type {
  CloudRow,
  Dataset,
  EventRow,
  FlagReview,
  HistoryOp,
  HistoryRow,
  InsightsSettings,
  Person,
} from './types';

type Data = Record<string, unknown>;

export const DEMO_RAMESH = 'a1111111-0000-4000-8000-000000000001';
export const DEMO_PRIYA = 'a1111111-0000-4000-8000-000000000002';
export const DEMO_OWNER = 'a1111111-0000-4000-8000-000000000003';

export const DEMO_PEOPLE: Person[] = [
  personFrom({ id: DEMO_RAMESH, full_name: 'Ramesh Kumar', email: 'ramesh@demo.example', role: 'staff' }),
  personFrom({ id: DEMO_PRIYA, full_name: 'Priya Shah', email: 'priya@demo.example', role: 'staff' }),
  personFrom({ id: DEMO_OWNER, full_name: 'Owner (you)', email: 'owner@demo.example', role: 'admin' }),
];

export const DEMO_LABEL = 'Demo data';

interface DemoBase {
  rows: CloudRow[];
  history: HistoryRow[];
  events: EventRow[];
  now: string;
}

let cache: { key: string; base: DemoBase } | null = null;

export interface DemoOptions {
  companyId?: string | null;
  now?: string | Date;
  settings?: Partial<InsightsSettings>;
  reviews?: FlagReview[];
}

/** The demo Dataset (built once per India day and cached). */
export function demoDataset(opts: DemoOptions = {}): Dataset {
  const now = opts.now ? new Date(opts.now) : new Date();
  const today = istToday(now);
  if (!cache || cache.key !== today) cache = { key: today, base: buildDemo(today, now.toISOString()) };
  const base = cache.base;
  const ds = buildDataset({
    source: 'demo',
    rows: base.rows,
    companyId: opts.companyId,
    history: base.history,
    historyFrom: null,
    events: base.events,
    people: DEMO_PEOPLE,
    reviews: opts.reviews,
    settings: opts.settings,
    now: now.toISOString() < base.now ? base.now : now.toISOString(),
  });
  if (!opts.settings?.targets) ds.settings = { ...ds.settings, targets: demoTargets(ds) };
  return ds;
}

/** Monthly targets for the demo: the last three months' average, plus 10%, rounded to ₹50,000. */
function demoTargets(ds: Dataset): { sales: number; collections: number } {
  const m0 = monthStart(ds.today);
  let sales = 0;
  for (let i = 1; i <= 3; i++) {
    const from = shiftMonths(m0, -i);
    sales += figures(ds, from, monthEnd(from)).sales;
  }
  const round = (n: number) => Math.max(50000, Math.round((n * 1.1) / 50000) * 50000);
  const avg = sales / 3;
  return { sales: round(avg), collections: round(avg * 0.95) };
}

/* ------------------------------------------------------------------ build --- */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** ISO timestamp of a date + "HH:MM" India time. */
function at(date: string, hhmm: string, plusSeconds = 0): string {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!, hh!, mm!) - 330 * 60000 + plusSeconds * 1000).toISOString();
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

interface Step {
  op: HistoryOp;
  at: string;
  by: string;
  /** The record's content after this step (create / alter / restore). */
  data?: Data;
}

export function buildDemo(today: string, nowIso: string): DemoBase {
  const rnd = mulberry32(20261212);
  const records = createMultiYearSample({ until: today }) as TallyRecord[];
  const sampleCount = records.length;
  const company = records[0] as TallyRecord<'company'>;
  const companyId = company.id;
  const fyFrom = fyStartOf(today, company.data.fyStart);
  const booksFrom = company.data.booksFrom || company.data.fyStart;
  const nowMs = Date.parse(nowIso);
  const clamp = (ts: string) =>
    Date.parse(ts) > nowMs - 120000
      ? new Date(nowMs - 120000 - Math.floor(rnd() * 3600000)).toISOString()
      : ts;
  /** `n` days ago, never before the start of this financial year. */
  const dd = (n: number) => {
    const d = addDays(today, -n);
    return d < fyFrom ? addDays(fyFrom, Math.min(n, 3)) : d;
  };

  const find = <K extends Kind>(kind: K, name: string) =>
    records.find((r) => r.kind === kind && !r.deleted && (r.data as { name?: string }).name === name) as
      TallyRecord<K> | undefined;
  const L = (name: string) => {
    const l = find('ledger', name);
    if (!l) throw new Error(`demo: no ledger ${name}`);
    return l.id;
  };
  const groupId = (name: string) => find('group', name)!.id;
  const vt = (base: VoucherBase) =>
    (records.find((r) => r.kind === 'voucherType' && (r.data as VoucherType).name === base) ??
      records.find((r) => r.kind === 'voucherType' && (r.data as VoucherType).base === base))!.id;
  const item = (name: string) => find('stockItem', name)!;
  const mainGodown = (find('godown', 'Main Location') ?? records.find((r) => r.kind === 'godown'))!.id;
  const cash = records.find((r) => r.kind === 'ledger' && (r.data as Ledger).special === 'cash')!.id;
  const hdfc = L('HDFC Bank A/c');
  const sbi = L('State Bank of India A/c');
  const companyState = company.data.state;

  const put = <K extends Kind>(kind: K, data: TallyRecord<K>['data']): TallyRecord<K> => {
    const r = { id: newId(), companyId, kind, data, deleted: false, updatedAt: nowIso } as TallyRecord<K>;
    records.push(r as TallyRecord);
    return r;
  };
  const addLedger = (name: string, group: string, extra: Partial<Ledger> = {}) =>
    put('ledger', {
      name,
      groupId: groupId(group),
      openingBalance: 0,
      billWise: group === 'Sundry Debtors' || group === 'Sundry Creditors',
      inventoryAffected: false,
      costCentresApplicable: false,
      ...extra,
    });

  // Next free number per voucher type (planted entries continue the sample's numbering).
  const numbers = new Map<string, number>();
  for (const r of records) {
    if (r.kind !== 'voucher') continue;
    const v = r.data as Voucher;
    const n = Number(v.number);
    if (Number.isFinite(n)) numbers.set(v.voucherTypeId, Math.max(numbers.get(v.voucherTypeId) ?? 0, n));
  }
  const nextNo = (base: VoucherBase) => {
    const id = vt(base);
    const n = (numbers.get(id) ?? 0) + 1;
    numbers.set(id, n);
    return String(n);
  };
  const line = (ledgerId: string, amount: number, extra: Partial<LedgerEntry> = {}): LedgerEntry => ({
    id: newId(),
    ledgerId,
    amount: round2(amount),
    ...extra,
  });
  const voucher = (
    base: VoucherBase,
    date: string,
    data: Partial<Voucher> & { ledgerEntries: LedgerEntry[] },
  ) =>
    put('voucher', {
      voucherTypeId: vt(base),
      number: data.number ?? nextNo(base),
      date,
      mode: 'double-entry',
      inventoryEntries: [],
      ...data,
    } as Voucher);

  /** An item invoice with GST at each item's rate (CGST+SGST inside Maharashtra, IGST outside). */
  const invoice = (
    base: 'Sales' | 'Purchase' | 'Credit Note',
    partyName: string,
    date: string,
    lines: [itemName: string, qty: number, rate: number, discountPct?: number][],
    extra: Partial<Voucher> = {},
  ) => {
    const party = find('ledger', partyName)!;
    const outward = base === 'Sales';
    const sign = base === 'Purchase' || base === 'Credit Note' ? 1 : -1; // sign of the sales/purchase line
    const ledgerId = base === 'Purchase' ? L('Purchase A/c') : L('Sales A/c');
    const inv: InventoryEntry[] = lines.map(([name, qty, rate, disc]) => {
      const it = item(name);
      return {
        id: newId(),
        stockItemId: it.id,
        godownId: mainGodown,
        qty,
        rate,
        perUnitId: it.data.unitId ?? null,
        discountPct: disc,
        amount: round2(qty * rate * (1 - (disc ?? 0) / 100)),
        inward: !outward,
        ledgerId,
      };
    });
    const intra = (party.data.state ?? companyState) === companyState;
    const prefix = base === 'Purchase' ? 'Input' : 'Output';
    let taxable = 0;
    let cgst = 0;
    let igst = 0;
    for (const e of inv) {
      const rate = (item(lines[inv.indexOf(e)]![0]).data as StockItem).gstRate ?? 5;
      taxable += e.amount;
      if (intra) cgst += round2((e.amount * rate) / 200);
      else igst += round2((e.amount * rate) / 100);
    }
    taxable = round2(taxable);
    const exact = round2(taxable + cgst * 2 + igst);
    const total = Math.round(exact);
    const entries: LedgerEntry[] = [line(ledgerId, sign * taxable)];
    if (intra) {
      entries.push(line(L(`${prefix} CGST`), sign * cgst, { isAutoTax: true, rate: 0 }));
      entries.push(line(L(`${prefix} SGST`), sign * cgst, { isAutoTax: true, rate: 0 }));
    } else entries.push(line(L(`${prefix} IGST`), sign * igst, { isAutoTax: true, rate: 0 }));
    if (round2(total - exact)) entries.push(line(L('Round Off'), sign * round2(total - exact)));
    const number = extra.number ?? nextNo(base);
    const billName = base === 'Purchase' ? (extra.reference ?? number) : number;
    entries.unshift(
      line(party.id, -sign * total, {
        billAllocations: [
          base === 'Credit Note'
            ? { type: 'agst', name: extra.reference ?? number, amount: -sign * total }
            : { type: 'new', name: billName, amount: -sign * total, creditDays: 30 },
        ] as BillAllocation[],
      }),
    );
    return voucher(base, date, {
      mode: 'item-invoice',
      partyLedgerId: party.id,
      narration:
        base === 'Sales'
          ? 'Being goods sold on credit.'
          : base === 'Purchase'
            ? 'Being goods purchased on credit.'
            : 'Being goods returned by the customer.',
      ...extra,
      number,
      ledgerEntries: entries,
      inventoryEntries: inv,
    });
  };
  const pay = (
    from: string,
    to: string,
    amount: number,
    date: string,
    extra: Partial<Voucher> & { alloc?: BillAllocation[]; mode?: LedgerEntry['transactionType'] } = {},
  ) => {
    const { alloc, mode, ...rest } = extra;
    const bankExtra: Partial<LedgerEntry> =
      from === cash
        ? {}
        : {
            transactionType: mode ?? 'e-fund-transfer',
            instrumentNo:
              mode === 'cheque'
                ? String(400000 + Math.floor(rnd() * 99999))
                : `UTR${Math.floor(rnd() * 1e9)}`,
            bankDate: null,
          };
    return voucher('Payment', date, {
      mode: 'single-entry',
      partyLedgerId: to,
      ...rest,
      ledgerEntries: [
        line(to, amount, alloc ? { billAllocations: alloc } : {}),
        line(from, -amount, bankExtra),
      ],
    });
  };
  const receive = (
    into: string,
    from: string,
    amount: number,
    date: string,
    extra: Partial<Voucher> & { alloc?: BillAllocation[] } = {},
  ) => {
    const { alloc, ...rest } = extra;
    return voucher('Receipt', date, {
      mode: 'single-entry',
      partyLedgerId: from,
      ...rest,
      ledgerEntries: [
        line(into, amount, into === cash ? {} : { transactionType: 'e-fund-transfer', bankDate: date }),
        line(from, -amount, alloc ? { billAllocations: alloc } : {}),
      ],
    });
  };

  const chains = new Map<string, Step[]>();
  const chain = (id: string, steps: Step[]) => chains.set(id, steps);
  const dataOf = (r: TallyRecord) => structuredClone(r.data) as unknown as Data;
  const createOverride = new Map<string, { at: string; by: string }>();

  /* ---------------------------------------------------------- planted cases --- */

  // Company: every past month's GST returns marked filed on time (GSTR-1 on the 11th, 3B on the 20th).
  const filings: NonNullable<Company['gstFilings']> = [];
  for (let m = monthStart(booksFrom); m < monthStart(today); m = shiftMonths(m, 1)) {
    const next = shiftMonths(m, 1);
    const period = `${m.slice(5, 7)}${m.slice(0, 4)}`;
    const on1 = `${next.slice(0, 8)}11`;
    const on3 = `${next.slice(0, 8)}20`;
    if (on1 <= today)
      filings.push({
        ret: 'GSTR-1',
        period,
        arn: `AA27${period}${String(filings.length).padStart(6, '0')}1`,
        filedOn: on1,
      });
    if (on3 <= today)
      filings.push({
        ret: 'GSTR-3B',
        period,
        arn: `AB27${period}${String(filings.length).padStart(6, '0')}3`,
        filedOn: on3,
      });
  }
  (company as { data: Company }).data = { ...company.data, gstFilings: filings };

  // 1. A sales bill made and deleted two days later.
  const deletedBill = invoice('Sales', 'Pune Retail Mart', dd(20), [['Kids T-Shirt', 60, 160]]);
  chain(deletedBill.id, [
    { op: 'create', at: at(dd(20), '11:05'), by: DEMO_PRIYA },
    { op: 'delete', at: at(dd(18), '19:40'), by: DEMO_PRIYA },
  ]);
  // 1b. Another sales bill deleted this week, so "What was deleted this week?" has an answer.
  const deletedThisWeek = invoice('Sales', 'Surat Style Hub', dd(3), [['Kids T-Shirt', 25, 160]]);
  chain(deletedThisWeek.id, [
    { op: 'create', at: at(dd(3), '12:20'), by: DEMO_RAMESH },
    { op: 'delete', at: clamp(at(today, '09:35')), by: DEMO_RAMESH },
  ]);

  // 2. A bill changed (amount down, one item removed) after the customer had paid part of it.
  const altered = invoice('Sales', 'Mumbai Fashion House', dd(40), [
    ['Polo T-Shirt', 100, 280],
    ['Track Pants', 50, 300],
  ]);
  const alteredOld = dataOf(altered);
  {
    const bigger = invoice(
      'Sales',
      'Mumbai Fashion House',
      dd(40),
      [
        ['Polo T-Shirt', 100, 280],
        ['Track Pants', 50, 300],
        ['Hoodie Sweatshirt', 20, 640],
      ],
      { number: (altered.data as Voucher).number },
    );
    Object.assign(alteredOld, structuredClone(bigger.data));
    records.pop(); // only its data was needed
  }
  const paidAgainst = receive(hdfc, find('ledger', 'Mumbai Fashion House')!.id, 20000, dd(35), {
    alloc: [{ type: 'agst', name: (altered.data as Voucher).number, amount: -20000 }],
    narration: 'Being part payment received against bill.',
  });
  chain(altered.id, [
    { op: 'create', at: at(dd(40), '12:20'), by: DEMO_RAMESH, data: alteredOld },
    { op: 'alter', at: at(dd(30), '16:20'), by: DEMO_RAMESH },
  ]);
  createOverride.set(paidAgainst.id, { at: at(dd(35), '15:02'), by: DEMO_RAMESH });

  // 3. A bill changed after its month's GSTR-3B was filed.
  const gstMonth = shiftMonths(monthStart(today), -2);
  const inFiledMonth = records.find(
    (r) =>
      r.kind === 'voucher' &&
      (r.data as Voucher).voucherTypeId === vt('Sales') &&
      (r.data as Voucher).date >= gstMonth &&
      (r.data as Voucher).date <= monthEnd(gstMonth),
  );
  if (inFiledMonth) {
    const old = dataOf(inFiledMonth);
    const cur = inFiledMonth.data as Voucher;
    (inFiledMonth as { data: Voucher }).data = {
      ...cur,
      narration: `${cur.narration ?? ''} Party asked to change the delivery address.`.trim(),
      dispatch: { ...cur.dispatch, vehicleNo: 'MH04 KX 2211' },
    };
    chain(inFiledMonth.id, [
      { op: 'create', at: at(cur.date, '13:15'), by: DEMO_RAMESH, data: old },
      { op: 'alter', at: at(dd(5), '18:05'), by: DEMO_RAMESH },
    ]);
  }

  // 4. Back-dated: a payment dated 45 days ago, entered 10 days ago.
  const backDated = pay(hdfc, L('Raj Stitching Works'), 18500, dd(45), {
    narration: 'Being stitching charges paid.',
    alloc: [{ type: 'on-account', name: 'On Account', amount: 18500 }],
  });
  createOverride.set(backDated.id, { at: at(dd(10), '17:48'), by: DEMO_RAMESH });

  // 5. Future-dated: a payment dated 35 days ahead.
  const future = pay(hdfc, L('Swift Logistics'), 12000, addDays(today, 35), {
    narration: 'Being transport charges for next month.',
  });
  createOverride.set(future.id, { at: at(dd(1), '12:40'), by: DEMO_PRIYA });

  // 6–7. A ₹2,50,000 cash receipt, a ₹2,00,000 deposit, then a ₹45,000 cash payment.
  const bigCashIn = receive(cash, L('Nashik Uniform Centre'), 250000, dd(25), {
    narration: 'Being cash received from party.',
    alloc: [{ type: 'on-account', name: 'On Account', amount: -250000 }],
  });
  createOverride.set(bigCashIn.id, { at: at(dd(25), '16:30'), by: DEMO_PRIYA });
  const deposit = voucher('Contra', dd(20), {
    narration: 'Being cash deposited in bank.',
    ledgerEntries: [line(hdfc, 200000, { transactionType: 'cash', bankDate: dd(19) }), line(cash, -200000)],
  });
  void deposit;
  const bigCashOut = pay(cash, L('Mumbai Trims & Accessories'), 45000, dd(12), {
    narration: 'Being cash paid for trims.',
    alloc: [{ type: 'on-account', name: 'On Account', amount: 45000 }],
  });
  void bigCashOut;

  // 8. A loan taken in cash.
  const lender = addLedger('Anil Mehta (Loan)', 'Unsecured Loans');
  receive(cash, lender.id, 50000, dd(50), { narration: 'Being short-term loan received in cash.' });

  // 9. Supplier's bank account changed, then a payment to them three days later.
  const shah = find('ledger', 'Shah Fabrics')!;
  const shahOld = {
    ...dataOf(shah),
    bank: {
      accountHolder: 'Shah Fabrics',
      accountNo: '50100012345678',
      ifsc: 'HDFC0000123',
      bankName: 'HDFC Bank',
      branch: 'Surat Ring Road',
    },
  };
  (shah as { data: Ledger }).data = {
    ...shah.data,
    bank: {
      accountHolder: 'Shah Fabrics',
      accountNo: '917020045678901',
      ifsc: 'UTIB0000999',
      bankName: 'Axis Bank',
      branch: 'Andheri East',
    },
  };
  chain(shah.id, [
    { op: 'create', at: at(booksFrom, '10:12'), by: DEMO_RAMESH, data: shahOld },
    { op: 'alter', at: at(dd(9), '18:52'), by: DEMO_PRIYA },
  ]);
  pay(hdfc, shah.id, 120000, dd(6), {
    narration: 'Being payment to Shah Fabrics.',
    alloc: [{ type: 'on-account', name: 'On Account', amount: 120000 }],
  });

  // 10. The same amount paid twice to one party.
  pay(hdfc, L('Swift Logistics'), 8400, dd(15), { narration: 'Being freight paid.' });
  pay(hdfc, L('Swift Logistics'), 8400, dd(13), { narration: 'Being freight paid.' });

  // 11. Cash split into payments just under ₹10,000 on one day.
  for (const amt of [9500, 9000, 8800])
    pay(cash, L('Raj Stitching Works'), amt, dd(8), {
      narration: 'Being stitching charges paid in cash.',
      alloc: [{ type: 'on-account', name: 'On Account', amount: amt }],
    });

  // 12. A journal that moves cash.
  voucher('Journal', dd(22), {
    narration: 'Being office expenses adjusted.',
    ledgerEntries: [line(L('Office Expenses'), 6000), line(cash, -6000)],
  });

  // 13. An opening balance changed (history only: it was ₹25,000, now ₹15,000).
  const staffAdv = find('ledger', 'Advance to Staff');
  if (staffAdv) {
    chain(staffAdv.id, [
      {
        op: 'create',
        at: at(booksFrom, '10:20'),
        by: DEMO_RAMESH,
        data: { ...dataOf(staffAdv), openingBalance: 25000 },
      },
      { op: 'alter', at: at(dd(16), '11:37'), by: DEMO_RAMESH },
    ]);
  }

  // 14–16. A large discount, a sale below cost, and a credit note soon after the sale.
  const discounted = invoice('Sales', 'Pune Retail Mart', dd(18), [['Polo T-Shirt', 80, 280, 22]]);
  const hoodie = item('Hoodie Sweatshirt').data as StockItem;
  invoice('Sales', 'Nagpur Textile Traders', dd(17), [
    ['Hoodie Sweatshirt', 30, Math.round((hoodie.standardCost ?? 354) * 0.6)],
  ]);
  invoice('Credit Note', 'Pune Retail Mart', dd(15), [['Polo T-Shirt', 10, 218.4]], {
    reference: (discounted.data as Voucher).number,
  });

  // 17. Unidentified bank deposit parked in Suspense.
  const suspense = addLedger('Suspense A/c', 'Suspense A/c');
  receive(hdfc, suspense.id, 12500, dd(14), { narration: 'Unidentified deposit — party to be confirmed.' });

  // 19. An employee created and paid in the same month (ghost-employee check).
  const firstOfMonth = monthStart(today);
  const empMade =
    today >= addDays(firstOfMonth, 3) ? addDays(firstOfMonth, 1) : addDays(shiftMonths(firstOfMonth, -1), 3);
  const emp = put('employee', {
    name: 'Suresh Yadav',
    groupId: null,
    joinedOn: empMade,
    designation: 'Helper',
  } as never);
  createOverride.set(emp.id, { at: at(empMade, '10:05'), by: DEMO_PRIYA });
  const empLedger = addLedger('Suresh Yadav', 'Loans & Advances (Asset)');
  createOverride.set(empLedger.id, { at: at(empMade, '10:08'), by: DEMO_PRIYA });
  pay(hdfc, empLedger.id, 18000, addDays(empMade, 1), { narration: 'Being salary advance paid.' });

  // 20. Night entries and Sunday entries.
  for (const [i, amt] of [1200, 850, 2300].entries()) {
    const v = pay(cash, L('Office Expenses'), amt, dd(11), { narration: 'Being office expenses paid.' });
    createOverride.set(v.id, { at: at(dd(11), ['23:10', '23:25', '23:41'][i]!), by: DEMO_PRIYA });
  }
  let sunday = dd(1);
  while (new Date(`${sunday}T00:00:00Z`).getUTCDay() !== 0) sunday = addDays(sunday, -1);
  if (sunday >= fyFrom) {
    for (const [i, amt] of [15000, 9800].entries()) {
      const v = receive(sbi, L('Delhi Garment Bazaar'), amt, sunday, {
        narration: 'Being payment received.',
        alloc: [{ type: 'on-account', name: 'On Account', amount: -amt }],
      });
      createOverride.set(v.id, { at: at(sunday, ['11:02', '11:15'][i]!), by: DEMO_RAMESH });
    }
  }

  // 22. Five small bills made and cancelled by one person within a week.
  for (let i = 0; i < 5; i++) {
    const v = invoice('Sales', 'Surat Style Hub', dd(3), [['Kids T-Shirt', 10 + i * 5, 160]]);
    const made = dataOf(v);
    (v as { data: Voucher }).data = { ...(v.data as Voucher), isCancelled: true };
    chain(v.id, [
      {
        op: 'create',
        at: at(dd(3), `11:${String(10 + i * 4).padStart(2, '0')}`),
        by: DEMO_PRIYA,
        data: made,
      },
      { op: 'alter', at: at(dd(2), `15:${String(5 + i * 3).padStart(2, '0')}`), by: DEMO_PRIYA },
    ]);
  }

  // 23. An entry of Tally's own edit log deleted.
  const anyVoucher = records.find((r) => r.kind === 'voucher' && (r.data as Voucher).date >= dd(40))!;
  const log = put('editLog', {
    recordId: anyVoucher.id,
    recordKind: 'voucher',
    action: 'alter',
    version: 2,
    at: at(dd(30), '12:00'),
    user: 'Ramesh Kumar',
    before: { narration: 'Being goods sold on credit.' },
  } satisfies EditLog);
  chain(log.id, [
    { op: 'create', at: at(dd(30), '12:00'), by: DEMO_RAMESH },
    { op: 'delete', at: at(dd(1), '20:14'), by: DEMO_RAMESH },
  ]);

  // 26. A new supplier created and paid a big round amount the same day (as an advance).
  const galaxy = addLedger('Galaxy Traders', 'Sundry Creditors', {
    state: 'Maharashtra',
    creditPeriodDays: 30,
  });
  createOverride.set(galaxy.id, { at: at(dd(10), '11:00'), by: DEMO_PRIYA });
  const galaxyPay = pay(hdfc, galaxy.id, 150000, dd(10), {
    narration: 'Being advance paid for fabric.',
    alloc: [{ type: 'advance', name: 'ADV/GT/01', amount: 150000 }],
  });
  createOverride.set(galaxyPay.id, { at: at(dd(10), '11:25'), by: DEMO_PRIYA });

  // 28. A customer ledger deleted.
  const oldCustomer = addLedger('Old Customer A/c', 'Sundry Debtors', { state: 'Maharashtra' });
  chain(oldCustomer.id, [
    { op: 'create', at: at(booksFrom, '10:40'), by: DEMO_RAMESH },
    { op: 'delete', at: at(dd(19), '17:22'), by: DEMO_PRIYA },
  ]);

  // 29. A customer's balance written off by journal.
  const badDebts = addLedger('Bad Debts Written Off', 'Indirect Expenses');
  voucher('Journal', dd(21), {
    narration: 'Being balance written off as not recoverable.',
    ledgerEntries: [
      line(badDebts.id, 8750),
      line(L('Bengaluru Kids Wear'), -8750, {
        billAllocations: [{ type: 'on-account', name: 'On Account', amount: -8750 }],
      }),
    ],
  });

  // 30–31. Money not matched to bills: a customer's on-account receipt, a supplier advance two months old.
  receive(sbi, L('Delhi Garment Bazaar'), 40000, dd(50), {
    narration: 'Being amount received, bill to be adjusted.',
    alloc: [{ type: 'on-account', name: 'On Account', amount: -40000 }],
  });
  pay(hdfc, L('Tiruppur Knit Yarns'), 75000, addDays(today, -75), {
    narration: 'Being advance paid for yarn.',
    alloc: [{ type: 'advance', name: 'ADV/TKY/01', amount: 75000 }],
  });

  // 32. The same supplier bill entered twice.
  invoice('Purchase', 'Bhiwandi Weaving Co.', dd(28), [['Cotton Twill Fabric', 200, 180]], {
    reference: 'BWC/2291',
  });
  invoice('Purchase', 'Bhiwandi Weaving Co.', dd(24), [['Cotton Twill Fabric', 200, 180]], {
    reference: 'BWC/2291',
  });

  // 33. A new expense head this month.
  const repairs = addLedger('Repairs & Maintenance', 'Indirect Expenses');
  pay(hdfc, repairs.id, 48000, today > firstOfMonth ? addDays(today, -1) : today, {
    narration: 'Being repair of the electrical panel.',
  });

  // 34. Negative stock: an item sold with none in stock.
  const patches = put('stockItem', {
    ...(structuredClone(item('Woven Labels').data) as StockItem),
    name: 'Embroidered Patches',
    openingQty: 0,
    openingRate: 0,
    openingValue: 0,
    openingAllocations: undefined,
    gstRate: 5,
  });
  void patches;
  invoice('Sales', 'Nashik Uniform Centre', dd(6), [['Embroidered Patches', 40, 25]]);

  // 35. Petty cash below zero for a day.
  const petty = addLedger('Petty Cash', 'Cash-in-Hand');
  pay(petty.id, L('Office Expenses'), 3200, dd(27), { narration: 'Being tea and snacks for staff.' });
  voucher('Contra', dd(26), {
    narration: 'Being cash put into petty cash.',
    ledgerEntries: [
      line(petty.id, 5000),
      line(hdfc, -5000, { transactionType: 'cheque', instrumentNo: '400231', bankDate: dd(26) }),
    ],
  });

  // 36. TDS on job work (194C, 2%): deducted every month; one month deposited late, last month not yet.
  const tdsLedger = addLedger('TDS on Contract (194C)', 'Duties & Taxes', { taxType: 'tds' });
  for (let i = 5; i >= 1; i--) {
    const m = shiftMonths(firstOfMonth, -i);
    const billNo = `JW/${m.slice(2, 4)}${m.slice(5, 7)}`;
    voucher('Journal', addDays(m, 14), {
      narration: `Being job work charges of ${billNo}, TDS deducted u/s 194C.`,
      ledgerEntries: [
        line(L('Job Work Charges'), 60000),
        line(L('Raj Stitching Works'), -58800, {
          billAllocations: [{ type: 'new', name: billNo, amount: -58800, creditDays: 30 }],
        }),
        line(tdsLedger.id, -1200),
      ],
    });
    if (i === 1) continue; // last month's TDS: due on the 7th, not deposited yet
    const next = shiftMonths(m, 1);
    pay(hdfc, tdsLedger.id, 1200, addDays(next, i === 3 ? 19 : 4), {
      narration: `Being TDS u/s 194C for ${billNo} deposited (challan 281).`,
    });
  }

  // Edits on existing entries: a closed-year bill changed, an edit burst, a delete + restore.
  const prevFyBill = records.find(
    (r) =>
      r.kind === 'voucher' &&
      (r.data as Voucher).voucherTypeId === vt('Sales') &&
      (r.data as Voucher).date < addDays(fyFrom, -30) &&
      (r.data as Voucher).date >= addDays(fyFrom, -90),
  );
  if (prevFyBill && today >= addDays(fyFrom, 40)) {
    const old = dataOf(prevFyBill);
    const cur = prevFyBill.data as Voucher;
    (prevFyBill as { data: Voucher }).data = {
      ...cur,
      narration: `${cur.narration ?? ''} Rate difference adjusted.`.trim(),
      reference: 'PO-5512',
    };
    chain(prevFyBill.id, [
      { op: 'create', at: at(cur.date, '12:44'), by: DEMO_RAMESH, data: old },
      { op: 'alter', at: at(dd(26), '19:10'), by: DEMO_RAMESH },
    ]);
  }
  const recentMoney = records
    .slice(0, sampleCount)
    .filter(
      (r) =>
        r.kind === 'voucher' &&
        !chains.has(r.id) &&
        !createOverride.has(r.id) &&
        [vt('Receipt'), vt('Payment')].includes((r.data as Voucher).voucherTypeId) &&
        (r.data as Voucher).date >= dd(60) &&
        (r.data as Voucher).date <= dd(5),
    );
  recentMoney.slice(0, 22).forEach((r, i) => {
    const cur = r.data as Voucher;
    chain(r.id, [
      {
        op: 'create',
        at: at(cur.date, '14:30', i * 60),
        by: DEMO_RAMESH,
        data: { ...dataOf(r), narration: 'Being amount paid.' },
      },
      { op: 'alter', at: at(dd(4), '17:00', i * 65), by: DEMO_RAMESH },
    ]);
  });
  const restored = recentMoney[23];
  if (restored) {
    chain(restored.id, [
      { op: 'create', at: at((restored.data as Voucher).date, '15:12'), by: DEMO_RAMESH },
      { op: 'delete', at: at(dd(9), '12:00'), by: DEMO_RAMESH },
      { op: 'restore', at: at(dd(9), '12:06'), by: DEMO_RAMESH },
    ]);
  }

  /* --------------------------------------------------------------- history --- */

  const raw: Omit<HistoryRow, 'id' | 'seq'>[] = [];
  let masterTick = 0;
  for (const r of records) {
    const steps = chains.get(r.id);
    const current = dataOf(r);
    if (steps) {
      let prev: Data | null = null;
      let content: Data | null = null;
      steps.forEach((s, i) => {
        const last = i === steps.length - 1;
        if (s.op === 'create' || s.op === 'alter' || s.op === 'restore')
          content = s.data ?? (last ? current : (content ?? current));
        if (s.op === 'delete') content = null;
        raw.push({
          recordId: r.id,
          companyId,
          kind: r.kind,
          op: s.op,
          data: s.op === 'delete' ? {} : content,
          oldData: s.op === 'create' ? null : s.op === 'restore' ? {} : prev,
          changedBy: s.by,
          changedAt: clamp(s.at),
        });
        prev = content ?? prev;
      });
      if (steps[steps.length - 1]!.op === 'delete') (r as { deleted: boolean }).deleted = true;
      continue;
    }
    const o = createOverride.get(r.id);
    let ts: string;
    let by: string;
    if (o) {
      ts = o.at;
      by = o.by;
    } else if (r.kind === 'company') {
      ts = at(addDays(booksFrom, -2), '11:00');
      by = DEMO_OWNER;
    } else if (r.kind === 'voucher') {
      const v = r.data as Voucher;
      const roll = rnd();
      let date = v.date > today ? today : addDays(v.date, roll < 0.85 ? 0 : roll < 0.97 ? 1 : 2);
      if (date > today) date = today;
      if (new Date(`${date}T00:00:00Z`).getUTCDay() === 0)
        date = date < today ? addDays(date, 1) : addDays(date, -1);
      const minutes = 570 + Math.floor(rnd() * 570); // 09:30 – 19:00
      ts = at(
        date,
        `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`,
        Math.floor(rnd() * 59),
      );
      by = rnd() < 0.7 ? DEMO_RAMESH : DEMO_PRIYA;
    } else {
      ts = at(booksFrom, '10:00', masterTick++ * 37);
      by = DEMO_RAMESH;
    }
    raw.push({
      recordId: r.id,
      companyId,
      kind: r.kind,
      op: 'create',
      data: current,
      oldData: null,
      changedBy: by,
      changedAt: clamp(ts),
    });
  }
  raw.sort((a, b) => (a.changedAt < b.changedAt ? -1 : a.changedAt > b.changedAt ? 1 : 0));
  const history: HistoryRow[] = raw.map((h, i) => ({ ...h, id: i + 1, seq: i + 1 }));

  /* ---------------------------------------------------------------- events --- */

  const events: Omit<EventRow, 'id'>[] = [];
  const UA_PC =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
  const UA_LAPTOP =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0';
  const UA_PHONE =
    'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
  const ev = (
    userId: string,
    event: string,
    ts: string,
    detail: Data = {},
    device: 'pc' | 'laptop' | 'phone' = 'pc',
  ) => {
    if (Date.parse(ts) > nowMs) return;
    events.push({
      companyId: event === 'open' || event === 'signout' ? null : companyId,
      userId,
      event,
      detail,
      userAgent: device === 'pc' ? UA_PC : device === 'laptop' ? UA_LAPTOP : UA_PHONE,
      ip: device === 'pc' ? '203.0.113.24' : '198.51.100.77',
      at: ts,
    });
  };
  const recentBills = records.filter(
    (r) =>
      r.kind === 'voucher' &&
      !r.deleted &&
      (r.data as Voucher).voucherTypeId === vt('Sales') &&
      (r.data as Voucher).date >= addDays(today, -60),
  );
  const reports = [
    'Balance Sheet',
    'Profit & Loss A/c',
    'Outstandings',
    'GSTR-1',
    'Stock Summary',
    'Day Book',
  ];
  for (let i = 60; i >= 0; i--) {
    const date = addDays(today, -i);
    const wd = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (wd === 0) continue;
    ev(DEMO_RAMESH, 'open', at(date, '09:2' + String(Math.floor(rnd() * 9))), { device: 'Office PC' });
    ev(DEMO_RAMESH, 'company.load', at(date, '09:30'), { company: company.data.name, device: 'Office PC' });
    ev(DEMO_RAMESH, 'signout', at(date, '18:5' + String(Math.floor(rnd() * 9))), { device: 'Office PC' });
    if (rnd() < 0.8) {
      ev(
        DEMO_PRIYA,
        'open',
        at(date, '10:0' + String(Math.floor(rnd() * 9))),
        { device: 'Priya laptop' },
        'laptop',
      );
      ev(
        DEMO_PRIYA,
        'company.load',
        at(date, '10:10'),
        { company: company.data.name, device: 'Priya laptop' },
        'laptop',
      );
      ev(
        DEMO_PRIYA,
        'signout',
        at(date, '18:3' + String(Math.floor(rnd() * 9))),
        { device: 'Priya laptop' },
        'laptop',
      );
    }
    const bills = recentBills.filter((r) => (r.data as Voucher).date === date);
    for (const b of bills.slice(0, 2)) {
      const v = b.data as Voucher;
      ev(DEMO_RAMESH, rnd() < 0.5 ? 'print' : 'pdf', at(date, '16:1' + String(Math.floor(rnd() * 9))), {
        what: `Sales bill ${v.number}`,
        recordId: b.id,
      });
      if (rnd() < 0.4)
        ev(
          DEMO_PRIYA,
          'share.whatsapp',
          at(date, '16:4' + String(Math.floor(rnd() * 9))),
          {
            what: `Sales bill ${v.number}`,
            recordId: b.id,
            to:
              records.find((x) => x.id === v.partyLedgerId)?.data &&
              (records.find((x) => x.id === v.partyLedgerId)!.data as Ledger).name,
          },
          'laptop',
        );
    }
    if (wd === 6) {
      ev(DEMO_RAMESH, 'backup', at(date, '18:40'), { file: `backup-${date}.zip`, records: records.length });
      ev(DEMO_RAMESH, 'export', at(date, '17:30'), {
        report: reports[Math.floor(rnd() * reports.length)],
        format: 'xlsx',
      });
    }
  }
  ev(DEMO_PRIYA, 'import.excel', at(dd(33), '12:15'), { file: 'party-list.xlsx', records: 14 }, 'laptop');
  ev(DEMO_RAMESH, 'sync.conflict', at(dd(9), '12:10'), { record: 'Payment', choice: 'keep mine' });
  ev(DEMO_PRIYA, 'sync.conflict', at(dd(4), '17:31'), { record: 'Receipt', choice: 'take theirs' }, 'laptop');
  ev(
    DEMO_OWNER,
    'security.change',
    at(dd(29), '20:05'),
    { change: 'Changed the role of Priya Shah to Data entry' },
    'phone',
  );
  ev(DEMO_RAMESH, 'export', at(dd(2), '19:55'), { report: 'Ledger: Shah Fabrics', format: 'pdf' });
  ev(DEMO_PRIYA, 'repair', at(dd(37), '13:02'), { what: 'Rewrite data' }, 'laptop');
  // Device heartbeats: the office PC is saved up; Priya's laptop holds 7 unsaved entries since yesterday.
  const priyaLastSync = at(dd(1), '17:10');
  for (let i = 1; i >= 0; i--) {
    const date = addDays(today, -i);
    for (let m = 9 * 60 + 30; m <= 18 * 60 + 30; m += 30) {
      const hhmm = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      const ts = at(date, hhmm);
      ev(DEMO_RAMESH, 'heartbeat', ts, { device: 'Office PC', unsynced: 0, lastSyncAt: at(date, hhmm, -60) });
      if (date === today || hhmm >= '17:10')
        ev(
          DEMO_PRIYA,
          'heartbeat',
          ts,
          { device: 'Priya laptop', unsynced: 7, lastSyncAt: priyaLastSync },
          'laptop',
        );
    }
  }
  events.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  const eventRows: EventRow[] = events.map((e, i) => ({ ...e, id: i + 1 }));

  /* ------------------------------------------------- deterministic ids + rows --- */

  const idMap = new Map<string, string>();
  for (const p of DEMO_PEOPLE) idMap.set(p.id, p.id);
  let counter = 0;
  const mapId = (s: string) => {
    let v = idMap.get(s);
    if (!v) {
      v = `de300000-0000-4000-8000-${(++counter).toString(16).padStart(12, '0')}`;
      idMap.set(s, v);
    }
    return v;
  };
  for (const r of records) mapId(r.id);
  const remap = (value: unknown): unknown => {
    if (typeof value === 'string') return UUID_RE.test(value) ? mapId(value) : value;
    if (Array.isArray(value)) return value.map(remap);
    if (value && typeof value === 'object') {
      const out: Data = {};
      for (const [k, v] of Object.entries(value as Data)) out[k] = remap(v);
      return out;
    }
    return value;
  };

  const lastByRecord = new Map<string, HistoryRow>();
  const firstByRecord = new Map<string, HistoryRow>();
  for (const h of history) {
    lastByRecord.set(h.recordId, h);
    if (!firstByRecord.has(h.recordId)) firstByRecord.set(h.recordId, h);
  }
  const rows: CloudRow[] = records.map((r, i) => {
    const last = lastByRecord.get(r.id);
    const first = firstByRecord.get(r.id);
    return {
      id: mapId(r.id),
      company_id: mapId(r.kind === 'company' ? r.id : r.companyId),
      kind: r.kind,
      data: r.deleted ? {} : (remap(r.data) as Data),
      deleted: r.deleted,
      seq: last?.seq ?? i + 1,
      updated_at: last?.changedAt ?? nowIso,
      updated_by: last?.changedBy ?? DEMO_RAMESH,
      created_at: first?.changedAt ?? null,
    };
  });
  const mappedHistory: HistoryRow[] = history.map((h) => ({
    ...h,
    recordId: mapId(h.recordId),
    companyId: mapId(h.companyId),
    data: h.data === undefined || h.data === null ? h.data : (remap(h.data) as Data),
    oldData: h.oldData === undefined || h.oldData === null ? h.oldData : (remap(h.oldData) as Data),
  }));
  const mappedEvents: EventRow[] = eventRows.map((e) => ({
    ...e,
    companyId: e.companyId ? mapId(e.companyId) : null,
    detail: remap(e.detail) as Data,
  }));
  return { rows, history: mappedHistory, events: mappedEvents, now: nowIso };
}
