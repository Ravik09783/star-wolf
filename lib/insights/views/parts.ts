/**
 * Small view-model parts shared by the sales, purchases, record, activity, flags and search view models:
 * figures, chips, tabs, people and diffs, all plain JSON for components/insights.
 */
import { personOf } from '../dataset';
import type { Diff } from '../history';
import type { Dataset } from '../types';

/** One number with its drill-down link and a one-sentence explanation. */
export interface FigureVM {
  label: string;
  value: number;
  /** 'money' (₹) or 'count'. */
  unit: 'money' | 'count' | 'days' | 'percent';
  href: string | null;
  info: string;
  sentence?: string;
  tone?: 'good' | 'bad' | 'warn' | 'neutral';
}

/** A quick filter chip (a link; the active one is highlighted). */
export interface ChipVM {
  id: string;
  label: string;
  count: number | null;
  href: string;
  active: boolean;
}

export interface TabVM {
  id: string;
  label: string;
  count: number | null;
  href: string;
  active: boolean;
  info: string;
}

export interface LinkVM {
  label: string;
  href: string;
}

export interface PersonVM {
  id: string | null;
  name: string;
  initials: string;
  email: string | null;
}

export function personVM(ds: Dataset, id: string | null | undefined): PersonVM {
  const p = personOf(ds, id);
  return { id: id ?? null, name: p.name, initials: p.initials, email: p.email };
}

/** Before → after view of one change (DiffView). */
export interface DiffVM {
  fields: { label: string; before: string; after: string; important: boolean }[];
  items: {
    type: 'added' | 'removed' | 'changed';
    name: string;
    before: string | null;
    after: string | null;
  }[];
  lines: {
    type: 'added' | 'removed' | 'changed';
    name: string;
    before: string | null;
    after: string | null;
  }[];
  amountBefore: number | null;
  amountAfter: number | null;
  /** "changed the amount from ₹50,000 to ₹45,000; removed item 'Denim 12 oz'" */
  summary: string;
  same: boolean;
}

export function diffVM(d: Diff): DiffVM {
  const line = (l: {
    type: 'added' | 'removed' | 'changed';
    name: string;
    before?: string;
    after?: string;
  }) => ({
    type: l.type,
    name: l.name,
    before: l.before ?? null,
    after: l.after ?? null,
  });
  return {
    fields: d.fields.map((f) => ({
      label: f.label,
      before: f.before,
      after: f.after,
      important: f.important,
    })),
    items: d.items.map(line),
    lines: d.lines.map(line),
    amountBefore: d.amountBefore,
    amountAfter: d.amountAfter,
    summary: d.parts.join('; '),
    same: d.same,
  };
}

export const LIST_CAP = 3000;

/** Cap a list for the client (the DataList pages it). */
export function capped<T>(rows: T[]): { rows: T[]; total: number; truncated: boolean } {
  return {
    rows: rows.length > LIST_CAP ? rows.slice(0, LIST_CAP) : rows,
    total: rows.length,
    truncated: rows.length > LIST_CAP,
  };
}

/** Case-insensitive "contains" on several strings. */
export function matches(q: string, ...texts: (string | null | undefined)[]): boolean {
  if (!q) return true;
  const n = q.toLowerCase();
  return texts.some((t) => t && t.toLowerCase().includes(n));
}
