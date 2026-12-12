/**
 * Chart theme for /admin/insights — the ONE place chart colours, number formats and axis rules live.
 *
 * Categorical slots (fixed order, never cycled; colour follows the entity, never its rank): the admin
 * dashboard's blue and orange first, then the dataviz reference hues. Validated with the dataviz
 * validator against the card surface #fffdf8 (light): lightness band, chroma floor, adjacent CVD
 * ΔE ≥ 11.6 and normal-vision ΔE ≥ 20.5 all PASS; slots 3–5 are below 3:1 contrast, so every chart
 * ships a legend and a "Show as table" view (the relief rule).
 *
 * SVG presentation attributes cannot read CSS variables, so the hexes are fixed here.
 */
import { inr } from '@/lib/insights/format';

export const SERIES_COLORS = [
  '#2a78d6', // 1 blue   (money in / sales)
  '#eb6834', // 2 orange (money out / purchases)
  '#00b894', // 3 aqua   (expenses)
  '#f2a600', // 4 yellow
  '#ee7fac', // 5 magenta
  '#008a17', // 6 green
  '#6a4ce2', // 7 violet
  '#ec4647', // 8 red
] as const;

/** Ordinal ramp (one hue, light → dark; validated with --ordinal): ageing buckets 0–30 … 90+. */
export const ORDINAL_BLUE = ['#84b9f3', '#338ced', '#1b64be', '#0e3d7e'] as const;

/** Sequential ramp (one hue) for heatmaps: near-zero recedes to the surface. */
export const SEQUENTIAL_BLUE = [
  '#f1f6fd',
  '#cce3fd',
  '#9dc8f7',
  '#6aabf1',
  '#338ced',
  '#2370cd',
  '#1757ac',
  '#0e3d7e',
] as const;

export const CHART = {
  surface: '#fffdf8',
  grid: '#e7e2d6',
  axis: '#c9c2b2',
  tick: '#5a606b',
  /** Comparison series (previous period / last year) are drawn in the series hue at this opacity. */
  compareOpacity: 0.4,
  /** Area fills: the series hue as a wash. */
  areaOpacity: 0.1,
  lineWidth: 2,
  barMax: 24,
  radius: 4,
  font: 11,
} as const;

/** Colour of a series: an explicit hex, or a 1-based slot number, or the slot by index. */
export function seriesColor(color: string | number | undefined, index: number): string {
  if (typeof color === 'string' && color.startsWith('#')) return color;
  const slot = typeof color === 'number' ? color - 1 : index;
  return SERIES_COLORS[((slot % SERIES_COLORS.length) + SERIES_COLORS.length) % SERIES_COLORS.length]!;
}

export type ValueFormat = 'inr' | 'count' | 'percent';

const trim = (v: number) => String(Number(v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2)));

/** Axis ticks: ₹950 · ₹12.5K · ₹3.2L · ₹1.4Cr (one style per axis). */
export function tickINR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '−' : '';
  for (const [unit, suffix] of [
    [1e7, 'Cr'],
    [1e5, 'L'],
    [1e3, 'K'],
  ] as const) {
    if (abs >= unit * 0.9995) return `${sign}₹${trim(abs / unit)}${suffix}`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function formatTick(v: number, format: ValueFormat): string {
  if (format === 'inr') return tickINR(v);
  if (format === 'percent') return `${trim(v)}%`;
  const abs = Math.abs(v);
  if (abs >= 1e5) return `${trim(v / 1e5)}L`;
  if (abs >= 1e3) return `${trim(v / 1e3)}K`;
  return String(Math.round(v));
}

/**
 * Round axis: ticks at 1 · 2 · 2.5 · 5 × 10ⁿ steps (₹0 · ₹5L · ₹10L …), always including zero.
 * Non-numbers in `values` are ignored.
 */
export function niceScale(
  values: readonly unknown[],
  intervals = 5,
): { domain: [number, number]; ticks: number[] } {
  let lo = 0;
  let hi = 0;
  for (const v of values)
    if (typeof v === 'number' && Number.isFinite(v)) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  if (hi === lo) hi = lo + 1;
  const raw = (hi - lo) / intervals;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const min = Math.floor(lo / step) * step;
  const max = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + step / 2; t += step) ticks.push(Number(t.toPrecision(12)));
  return { domain: [min, max], ticks };
}

/** Exact value for tooltips and tables. */
export function formatValue(v: number | null | undefined, format: ValueFormat): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  if (format === 'inr') return inr(v);
  if (format === 'percent') return `${Number(v.toFixed(1))}%`;
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(v);
}

/** Recharts axis props shared by every chart (hairline, recessive, solid). */
export const AXIS = {
  tickLine: false,
  tick: { fill: CHART.tick, fontSize: CHART.font },
} as const;
