/**
 * Plain-language formatting for the owner pages: ₹ in Indian style (₹4.2 lakh, ₹1.35 crore), dates as
 * "3 Dec 2026 (Thu)", times in India time, relative time ("2 hours ago"). Pure; safe on server and client.
 */
import type { ISODate } from '@/lib/tally/types';

const IST = 'Asia/Kolkata';
const MINUS = '−';

const inr0 = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹4,25,000 (exact, Indian grouping). Paise only when present. Negative → "−₹4,25,000". */
export function inr(n: number, opts: { paise?: boolean } = {}): string {
  const v = Math.abs(n);
  const showPaise = opts.paise ?? Math.round(v * 100) % 100 !== 0;
  const body = (showPaise ? inr2 : inr0).format(showPaise ? v : Math.round(v));
  return `${n < 0 && Math.round(v * 100) !== 0 ? MINUS : ''}₹${body}`;
}

/** ₹42,500 · ₹4.2 lakh · ₹1.35 crore. Below 1 lakh the exact amount is shown. */
export function inrShort(n: number): string {
  const v = Math.abs(n);
  const sign = n < 0 && v >= 0.5 ? MINUS : '';
  const trim = (x: number) => String(Number(x.toFixed(x >= 100 ? 0 : x >= 10 ? 1 : 2)));
  if (v >= 1e7 * 0.9995) return `${sign}₹${trim(v / 1e7)} crore`;
  if (v >= 1e5 * 0.9995) return `${sign}₹${trim(v / 1e5)} lakh`;
  return `${sign}₹${inr0.format(Math.round(v))}`;
}

/** +₹4,200 / −₹4,200 (sign always shown; zero → ₹0). */
export function inrSigned(n: number, short = false): string {
  const body = short ? inrShort(Math.abs(n)) : inr(Math.abs(n));
  if (Math.round(n * 100) === 0) return body;
  return `${n > 0 ? '+' : MINUS}${body}`;
}

export function num(n: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: decimals }).format(n);
}

/** "12%" / "−3.5%" (one decimal under 10%). */
export function pct(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const v = Math.abs(n);
  const s = v >= 10 ? Math.round(v).toString() : String(Number(v.toFixed(1)));
  return `${n < 0 ? MINUS : ''}${s}%`;
}

/** % change from `prev` to `cur` (null when there is nothing to compare with). */
export function change(cur: number, prev: number): number | null {
  if (!Number.isFinite(cur) || !Number.isFinite(prev) || Math.abs(prev) < 0.5) return null;
  return ((cur - prev) / Math.abs(prev)) * 100;
}

/* ------------------------------------------------------------------ dates --- */

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parts(date: ISODate): { y: number; m: number; d: number } {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  return { y: y!, m: m!, d: d! };
}

export function weekdayOf(date: ISODate): number {
  const { y, m, d } = parts(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** "3 Dec 2026" */
export function day(date: ISODate | null | undefined): string {
  if (!date) return '—';
  const { y, m, d } = parts(date);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "3 Dec 2026 (Thu)" */
export function dayWithWeekday(date: ISODate | null | undefined): string {
  if (!date) return '—';
  return `${day(date)} (${DAYS[weekdayOf(date)]})`;
}

/** "3 Dec" (no year) */
export function dayShort(date: ISODate): string {
  const { m, d } = parts(date);
  return `${d} ${MONTHS[m - 1]}`;
}

/** "Dec 2026" */
export function monthLabel(date: ISODate): string {
  const { y, m } = parts(date);
  return `${MONTHS[m - 1]} ${y}`;
}

const istParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: IST,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Date / hour / minute of a timestamp in India time. */
export function ist(ts: string | Date): { date: ISODate; hour: number; minute: number; weekday: number } {
  const d = typeof ts === 'string' ? new Date(ts) : ts;
  const p = Object.fromEntries(istParts.formatToParts(d).map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  return { date, hour: Number(p.hour) % 24, minute: Number(p.minute), weekday: weekdayOf(date) };
}

/** Today in India (YYYY-MM-DD). */
export function istToday(now: Date | string = new Date()): ISODate {
  return ist(now).date;
}

/** "6:42 pm" */
export function time(ts: string): string {
  const { hour, minute } = ist(ts);
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}

/** "3 Dec 2026, 6:42 pm" (India time) */
export function dateTime(ts: string | null | undefined): string {
  if (!ts) return '—';
  return `${day(ist(ts).date)}, ${time(ts)}`;
}

/** "3 Dec, 6:42 pm" */
export function dateTimeShort(ts: string): string {
  return `${dayShort(ist(ts).date)}, ${time(ts)}`;
}

/** "just now", "5 min ago", "2 hours ago", "yesterday", "3 days ago", "in 2 days" — relative to `now`. */
export function relative(ts: string, now: string | Date = new Date()): string {
  const t = new Date(ts).getTime();
  const n = (typeof now === 'string' ? new Date(now) : now).getTime();
  const diff = n - t;
  const future = diff < 0;
  const s = Math.abs(diff) / 1000;
  const wrap = (x: string) => (future ? `in ${x}` : `${x} ago`);
  if (s < 45) return future ? 'in a moment' : 'just now';
  if (s < 90 * 60) return wrap(`${Math.max(1, Math.round(s / 60))} min`);
  if (s < 24 * 3600) {
    const h = Math.round(s / 3600);
    return wrap(`${h} hour${h === 1 ? '' : 's'}`);
  }
  const days = Math.round(s / 86400);
  if (days === 1) return future ? 'tomorrow' : 'yesterday';
  if (days < 45) return wrap(`${days} days`);
  const months = Math.round(days / 30.4);
  if (months < 18) return wrap(`${months} month${months === 1 ? '' : 's'}`);
  const years = Math.round(days / 365);
  return wrap(`${years} year${years === 1 ? '' : 's'}`);
}

/** Relative days between two dates: "today", "yesterday", "3 days ago", "in 5 days". */
export function relativeDay(date: ISODate, today: ISODate): string {
  const d = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
  if (d === 0) return 'today';
  if (d === -1) return 'yesterday';
  if (d === 1) return 'tomorrow';
  return d < 0 ? `${-d} days ago` : `in ${d} days`;
}

/* ------------------------------------------------------------------ words --- */

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${num(n)} ${n === 1 ? one : many}`;
}

export function initials(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return (words[0]![0]! + words[words.length - 1]![0]!).toUpperCase();
}

/** "a, b and c" */
export function list(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}
