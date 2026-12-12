/**
 * Version history of Tally records, from `tally_record_history` (server-written on every save):
 *
 *   · deriveOp       — the op rule the database trigger uses (kept here for tests and the demo);
 *   · versionsOf     — every version of one record, with who saved it and when, and its content;
 *   · createdInfo    — who first made a record and when (history, else the row's own bookkeeping);
 *   · diffRecord     — what changed between two versions, field by field and item by item;
 *   · describeChange — the change as one plain sentence ("Changed the amount of Sales bill 45 from
 *                      ₹50,000 to ₹45,000; removed item 'Denim 12 oz'").
 */
import { EDIT_LOG_IGNORED_FIELDS, sameContent } from '@/lib/tally/store/edit-log';
import type { Books } from '@/lib/tally/engine/books';
import type { Kind, VoucherBase } from '@/lib/tally/types';
import { day, inr, list, num } from './format';
import { BASE_WORDS } from './ledgers';
import type { Dataset, HistoryOp, HistoryRow } from './types';

type Data = Record<string, unknown>;

/** The trigger's rule (migration 13): null = nothing is written (a re-sent tombstone). */
export function deriveOp(
  before: { deleted: boolean } | null,
  after: { deleted: boolean } | null,
): HistoryOp | null {
  if (!after) return before ? 'purge' : null;
  if (!before) return after.deleted ? 'delete' : 'create';
  if (!before.deleted && after.deleted) return 'delete';
  if (before.deleted && !after.deleted) return 'restore';
  if (before.deleted && after.deleted) return null;
  return 'alter';
}

export const OP_LABELS: Record<HistoryOp | 'cancel' | 'uncancel' | 'original', string> = {
  create: 'Created',
  alter: 'Changed',
  delete: 'Deleted',
  restore: 'Brought back',
  purge: 'Removed from the cloud',
  cancel: 'Cancelled',
  uncancel: 'Un-cancelled',
  original: 'Original',
};

/** Plain names of record kinds. */
export const KIND_WORDS: Partial<Record<Kind, string>> = {
  company: 'Company details',
  group: 'Account group',
  ledger: 'Account (ledger)',
  voucherType: 'Voucher type',
  currency: 'Currency',
  costCategory: 'Cost category',
  costCentre: 'Cost centre',
  stockGroup: 'Stock group',
  stockCategory: 'Stock category',
  unit: 'Unit',
  godown: 'Godown',
  stockItem: 'Stock item',
  voucher: 'Entry',
  budget: 'Budget',
  scenario: 'Scenario',
  employeeGroup: 'Employee group',
  employee: 'Employee',
  payHead: 'Pay head',
  attendanceType: 'Attendance type',
  gstPortal: 'GST portal data',
  editLog: 'Tally edit log',
  tdsNature: 'TDS nature',
  tcsNature: 'TCS nature',
  securityRole: 'User role',
  securityUser: 'Tally user',
};

/** Kinds that are bookkeeping, not business records (hidden from the timeline by default). */
export const NOISE_KINDS: ReadonlySet<Kind> = new Set<Kind>(['editLog', 'gstPortal']);

/** The op of a history row as the owner sees it: an alter that (un)cancels a voucher is a cancel. */
export function displayOp(h: HistoryRow): HistoryOp | 'cancel' | 'uncancel' {
  if (h.op === 'alter' && h.kind === 'voucher' && h.data && h.oldData) {
    const was = Boolean(h.oldData.isCancelled);
    const now = Boolean(h.data.isCancelled);
    if (!was && now) return 'cancel';
    if (was && !now) return 'uncancel';
  }
  return h.op;
}

/* ---------------------------------------------------------------- versions --- */

export interface Version {
  /** 1-based version number in the loaded history. */
  n: number;
  op: HistoryOp | 'cancel' | 'uncancel' | 'original';
  at: string | null;
  by: string | null;
  /** Content of this version (null: deleted / unknown). */
  data: Data | null;
  historyId: number | null;
}

