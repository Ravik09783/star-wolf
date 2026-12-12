/**
 * Global search (basic section L): one box finds bills and entries (number, supplier bill no., note,
 * party, amount — "45000", "45,000" or "₹45,000" match amounts within ±₹1), parties, items, history
 * changes and Tally events. Results are grouped, with the matched text's ranges for highlighting.
 */
import { round2 } from '@/lib/tally/format';
import type { TallyRecord, VoucherBase } from '@/lib/tally/types';
import { billIndex } from '../bills';
import { buildFrame, type FrameVM } from '../frame';
import { dateTime, day, inr, plural } from '../format';
import { describeChange, NOISE_KINDS } from '../history';
import { BILL_BASES, classify, voucherLabel } from '../ledgers';
import { recordHref } from '../pages';
import { sharedParams } from '../query';
import { voucherSentence } from '../sentences';
import type { Dataset, InsightsQuery } from '../types';
import { personVM } from './parts';
import { detailText, eventWord } from './record';
import { amountQuery } from './sales';

export type SearchGroup = 'Bills' | 'Payments' | 'Stock' | 'Parties' | 'Items' | 'Changes' | 'Events';

/** Voucher bases that move goods, not money: they are listed under Stock, not Payments. */
export const STOCK_BASES: ReadonlySet<VoucherBase> = new Set<VoucherBase>([
  'Stock Journal',
  'Manufacturing Journal',
  'Physical Stock',
  'Delivery Note',
  'Receipt Note',
  'Rejections In',
  'Rejections Out',
  'Material In',
  'Material Out',
]);

export interface SearchItemVM {
  key: string;
  label: string;
  sentence: string;
  href: string | null;
  date: string | null;
  amount: number | null;
  /** [start, end) ranges of `label` that matched. */
  labelMatch: [number, number][];
  /** [start, end) ranges of `sentence` that matched. */
  match: [number, number][];
}

export interface SearchGroupVM {
  group: SearchGroup;
  count: number;
  items: SearchItemVM[];
}

export interface SearchVM {
  frame: FrameVM;
  q: string;
  groups: SearchGroupVM[];
  total: number;
  sentence: string;
  empty: string;
  tips: string[];
}

export const SEARCH_LIMIT = 20;

/** Words that ask for a bill as printed ("print 45"); they are dropped from the match. */
const PRINT_WORDS = new Set(['print', 'printed', 'printout']);

