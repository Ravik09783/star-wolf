/**
 * The universal record detail (/admin/insights/record/<id>): ONE layout for a bill, payment, any entry,
 * a party or other ledger, a stock item or an employee — live or deleted. Tabs:
 *
 *   summary · items · payments · history (every version, before → after) · related · events · print
 *
 * `?tab=history&v=3` shows the record as it looked at version 3. `?tab=print` gives everything needed to
 * render a bill the way it was printed (company, party, items, tax split, amount in words).
 */
import { billKey, type BillMovement } from '@/lib/tally/engine/bills';
import { gstDocOf } from '@/lib/tally/engine/gst-reports';
import { addDays, amountInWords, round2 } from '@/lib/tally/format';
import type {
  BankDetails,
  Employee,
  ISODate,
  Kind,
  Ledger,
  StockItem,
  TallyRecord,
  Voucher,
  VoucherBase,
} from '@/lib/tally/types';
import {
  billById,
  billIndex,
  BILL_STATUS_HELP,
  BILL_STATUS_WORDS,
  movementsByBill,
  type BillInfo,
} from '../bills';
import { personName } from '../dataset';
import { buildFrame, type FrameVM } from '../frame';
import { dateTime, day, inr, num, plural } from '../format';
import {
  currentData,
  describeChange,
  diffRecord,
  KIND_WORDS,
  lastChange,
  lastKnownData,
  OP_LABELS,
  rawVoucherTotal,
  recordLabel,
  versionsOf,
} from '../history';
import { BASE_WORDS, classify, ledgerName, partyOf } from '../ledgers';
import { recordHref } from '../pages';
import { daysFrom } from '../periods';
import { hrefWith, sharedParams } from '../query';
import { enteredBy, voucherSentence } from '../sentences';
import type { Dataset, InsightsQuery } from '../types';
import {
  diffVM,
  personVM,
  type DiffVM,
  type FigureVM,
  type LinkVM,
  type PersonVM,
  type TabVM,
} from './parts';
import { lastPayment, partyAgeing, type AgeingVM } from './sales';

type V = TallyRecord<'voucher'>;
type Data = Record<string, unknown>;

export const RECORD_TABS = ['summary', 'items', 'payments', 'history', 'related', 'events', 'print'] as const;
export type RecordTab = (typeof RECORD_TABS)[number];

const TAB_LABELS: Record<RecordTab, string> = {
  summary: 'Summary',
  items: 'Items',
  payments: 'Payments',
  history: 'History',
  related: 'Related',
  events: 'Events',
  print: 'As printed',
};

const TAB_INFO: Record<RecordTab, string> = {
  summary: 'The main facts in plain words.',
  items: 'What is on it, line by line.',
  payments: 'Money paid or received against it.',
  history: 'Every saved version: who saved it, when, and what changed.',
  related: 'Other records linked to this one.',
  events: 'Prints, exports and shares of this record in Tally.',
  print: 'The bill laid out the way it is printed.',
};

export interface ItemLineVM {
  key: string;
  item: string;
  itemHref: string | null;
  hsn: string;
  qty: number;
  unit: string;
  rate: number;
  discountPct: number;
  amount: number;
  gstRate: number | null;
  godown: string;
  direction: 'in' | 'out';
}

export interface AccountLineVM {
  key: string;
  ledger: string;
  href: string | null;
  /** +Dr / −Cr */
  amount: number;
  /** "Party", "Tax (GST)", "Cash / bank", "Sales account" … */
  role: string;
  bills: string;
}

export interface MovementVM {
  key: string;
  date: ISODate;
  label: string;
  href: string | null;
  sentence: string;
  qtyIn: number;
  qtyOut: number;
  value: number;
  balanceQty: number | null;
}

export interface PaymentLineVM {
  key: string;
  date: ISODate;
  label: string;
  href: string | null;
  /** 'bill' (the bill itself), 'payment', 'return', 'adjustment' */
  kind: 'bill' | 'payment' | 'return' | 'adjustment';
  sentence: string;
  amount: number;
  /** Pending after this line (bills) / running balance (parties). */
  balance: number;
}

export interface VersionVM {
  n: number;
  op: string;
  opWord: string;
  at: string | null;
  by: PersonVM | null;
  amount: number | null;
  /** "changed the amount from ₹50,000 to ₹45,000; removed item 'Denim 12 oz'" */
  summary: string;
  diff: DiffVM | null;
  href: string;
  selected: boolean;
}

export interface SnapshotVM {
  n: number;
  title: string;
  date: string | null;
  party: string | null;
  number: string | null;
  narration: string;
  items: ItemLineVM[];
  lines: AccountLineVM[];
  total: number | null;
  facts: { label: string; value: string }[];
}

export interface RelatedGroupVM {
  title: string;
  info: string;
  rows: {
    key: string;
    label: string;
    sentence: string;
    date: ISODate | null;
    amount: number | null;
    href: string;
  }[];
}

export interface RecordEventVM {
  id: number;
  at: string;
  event: string;
  word: string;
  person: PersonVM;
  detail: string;
  device: string;
}

export interface PrintVM {
  title: string;
  company: {
    name: string;
    address: string;
    state: string;
    gstin: string;
    phone: string;
    email: string;
    pan: string;
  };
  number: string;
  date: ISODate;
  reference: string;
  party: { name: string; address: string; state: string; gstin: string };
  consignee: { name: string; address: string; state: string; gstin: string } | null;
  placeOfSupply: string;
  items: (ItemLineVM & { sno: number })[];
  charges: { name: string; amount: number }[];
  taxes: { name: string; rate: number | null; amount: number }[];
  taxable: number;
  tax: number;
  total: number;
  amountInWords: string;
  narration: string;
  irn: string;
  eWayBill: string;
  cancelled: boolean;
  deleted: boolean;
}

export interface RecordVM {
  frame: FrameVM;
  found: boolean;
  id: string;
  kind: Kind | null;
  kindWord: string;
  title: string;
  subtitle: string;
  deleted: boolean;
  cancelled: boolean;
  badges: { label: string; tone: 'good' | 'warn' | 'bad' | 'neutral'; info: string }[];
  amount: { value: number; label: string; info: string; tone: 'good' | 'warn' | 'bad' | 'neutral' } | null;
  party: LinkVM | null;
  date: ISODate | null;
  facts: { label: string; value: string; href?: string | null; info?: string }[];
  madeBy: PersonVM | null;
  madeAt: string | null;
  changedBy: PersonVM | null;
  changedAt: string | null;
  versions: number;
  /** "entered by Ramesh on …; last changed by Priya on …" */
  whoLine: string;
  sentences: string[];
  figures: FigureVM[];
  tab: RecordTab;
  tabs: TabVM[];
  items?: {
    rows: ItemLineVM[];
    lines: AccountLineVM[];
    movements: MovementVM[];
    totals: { taxable: number; tax: number; total: number } | null;
  };
  payments?: {
    rows: PaymentLineVM[];
    paid: number;
    pending: number;
    sentence: string;
    ageing: AgeingVM | null;
  };
  history?: { versions: VersionVM[]; snapshot: SnapshotVM | null; note: string };
  related?: { groups: RelatedGroupVM[] };
  events?: { rows: RecordEventVM[] };
  print?: PrintVM | null;
  empty: string;
}

