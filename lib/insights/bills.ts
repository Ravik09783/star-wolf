/**
 * The bill index: every sales / purchase bill and credit / debit note of the company — live ones from the
 * books and deleted ones from the history — with what the owner wants to know about each: amount, GST,
 * discount, how much is paid, whether it is overdue (and by how many days), who made it and when, whether
 * it was changed, cancelled or deleted. Built once per Dataset (WeakMap).
 *
 * Payments come from Tally's bill-wise allocations (engine/bills billMovements): a receipt "against bill 45"
 * pays bill 45. A party without bill-wise details shows "Payment not linked".
 */
import { billKey, billMovements, dueDateOf, type BillMovement } from '@/lib/tally/engine/bills';
import { gstDocOf } from '@/lib/tally/engine/gst-reports';
import { round2 } from '@/lib/tally/format';
import type { ISODate, TallyRecord, VoucherBase } from '@/lib/tally/types';
import { dataOf } from './flags/helpers';
import { inr, plural } from './format';
import { alterCount, createdInfo, lastChange, rawVoucherTotal } from './history';
import { BASE_WORDS, BILL_BASES, classify, ledgerName, partyOf } from './ledgers';
import { daysFrom } from './periods';
import type { Dataset } from './types';

type V = TallyRecord<'voucher'>;
type Data = Record<string, unknown>;

export type BillStatus =
  | 'paid'
  | 'part'
  | 'unpaid'
  | 'overdue'
  | 'cash'
  | 'untracked'
  | 'cancelled'
  | 'deleted'
  | 'optional'
  | 'open-note'
  | 'adjusted';

export const BILL_STATUS_WORDS: Record<BillStatus, string> = {
  paid: 'Fully paid',
  part: 'Part paid',
  unpaid: 'Not paid yet',
  overdue: 'Overdue',
  cash: 'Paid on the spot',
  untracked: 'Payment not linked',
  cancelled: 'Cancelled',
  deleted: 'Deleted',
  optional: 'Not counted (optional)',
  'open-note': 'Not set against a bill yet',
  adjusted: 'Set against a bill',
};

export const BILL_STATUS_HELP: Record<BillStatus, string> = {
  paid: 'The whole bill has been paid.',
  part: 'Some of the bill has been paid; the rest is still pending.',
  unpaid: 'Nothing has been paid yet, but the due date has not passed.',
  overdue: 'The due date has passed and money is still pending.',
  cash: 'The bill was paid in cash or by bank at the time of the sale.',
  untracked:
    'Your accountant did not link payments to this bill (no bill-wise details), so its payment status is unknown.',
  cancelled: 'The bill was cancelled; it counts as zero.',
  deleted: 'The bill was deleted from the books. Its last content is kept in the history.',
  optional: 'Marked optional in Tally: it does not affect your accounts.',
  'open-note': 'This return / correction has not been set against a bill yet.',
  adjusted: 'This return / correction has been set against a bill.',
};

export type BillTone = 'good' | 'warn' | 'bad' | 'neutral';

const TONE: Record<BillStatus, BillTone> = {
  paid: 'good',
  cash: 'good',
  adjusted: 'good',
  part: 'warn',
  unpaid: 'neutral',
  'open-note': 'warn',
  untracked: 'neutral',
  overdue: 'bad',
  cancelled: 'bad',
  deleted: 'bad',
  optional: 'neutral',
};

export interface BillInfo {
  id: string;
  base: VoucherBase;
  /** "Sales bill", "Purchase bill", "Sales return (credit note)"… */
  kindWord: string;
  side: 'sales' | 'purchase';
  /** Credit / debit note (a return or correction). */
  note: boolean;
  number: string;
  /** Supplier's bill number (purchases) / reference. */
  reference: string | null;
  date: ISODate;
  partyId: string | null;
  partyName: string;
  /** Item lines. */
  items: number;
  /** Value before GST. */
  taxable: number;
  gst: number;
  total: number;
  discount: number;
  /** The bill-wise reference name payments are matched on. */
  billName: string | null;
  dueDate: ISODate | null;
  paid: number;
  pending: number;
  /** Days past the due date (0 when not overdue). */
  overdueDays: number;
  /** Days until the due date (null when no due date / already due). */
  dueInDays: number | null;
  lastPaymentDate: ISODate | null;
  status: BillStatus;
  /** "Overdue by 12 days — ₹4,200 pending" */
  statusText: string;
  tone: BillTone;
  cancelled: boolean;
  deleted: boolean;
  optional: boolean;
  /** Number of saves after creation. */
  altered: number;
  madeBy: string | null;
  madeAt: string | null;
  changedBy: string | null;
  changedAt: string | null;
  deletedBy: string | null;
  deletedAt: string | null;
  narration: string;
}