/** Every [start, end) range where any of the words occurs (case-insensitive), merged. */
export function highlight(text: string, q: string): [number, number][] {
  if (!q.trim() || !text) return [];
  const lower = text.toLowerCase();
  const words = [q.trim().toLowerCase(), ...q.trim().toLowerCase().split(/\s+/)].filter(
    (w, i, a) => w && a.indexOf(w) === i,
  );
  const ranges: [number, number][] = [];
  for (const w of words) {
    let i = lower.indexOf(w);
    while (i >= 0) {
      ranges.push([i, i + w.length]);
      i = lower.indexOf(w, i + w.length);
    }
  }
  // Amounts typed without commas still highlight "45,000" in the text.
  const amt = amountQuery(q);
  if (amt !== null) {
    const formatted = inr(amt).replace('₹', '');
    let i = text.indexOf(formatted);
    while (i >= 0) {
      ranges.push([i, i + formatted.length]);
      i = text.indexOf(formatted, i + formatted.length);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}

/** Text matches when every word of the query occurs in it. */
function textMatches(text: string, q: string): boolean {
  const lower = text.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => lower.includes(w));
}

export function buildSearchVM(ds: Dataset, q: InsightsQuery): SearchVM {
  const query = q.q.trim();
  // "print 45" / "bill 45 printed": find the bill and open it straight on its As printed tab.
  const words = query.split(/\s+/).filter(Boolean);
  const asPrinted = words.length > 1 && words.some((w) => PRINT_WORDS.has(w.toLowerCase()));
  const find = asPrinted ? words.filter((w) => !PRINT_WORDS.has(w.toLowerCase())).join(' ') : query;
  const keep = sharedParams(q);
  const frame = buildFrame(ds, q, 'search', { breadcrumbs: query ? [{ label: `“${query}”` }] : [] });
  const tips = [
    'Type a bill number (45), a supplier bill number (SF/2291), a party or item name, or an amount (45000 or 45,000).',
    'Words are matched anywhere: "shah fab" finds Shah Fabrics.',
    'Add "print" to open a bill the way it was printed: print 45.',
    'Press / or Ctrl+K on any page to jump to the search box.',
  ];
  if (!query)
    return {
      frame,
      q: '',
      groups: [],
      total: 0,
      sentence: '',
      empty: 'Type something to search all bills, payments, parties, items and changes.',
      tips,
    };

  const b = ds.books;
  const c = classify(b);
  const amt = amountQuery(find);
  const near = (x: number | null | undefined) =>
    amt !== null && x !== null && x !== undefined && Math.abs(x - amt) <= 1;
  const groups = new Map<SearchGroup, SearchItemVM[]>();
  const add = (g: SearchGroup, item: Omit<SearchItemVM, 'labelMatch' | 'match'>) => {
    const list = groups.get(g) ?? [];
    list.push({ ...item, labelMatch: highlight(item.label, find), match: highlight(item.sentence, find) });
    groups.set(g, list);
  };

  // Bills (live and deleted).
  for (const bill of billIndex(ds)) {
    const label = `${bill.kindWord} ${bill.number}`;
    const text = `${label} ${bill.reference ?? ''} ${bill.partyName} ${bill.narration}`;
    if (!near(bill.total) && !near(bill.taxable) && !textMatches(text, find)) continue;
    add('Bills', {
      key: bill.id,
      label,
      sentence: `${bill.partyName} — ${inr(bill.total)} on ${day(bill.date)}${bill.reference ? ` (their no. ${bill.reference})` : ''} — ${bill.statusText}${bill.narration ? ` — ${bill.narration}` : ''}`,
      href: recordHref(bill.id, asPrinted ? 'print' : undefined, keep),
      date: bill.date,
      amount: bill.total,
    });
  }
  // Payments, receipts and other non-bill entries; stock movements (transfers, production, counts,
  // delivery and receipt notes) go under Stock.
  for (let i = b.vouchers.length - 1; i >= 0; i--) {
    const v: TallyRecord<'voucher'> = b.vouchers[i]!;
    const base = b.baseOf(v);
    if (BILL_BASES.has(base)) continue;
    const label = voucherLabel(b, v);
    const sentence = voucherSentence(ds, v);
    const text = `${label} ${sentence} ${v.data.narration ?? ''} ${v.data.reference ?? ''} ${v.data.ledgerEntries.map((e) => e.instrumentNo ?? '').join(' ')}`;
    const amount = b.voucherAmount(v);
    if (!near(amount) && !textMatches(text, find)) continue;
    add(STOCK_BASES.has(base) ? 'Stock' : 'Payments', {
      key: v.id,
      label,
      sentence: `${day(v.data.date)} — ${sentence}${v.data.narration ? ` — ${v.data.narration}` : ''}`,
      href: recordHref(v.id, undefined, keep),
      date: v.data.date,
      amount,
    });
  }
  // Parties and other ledgers.
  for (const l of b.ledgers.values()) {
    const text = `${l.data.name} ${l.data.alias ?? ''} ${l.data.gstin ?? ''} ${l.data.phone ?? ''} ${l.data.email ?? ''}`;
    if (!textMatches(text, find)) continue;
    const party = c.customers.has(l.id) ? 'Customer' : c.suppliers.has(l.id) ? 'Supplier' : 'Account';
    const bal = round2(b.ledgerBalance(l.id, ds.today));
    add('Parties', {
      key: l.id,
      label: l.data.name,
      sentence: `${party}${l.data.gstin ? ` · GSTIN ${l.data.gstin}` : ''}${l.data.phone ? ` · ${l.data.phone}` : ''} · balance ${inr(Math.abs(bal))} ${bal >= 0 ? 'Dr' : 'Cr'}`,
      href: recordHref(l.id, undefined, keep),
      date: null,
      amount: bal,
    });
  }
  // Items.
  for (const it of b.stockItems.values()) {
    const text = `${it.data.name} ${it.data.alias ?? ''} ${it.data.partNo ?? ''} ${it.data.hsn ?? ''} ${it.data.description ?? ''}`;
    if (!textMatches(text, find)) continue;
    const bal = b.stockBalance(it.id, ds.today);
    const unit = it.data.unitId ? b.unitSymbol(it.data.unitId) : '';
    add('Items', {
      key: it.id,
      label: it.data.name,
      sentence: `In stock: ${round2(bal.qty)} ${unit}, worth ${inr(bal.value)}${it.data.hsn ? ` · HSN ${it.data.hsn}` : ''}`,
      href: recordHref(it.id, undefined, keep),
      date: null,
      amount: bal.value,
    });
  }
  // Changes (history sentences), newest first.
  let changes = 0;
  for (let i = ds.history.length - 1; i >= 0 && changes < 500; i--) {
    const h = ds.history[i]!;
    if (NOISE_KINDS.has(h.kind)) continue;
    const sentence = describeChange(ds, h);
    const who = personVM(ds, h.changedBy).name;
    if (!textMatches(`${sentence} ${who}`, find)) continue;
    changes++;
    add('Changes', {
      key: `h${h.id}`,
      label: `${who} · ${dateTime(h.changedAt)}`,
      sentence,
      href: recordHref(h.recordId, 'history', keep),
      date: h.changedAt.slice(0, 10),
      amount: null,
    });
  }
  // Events.
  for (let i = ds.events.length - 1; i >= 0; i--) {
    const e = ds.events[i]!;
    if (e.event === 'heartbeat') continue;
    const who = personVM(ds, e.userId).name;
    const sentence = `${eventWord(e.event)}${detailText(e.detail ?? {}) ? ` — ${detailText(e.detail ?? {})}` : ''}`;
    if (!textMatches(`${sentence} ${who}`, find)) continue;
    add('Events', {
      key: `e${e.id}`,
      label: `${who} · ${dateTime(e.at)}`,
      sentence,
      href: null,
      date: e.at.slice(0, 10),
      amount: null,
    });
  }

  const order: SearchGroup[] = ['Bills', 'Payments', 'Stock', 'Parties', 'Items', 'Changes', 'Events'];
  const out: SearchGroupVM[] = order
    .filter((g) => groups.get(g)?.length)
    .map((g) => {
      const list = groups.get(g)!;
      // Exact number / name matches first.
      const exact = (s: SearchItemVM) =>
        s.label.toLowerCase().endsWith(` ${find.toLowerCase()}`) ||
        s.label.toLowerCase() === find.toLowerCase()
          ? 0
          : 1;
      list.sort((a, b2) => exact(a) - exact(b2));
      return { group: g, count: list.length, items: list.slice(0, SEARCH_LIMIT) };
    })
    // A group whose best result matches by name or number ("Pune Retail Mart", "Sales bill 45") comes first.
    .map((g, i) => ({ g, i, named: g.items[0]?.labelMatch.length ? 0 : 1 }))
    .sort((x, y) => x.named - y.named || x.i - y.i)
    .map((x) => x.g);
  const total = out.reduce((s, g) => s + g.count, 0);
  return {
    frame,
    q: query,
    groups: out,
    total,
    sentence: total ? `${plural(total, 'result')} for “${query}”.` : '',
    empty: `Nothing found for “${query}”. Check the spelling, or try part of a name or number.`,
    tips,
  };
}