/** Current content of a record (live data, or null when deleted / missing). */
export function currentData(ds: Dataset, recordId: string): Data | null {
  const b = ds.books;
  const live =
    b.voucherById.get(recordId) ??
    b.ledgers.get(recordId) ??
    b.stockItems.get(recordId) ??
    b.groups.get(recordId) ??
    b.voucherTypes.get(recordId) ??
    b.godowns.get(recordId) ??
    b.units.get(recordId) ??
    b.stockGroups.get(recordId) ??
    b.stockCategories.get(recordId) ??
    b.costCentres.get(recordId) ??
    (b.company.id === recordId ? b.company : undefined);
  return live ? (live.data as unknown as Data) : null;
}

/**
 * Every version of a record, oldest first. A version's content is the row's `data` when loaded, else the
 * next row's `oldData`, else (latest version) the live record.
 */
export function versionsOf(ds: Dataset, recordId: string): Version[] {
  const rows = ds.historyByRecord.get(recordId) ?? [];
  const out: Version[] = [];
  // History began after the record was made: its first known content is the first row's oldData.
  const first = rows[0];
  if (first && first.op !== 'create' && first.oldData && Object.keys(first.oldData).length) {
    out.push({ n: 0, op: 'original', at: null, by: null, data: first.oldData, historyId: null });
  }
  rows.forEach((h, i) => {
    let data: Data | null | undefined = h.data;
    if (data === undefined) data = rows[i + 1]?.oldData;
    if (data === undefined && i === rows.length - 1) data = currentData(ds, recordId);
    if (h.op === 'delete' || h.op === 'purge') data = null;
    out.push({
      n: 0,
      op: displayOp(h),
      at: h.changedAt,
      by: h.changedBy,
      data: data ?? null,
      historyId: h.id,
    });
  });
  out.forEach((v, i) => (v.n = i + 1));
  return out;
}

/** Who first made a record and when. */
export function createdInfo(
  ds: Dataset,
  recordId: string,
): { at: string | null; by: string | null; source: 'history' | 'record' | 'none' } {
  const rows = ds.historyByRecord.get(recordId);
  const c = rows?.find((h) => h.op === 'create');
  if (c) return { at: c.changedAt, by: c.changedBy, source: 'history' };
  const m = ds.meta.get(recordId);
  if (m?.createdAt) return { at: m.createdAt, by: rows?.[0]?.changedBy ?? m.updatedBy, source: 'record' };
  return { at: null, by: null, source: 'none' };
}

/** The last change (alter / delete / restore) of a record after it was made, if any. */
export function lastChange(ds: Dataset, recordId: string): HistoryRow | null {
  const rows = ds.historyByRecord.get(recordId) ?? [];
  for (let i = rows.length - 1; i >= 0; i--) if (rows[i]!.op !== 'create') return rows[i]!;
  return null;
}

/** Number of saves after creation. */
export function alterCount(ds: Dataset, recordId: string): number {
  return (ds.historyByRecord.get(recordId) ?? []).filter((h) => h.op === 'alter').length;
}

/* -------------------------------------------------------------------- diff --- */

export interface FieldChange {
  field: string;
  label: string;
  before: string;
  after: string;
  /** Amount / party / GST / date: changes that matter to the owner. */
  important: boolean;
}

export interface LineChange {
  type: 'added' | 'removed' | 'changed';
  name: string;
  before?: string;
  after?: string;
}

export interface Diff {
  fields: FieldChange[];
  /** Item (stock) lines of a bill. */
  items: LineChange[];
  /** Account lines of an entry (party, GST, cash…). */
  lines: LineChange[];
  amountBefore: number | null;
  amountAfter: number | null;
  partyChanged: boolean;
  gstChanged: boolean;
  dateChanged: boolean;
  /** Nothing but bookkeeping changed (saved again). */
  same: boolean;
  /** Short sentence fragments ("changed the amount from ₹50,000 to ₹45,000"). */
  parts: string[];
}

