/** Data contracts of the insights charts (plain JSON: built on the server, drawn in the browser). */
import type { ValueFormat } from '../ui/chart-theme';

export type { ValueFormat };

export interface ChartSeries {
  key: string;
  label: string;
  /** Hex, or a 1-based palette slot (`chart-theme` PALETTES; colour follows the entity: keep the same slot everywhere). */
  color?: string | number;
}

export interface ChartPoint {
  /** Stable x key (ISO date or month "2026-12"). */
  x: string;
  /** Axis / tooltip label ("Dec 26", "3 Dec"). */
  label: string;
  values: Record<string, number | null>;
  /** Click-through for the whole x (opens the list filtered to it). */
  href?: string;
  /** Click-through per series key. */
  hrefs?: Record<string, string>;
  /** Forecast point (drawn dashed, after the last actual point). */
  forecast?: boolean;
}

/** A comparison series set, aligned by index with the main points. */
export interface CompareSet {
  /** "Same days last month", "Last year". */
  label: string;
  points: ChartPoint[];
}

export interface ChartCompare {
  previous?: CompareSet;
  lastYear?: CompareSet;
}

export type CompareMode = 'none' | 'previous' | 'lastYear';

export interface RankedItem {
  key: string;
  label: string;
  value: number;
  href?: string;
  /** Second line under the name ("12 bills"). */
  note?: string;
}

export interface AgeingRow {
  key: string;
  label: string;
  /** Amounts in the 4 buckets: 0–30, 31–60, 61–90, 90+ days. */
  buckets: [number, number, number, number];
  href?: string;
  bucketHrefs?: [string?, string?, string?, string?];
}

export interface HeatCell {
  /** Row index into the Heatmap's `rows` labels (default Monday-first: 0 = Monday … 6 = Sunday). */
  day: number;
  /** 0–23 (India time). */
  hour: number;
  value: number;
  href?: string;
}
