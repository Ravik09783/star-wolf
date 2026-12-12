/**
 * Comparisons, sparklines, month series and per-party / per-item sales for the dashboard-style views
 * (home, money, profit, taxes, stock, glance). Pure and memoised per Dataset.
 */
import { addDays, round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { runFlags } from '../flags';
import type { Flag } from '../flags/types';
import { change, inr, inrShort, num, pct } from '../format';
import { classify, partyOf } from '../ledgers';
import { fyStartOf, lastMonths, monthEnd, shiftYears } from '../periods';
import type { Dataset } from '../types';
import { cached, figures, type Figures } from './core';
import { movements } from './money';

export { addDays };

export type Unit = 'money' | 'count' | 'days' | 'percent';

/** A value in words for tooltips ("₹4.2 L", "12", "8.5%"). */
export function fmt(n: number, unit: Unit, short = true): string {
  if (unit === 'money') return short ? inrShort(n) : inr(n);
  if (unit === 'percent') return pct(n);
  if (unit === 'days') return `${num(n)} days`;
  return num(n);
}

/** Change against an earlier value, ready to show ("▲ 12% vs the same days last month"). */
export interface ComparisonVM {
  /** The earlier value. */
  prev: number;
  /** % change (null: nothing to compare with). For percent values, the change in points. */
  pct: number | null;
  direction: 'up' | 'down' | 'flat';
  /** Whether the change is good news (null: neither). */
  good: boolean | null;
  /** "▲ 12% vs the same days last month" */
  text: string;
  /** "₹4.2 L now vs ₹3.8 L in the same days last month" */
  tooltip: string;
}

export function comparison(
  cur: number,
  prev: number,
  opts: { phrase: string; unit: Unit; goodWhenUp?: boolean | null },
): ComparisonVM {
  const points = opts.unit === 'percent';
  const p = points ? (Number.isFinite(prev) ? round2(cur - prev) : null) : change(cur, prev);
  const delta = round2(cur - prev);
  const direction: ComparisonVM['direction'] =
    p === null
      ? Math.abs(delta) < 0.5
        ? 'flat'
        : delta > 0
          ? 'up'
          : 'down'
      : Math.abs(p) < 0.5
        ? 'flat'
        : p > 0
          ? 'up'
          : 'down';
  const goodWhenUp = opts.goodWhenUp === undefined ? true : opts.goodWhenUp;
  const good = direction === 'flat' || goodWhenUp === null ? null : (direction === 'up') === goodWhenUp;
  const arrow = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '•';
  const size =
    p === null
      ? Math.abs(prev) < 0.5 && Math.abs(cur) >= 0.5
        ? 'new'
        : 'no change'
      : points
        ? `${num(Math.abs(p), 1)} pts`
        : pct(Math.abs(p));
  return {
    prev: round2(prev),
    pct: p === null ? null : round2(p),
    direction,
    good,
    text:
      size === 'new'
        ? `New vs ${opts.phrase}`
        : direction === 'flat'
          ? `Same as ${opts.phrase}`
          : `${arrow} ${size} vs ${opts.phrase}`,
    tooltip: `${fmt(cur, opts.unit)} now vs ${fmt(prev, opts.unit)} in ${opts.phrase}`,
  };
}

/** One point of a sparkline or chart series. */
export interface PointVM {
  /** Date or key on the x axis. */
  x: string;
  label: string;
  value: number;
  href: string;
  tooltip: string;
}

export interface SeriesVM {
  id: string;
  label: string;
  /** 'compare' = the same months last year / previous period; 'forecast' = projected. */
  kind: 'actual' | 'compare' | 'forecast';
  points: PointVM[];
}

export interface ChartVM {
  id: string;
  title: string;
  /** One plain sentence: what the chart shows and where the numbers come from. */
  info: string;
  href: string;
  unit: Unit;
  type: 'line' | 'bar' | 'stacked-bar' | 'hbar' | 'stacked-hbar' | 'area';
  series: SeriesVM[];
  /** Sentence shown instead of the chart when there is nothing to draw. */
  empty: string | null;
}

/** The last `n` months up to today; the current month ends today. */
export function months(ds: Dataset, n: number): { from: ISODate; to: ISODate; label: string }[] {
  return lastMonths(ds.today, n);
}

/** Same months one year earlier (whole months). */
export function monthsLastYear(list: { from: ISODate; to: ISODate }[]): { from: ISODate; to: ISODate }[] {
  return list.map((m) => {
    const from = shiftYears(m.from, -1);
    return { from, to: m.to === monthEnd(m.to) ? monthEnd(from) : shiftYears(m.to, -1) };
  });
}

export function monthFigures(
  ds: Dataset,
  n: number,
): (Figures & { from: ISODate; to: ISODate; label: string })[] {
  return months(ds, n).map((m) => ({ ...figures(ds, m.from, m.to), ...m }));
}

/** Red flags of the current financial year, run once per Dataset. */
export function fyFlags(ds: Dataset): Flag[] {
  return cached(ds, 'fyflags', () => runFlags(ds, fyStartOf(ds.today, ds.books.data.fyStart), ds.today));
}

/* ------------------------------------------------ sales by party and item --- */

/**
 * Net sales (side 'sales': Sales Accounts lines, after returns) or purchases (side 'purchase': Purchase
 * Accounts lines) of a period by party ledger, tax excluded. Bills without a party go under ''.
 */
export function partyAmounts(
  ds: Dataset,
  from: ISODate,
  to: ISODate,
  side: 'sales' | 'purchase',
): Map<string, number> {
  return cached(ds, `pa|${side}|${from}|${to}`, () => {
    const b = ds.books;
    const c = classify(b);
    const set = side === 'sales' ? c.sales : c.purchases;
    const sign = side === 'sales' ? -1 : 1;
    const out = new Map<string, number>();
    for (const v of b.vouchersIn(from, to)) {
      if (!b.postsToAccounts(v)) continue;
      let amt = 0;
      for (const e of v.data.ledgerEntries) if (set.has(e.ledgerId)) amt += e.amount;
      if (Math.abs(amt) < 0.005) continue;
      const party = partyOf(b, v) ?? '';
      out.set(party, round2((out.get(party) ?? 0) + amt * sign));
    }
    return out;
  });
}

export interface ItemSale {
  id: string;
  name: string;
  qty: number;
  unit: string;
  amount: number;
  groupId: string | null;
  categoryId: string | null;
}

/** Items sold in a period (sales bills less sales returns), by value, biggest first. */
export function itemSales(ds: Dataset, from: ISODate, to: ISODate): ItemSale[] {
  return cached(ds, `is|${from}|${to}`, () => {
    const b = ds.books;
    const map = new Map<string, { qty: number; amount: number }>();
    for (const v of b.vouchersIn(from, to, ['Sales', 'Credit Note'])) {
      if (!b.postsToAccounts(v)) continue;
      const sign = b.baseOf(v) === 'Sales' ? 1 : -1;
      for (const e of v.data.inventoryEntries) {
        const cur = map.get(e.stockItemId) ?? { qty: 0, amount: 0 };
        cur.qty += sign * (e.qty || 0);
        cur.amount += sign * (e.amount || 0);
        map.set(e.stockItemId, cur);
      }
    }
    const out: ItemSale[] = [];
    for (const [id, x] of map) {
      const item = b.stockItems.get(id);
      out.push({
        id,
        name: item?.data.name ?? 'Unknown item',
        qty: round2(x.qty),
        unit: b.unitSymbol(item?.data.unitId),
        amount: round2(x.amount),
        groupId: item?.data.groupId ?? null,
        categoryId: item?.data.categoryId ?? null,
      });
    }
    return out.sort((a, b2) => b2.amount - a.amount);
  });
}

/** Bill value raised to customers in a period (sales bills incl. GST, less credit notes). */
export function billedToCustomers(ds: Dataset, from: ISODate, to: ISODate): number {
  return cached(ds, `billed|${from}|${to}`, () => {
    const b = ds.books;
    const c = classify(b);
    let t = 0;
    for (const v of b.vouchersIn(from, to, ['Sales', 'Credit Note', 'Debit Note'])) {
      if (!b.postsToAccounts(v)) continue;
      for (const e of v.data.ledgerEntries) if (c.customers.has(e.ledgerId)) t += e.amount;
    }
    return round2(t);
  });
}

/** Money received from customers in a period (receipts into cash / bank from customer ledgers). */
export function collections(ds: Dataset, from: ISODate, to: ISODate): number {
  let t = 0;
  for (const m of movements(ds, from, to)) if (m.inCat === 'customers') t += m.amount;
  return round2(t);
}

/** Days between two dates, inclusive of both. */
export function daysIn(from: ISODate, to: ISODate): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
}

/** View models must survive JSON unchanged: −0 → 0 and NaN / ±Infinity → 0 (in place; returns `x`). */
export function plain<T>(x: T): T {
  const walk = (o: Record<string, unknown> | unknown[]) => {
    for (const k of Object.keys(o)) {
      const v = (o as Record<string, unknown>)[k];
      if (typeof v === 'number') {
        if (Object.is(v, -0) || !Number.isFinite(v)) (o as Record<string, unknown>)[k] = 0;
      } else if (v && typeof v === 'object') walk(v as Record<string, unknown>);
    }
  };
  if (x && typeof x === 'object') walk(x as Record<string, unknown>);
  return x;
}