const VOUCHER_FIELDS: Record<string, string> = {
  date: 'Date',
  number: 'Number',
  reference: 'Supplier bill no. / reference',
  referenceDate: 'Reference date',
  narration: 'Note (narration)',
  partyLedgerId: 'Party',
  voucherTypeId: 'Type of entry',
  isCancelled: 'Cancelled',
  isOptional: 'Optional (not in the books)',
  isPostDated: 'Post-dated',
  effectiveDate: 'Effective date',
};

const MASTER_FIELDS: Record<string, string> = {
  name: 'Name',
  alias: 'Alias',
  groupId: 'Group',
  parentId: 'Under',
  openingBalance: 'Opening balance',
  openingQty: 'Opening quantity',
  openingValue: 'Opening value',
  openingRate: 'Opening rate',
  creditLimit: 'Credit limit',
  creditPeriodDays: 'Credit period (days)',
  gstin: 'GSTIN',
  pan: 'PAN',
  state: 'State',
  address: 'Address',
  phone: 'Phone',
  email: 'E-mail',
  mailingName: 'Mailing name',
  bank: 'Bank details',
  gstRate: 'GST rate',
  hsn: 'HSN code',
  reorderLevel: 'Re-order level',
  standardCost: 'Standard cost',
  standardPrice: 'Standard selling price',
  taxType: 'Tax type',
  taxRate: 'Tax rate',
  fyStart: 'Financial year start',
  booksFrom: 'Books start',
  gstFilings: 'GST returns filed',
  securityControl: 'Password protection',
};

/** Fields that matter on a master: changing them is reported as important. */
const IMPORTANT_MASTER = new Set([
  'openingBalance',
  'openingValue',
  'openingQty',
  'creditLimit',
  'gstin',
  'bank',
  'groupId',
  'name',
]);

function humanize(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
}

function short(v: unknown, books: Books, key?: string): string {
  if (v === undefined || v === null || v === '') return '(blank)';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (typeof v === 'number') {
    if (key && /balance|value|amount|limit|cost|price|rate$/i.test(key) && !/gstRate|taxRate/.test(key))
      return inr(v);
    return num(v, 2);
  }
  if (typeof v === 'string') {
    if (key === 'partyLedgerId' || key === 'ledgerId')
      return books.ledgers.get(v)?.data.name ?? 'a deleted ledger';
    if (key === 'groupId' || key === 'parentId')
      return (
        books.groups.get(v)?.data.name ??
        books.stockGroups.get(v)?.data.name ??
        books.godowns.get(v)?.data.name ??
        v
      );
    if (key === 'voucherTypeId') return books.voucherTypes.get(v)?.data.name ?? v;
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return day(v);
    return v.length > 120 ? `${v.slice(0, 117)}…` : v;
  }
  if (Array.isArray(v)) return `${v.length} item${v.length === 1 ? '' : 's'}`;
  if (typeof v === 'object') {
    const o = v as Data;
    if (key === 'bank') {
      return (
        [o.accountNo && `A/c ${o.accountNo}`, o.ifsc && `IFSC ${o.ifsc}`, o.bankName]
          .filter(Boolean)
          .join(', ') || '(blank)'
      );
    }
    return Object.entries(o)
      .filter(([, x]) => x !== undefined && x !== '' && typeof x !== 'object')
      .slice(0, 4)
      .map(([k, x]) => `${humanize(k)}: ${String(x)}`)
      .join(', ');
  }
  return String(v);
}

type Entry = { id?: string; ledgerId: string; amount: number };
type Inv = {
  id?: string;
  stockItemId: string;
  qty: number;
  rate: number;
  amount: number;
  discountPct?: number;
  batch?: string;
};

/** Bill / entry total from raw data (the larger of debits and credits; item value when there are no lines). */
export function rawVoucherTotal(d: Data | null | undefined): number {
  if (!d) return 0;
  const entries = (d.ledgerEntries as Entry[] | undefined) ?? [];
  let dr = 0;
  let cr = 0;
  for (const e of entries) {
    if (e.amount > 0) dr += e.amount;
    else cr -= e.amount;
  }
  const t = Math.max(dr, cr);
  if (t) return Math.round(t * 100) / 100;
  const inv = (d.inventoryEntries as Inv[] | undefined) ?? [];
  return Math.round(inv.reduce((s, e) => s + (e.amount || 0), 0) * 100) / 100;
}