/* ----------------------------------------------------------------- helpers --- */

function kindOf(ds: Dataset, id: string): Kind | null {
  const m = ds.meta.get(id);
  if (m) return m.kind;
  const h = ds.historyByRecord.get(id);
  return h?.[0]?.kind ?? null;
}

function bankText(bank: BankDetails | undefined): string {
  if (!bank) return '';
  const b = bank as unknown as Record<string, unknown>;
  return [
    b.accountNo && `A/c ${String(b.accountNo)}`,
    b.ifsc && `IFSC ${String(b.ifsc)}`,
    b.bankName && String(b.bankName),
    b.branch && String(b.branch),
  ]
    .filter(Boolean)
    .join(', ');
}

function ledgerKindWord(ds: Dataset, id: string): string {
  const c = classify(ds.books);
  if (c.customers.has(id)) return 'Customer';
  if (c.suppliers.has(id)) return 'Supplier';
  if (c.cash.has(id)) return 'Cash';
  if (c.bank.has(id)) return 'Bank account';
  if (c.gst.has(id) || c.tds.has(id) || c.otherTax.has(id)) return 'Tax account';
  if (c.sales.has(id)) return 'Sales account';
  if (c.purchases.has(id)) return 'Purchase account';
  if (c.directExpenses.has(id) || c.indirectExpenses.has(id)) return 'Expense head';
  if (c.incomes.has(id)) return 'Income head';
  if (c.capital.has(id)) return "Owner's capital";
  if (c.loansTaken.has(id)) return 'Loan taken';
  if (c.loansGiven.has(id)) return 'Loan / advance given';
  if (c.fixedAssets.has(id)) return 'Asset';
  return 'Account';
}

function lineRole(ds: Dataset, ledgerId: string): string {
  const c = classify(ds.books);
  if (c.customers.has(ledgerId)) return 'Customer';
  if (c.suppliers.has(ledgerId)) return 'Supplier';
  if (c.money.has(ledgerId)) return 'Cash / bank';
  if (c.gst.has(ledgerId)) return 'Tax (GST)';
  if (c.tds.has(ledgerId)) return 'Tax (TDS/TCS)';
  if (c.sales.has(ledgerId)) return 'Sales account';
  if (c.purchases.has(ledgerId)) return 'Purchase account';
  if (c.discount.has(ledgerId)) return 'Discount';
  if (c.roundOff.has(ledgerId)) return 'Rounding';
  return ledgerKindWord(ds, ledgerId);
}

function itemLines(
  ds: Dataset,
  q: InsightsQuery,
  d: Pick<Voucher, 'inventoryEntries'>,
  gstRates?: Map<string, number>,
): ItemLineVM[] {
  const b = ds.books;
  const keep = sharedParams(q);
  return (d.inventoryEntries ?? []).map((e, i) => {
    const item = b.stockItems.get(e.stockItemId);
    return {
      key: e.id ?? String(i),
      item: item?.data.name ?? 'a deleted item',
      itemHref: item ? recordHref(item.id, undefined, keep) : null,
      hsn: item?.data.hsn ?? '',
      qty: e.qty,
      unit: item?.data.unitId ? b.unitSymbol(item.data.unitId) : '',
      rate: e.rate,
      discountPct: e.discountPct ?? 0,
      amount: e.amount,
      gstRate: gstRates?.get(e.stockItemId) ?? item?.data.gstRate ?? null,
      godown: e.godownId ? (b.godowns.get(e.godownId)?.data.name ?? '') : '',
      direction: e.inward ? 'in' : 'out',
    };
  });
}

function accountLines(ds: Dataset, q: InsightsQuery, d: Pick<Voucher, 'ledgerEntries'>): AccountLineVM[] {
  const keep = sharedParams(q);
  return (d.ledgerEntries ?? []).map((e, i) => ({
    key: e.id ?? String(i),
    ledger: ledgerName(ds.books, e.ledgerId),
    href: ds.books.ledgers.has(e.ledgerId) ? recordHref(e.ledgerId, undefined, keep) : null,
    amount: e.amount,
    role: lineRole(ds, e.ledgerId),
    bills: (e.billAllocations ?? [])
      .map((a) =>
        `${a.type === 'agst' ? 'against' : a.type === 'new' ? 'new bill' : a.type === 'advance' ? 'advance' : 'on account'} ${a.name}`.trim(),
      )
      .join(', '),
  }));
}

const EVENT_WORDS: Record<string, string> = {
  open: 'Opened Tally',
  signout: 'Signed out',
  'company.load': 'Loaded the company',
  'company.select': 'Selected the company',
  'company.shut': 'Closed the company',
  print: 'Printed',
  pdf: 'Saved as PDF',
  export: 'Exported',
  'share.email': 'Shared by e-mail',
  'share.whatsapp': 'Shared on WhatsApp',
  'import.excel': 'Imported from Excel',
  'import.xml': 'Imported Tally XML',
  backup: 'Took a backup',
  restore: 'Restored a backup',
  repair: 'Repaired data',
  split: 'Split the company',
  'sync.conflict': 'Resolved a sync conflict',
  'security.change': 'Changed security settings',
  heartbeat: 'Device check-in',
  insights_view: 'Opened insights',
};

