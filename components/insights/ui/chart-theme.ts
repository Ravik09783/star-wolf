/**
 * Chart theme for /admin/insights — the ONE place chart colours, number formats and axis rules live.
 *
 * One system with the page: slot 1 is the site's accent (`--brand`, #e8522a), so the primary series of
 * every chart (sales, balance, collected GST, a sparkline's last point, ranked bars) is the page's own
 * colour; the ordinal (ageing) and sequential (heatmap) ramps are the same hue, light → dark.
 *
 * Categorical slots are a fixed order, never cycled: colour follows the entity, never its rank. Both
 * modes were run through the dataviz validator (`validate_palette.js`):
 *   light, surface #fffdf8 (the card): lightness band, chroma floor, adjacent CVD ΔE ≥ 11.8 and
 *     normal-vision ΔE ≥ 23.3 all PASS; aqua, yellow and magenta sit below 3:1 contrast, so every chart
 *     ships a legend and a "Show as table" view (the relief rule);
 *   dark, surface #1e2126 (`--ink-800`, the card of a dark section): all checks PASS, every slot ≥ 3:1.
 *   Ordinal ramps pass `--ordinal` in both modes (light end ≥ 2:1). The sequential ramps start at the
 *   surface on purpose (zero recedes), which the ordinal check reports; every other step passes.
 *
 * SVG presentation attributes cannot read CSS variables, so the hexes are fixed here. Charts take the
 * mode from `ChartModeContext` (default light; a dark shell wraps its charts in the provider).
 */
import { createContext, useContext } from 'react';
import { inr } from '@/lib/insights/format';

export type ChartMode = 'light' | 'dark';

export interface ChartPalette {
  /** Categorical slots (1-based in `ChartSeries.color`). Slot 1 is the page accent. */
  series: readonly string[];
  /** Ordinal ramp (one hue, light → dark): ageing buckets 0–30 … 90+. */
  ordinal: readonly string[];
  /** Sequential ramp (one hue) for heatmaps: near-zero recedes to the surface. */
  sequential: readonly string[];
  /** Chart chrome: the surface the marks sit on, hairlines and tick ink. */
  surface: string;
  grid: string;
  axis: string;
  tick: string;
  /** The quiet line of a sparkline (the last point is slot 1). */
  quiet: string;
}

export const PALETTES: Record<ChartMode, ChartPalette> = {
  light: {
    series: [
      '#e8522a', // 1 accent  (primary: sales / balance / collected)
      '#2a78d6', // 2 blue    (purchases / claim back)
      '#00b894', // 3 aqua    (expenses)
      '#f2a600', // 4 yellow
      '#6a4ce2', // 5 violet
      '#ee7fac', // 6 magenta
      '#008a17', // 7 green
    ],
    ordinal: ['#f09c7c', '#eb7a52', '#e8522a', '#a8321a'],
    sequential: ['#fdf3ee', '#fbd9c9', '#f8bea4', '#f3a07f', '#ee7f5a', '#e65a2f', '#c7471f', '#a23514'],
    surface: '#fffdf8',
    grid: '#e7e2d6',
    axis: '#c9c2b2',
    tick: '#5a606b',
    quiet: '#9aa1ad',
  },
  dark: {
    series: ['#e8522a', '#338ced', '#00a888', '#d28e05', '#9887ef', '#e24d8b', '#0aac23'],
    ordinal: ['#f7b89f', '#f08a66', '#e8522a', '#b8391c'],
    sequential: ['#2b2325', '#4a2c24', '#6b3522', '#8c3d1f', '#ad451e', '#cf4d23', '#ea6f4a', '#f59a7c'],
    surface: '#1e2126',
    grid: '#3a3e46',
    axis: '#4a4f58',
    tick: '#b5b9c0',
    quiet: '#6b7280',
  },
};

/** Which palette the charts below use; a dark shell provides 'dark'. */
export const ChartModeContext = createContext<ChartMode>('light');

/** The palette of the current mode (hook; charts are client components). */
export function useChartPalette(): ChartPalette {
  return PALETTES[useContext(ChartModeContext)];
}

/** Light-mode slots, for code that cannot use the hook. */
export const SERIES_COLORS = PALETTES.light.series;

/** Colour of a series: an explicit hex, or a 1-based slot number, or the slot by index. */
export function seriesColor(
  color: string | number | undefined,
  index: number,
  palette: ChartPalette = PALETTES.light,
): string {
  if (typeof color === 'string' && color.startsWith('#')) return color;
  const slot = typeof color === 'number' ? color - 1 : index;
  const n = palette.series.length;
  return palette.series[((slot % n) + n) % n]!;
}

export const CHART = {
  /** Comparison series (previous period / last year) are drawn in the series hue at this opacity. */
  compareOpacity: 0.4,
  /** Area fills: the series hue as a wash. */
  areaOpacity: 0.1,
  lineWidth: 2,
  barMax: 24,
  radius: 4,
  font: 11,
} as const;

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
export function axisProps(p: ChartPalette) {
  return { tickLine: false, tick: { fill: p.tick, fontSize: CHART.font } } as const;
}