function itemName(books: Books, id: string): string {
  return books.stockItems.get(id)?.data.name ?? 'a deleted item';
}

function unitOf(books: Books, itemId: string): string {
  const u = books.stockItems.get(itemId)?.data.unitId;
  return u ? books.unitSymbol(u) : '';
}

function invText(books: Books, e: Inv): string {
  const unit = unitOf(books, e.stockItemId);
  return `${num(e.qty, 3)}${unit ? ` ${unit}` : ''} × ${inr(e.rate)} = ${inr(e.amount)}${e.discountPct ? ` (${num(e.discountPct, 2)}% off)` : ''}`;
}

function diffItems(books: Books, a: Inv[], b: Inv[]): LineChange[] {
  const out: LineChange[] = [];
  const keyOf = (e: Inv) => `${e.stockItemId}|${e.batch ?? ''}`;
  const left = new Map<string, Inv[]>();
  for (const e of a) left.set(keyOf(e), [...(left.get(keyOf(e)) ?? []), e]);
  for (const e of b) {
    const k = keyOf(e);
    const prev = left.get(k)?.shift();
    if (!prev) {
      out.push({ type: 'added', name: itemName(books, e.stockItemId), after: invText(books, e) });
      continue;
    }
    if (
      prev.qty !== e.qty ||
      prev.rate !== e.rate ||
      prev.amount !== e.amount ||
      (prev.discountPct ?? 0) !== (e.discountPct ?? 0)
    ) {
      out.push({
        type: 'changed',
        name: itemName(books, e.stockItemId),
        before: invText(books, prev),
        after: invText(books, e),
      });
    }
  }
  for (const rest of left.values())
    for (const e of rest)
      out.push({ type: 'removed', name: itemName(books, e.stockItemId), before: invText(books, e) });
  return out;
}

function diffLines(books: Books, a: Entry[], b: Entry[]): LineChange[] {
  const sum = (list: Entry[]) => {
    const m = new Map<string, number>();
    for (const e of list) m.set(e.ledgerId, Math.round(((m.get(e.ledgerId) ?? 0) + e.amount) * 100) / 100);
    return m;
  };
  const ma = sum(a);
  const mb = sum(b);
  const out: LineChange[] = [];
  const side = (n: number) => `${inr(Math.abs(n))} ${n >= 0 ? 'Dr' : 'Cr'}`;
  for (const [id, amt] of mb) {
    const name = books.ledgers.get(id)?.data.name ?? 'a deleted ledger';
    if (!ma.has(id)) out.push({ type: 'added', name, after: side(amt) });
    else if (ma.get(id) !== amt)
      out.push({ type: 'changed', name, before: side(ma.get(id)!), after: side(amt) });
  }
  for (const [id, amt] of ma) {
    if (!mb.has(id))
      out.push({
        type: 'removed',
        name: books.ledgers.get(id)?.data.name ?? 'a deleted ledger',
        before: side(amt),
      });
  }
  return out;
}

function isGstLedger(books: Books, id: string): boolean {
  const l = books.ledgers.get(id);
  if (!l) return false;
  return l.data.taxType === 'gst' || /\b(c|s|i|u)gst\b|\bgst\b/i.test(l.data.name);
}

