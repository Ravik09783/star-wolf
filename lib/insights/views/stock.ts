/**
 * Stock ("What's in stock?"): every item with quantity on hand, value, rate, low / negative badges and its
 * last movement, as on the end of the period (today by default). Values are Tally's stock valuation, so
 * the total equals `books.stockValue(date)`. ?filter=low|negative|all, ?q= search, ?sort=value|qty|name|moved.
 */
import { round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { cached } from '../analytics/core';
import { comparison, type ComparisonVM, plain } from '../analytics/trends';
import { buildFrame, type FrameVM } from '../frame';
import { day, inrShort, num, plural, relativeDay } from '../format';
import { voucherLabel } from '../ledgers';
import { pageById, recordHref } from '../pages';
import { shiftMonths } from '../periods';
import { selfHref } from '../query';
import type { Dataset, InsightsQuery } from '../types';
import { capped, matches, type ChipVM, type FigureVM } from './parts';

export type StockFilter = 'all' | 'low' | 'negative' | 'none';

export interface StockRowVM {
  id: string;
  name: string;
  group: string;
  category: string;
  qty: number;
  unit: string;
  qtyText: string;
  rate: number;
  value: number;
  reorderLevel: number | null;
  badge: 'negative' | 'low' | 'none' | null;
  badgeText: string | null;
  lastMoved: ISODate | null;
  lastMovedText: string;
  lastVoucher: string | null;
  lastVoucherHref: string | null;
  href: string;
}

export interface StockGroupVM {
  id: string;
  name: string;
  value: number;
  items: number;
  share: number;
}

export interface StockVM {
  frame: FrameVM;
  asOf: ISODate;
  filter: StockFilter;
  chips: ChipVM[];
  summary: FigureVM[];
  sentences: string[];
  totals: { value: number; items: number; low: number; negative: number; none: number };
  groups: StockGroupVM[];
  rows: StockRowVM[];
  total: number;
  truncated: boolean;
  sort: string;
  sorts: { id: string; label: string; href: string; active: boolean }[];
  vsMonthAgo: ComparisonVM | null;
  empty: string;
}

const PATH = pageById('stock').href;
const FILTERS: StockFilter[] = ['all', 'low', 'negative', 'none'];
const FILTER_LABELS: Record<StockFilter, string> = {
  all: 'All items',
  low: 'Low (at or below reorder level)',
  negative: 'Below zero',
  none: 'Out of stock',
};
const SORTS: [string, string][] = [
  ['value', 'Value'],
  ['qty', 'Quantity'],
  ['name', 'Name'],
  ['moved', 'Last moved'],
];

export function buildStockVM(ds: Dataset, q: InsightsQuery): StockVM {
  return cached(ds, `stock|${JSON.stringify(q)}`, () => plain(build(ds, q)));
}

function build(ds: Dataset, q: InsightsQuery): StockVM {
  const b = ds.books;
  const today = ds.today;
  const asOf = q.period.key === 'custom' && q.period.to < today ? q.period.to : today;
  const keep: Record<string, string> = q.company ? { company: q.company } : {};
  const frame = buildFrame(ds, q, 'stock');
  const filter: StockFilter = (FILTERS as string[]).includes(q.params.filter ?? '')
    ? (q.params.filter as StockFilter)
    : 'all';
  const sort = SORTS.some(([id]) => id === q.sort) ? q.sort! : 'value';
  const inventoryOn = Boolean(b.company.data.features.inventory);

  const all: StockRowVM[] = [];
  for (const it of b.stockItems.values()) {
    const bal = b.stockBalance(it.id, asOf);
    const unit = b.unitSymbol(it.data.unitId);
    const reorder = it.data.reorderLevel && it.data.reorderLevel > 0 ? it.data.reorderLevel : null;
    const qty = round2(bal.qty);
    const badge: StockRowVM['badge'] =
      qty < -0.0005
        ? 'negative'
        : Math.abs(qty) < 0.0005
          ? 'none'
          : reorder !== null && qty <= reorder
            ? 'low'
            : null;
    const moves = b.stockMovesOf(it.id, undefined, asOf);
    const last = moves[moves.length - 1] ?? null;
    const lastV = last ? b.voucherById.get(last.voucherId) : undefined;
    all.push({
      id: it.id,
      name: it.data.name,
      group: it.data.groupId ? (b.stockGroups.get(it.data.groupId)?.data.name ?? '') : '',
      category: it.data.categoryId ? (b.stockCategories.get(it.data.categoryId)?.data.name ?? '') : '',
      qty,
      unit,
      qtyText: `${num(qty, Number.isInteger(qty) ? 0 : 2)} ${unit}`.trim(),
      rate: round2(bal.rate),
      value: round2(bal.value),
      reorderLevel: reorder,
      badge,
      badgeText:
        badge === 'negative'
          ? 'Below zero — more sold or used than the books show coming in'
          : badge === 'none'
            ? 'Out of stock'
            : badge === 'low'
              ? `Low: reorder level ${num(reorder!)} ${unit}`.trim()
              : null,
      lastMoved: last?.date ?? null,
      lastMovedText: last ? `${relativeDay(last.date, today)} (${day(last.date)})` : 'Never moved',
      lastVoucher: lastV ? voucherLabel(b, lastV) : null,
      lastVoucherHref: last ? recordHref(last.voucherId, undefined, keep) : null,
      href: recordHref(it.id, undefined, keep),
    });
  }

  const count = (f: StockFilter) =>
    f === 'all'
      ? all.length
      : f === 'low'
        ? all.filter((r) => r.badge === 'low').length
        : all.filter((r) => r.badge === f).length;
  const totalValue = inventoryOn ? b.stockValue(asOf) : 0;
  const monthAgo = shiftMonths(asOf, -1);
  const valueMonthAgo = inventoryOn ? b.stockValue(monthAgo) : 0;

  const sorted = all
    .filter(
      (r) => (filter === 'all' ? true : r.badge === filter) && matches(q.q, r.name, r.group, r.category),
    )
    .sort((a, b2) =>
      sort === 'name'
        ? a.name.localeCompare(b2.name)
        : sort === 'qty'
          ? b2.qty - a.qty
          : sort === 'moved'
            ? (b2.lastMoved ?? '').localeCompare(a.lastMoved ?? '')
            : b2.value - a.value || a.name.localeCompare(b2.name),
    );

  const groupMap = new Map<string, { name: string; value: number; items: number }>();
  for (const r of all) {
    const k = r.group || '';
    const g = groupMap.get(k) ?? { name: r.group || 'No group', value: 0, items: 0 };
    g.value += r.value;
    g.items++;
    groupMap.set(k, g);
  }
  const groups: StockGroupVM[] = [...groupMap.entries()]
    .map(([id, g]) => ({
      id,
      name: g.name,
      value: round2(g.value),
      items: g.items,
      share: totalValue ? round2((g.value / totalValue) * 100) : 0,
    }))
    .sort((a, b2) => b2.value - a.value);

  const low = count('low');
  const negative = count('negative');
  const none = count('none');
  const vsMonthAgo = inventoryOn
    ? comparison(totalValue, valueMonthAgo, { phrase: 'a month ago', unit: 'money', goodWhenUp: null })
    : null;
  const top = [...all].sort((a, b2) => b2.value - a.value)[0];

  const summary: FigureVM[] = [
    {
      label: 'Stock value',
      value: totalValue,
      unit: 'money',
      href: selfHref(PATH, q, { filter: null, sort: null }),
      info: `Value of all stock on ${day(asOf)} by Tally’s stock valuation (each item’s costing method).`,
      sentence: vsMonthAgo?.text,
    },
    {
      label: 'Items',
      value: all.length,
      unit: 'count',
      href: selfHref(PATH, q, { filter: null }),
      info: 'Stock items in the books.',
    },
    {
      label: 'Low',
      value: low,
      unit: 'count',
      href: selfHref(PATH, q, { filter: 'low' }),
      info: 'Items at or below the reorder level set on the item in Tally.',
      tone: low ? 'warn' : 'good',
    },
    {
      label: 'Below zero',
      value: negative,
      unit: 'count',
      href: selfHref(PATH, q, { filter: 'negative' }),
      info: 'Items whose quantity in the books is below zero: a sale or issue was entered without the purchase or production behind it.',
      tone: negative ? 'bad' : 'good',
    },
  ];

  const sentences: string[] = inventoryOn
    ? [
        `You have ${inrShort(totalValue)} of stock in ${plural(all.length, 'item')} on ${day(asOf)}${vsMonthAgo ? ` (${vsMonthAgo.text.toLowerCase()})` : ''}.`,
        ...(top && top.value > 0.5
          ? [`The most valuable is ${top.name}: ${top.qtyText} worth ${inrShort(top.value)}.`]
          : []),
        ...(negative
          ? [
              `${plural(negative, 'item')} ${negative === 1 ? 'is' : 'are'} below zero — check the entries behind ${negative === 1 ? 'it' : 'them'}.`,
            ]
          : []),
        ...(low ? [`${plural(low, 'item')} ${low === 1 ? 'is' : 'are'} at or below the reorder level.`] : []),
      ]
    : ['Inventory is switched off for this company in Tally, so there is no stock to show.'];

  return {
    frame,
    asOf,
    filter,
    chips: FILTERS.map((f) => ({
      id: f,
      label: FILTER_LABELS[f],
      count: count(f),
      href: selfHref(PATH, q, { filter: f === 'all' ? null : f }),
      active: f === filter,
    })),
    summary,
    sentences,
    totals: { value: totalValue, items: all.length, low, negative, none },
    groups,
    ...capped(sorted),
    sort,
    sorts: SORTS.map(([id, label]) => ({
      id,
      label,
      href: selfHref(PATH, q, { sort: id === 'value' ? null : id }),
      active: id === sort,
    })),
    vsMonthAgo,
    empty: all.length
      ? `No items match “${FILTER_LABELS[filter]}”${q.q ? ` and “${q.q}”` : ''}.`
      : 'No stock items in the books yet.',
  };
}