const cache = new WeakMap<Dataset, BillInfo[]>();

function sideOf(base: VoucherBase): 'sales' | 'purchase' {
  return base === 'Sales' || base === 'Credit Note' ? 'sales' : 'purchase';
}

/** Movements of one ledger grouped by bill name (memo per Dataset + ledger). */
const groupCache = new WeakMap<Dataset, Map<string, Map<string, BillMovement[]>>>();
export function movementsByBill(ds: Dataset, ledgerId: string): Map<string, BillMovement[]> {
  let perLedger = groupCache.get(ds);
  if (!perLedger) groupCache.set(ds, (perLedger = new Map()));
  const hit = perLedger.get(ledgerId);
  if (hit) return hit;
  const m = new Map<string, BillMovement[]>();
  for (const mv of billMovements(ds.books, ledgerId)) {
    if (mv.type === 'on-account' || !mv.name.trim()) continue;
    const k = billKey(mv.name);
    const list = m.get(k);
    if (list) list.push(mv);
    else m.set(k, [mv]);
  }
  perLedger.set(ledgerId, m);
  return m;
}

function discountOf(ds: Dataset, d: Pick<V['data'], 'inventoryEntries' | 'ledgerEntries'>): number {
  const c = classify(ds.books);
  let t = 0;
  for (const e of d.inventoryEntries ?? []) {
    if (e.discountPct) t += (e.qty * e.rate * e.discountPct) / 100;
  }
  for (const e of d.ledgerEntries ?? []) if (c.discount.has(e.ledgerId)) t += Math.abs(e.amount);
  return round2(t);
}

function gstOfRaw(ds: Dataset, d: Pick<V['data'], 'ledgerEntries'>): number {
  const c = classify(ds.books);
  return round2(
    (d.ledgerEntries ?? []).filter((e) => c.gst.has(e.ledgerId)).reduce((s, e) => s + Math.abs(e.amount), 0),
  );
}

function statusText(b: Pick<BillInfo, 'status' | 'pending' | 'overdueDays' | 'dueInDays' | 'paid'>): string {
  switch (b.status) {
    case 'overdue':
      return `Overdue by ${plural(b.overdueDays, 'day')} — ${inr(b.pending)} pending`;
    case 'part':
      return `Part paid — ${inr(b.pending)} still pending`;
    case 'unpaid':
      return b.dueInDays !== null ? `Not paid yet — due in ${plural(b.dueInDays, 'day')}` : 'Not paid yet';
    case 'open-note':
      return `Not set against a bill yet — ${inr(b.pending)}`;
    default:
      return BILL_STATUS_WORDS[b.status];
  }
}