/** What changed from `before` to `after` (either may be null: created / deleted). */
export function diffRecord(books: Books, kind: Kind, before: Data | null, after: Data | null): Diff {
  const diff: Diff = {
    fields: [],
    items: [],
    lines: [],
    amountBefore: null,
    amountAfter: null,
    partyChanged: false,
    gstChanged: false,
    dateChanged: false,
    same: false,
    parts: [],
  };
  const a = before ?? {};
  const b = after ?? {};
  const labels = kind === 'voucher' ? VOUCHER_FIELDS : MASTER_FIELDS;
  const skip = new Set([...EDIT_LOG_IGNORED_FIELDS, 'ledgerEntries', 'inventoryEntries', 'updatedAt']);
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (skip.has(k)) continue;
    if (sameContent(a[k], b[k])) continue;
    const label = labels[k] ?? humanize(k);
    const important =
      kind === 'voucher'
        ? ['date', 'partyLedgerId', 'isCancelled', 'number'].includes(k)
        : IMPORTANT_MASTER.has(k);
    diff.fields.push({
      field: k,
      label,
      before: short(a[k], books, k),
      after: short(b[k], books, k),
      important,
    });
    if (k === 'partyLedgerId') diff.partyChanged = true;
    if (k === 'date') diff.dateChanged = true;
  }
  if (kind === 'voucher') {
    const ea = (a.ledgerEntries as Entry[] | undefined) ?? [];
    const eb = (b.ledgerEntries as Entry[] | undefined) ?? [];
    diff.items = diffItems(
      books,
      (a.inventoryEntries as Inv[] | undefined) ?? [],
      (b.inventoryEntries as Inv[] | undefined) ?? [],
    );
    diff.lines = diffLines(books, ea, eb);
    diff.amountBefore = before ? rawVoucherTotal(a) : null;
    diff.amountAfter = after ? rawVoucherTotal(b) : null;
    const gstOf = (list: Entry[]) =>
      list.filter((e) => isGstLedger(books, e.ledgerId)).reduce((s, e) => s + e.amount, 0);
    diff.gstChanged = Boolean(before && after) && Math.abs(gstOf(ea) - gstOf(eb)) > 0.009;
    // A party line swapped for another is a party change too.
    if (!diff.partyChanged && before && after) {
      const partyLines = (list: Entry[]) =>
        new Set(
          list
            .filter(
              (e) =>
                books.ledgerUnder(e.ledgerId, 'Sundry Debtors') ||
                books.ledgerUnder(e.ledgerId, 'Sundry Creditors'),
            )
            .map((e) => e.ledgerId),
        );
      const pa = partyLines(ea);
      const pb = partyLines(eb);
      diff.partyChanged = pa.size > 0 && pb.size > 0 && ![...pa].every((x) => pb.has(x));
    }
  }
  diff.same = Boolean(before && after) && !diff.fields.length && !diff.items.length && !diff.lines.length;

  // Sentence fragments, most important first.
  const p = diff.parts;
  if (
    diff.amountBefore !== null &&
    diff.amountAfter !== null &&
    Math.abs(diff.amountBefore - diff.amountAfter) > 0.009
  )
    p.push(`changed the amount from ${inr(diff.amountBefore)} to ${inr(diff.amountAfter)}`);
  for (const f of diff.fields) {
    if (f.field === 'isCancelled') p.push(f.after === 'Yes' ? 'cancelled it' : 'un-cancelled it');
    else if (f.field === 'partyLedgerId') p.push(`changed the party from ${f.before} to ${f.after}`);
    else if (f.important || diff.fields.length <= 3)
      p.push(`changed ${f.label.toLowerCase()} from ${f.before} to ${f.after}`);
  }
  const otherFields = diff.fields.filter(
    (f) =>
      !(f.important || diff.fields.length <= 3) && f.field !== 'isCancelled' && f.field !== 'partyLedgerId',
  );
  if (otherFields.length)
    p.push(
      `changed ${list(otherFields.slice(0, 3).map((f) => f.label.toLowerCase()))}${otherFields.length > 3 ? ` and ${otherFields.length - 3} more` : ''}`,
    );
  for (const it of diff.items.slice(0, 4)) {
    if (it.type === 'added') p.push(`added item '${it.name}'`);
    else if (it.type === 'removed') p.push(`removed item '${it.name}'`);
    else p.push(`changed item '${it.name}' (${it.before} → ${it.after})`);
  }
  if (diff.items.length > 4) p.push(`and ${diff.items.length - 4} more item changes`);
  if (diff.gstChanged) p.push('changed the GST');
  if (!p.length && diff.lines.length)
    p.push(`changed ${list(diff.lines.slice(0, 3).map((l) => `'${l.name}'`))}`);
  if (diff.same) p.push('saved it again with no change');
  return diff;
}