export function eventWord(event: string): string {
  return EVENT_WORDS[event] ?? event.replace(/[._-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

/** "Edge on Windows" from a user agent. */
export function deviceOf(ua: string | null | undefined): string {
  if (!ua) return '';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : /Safari\//.test(ua)
            ? 'Safari'
            : 'Browser';
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad/.test(ua)
        ? 'iPhone/iPad'
        : /Mac OS/.test(ua)
          ? 'Mac'
          : /Linux/.test(ua)
            ? 'Linux'
            : '';
  return os ? `${browser} on ${os}` : browser;
}

export function detailText(detail: Record<string, unknown>): string {
  return (
    Object.entries(detail)
      .filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object')
      // Internal ids mean nothing to the owner.
      .filter(([k, v]) => !/id$/i.test(k) && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(String(v)))
      .slice(0, 6)
      .map(([k, v]) => `${k.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()}: ${String(v)}`)
      .join(' · ')
  );
}

function eventsAbout(ds: Dataset, id: string, number: string | null): RecordEventVM[] {
  const out: RecordEventVM[] = [];
  for (const e of ds.events) {
    const d = e.detail ?? {};
    const text = JSON.stringify(d);
    const hit = text.includes(id) || (number && (d.number === number || d.voucherNumber === number));
    if (!hit) continue;
    out.push({
      id: e.id,
      at: e.at,
      event: e.event,
      word: eventWord(e.event),
      person: personVM(ds, e.userId),
      detail: detailText(d),
      device: [deviceOf(e.userAgent), e.ip].filter(Boolean).join(' · '),
    });
  }
  return out.reverse();
}

/* ----------------------------------------------------------------- builder --- */

export function buildRecordVM(ds: Dataset, q: InsightsQuery, recordId: string): RecordVM {
  const kind = kindOf(ds, recordId);
  const keep = sharedParams(q);
  const live = currentData(ds, recordId);
  const data = live ?? lastKnownData(ds, recordId);
  const deleted =
    !live &&
    Boolean(
      ds.meta.get(recordId)?.deleted ||
      ds.historyByRecord.get(recordId)?.some((h) => h.op === 'delete' || h.op === 'purge'),
    );
  // Masters read better by their own name ("Mumbai Fashion House", kicker "Customer") than by the history label.
  const name =
    data && kind !== 'voucher' && typeof (data as Data).name === 'string' ? String((data as Data).name) : '';
  const title = data ? name || recordLabel(ds, recordId, kind ?? undefined, data) : 'Record not found';
  const versions = versionsOf(ds, recordId);
  const made = versions.find((v) => v.op === 'create') ?? null;
  const lastAlter = [...versions].reverse().find((v) => v.op !== 'create' && v.op !== 'original') ?? null;
  const tab: RecordTab = (RECORD_TABS as readonly string[]).includes(q.tab ?? '')
    ? (q.tab as RecordTab)
    : 'summary';

  const vm: RecordVM = {
    frame: buildFrame(ds, q, 'record', {
      path: `/admin/insights/record/${recordId}`,
      breadcrumbs: [{ label: title }],
      title,
      question: '',
      // The record card carries the h1 (no repeated title); a missing record keeps the frame's heading.
      headingInBody: Boolean(data || versions.length),
    }),
    found: Boolean(data || versions.length),
    id: recordId,
    kind,
    kindWord: kind ? (KIND_WORDS[kind] ?? 'Record') : 'Record',
    title,
    subtitle: '',
    deleted,
    cancelled: Boolean(data && (data as Data).isCancelled),
    badges: [],
    amount: null,
    party: null,
    date: null,
    facts: [],
    madeBy: made ? personVM(ds, made.by) : null,
    madeAt: made?.at ?? null,
    changedBy: lastAlter ? personVM(ds, lastAlter.by) : null,
    changedAt: lastAlter?.at ?? null,
    versions: versions.length,
    whoLine: enteredBy(ds, recordId),
    sentences: [],
    figures: [],
    tab,
    tabs: [],
    empty: '',
  };

  if (!vm.found) {
    vm.empty =
      'This record is not in the cloud copy of the books. It may have been made in Tally local mode, or the link is wrong.';
    vm.tabs = [];
    return vm;
  }
  if (deleted)
    vm.badges.push({
      label: 'Deleted',
      tone: 'bad',
      info: 'Deleted from the books. Its last content is kept in the history.',
    });
  if (vm.cancelled)
    vm.badges.push({ label: 'Cancelled', tone: 'bad', info: 'Cancelled in Tally: it counts as zero.' });
  const alters = versions.filter((v) => v.op === 'alter' || v.op === 'cancel' || v.op === 'uncancel').length;
  if (alters)
    vm.badges.push({
      label: `Changed ${alters}×`,
      tone: 'warn',
      info: 'Saved again after it was first made. See the History tab for what changed.',
    });

  const available = new Set<RecordTab>(['summary', 'history', 'events']);
  if (kind === 'voucher') voucherRecord(ds, q, vm, recordId, data as unknown as Voucher | null, available);
  else if (kind === 'ledger') ledgerRecord(ds, q, vm, recordId, data as unknown as Ledger | null, available);
  else if (kind === 'stockItem')
    itemRecord(ds, q, vm, recordId, data as unknown as StockItem | null, available);
  else if (kind === 'employee')
    employeeRecord(ds, q, vm, recordId, data as unknown as Employee | null, available);
  else {
    const name = data && typeof (data as Data).name === 'string' ? String((data as Data).name) : '';
    vm.subtitle = vm.kindWord;
    if (name) vm.facts.push({ label: 'Name', value: name });
    vm.sentences.push(`${vm.kindWord}${name ? ` '${name}'` : ''}.`);
  }
  if (vm.whoLine) vm.sentences.push(`${vm.whoLine.replace(/^./, (c) => c.toUpperCase())}.`);
  // Who changed it and WHAT changed, right on the summary (owner task: 'Who changed bill X and what changed?').
  const changed = lastChange(ds, recordId);
  if (changed && changed.op === 'alter' && changed.data !== undefined && changed.oldData !== undefined) {
    vm.sentences.push(
      `Last change, by ${personName(ds, changed.changedBy)} on ${dateTime(changed.changedAt)}: ${describeChange(ds, changed)}.`,
    );
  }

  // History tab.
  if (tab === 'history') {
    const sel = Number(q.params.v) || null;
    const vms: VersionVM[] = versions.map((v, i) => {
      const prev = i > 0 ? versions[i - 1]! : null;
      const diff =
        kind && prev && (prev.data || v.data) && v.op !== 'create'
          ? diffRecord(ds.books, kind, prev.data, v.data)
          : null;
      const amount = kind === 'voucher' && v.data ? rawVoucherTotal(v.data) : null;
      return {
        n: v.n,
        op: v.op,
        opWord: OP_LABELS[v.op],
        at: v.at,
        by: v.at ? personVM(ds, v.by) : null,
        amount,
        summary:
          v.op === 'original'
            ? 'How it looked when the history started'
            : v.op === 'create'
              ? `Made${amount ? ` for ${inr(amount)}` : ''}`
              : v.op === 'delete'
                ? 'Deleted'
                : diff
                  ? diff.parts.join('; ') || 'Saved again'
                  : OP_LABELS[v.op],
        diff: diff ? diffVM(diff) : null,
        href: recordHref(
          recordId,
          'history',
          new URLSearchParams({ ...Object.fromEntries(keep), v: String(v.n) }),
        ),
        selected: sel === v.n,
      };
    });
    const chosen = sel ? versions.find((v) => v.n === sel) : null;
    vm.history = {
      versions: vms.reverse(),
      snapshot: chosen && chosen.data ? snapshot(ds, q, kind, chosen.n, chosen.data) : null,
      note: versions.length
        ? `${plural(versions.length, 'saved version')}. Times are the moment the cloud received each save (India time).`
        : 'No saved versions yet: the change history starts when the history feature was switched on.',
    };
  }
  const number = kind === 'voucher' && data ? String((data as Data).number ?? '') : null;
  const ev = eventsAbout(ds, recordId, number);
  if (tab === 'events') vm.events = { rows: ev };
  const evCount = ev.length;
  vm.tabs = RECORD_TABS.filter((t) => available.has(t)).map((t) => ({
    id: t,
    label: kind === 'stockItem' && t === 'items' ? 'Movements' : TAB_LABELS[t],
    count: t === 'history' ? versions.length : t === 'events' ? evCount : null,
    href: recordHref(recordId, t === 'summary' ? undefined : t, keep),
    active: t === tab,
    info: TAB_INFO[t],
  }));
  if (!available.has(tab)) vm.tab = 'summary';
  return vm;
}

/* ----------------------------------------------------------------- vouchers --- */

function voucherRecord(
  ds: Dataset,
  q: InsightsQuery,
  vm: RecordVM,
  id: string,
  d: Voucher | null,
  tabs: Set<RecordTab>,
): void {
  const b = ds.books;
  const keep = sharedParams(q);
  const live = b.voucherById.get(id);
  if (!d) return;
  const base: VoucherBase = b.voucherTypes.get(d.voucherTypeId)?.data.base ?? 'Journal';
  const bill: BillInfo | undefined = billById(ds, id);
  const party = live ? partyOf(b, live) : (d.partyLedgerId ?? null);
  vm.kindWord = BASE_WORDS[base];
  vm.date = d.date;
  vm.subtitle = [b.voucherTypes.get(d.voucherTypeId)?.data.name, d.date && day(d.date)]
    .filter(Boolean)
    .join(' · ');
  if (party && b.ledgers.has(party))
    vm.party = { label: ledgerName(b, party), href: recordHref(party, undefined, keep) };
  const total = live ? b.voucherAmount(live) : rawVoucherTotal(d as unknown as Data);
  vm.amount = {
    value: total,
    label: bill ? 'Bill total (with GST)' : 'Amount',
    info: 'The total of this entry.',
    tone: 'neutral',
  };
  vm.facts.push({ label: 'Number', value: d.number || '—' }, { label: 'Date', value: day(d.date) });
  if (d.reference)
    vm.facts.push({ label: base === 'Purchase' ? "Supplier's bill no." : 'Reference', value: d.reference });
  if (vm.party) vm.facts.push({ label: 'Party', value: vm.party.label, href: vm.party.href });
  if (d.narration)
    vm.facts.push({ label: 'Note', value: d.narration, info: 'The narration your accountant typed.' });
  if (live) vm.sentences.push(`${voucherSentence(ds, live)}.`);
  else
    vm.sentences.push(
      `${BASE_WORDS[base]} ${d.number} for ${inr(total)} was deleted. Its last content is shown below.`,
    );

  if (bill) {
    tabs.add('items');
    tabs.add('payments');
    tabs.add('related');
    tabs.add('print');
    vm.badges.unshift({
      label: BILL_STATUS_WORDS[bill.status],
      tone: bill.tone,
      info: BILL_STATUS_HELP[bill.status],
    });
    vm.facts.push(
      {
        label: 'Value before GST',
        value: inr(bill.taxable),
        info: 'The price of the goods or services, without tax.',
      },
      { label: 'GST', value: inr(bill.gst), info: 'Goods and Services Tax on this bill.' },
    );
    if (bill.discount) vm.facts.push({ label: 'Discount', value: inr(bill.discount) });
    if (bill.dueDate)
      vm.facts.push({
        label: 'Due date',
        value: day(bill.dueDate),
        info: 'Bill date plus the credit days given.',
      });
    if (!bill.note && !bill.deleted && !bill.cancelled) {
      vm.figures.push(
        {
          label: 'Paid',
          value: bill.paid,
          unit: 'money',
          href: recordHref(id, 'payments', keep),
          info: 'Money received or paid against this bill so far.',
          tone: 'good',
        },
        {
          label: 'Still pending',
          value: bill.pending,
          unit: 'money',
          href: recordHref(id, 'payments', keep),
          info: 'What is still to be paid on this bill.',
          tone: bill.status === 'overdue' ? 'bad' : bill.pending > 0.5 ? 'warn' : 'good',
        },
      );
      vm.sentences.push(`${bill.statusText}.`);
    }
  } else if (d.inventoryEntries?.length) {
    tabs.add('items');
    tabs.add('related');
  } else {
    tabs.add('items');
    tabs.add('related');
  }
  if (['Payment', 'Receipt'].includes(base)) tabs.add('payments');

  // Items tab.
  if (vm.tab === 'items') {
    const doc = live ? gstDocOf(b, live) : null;
    const rates = new Map<string, number>();
    for (const l of doc?.lines ?? []) if (l.stockItemId) rates.set(l.stockItemId, l.rate);
    vm.items = {
      rows: itemLines(ds, q, d, rates),
      lines: accountLines(ds, q, d),
      movements: [],
      totals: bill ? { taxable: bill.taxable, tax: bill.gst, total: bill.total } : null,
    };
  }

  // Payments tab.
  if (vm.tab === 'payments') {
    const rows: PaymentLineVM[] = [];
    let pending = 0;
    let paid = 0;
    let sentence = '';
    if (bill && bill.partyId && bill.billName) {
      const moves: BillMovement[] = movementsByBill(ds, bill.partyId).get(billKey(bill.billName)) ?? [];
      const sign = bill.side === 'sales' ? 1 : -1;
      let bal = 0;
      for (const m of moves) {
        const v = m.voucherId ? b.voucherById.get(m.voucherId) : undefined;
        bal = round2(bal + m.amount * sign);
        const vb = v ? b.baseOf(v) : null;
        rows.push({
          key: `${m.voucherId}:${m.type}:${rows.length}`,
          date: m.date,
          label: v ? `${b.voucherTypeName(v)} ${v.data.number}` : 'Opening bill',
          href: v ? recordHref(v.id, undefined, keep) : null,
          kind:
            m.voucherId === id || m.type === 'new'
              ? 'bill'
              : vb === 'Credit Note' || vb === 'Debit Note'
                ? 'return'
                : vb === 'Journal'
                  ? 'adjustment'
                  : 'payment',
          sentence: v ? voucherSentence(ds, v) : `Opening bill ${m.name}`,
          amount: round2(m.amount * sign),
          balance: bal,
        });
      }
      pending = bill.pending;
      paid = bill.paid;
      sentence =
        pending > 0.5
          ? `${inr(paid)} paid so far; ${inr(pending)} still pending.`
          : `Fully settled (${inr(paid)}).`;
    } else if (live && (base === 'Payment' || base === 'Receipt')) {
      // The bills this payment settled.
      const c = classify(b);
      for (const e of live.data.ledgerEntries) {
        if (!c.customers.has(e.ledgerId) && !c.suppliers.has(e.ledgerId)) continue;
        for (const a of e.billAllocations ?? []) {
          const target = (movementsByBill(ds, e.ledgerId).get(billKey(a.name)) ?? []).find(
            (m) => m.type === 'new' && m.voucherId,
          );
          const tv = target?.voucherId ? b.voucherById.get(target.voucherId) : undefined;
          rows.push({
            key: `${e.id}:${a.name}:${a.type}`,
            date: tv?.data.date ?? live.data.date,
            label:
              a.type === 'agst'
                ? `Bill ${a.name}`
                : a.type === 'advance'
                  ? 'Advance'
                  : a.type === 'on-account'
                    ? 'On account'
                    : `New reference ${a.name}`,
            href: tv ? recordHref(tv.id, undefined, keep) : null,
            kind: 'payment',
            sentence:
              a.type === 'agst'
                ? `${inr(Math.abs(a.amount))} against bill ${a.name}${tv ? ` of ${day(tv.data.date)}` : ''}`
                : a.type === 'advance'
                  ? `${inr(Math.abs(a.amount))} paid in advance (not linked to a bill yet)`
                  : `${inr(Math.abs(a.amount))} ${a.type === 'on-account' ? 'on account (not linked to a bill)' : `as new reference ${a.name}`}`,
            amount: Math.abs(a.amount),
            balance: 0,
          });
          paid += Math.abs(a.amount);
        }
      }
      sentence = rows.length
        ? `This ${base === 'Payment' ? 'payment' : 'receipt'} settles ${plural(rows.length, 'bill line')}.`
        : 'This entry is not linked to any bill.';
    }
    vm.payments = { rows, paid: round2(paid), pending: round2(pending), sentence, ageing: null };
  }

  // Related tab.
  if (vm.tab === 'related') {
    const groups: RelatedGroupVM[] = [];
    const bills = billIndex(ds);
    if (party) {
      const others = bills.filter((x) => x.partyId === party && x.id !== id).slice(0, 20);
      groups.push({
        title: `Other bills of ${ledgerName(b, party)}`,
        info: 'The latest bills with the same party.',
        rows: others.map((x) => ({
          key: x.id,
          label: `${x.kindWord} ${x.number}`,
          sentence: x.statusText,
          date: x.date,
          amount: x.total,
          href: recordHref(x.id, undefined, keep),
        })),
      });
    }
    const same = bills.filter((x) => x.id !== id && x.number === d.number && x.base === base);
    if (same.length)
      groups.push({
        title: 'Other bills with the same number',
        info: 'Two bills with one number can mean a duplicate entry or a number used again after a delete.',
        rows: same.map((x) => ({
          key: x.id,
          label: `${x.kindWord} ${x.number}`,
          sentence: `${x.partyName} — ${x.statusText}`,
          date: x.date,
          amount: x.total,
          href: recordHref(x.id, undefined, keep),
        })),
      });
    // Orders / delivery notes linked by tracking or order numbers.
    const links = new Set<string>();
    for (const e of d.inventoryEntries ?? []) {
      if (e.trackingNo) links.add(e.trackingNo);
      if (e.orderNo) links.add(e.orderNo);
    }
    if (links.size) {
      const linked = b.vouchers.filter(
        (v) =>
          v.id !== id &&
          ['Delivery Note', 'Receipt Note', 'Sales Order', 'Purchase Order'].includes(b.baseOf(v)) &&
          links.has(v.data.number) &&
          (!party || v.data.partyLedgerId === party),
      );
      groups.push({
        title: 'Linked orders and delivery notes',
        info: 'Orders and delivery notes this bill was made from.',
        rows: linked.map((v) => ({
          key: v.id,
          label: `${b.voucherTypeName(v)} ${v.data.number}`,
          sentence: voucherSentence(ds, v),
          date: v.data.date,
          amount: b.voucherAmount(v),
          href: recordHref(v.id, undefined, keep),
        })),
      });
    }
    // Entries that settled this bill (receipts / payments / notes).
    if (bill?.partyId && bill.billName) {
      const moves = (movementsByBill(ds, bill.partyId).get(billKey(bill.billName)) ?? []).filter(
        (m) => m.voucherId && m.voucherId !== id,
      );
      const vs = [...new Set(moves.map((m) => m.voucherId!))]
        .map((x) => b.voucherById.get(x))
        .filter((x): x is V => Boolean(x));
      groups.push({
        title: 'Payments and returns against this bill',
        info: 'Receipts, payments and notes that mention this bill.',
        rows: vs.map((v) => ({
          key: v.id,
          label: `${b.voucherTypeName(v)} ${v.data.number}`,
          sentence: voucherSentence(ds, v),
          date: v.data.date,
          amount: b.voucherAmount(v),
          href: recordHref(v.id, undefined, keep),
        })),
      });
    }
    vm.related = { groups: groups.filter((g) => g.rows.length) };
  }

  // Print tab.
  if (vm.tab === 'print') vm.print = printVM(ds, q, id, d, base, bill ?? null);
}

/** Everything needed to lay out a bill the way it is printed. */
export function printVM(
  ds: Dataset,
  q: InsightsQuery,
  id: string,
  d: Voucher,
  base: VoucherBase,
  bill: BillInfo | null,
): PrintVM {
  const b = ds.books;
  const c = classify(b);
  const live = b.voucherById.get(id);
  const doc = live ? gstDocOf(b, live) : null;
  const rates = new Map<string, number>();
  for (const l of doc?.lines ?? []) if (l.stockItemId) rates.set(l.stockItemId, l.rate);
  const partyId = d.partyLedgerId && b.ledgers.has(d.partyLedgerId) ? d.partyLedgerId : null;
  const pl = partyId ? b.ledgers.get(partyId)!.data : undefined;
  const items = itemLines(ds, q, d, rates).map((r, i) => ({ ...r, sno: i + 1 }));
  const charges: PrintVM['charges'] = [];
  const taxes: PrintVM['taxes'] = [];
  for (const e of d.ledgerEntries ?? []) {
    if (c.customers.has(e.ledgerId) || c.suppliers.has(e.ledgerId) || c.money.has(e.ledgerId)) continue;
    if (c.gst.has(e.ledgerId) || c.tds.has(e.ledgerId)) {
      const l = b.ledgers.get(e.ledgerId)?.data;
      taxes.push({
        name: l?.name ?? 'Tax',
        rate: e.rate || l?.taxRate || null,
        amount: Math.abs(e.amount),
      });
      continue;
    }
    if ((c.sales.has(e.ledgerId) || c.purchases.has(e.ledgerId)) && items.length) continue;
    charges.push({ name: ledgerName(b, e.ledgerId), amount: Math.abs(e.amount) });
  }
  const total = live ? b.voucherAmount(live) : rawVoucherTotal(d as unknown as Data);
  const tax = round2(taxes.reduce((s, t) => s + t.amount, 0));
  const title =
    base === 'Sales'
      ? b.data.gstin
        ? 'Tax Invoice'
        : 'Invoice'
      : base === 'Credit Note'
        ? 'Credit Note'
        : base === 'Debit Note'
          ? 'Debit Note'
          : base === 'Purchase'
            ? 'Purchase Bill'
            : (b.voucherTypes.get(d.voucherTypeId)?.data.name ?? 'Voucher');
  return {
    title,
    company: {
      name: b.data.mailingName || b.data.name,
      address: b.data.address,
      state: b.data.state,
      gstin: b.data.gstin,
      phone: b.data.phone || b.data.mobile,
      email: b.data.email,
      pan: b.data.pan,
    },
    number: d.number,
    date: d.date,
    reference: d.reference ?? '',
    party: {
      name: d.party?.name || pl?.mailingName || pl?.name || '',
      address: d.party?.address || pl?.address || '',
      state: d.party?.state || pl?.state || '',
      gstin: d.party?.gstin || pl?.gstin || '',
    },
    consignee: d.party?.consigneeName
      ? {
          name: d.party.consigneeName,
          address: d.party.consigneeAddress ?? '',
          state: d.party.consigneeState ?? '',
          gstin: d.party.consigneeGstin ?? '',
        }
      : null,
    placeOfSupply: doc?.placeOfSupply || d.party?.placeOfSupply || pl?.state || '',
    items,
    charges,
    taxes,
    taxable: bill?.taxable ?? round2(items.reduce((s, r) => s + r.amount, 0)),
    tax,
    total,
    amountInWords: amountInWords(total),
    narration: d.narration ?? '',
    irn: d.eInvoice?.irn ?? '',
    eWayBill: d.eWayBill?.number ?? '',
    cancelled: Boolean(d.isCancelled),
    deleted: !live,
  };
}

function snapshot(ds: Dataset, q: InsightsQuery, kind: Kind | null, n: number, data: Data): SnapshotVM {
  if (kind === 'voucher') {
    const d = data as unknown as Voucher;
    const base = ds.books.voucherTypes.get(d.voucherTypeId)?.data.base;
    return {
      n,
      title: `${base ? BASE_WORDS[base] : 'Entry'} ${d.number ?? ''} — version ${n}`,
      date: d.date ?? null,
      party: d.partyLedgerId ? ledgerName(ds.books, d.partyLedgerId) : null,
      number: d.number ?? null,
      narration: d.narration ?? '',
      items: itemLines(ds, q, d),
      lines: accountLines(ds, q, d),
      total: rawVoucherTotal(data),
      facts: [],
    };
  }
  const facts = Object.entries(data)
    .filter(([k, v]) => v !== undefined && v !== null && v !== '' && !['tally', 'tallySource'].includes(k))
    .slice(0, 30)
    .map(([k, v]) => {
      const d = diffRecord(ds.books, kind ?? 'ledger', { [k]: undefined }, { [k]: v });
      const f = d.fields[0];
      return { label: f?.label ?? k, value: f?.after ?? String(v) };
    });
  return {
    n,
    title: `${typeof data.name === 'string' ? data.name : 'Record'} — version ${n}`,
    date: null,
    party: null,
    number: null,
    narration: '',
    items: [],
    lines: [],
    total: null,
    facts,
  };
}

/* ----------------------------------------------------------------- ledgers --- */

function ledgerRecord(
  ds: Dataset,
  q: InsightsQuery,
  vm: RecordVM,
  id: string,
  d: Ledger | null,
  tabs: Set<RecordTab>,
): void {
  const b = ds.books;
  const keep = sharedParams(q);
  if (!d) return;
  const c = classify(b);
  const live = b.ledgers.has(id);
  const word = live ? ledgerKindWord(ds, id) : 'Account (ledger)';
  vm.kindWord = word;
  vm.subtitle = [word, d.groupId ? b.groups.get(d.groupId)?.data.name : ''].filter(Boolean).join(' · ');
  const isCustomer = c.customers.has(id);
  const isSupplier = c.suppliers.has(id);
  const sign: 1 | -1 =
    isSupplier || c.loansTaken.has(id) || c.capital.has(id) || c.incomes.has(id) || c.sales.has(id) ? -1 : 1;
  tabs.add('payments');
  tabs.add('related');
  if (live) {
    const bal = round2(b.ledgerBalance(id, ds.today) * sign);
    const label = isCustomer
      ? 'Owes you now'
      : isSupplier
        ? 'You owe now'
        : c.money.has(id)
          ? 'Balance now'
          : 'Balance now';
    vm.amount = {
      value: bal,
      label,
      info: isCustomer
        ? 'What this customer owes you today (negative: they paid you in advance).'
        : isSupplier
          ? 'What you owe this supplier today (negative: you paid in advance).'
          : 'The balance of this account today.',
      tone: c.money.has(id) && bal < 0 ? 'bad' : 'neutral',
    };
    if (isCustomer || isSupplier) {
      const a = partyAgeing(ds, id, isCustomer ? 1 : -1);
      const lp = lastPayment(ds, id, isCustomer ? 1 : -1);
      vm.figures.push(
        {
          label: 'Overdue',
          value: a.overdue,
          unit: 'money',
          href: recordHref(id, 'payments', keep),
          info: 'The part that is past its due date.',
          tone: a.overdue > 0.5 ? 'bad' : 'good',
        },
        {
          label: 'Billed in the period',
          value: round2(
            billIndex(ds)
              .filter(
                (x) =>
                  x.partyId === id &&
                  !x.note &&
                  !x.cancelled &&
                  !x.deleted &&
                  x.date >= q.period.from &&
                  x.date <= q.period.to,
              )
              .reduce((s, x) => s + x.total, 0),
          ),
          unit: 'money',
          href: recordHref(id, 'related', keep),
          info: `Bills ${q.period.phrase}.`,
        },
      );
      vm.sentences.push(
        Math.abs(bal) < 0.5
          ? `${d.name} owes nothing right now.`
          : isCustomer
            ? bal > 0
              ? `${d.name} owes you ${inr(bal)}${a.overdue > 0.5 ? `; ${inr(a.overdue)} of it is overdue (oldest by ${plural(a.oldestOverdueDays, 'day')})` : ''}.`
              : `${d.name} has paid you ${inr(-bal)} in advance.`
            : bal > 0
              ? `You owe ${d.name} ${inr(bal)}${a.overdue > 0.5 ? `; ${inr(a.overdue)} of it is overdue` : ''}.`
              : `You have paid ${d.name} ${inr(-bal)} in advance.`,
      );
      if (lp)
        vm.sentences.push(
          `Last ${isCustomer ? 'payment received' : 'payment made'}: ${inr(lp.amount)} on ${day(lp.date)} (${daysFrom(lp.date, ds.today)} days ago).`,
        );
      if (d.creditLimit) {
        vm.facts.push({
          label: 'Credit limit',
          value: inr(d.creditLimit),
          info: 'The most this customer may owe you at a time.',
        });
        if (bal > d.creditLimit)
          vm.badges.push({
            label: 'Above credit limit',
            tone: 'bad',
            info: `Owes ${inr(bal - d.creditLimit)} more than the limit.`,
          });
      }
      if (vm.tab === 'payments')
        vm.payments = { rows: [], paid: 0, pending: a.overdue, sentence: '', ageing: a.ageing };
    } else
      vm.sentences.push(
        `${d.name} (${word.toLowerCase()}) has a balance of ${inr(Math.abs(bal))}${bal < 0 && c.money.has(id) ? ' below zero' : ''} today.`,
      );
  }
  if (d.creditPeriodDays)
    vm.facts.push({
      label: 'Credit days',
      value: String(d.creditPeriodDays),
      info: 'Days the party gets to pay a bill.',
    });
  if (d.gstin) vm.facts.push({ label: 'GSTIN', value: d.gstin });
  if (d.pan) vm.facts.push({ label: 'PAN', value: d.pan });
  if (d.state) vm.facts.push({ label: 'State', value: d.state });
  if (d.phone) vm.facts.push({ label: 'Phone', value: d.phone });
  if (d.email) vm.facts.push({ label: 'E-mail', value: d.email });
  if (d.address) vm.facts.push({ label: 'Address', value: d.address });
  const bank = bankText(d.bank);
  if (bank)
    vm.facts.push({
      label: 'Bank details',
      value: bank,
      info: 'Where payments to this party go. A change here just before a payment is a known fraud pattern.',
    });
  if (d.openingBalance)
    vm.facts.push({
      label: 'Opening balance',
      value: inr(Math.abs(d.openingBalance)),
      info: 'The balance carried in when the books began.',
    });
  if (isCustomer || isSupplier)
    vm.facts.push({
      label: 'Statement',
      value: 'Open statement',
      href: hrefWith(`/admin/insights/sales/statement/${id}`, q),
    });

  if (vm.tab === 'payments' && live) {
    // Money in / out with this account in the period, with a running balance.
    const rows: PaymentLineVM[] = [];
    let bal = round2(b.ledgerBalance(id, addDays(q.period.from, -1)) * sign);
    for (const p of b.ledgerPostings(id, q.period.from, q.period.to)) {
      const v = b.voucherById.get(p.voucherId);
      if (!v) continue;
      bal = round2(bal + p.amount * sign);
      const vb = b.baseOf(v);
      rows.push({
        key: `${p.voucherId}:${rows.length}`,
        date: p.date,
        label: `${b.voucherTypeName(v)} ${v.data.number}`,
        href: recordHref(v.id, undefined, keep),
        kind: ['Sales', 'Purchase'].includes(vb)
          ? 'bill'
          : ['Credit Note', 'Debit Note'].includes(vb)
            ? 'return'
            : vb === 'Journal'
              ? 'adjustment'
              : 'payment',
        sentence: voucherSentence(ds, v),
        amount: round2(p.amount * sign),
        balance: bal,
      });
    }
    vm.payments = {
      rows: rows.reverse(),
      // Paid = money that lowered the balance in the period (payments and returns); pending = the balance now.
      paid: round2(
        rows.filter((r) => r.kind === 'payment' || r.kind === 'return').reduce((t, r) => t - r.amount, 0),
      ),
      pending: Math.max(0, round2(b.ledgerBalance(id, ds.today) * sign)),
      sentence: `${plural(rows.length, 'entry', 'entries')} ${q.period.phrase}, newest first.`,
      ageing: vm.payments?.ageing ?? null,
    };
  }
  if (vm.tab === 'related' && live) {
    const groups: RelatedGroupVM[] = [];
    if (isCustomer || isSupplier) {
      const bills = billIndex(ds).filter((x) => x.partyId === id);
      groups.push({
        title: 'Bills',
        info: 'Every bill with this party, newest first.',
        rows: bills.slice(0, 100).map((x) => ({
          key: x.id,
          label: `${x.kindWord} ${x.number}`,
          sentence: x.statusText,
          date: x.date,
          amount: x.total,
          href: recordHref(x.id, undefined, keep),
        })),
      });
    }
    const posts = b.ledgerPostings(id);
    const latest = [...new Set(posts.slice(-50).map((p) => p.voucherId))].reverse();
    groups.push({
      title: 'Latest entries',
      info: 'The last 50 entries that use this account.',
      rows: latest
        .map((x) => b.voucherById.get(x))
        .filter((v): v is V => Boolean(v))
        .map((v) => ({
          key: v.id,
          label: `${b.voucherTypeName(v)} ${v.data.number}`,
          sentence: voucherSentence(ds, v),
          date: v.data.date,
          amount: b.voucherAmount(v),
          href: recordHref(v.id, undefined, keep),
        })),
    });
    vm.related = { groups: groups.filter((g) => g.rows.length) };
  }
}

/* -------------------------------------------------------------- stock items --- */

function itemRecord(
  ds: Dataset,
  q: InsightsQuery,
  vm: RecordVM,
  id: string,
  d: StockItem | null,
  tabs: Set<RecordTab>,
): void {
  const b = ds.books;
  const keep = sharedParams(q);
  if (!d) return;
  const live = b.stockItems.has(id);
  const unit = d.unitId ? b.unitSymbol(d.unitId) : '';
  vm.kindWord = 'Stock item';
  vm.subtitle = [
    'Stock item',
    d.groupId ? b.stockGroups.get(d.groupId)?.data.name : '',
    d.categoryId ? b.stockCategories.get(d.categoryId)?.data.name : '',
  ]
    .filter(Boolean)
    .join(' · ');
  tabs.add('items');
  tabs.add('related');
  if (live) {
    const bal = b.stockBalance(id, ds.today);
    vm.amount = {
      value: round2(bal.value),
      label: 'Stock value now',
      info: 'Quantity in hand × average cost.',
      tone: bal.qty < 0 ? 'bad' : 'neutral',
    };
    vm.figures.push(
      {
        label: 'In stock',
        value: round2(bal.qty),
        unit: 'count',
        href: recordHref(id, 'items', keep),
        info: `Quantity in hand today (${unit || 'units'}).`,
        tone: bal.qty < 0 ? 'bad' : 'neutral',
      },
      {
        label: 'Average cost',
        value: round2(bal.rate),
        unit: 'money',
        href: null,
        info: 'What one unit has cost you on average.',
      },
    );
    vm.sentences.push(
      bal.qty < 0
        ? `${d.name} shows ${num(bal.qty, 3)} ${unit} — below zero, which means more was sold or used than was recorded as bought.`
        : `You have ${num(bal.qty, 3)} ${unit} of ${d.name}, worth ${inr(bal.value)}.`,
    );
    if (d.reorderLevel && bal.qty < d.reorderLevel)
      vm.badges.push({
        label: 'Below re-order level',
        tone: 'warn',
        info: `Re-order level is ${num(d.reorderLevel)} ${unit}.`,
      });
  }
  vm.facts.push({ label: 'Unit', value: unit || '—' });
  if (d.hsn)
    vm.facts.push({
      label: 'HSN code',
      value: d.hsn,
      info: 'The government code for this kind of goods (used for GST).',
    });
  if (d.gstRate !== undefined) vm.facts.push({ label: 'GST rate', value: `${d.gstRate}%` });
  if (d.reorderLevel) vm.facts.push({ label: 'Re-order level', value: `${num(d.reorderLevel)} ${unit}` });
  if (d.openingQty)
    vm.facts.push({
      label: 'Opening stock',
      value: `${num(d.openingQty, 3)} ${unit} (${inr(d.openingValue)})`,
    });

  if (vm.tab === 'items' && live) {
    const moves = b.stockMovesOf(id, q.period.from, q.period.to);
    let qty = b.stockBalance(id, addDays(q.period.from, -1)).qty;
    const rows: MovementVM[] = moves.map((m, i) => {
      qty += m.qty;
      const v = b.voucherById.get(m.voucherId);
      return {
        key: `${m.voucherId}:${i}`,
        date: m.date,
        label: v ? `${b.voucherTypeName(v)} ${v.data.number}` : 'Entry',
        href: v ? recordHref(v.id, undefined, keep) : null,
        sentence: v ? voucherSentence(ds, v) : '',
        qtyIn: m.qty > 0 ? m.qty : 0,
        qtyOut: m.qty < 0 ? -m.qty : 0,
        value: m.qty > 0 ? m.inValue : m.outValue,
        balanceQty: round2(qty),
      };
    });
    vm.items = { rows: [], lines: [], movements: rows.reverse(), totals: null };
  }
  if (vm.tab === 'related' && live) {
    const bills = billIndex(ds).filter((x) => {
      const v = b.voucherById.get(x.id);
      return v?.data.inventoryEntries.some((e) => e.stockItemId === id);
    });
    vm.related = {
      groups: [
        {
          title: 'Bills with this item',
          info: 'The latest 50 bills that include this item.',
          rows: bills.slice(0, 50).map((x) => ({
            key: x.id,
            label: `${x.kindWord} ${x.number}`,
            sentence: `${x.partyName} — ${x.statusText}`,
            date: x.date,
            amount: x.total,
            href: recordHref(x.id, undefined, keep),
          })),
        },
      ].filter((g) => g.rows.length),
    };
  }
}

/* ---------------------------------------------------------------- employees --- */

function employeeRecord(
  ds: Dataset,
  q: InsightsQuery,
  vm: RecordVM,
  id: string,
  d: Employee | null,
  tabs: Set<RecordTab>,
): void {
  const b = ds.books;
  const keep = sharedParams(q);
  if (!d) return;
  vm.kindWord = 'Employee';
  vm.subtitle = ['Employee', d.designation].filter(Boolean).join(' · ');
  if (d.employeeNo) vm.facts.push({ label: 'Employee no.', value: d.employeeNo });
  if (d.designation) vm.facts.push({ label: 'Designation', value: d.designation });
  if (d.joinedOn) vm.facts.push({ label: 'Joined on', value: day(d.joinedOn) });
  if (d.resignedOn) vm.facts.push({ label: 'Left on', value: day(d.resignedOn) });
  if (d.phone) vm.facts.push({ label: 'Phone', value: d.phone });
  const bank = bankText(d.bank);
  if (bank) vm.facts.push({ label: 'Bank details', value: bank, info: 'Where the salary goes.' });
  tabs.add('payments');
  const pays = b.vouchers.filter((v) => v.data.payroll?.employees.some((e) => e.employeeId === id));
  let total = 0;
  const rows: PaymentLineVM[] = [];
  for (const v of pays) {
    if (v.data.date < q.period.from || v.data.date > q.period.to) continue;
    const line = v.data.payroll!.employees.find((e) => e.employeeId === id)!;
    const amt = round2(line.lines.reduce((s, l) => s + l.amount, 0));
    total += amt;
    rows.push({
      key: v.id,
      date: v.data.date,
      label: `${b.voucherTypeName(v)} ${v.data.number}`,
      href: recordHref(v.id, undefined, keep),
      kind: 'payment',
      sentence: `Salary entry: ${inr(amt)}`,
      amount: amt,
      balance: 0,
    });
  }
  vm.amount = {
    value: round2(total),
    label: `Pay ${q.period.phrase}`,
    info: 'Total of this person’s lines in salary entries in the period.',
    tone: 'neutral',
  };
  vm.sentences.push(
    pays.length
      ? `${d.name} appears in ${plural(pays.length, 'salary entry', 'salary entries')} in all.`
      : `${d.name} has not been paid through payroll yet.`,
  );
  if (vm.tab === 'payments')
    vm.payments = {
      rows: rows.reverse(),
      paid: round2(total),
      pending: 0,
      sentence: `${plural(rows.length, 'salary entry', 'salary entries')} ${q.period.phrase}.`,
      ageing: null,
    };
}
