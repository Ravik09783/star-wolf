/**
 * Periods of the shared period picker (Today / This week / This month / This FY / Last FY / Custom) and
 * the comparison periods every number is checked against (previous period, same period last year).
 * Weeks start on Monday; the financial year starts on the company's `fyStart` month and day (1 April).
 */
import { addDays } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { day, dayShort } from './format';
import type { Period, PeriodKey } from './types';

export const PERIOD_KEYS: PeriodKey[] = ['today', 'week', 'month', 'quarter', 'fy', 'lastfy', 'custom'];

export const PERIOD_LABELS: Record<PeriodKey, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  week: 'This week',
  month: 'This month',
  lastmonth: 'Last month',
  quarter: 'This quarter',
  fy: 'This financial year',
  lastfy: 'Last financial year',
  custom: 'Custom dates',
};

const PHRASES: Record<PeriodKey, string> = {
  today: 'today',
  yesterday: 'yesterday',
  week: 'this week',
  month: 'this month',
  lastmonth: 'last month',
  quarter: 'this quarter',
  fy: 'this financial year',
  lastfy: 'last financial year',
  custom: 'in these dates',
};

const iso = (y: number, m: number, d: number): ISODate =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

function ymd(date: ISODate) {
  const [y, m, d] = date.split('-').map(Number);
  return { y: y!, m: m!, d: d! };
}

export function monthStart(date: ISODate): ISODate {
  const { y, m } = ymd(date);
  return iso(y, m, 1);
}

export function monthEnd(date: ISODate): ISODate {
  const { y, m } = ymd(date);
  return iso(y, m, new Date(Date.UTC(y, m, 0)).getUTCDate());
}

/** Same calendar date `months` months later (clamped to the month's last day). */
export function shiftMonths(date: ISODate, months: number): ISODate {
  const { y, m, d } = ymd(date);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return iso(ny, nm, Math.min(d, last));
}

export function shiftYears(date: ISODate, years: number): ISODate {
  return shiftMonths(date, years * 12);
}

/** Start of the financial year holding `date` (fyStart gives the month and day, e.g. "2024-04-01"). */
export function fyStartOf(date: ISODate, fyStart: ISODate = '2000-04-01'): ISODate {
  const { y, m, d } = ymd(date);
  const s = ymd(fyStart);
  const startThisYear = iso(y, s.m, s.d);
  return m > s.m || (m === s.m && d >= s.d) ? startThisYear : iso(y - 1, s.m, s.d);
}

export function fyEndOf(date: ISODate, fyStart?: ISODate): ISODate {
  return addDays(shiftYears(fyStartOf(date, fyStart), 1), -1);
}

/** "FY 2026-27" */
export function fyLabel(date: ISODate, fyStart?: ISODate): string {
  const y = Number(fyStartOf(date, fyStart).slice(0, 4));
  return `FY ${y}-${String((y + 1) % 100).padStart(2, '0')}`;
}

/** Monday of the week holding `date`. */
export function weekStart(date: ISODate): ISODate {
  const { y, m, d } = ymd(date);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return addDays(date, -((wd + 6) % 7));
}

function quarterStart(date: ISODate, fyStart?: ISODate): ISODate {
  const fy = fyStartOf(date, fyStart);
  let q = fy;
  while (shiftMonths(q, 3) <= date) q = shiftMonths(q, 3);
  return q;
}

function rangeLabel(from: ISODate, to: ISODate): string {
  if (from === to) return day(from);
  if (from.slice(0, 4) === to.slice(0, 4)) return `${dayShort(from)} – ${day(to)}`;
  return `${day(from)} – ${day(to)}`;
}

/**
 * The period for a picker key, as of `today`. "This …" periods run from their start to today (to date);
 * custom periods use `from` / `to` (swapped when reversed; defaults: this month).
 */