function liveBill(ds: Dataset, v: V): BillInfo {
  const b = ds.books;
  const base = b.baseOf(v);
  const c = classify(b);
  const side = sideOf(base);
  const note = base === 'Credit Note' || base === 'Debit Note';
  const party = partyOf(b, v);
  const total = b.voucherAmount(v);
  let taxable = 0;
  let gst = 0;
  const doc = gstDocOf(b, v);
  if (doc) {
    taxable = round2(doc.lines.reduce((s, l) => s + l.taxable, 0));
    gst = round2(doc.tax);
  } else {
    gst = gstOfRaw(ds, v.data);
    taxable = round2(v.data.inventoryEntries.reduce((s, e) => s + (e.amount || 0), 0) || total - gst);
  }

  const cancelled = Boolean(v.data.isCancelled);
  const optional = Boolean(v.data.isOptional);
  const made = createdInfo(ds, v.id);
  const last = lastChange(ds, v.id);

  // Bill-wise reference of the party line.
  const partyLine = party ? v.data.ledgerEntries.find((e) => e.ledgerId === party) : undefined;
  const allocs = partyLine?.billAllocations ?? [];
  const fresh = allocs.filter((a) => a.type === 'new' && a.name.trim());
  const agst = allocs.filter((a) => a.type === 'agst');
  const billName = fresh[0]?.name.trim() ?? agst[0]?.name.trim() ?? null;
  const creditDays =
    fresh[0]?.creditDays ?? (party ? b.ledgers.get(party)?.data.creditPeriodDays : undefined);
  const dueDate = fresh.length ? dueDateOf(v.data.date, creditDays ?? null) : null;

  let paid = 0;
  let pending = 0;
  let lastPaymentDate: ISODate | null = null;
  let status: BillStatus;
  const today = ds.today;
  const paidOnSpot = v.data.ledgerEntries.some((e) => c.money.has(e.ledgerId)) && (!party || !partyLine);

  if (cancelled) status = 'cancelled';
  else if (optional) status = 'optional';
  else if (paidOnSpot) {
    status = 'cash';
    paid = total;
  } else if (note) {
    if (fresh.length && party) {
      const orig = fresh
        .filter((a) => billKey(a.name) === billKey(billName!))
        .reduce((s, a) => s + a.amount, 0);
      const moves = (movementsByBill(ds, party).get(billKey(billName!)) ?? []).filter((m) => m.date <= today);
      const bal = round2(moves.reduce((s, m) => s + m.amount, 0));
      pending = Math.sign(bal) === Math.sign(orig) ? Math.abs(bal) : 0;
      paid = round2(Math.abs(orig) - pending);
      status = pending > 0.5 ? 'open-note' : 'adjusted';
    } else status = agst.length ? 'adjusted' : party ? 'untracked' : 'adjusted';
  } else if (!fresh.length || !party) {
    status = 'untracked';
  } else {
    const key = billKey(billName!);
    const orig = fresh.filter((a) => billKey(a.name) === key).reduce((s, a) => s + a.amount, 0);
    const moves = (movementsByBill(ds, party).get(key) ?? []).filter((m) => m.date <= today);
    const bal = round2(moves.reduce((s, m) => s + m.amount, 0));
    pending = Math.sign(bal) === Math.sign(orig) ? round2(Math.min(Math.abs(bal), Math.abs(orig))) : 0;
    paid = round2(Math.abs(orig) - pending);
    for (const m of moves)
      if (m.voucherId !== v.id && m.type === 'agst' && (!lastPaymentDate || m.date > lastPaymentDate))
        lastPaymentDate = m.date;
    if (pending <= 0.5) status = 'paid';
    else if (dueDate && dueDate < today) status = 'overdue';
    else if (paid > 0.5) status = 'part';
    else status = 'unpaid';
  }
  const overdueDays = status === 'overdue' && dueDate ? daysFrom(dueDate, today) : 0;
  const dueInDays = dueDate && dueDate >= today && pending > 0.5 ? daysFrom(today, dueDate) : null;
  const info: BillInfo = {
    id: v.id,
    base,
    kindWord: BASE_WORDS[base],
    side,
    note,
    number: v.data.number,
    reference: v.data.reference?.trim() || null,
    date: v.data.date,
    partyId: party,
    partyName: party ? ledgerName(b, party) : paidOnSpot ? 'Cash customer' : '—',
    items: v.data.inventoryEntries.length,
    taxable,
    gst,
    total,
    discount: discountOf(ds, v.data),
    billName,
    dueDate,
    paid,
    pending,
    overdueDays,
    dueInDays,
    lastPaymentDate,
    status,
    statusText: '',
    tone: TONE[status],
    cancelled,
    deleted: false,
    optional,
    altered: alterCount(ds, v.id),
    madeBy: made.by,
    madeAt: made.at,
    changedBy: last && last.op !== 'create' ? last.changedBy : null,
    changedAt: last && last.op !== 'create' ? last.changedAt : null,
    deletedBy: null,
    deletedAt: null,
    narration: v.data.narration ?? '',
  };
  info.statusText = statusText(info);
  return info;
}