/* ------------------------------------------------------------- sentences --- */

/** "Sales bill 45" for a voucher id (from current data, else the history's last content). */
export function recordLabel(ds: Dataset, recordId: string, kind?: Kind, data?: Data | null): string {
  const b = ds.books;
  const v = b.voucherById.get(recordId);
  const d = data ?? (v ? (v.data as unknown as Data) : null) ?? lastKnownData(ds, recordId);
  const k = kind ?? ds.meta.get(recordId)?.kind;
  if (k === 'voucher' && d) {
    const vt = b.voucherTypes.get(String(d.voucherTypeId));
    const base = vt?.data.base as VoucherBase | undefined;
    const word = base ? BASE_WORDS[base] : 'Entry';
    return `${word}${d.number ? ` ${String(d.number)}` : ''}`;
  }
  const name = d && typeof d.name === 'string' ? d.name : '';
  const kw = (k && KIND_WORDS[k]) || 'Record';
  return name ? `${kw} '${name}'` : kw;
}

/** The last content a record had (current data, or the newest non-empty history content). */
export function lastKnownData(ds: Dataset, recordId: string): Data | null {
  const cur = currentData(ds, recordId);
  if (cur) return cur;
  const rows = ds.historyByRecord.get(recordId) ?? [];
  for (let i = rows.length - 1; i >= 0; i--) {
    const h = rows[i]!;
    if (h.data && Object.keys(h.data).length) return h.data;
    if (h.oldData && Object.keys(h.oldData).length) return h.oldData;
  }
  return null;
}

/** One plain sentence for one history row (without the who/when). */
export function describeChange(ds: Dataset, h: HistoryRow): string {
  const label = recordLabel(
    ds,
    h.recordId,
    h.kind,
    h.data && Object.keys(h.data).length ? h.data : (h.oldData ?? null),
  );
  const op = displayOp(h);
  const amountOf = (d: Data | null | undefined) => (h.kind === 'voucher' && d ? rawVoucherTotal(d) : 0);
  switch (op) {
    case 'create': {
      const amt = amountOf(h.data ?? currentData(ds, h.recordId));
      return `Created ${label}${amt ? ` for ${inr(amt)}` : ''}`;
    }
    case 'delete': {
      const amt = amountOf(h.oldData);
      return `Deleted ${label}${amt ? ` (it was for ${inr(amt)})` : ''}`;
    }
    case 'purge':
      return `Removed ${label} from the cloud copy`;
    case 'restore':
      return `Brought back ${label}`;
    case 'cancel':
      return `Cancelled ${label}${h.oldData ? ` (it was for ${inr(amountOf(h.oldData))})` : ''}`;
    case 'uncancel':
      return `Un-cancelled ${label}`;
    case 'alter': {
      if (h.data === undefined || h.oldData === undefined) return `Changed ${label}`;
      const d = diffRecord(ds.books, h.kind, h.oldData ?? null, h.data ?? null);
      if (!d.parts.length) return `Changed ${label}`;
      const [first, ...rest] = d.parts;
      const more = rest.length
        ? `; ${rest.slice(0, 3).join('; ')}${rest.length > 3 ? '; and more' : ''}`
        : '';
      // "changed the amount from ₹50,000 to ₹45,000" → "Changed the amount of Sales bill 45 from ₹50,000 to ₹45,000"
      const amount = /^changed the amount from (.+)$/.exec(first!);
      if (amount) return `Changed the amount of ${label} from ${amount[1]}${more}`;
      if (d.same) return `Saved ${label} again with no change`;
      return `Changed ${label}: ${first}${more}`;
    }
  }
}