export function periodFor(
  key: PeriodKey,
  today: ISODate,
  opts: { fyStart?: ISODate; from?: string | null; to?: string | null } = {},
): Period {
  let from: ISODate;
  let to: ISODate = today;
  switch (key) {
    case 'today':
      from = today;
      break;
    case 'yesterday':
      from = to = addDays(today, -1);
      break;
    case 'week':
      from = weekStart(today);
      break;
    case 'month':
      from = monthStart(today);
      break;
    case 'lastmonth':
      from = monthStart(shiftMonths(monthStart(today), -1));
      to = monthEnd(from);
      break;
    case 'quarter':
      from = quarterStart(today, opts.fyStart);
      break;
    case 'fy':
      from = fyStartOf(today, opts.fyStart);
      break;
    case 'lastfy':
      to = addDays(fyStartOf(today, opts.fyStart), -1);
      from = fyStartOf(to, opts.fyStart);
      break;
    case 'custom': {
      const ok = (s: string | null | undefined) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);
      from = ok(opts.from) ?? monthStart(today);
      to = ok(opts.to) ?? today;
      if (from > to) [from, to] = [to, from];
      break;
    }
  }
  const base = key === 'fy' || key === 'lastfy' ? `${fyLabel(from, opts.fyStart)}, ` : '';
  return {
    key,
    from,
    to,
    label: `${PERIOD_LABELS[key]} (${base}${rangeLabel(from, to)})`,
    phrase: key === 'custom' ? `from ${day(from)} to ${day(to)}` : PHRASES[key],
  };
}

/** The period just before (same length; whole months / years stay whole months / years). */
export function previousPeriod(p: Period, fyStart?: ISODate): { from: ISODate; to: ISODate; phrase: string } {
  switch (p.key) {
    case 'today':
    case 'yesterday':
      return { from: addDays(p.from, -1), to: addDays(p.to, -1), phrase: 'the day before' };
    case 'week':
      return { from: addDays(p.from, -7), to: addDays(p.to, -7), phrase: 'the same days last week' };
    case 'month':
    case 'lastmonth':
      return {
        from: shiftMonths(p.from, -1),
        to: p.key === 'lastmonth' ? monthEnd(shiftMonths(p.from, -1)) : shiftMonths(p.to, -1),
        phrase: p.key === 'month' ? 'the same days last month' : 'the month before',
      };
    case 'quarter':
      return {
        from: shiftMonths(p.from, -3),
        to: shiftMonths(p.to, -3),
        phrase: 'the same days last quarter',
      };
    case 'fy':
    case 'lastfy':
      return { ...sameTimeLastYear(p), phrase: 'the year before' };
    case 'custom': {
      const len = Math.round((Date.parse(p.to) - Date.parse(p.from)) / 86400000) + 1;
      return { from: addDays(p.from, -len), to: addDays(p.from, -1), phrase: 'the days just before' };
    }
  }
  void fyStart;
}

/** The same dates one year earlier. */
export function sameTimeLastYear(p: { from: ISODate; to: ISODate }): {
  from: ISODate;
  to: ISODate;
  phrase: string;
} {
  return { from: shiftYears(p.from, -1), to: shiftYears(p.to, -1), phrase: 'the same time last year' };
}

/** The last `n` whole months up to and including the month of `today` (oldest first). */
export function lastMonths(today: ISODate, n: number): { from: ISODate; to: ISODate; label: string }[] {
  const out: { from: ISODate; to: ISODate; label: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const from = monthStart(shiftMonths(monthStart(today), -i));
    const end = monthEnd(from);
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    out.push({
      from,
      to: end > today ? today : end,
      label: `${MONTHS[Number(from.slice(5, 7)) - 1]} ${from.slice(2, 4)}`,
    });
  }
  return out;
}

export function isPeriodKey(v: string | null | undefined): v is PeriodKey {
  return Boolean(v) && (v as string) in PERIOD_LABELS;
}

/** Days from `from` to `to` (to − from). */
export function daysFrom(from: ISODate, to: ISODate): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}