function deletedBill(ds: Dataset, recordId: string): BillInfo | null {
  const rows = ds.historyByRecord.get(recordId) ?? [];
  const del = [...rows].reverse().find((h) => h.op === 'delete' || h.op === 'purge');
  if (!del) return null;
  // Last known content: the delete row's oldData, else the newest content before it.
  let data: Data | null = del.oldData && Object.keys(del.oldData).length ? del.oldData : null;
  if (!data) for (let i = rows.indexOf(del) - 1; i >= 0 && !data; i--) data = dataOf(rows[i]!);
  if (!data) return null;
  const b = ds.books;
  const base = b.voucherTypes.get(String(data.voucherTypeId))?.data.base;
  if (!base || !BILL_BASES.has(base)) return null;
  const d = data as unknown as V['data'];
  const c = classify(b);
  let party: string | null =
    d.partyLedgerId && (c.customers.has(d.partyLedgerId) || c.suppliers.has(d.partyLedgerId))
      ? d.partyLedgerId
      : null;
  if (!party)
    party =
      (d.ledgerEntries ?? []).find((e) => c.customers.has(e.ledgerId) || c.suppliers.has(e.ledgerId))
        ?.ledgerId ?? null;
  const total = rawVoucherTotal(data);
  const gst = gstOfRaw(ds, d);
  const made = createdInfo(ds, recordId);
  const info: BillInfo = {
    id: recordId,
    base,
    kindWord: BASE_WORDS[base],
    side: sideOf(base),
    note: base === 'Credit Note' || base === 'Debit Note',
    number: String(d.number ?? ''),
    reference: d.reference?.trim() || null,
    date: String(d.date ?? '').slice(0, 10),
    partyId: party,
    partyName: party ? ledgerName(b, party) : '—',
    items: (d.inventoryEntries ?? []).length,
    taxable: round2((d.inventoryEntries ?? []).reduce((s, e) => s + (e.amount || 0), 0) || total - gst),
    gst,
    total,
    discount: discountOf(ds, {
      inventoryEntries: d.inventoryEntries ?? [],
      ledgerEntries: d.ledgerEntries ?? [],
    }),
    billName: null,
    dueDate: null,
    paid: 0,
    pending: 0,
    overdueDays: 0,
    dueInDays: null,
    lastPaymentDate: null,
    status: 'deleted',
    statusText: BILL_STATUS_WORDS.deleted,
    tone: 'bad',
    cancelled: Boolean(d.isCancelled),
    deleted: true,
    optional: Boolean(d.isOptional),
    altered: rows.filter((h) => h.op === 'alter').length,
    madeBy: made.by,
    madeAt: made.at,
    changedBy: null,
    changedAt: null,
    deletedBy: del.changedBy,
    deletedAt: del.changedAt,
    narration: d.narration ?? '',
  };
  return info;
}

/** Every bill of the company (newest first): live ones and deleted ones known from the history. */
export function billIndex(ds: Dataset): BillInfo[] {
  const hit = cache.get(ds);
  if (hit) return hit;
  const out: BillInfo[] = [];
  for (const v of ds.books.vouchers) {
    if (!BILL_BASES.has(ds.books.baseOf(v))) continue;
    out.push(liveBill(ds, v));
  }
  for (const [id, rows] of ds.historyByRecord) {
    if (rows[0]?.kind !== 'voucher' || ds.books.voucherById.has(id)) continue;
    if (!rows.some((h) => h.op === 'delete' || h.op === 'purge')) continue;
    const d = deletedBill(ds, id);
    if (d) out.push(d);
  }
  out.sort((a, b) =>
    a.date === b.date
      ? b.number.localeCompare(a.number, undefined, { numeric: true })
      : a.date < b.date
        ? 1
        : -1,
  );
  cache.set(ds, out);
  return out;
}

const byIdCache = new WeakMap<Dataset, Map<string, BillInfo>>();
export function billById(ds: Dataset, id: string): BillInfo | undefined {
  let m = byIdCache.get(ds);
  if (!m) byIdCache.set(ds, (m = new Map(billIndex(ds).map((b) => [b.id, b]))));
  return m.get(id);
}

/** Does a bill count towards sales / purchase figures (not cancelled, deleted or optional)? */
export function billCounts(b: BillInfo): boolean {
  return !b.cancelled && !b.deleted && !b.optional;
}
