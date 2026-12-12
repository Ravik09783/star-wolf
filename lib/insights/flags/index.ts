/**
 * Red-flag runner: runs every enabled rule for a period, adds the rule's title / severity / why, applies
 * the owner's reviews (kept only while the fingerprint matches) and sorts: open first, then severity,
 * then newest.
 */
import type { ISODate } from '@/lib/tally/types';
import type { Dataset } from '../types';
import { fingerprintOf } from './helpers';
import { FLAG_RULES } from './registry';
import { SEVERITY_ORDER, type Flag, type FlagContext, type FlagRule, type Severity } from './types';

export { FLAG_RULES, ruleById } from './registry';
export * from './types';

/** Threshold of a rule: the owner's setting, else the default (clamped to min/max). */
export function thresholdOf(ds: Dataset, rule: FlagRule, key: string): number {
  const def = rule.thresholds.find((t) => t.key === key);
  const raw = ds.settings.thresholds[`${rule.id}.${key}`];
  let v = typeof raw === 'number' && Number.isFinite(raw) ? raw : (def?.default ?? 0);
  if (def?.min !== undefined) v = Math.max(def.min, v);
  if (def?.max !== undefined) v = Math.min(def.max, v);
  return v;
}

export function contextFor(ds: Dataset, rule: FlagRule, from: ISODate, to: ISODate): FlagContext {
  const allVouchers = ds.books.vouchers.filter((v) => v.data.date >= from && v.data.date <= to);
  return {
    ds,
    books: ds.books,
    from,
    to,
    t: (key) => thresholdOf(ds, rule, key),
    allVouchers,
    vouchers: allVouchers.filter(
      (v) =>
        ds.books.postsToAccounts(v) || (ds.books.movesStock(v) && !v.data.isCancelled && !v.data.isOptional),
    ),
  };
}

/** Run one rule (errors are caught: one broken rule never breaks the page). */
export function runRule(ds: Dataset, rule: FlagRule, from: ISODate, to: ISODate): Flag[] {
  let hits;
  try {
    hits = rule.run(contextFor(ds, rule, from, to));
  } catch (err) {
    console.error(`[insights] flag rule ${rule.id} failed`, err);
    return [];
  }
  return hits.map((h) => {
    const flagKey = `${rule.id}:${h.key}`;
    const fingerprint = h.fingerprint ?? fingerprintOf(ds, h.recordIds);
    const review = ds.reviews.get(flagKey) ?? null;
    const valid = review && review.fingerprint === fingerprint ? review : null;
    return {
      ruleId: rule.id,
      key: h.key,
      flagKey,
      title: rule.title,
      why: rule.why,
      sentence: h.sentence,
      severity: h.severity ?? rule.severity,
      category: rule.category,
      amount: h.amount ?? null,
      date: h.date ?? null,
      at: h.at ?? null,
      personId: h.personId ?? null,
      recordIds: h.recordIds,
      fingerprint,
      status: valid ? valid.status : 'open',
      review: valid,
    };
  });
}

/** Every enabled rule over the period. */
export function runFlags(
  ds: Dataset,
  from: ISODate,
  to: ISODate,
  opts: { rules?: readonly FlagRule[] } = {},
): Flag[] {
  if (opts.rules) return runAll(ds, from, to, opts.rules);
  // A full run is cached per Dataset and period: the frame, the dashboard and the inbox share it.
  let perDs = runCache.get(ds);
  if (!perDs) runCache.set(ds, (perDs = new Map()));
  const key = `${from}|${to}`;
  let flags = perDs.get(key);
  if (!flags) perDs.set(key, (flags = runAll(ds, from, to, FLAG_RULES)));
  return flags;
}

const runCache = new WeakMap<Dataset, Map<string, Flag[]>>();

function runAll(ds: Dataset, from: ISODate, to: ISODate, all: readonly FlagRule[]): Flag[] {
  const rules = all.filter((r) => !ds.settings.disabled.includes(r.id));
  const out: Flag[] = [];
  for (const rule of rules) out.push(...runRule(ds, rule, from, to));
  const statusOrder = { open: 0, action: 1, ok: 2 } as const;
  return out.sort(
    (a, b) =>
      statusOrder[a.status] - statusOrder[b.status] ||
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      (b.date ?? '').localeCompare(a.date ?? '') ||
      a.flagKey.localeCompare(b.flagKey),
  );
}

export interface FlagCounts {
  open: number;
  bySeverity: Record<Severity, number>;
  action: number;
  ok: number;
}

/** Counts of OPEN flags by severity (+ reviewed counts). */
export function countFlags(flags: readonly Flag[]): FlagCounts {
  const c: FlagCounts = { open: 0, bySeverity: { critical: 0, warning: 0, info: 0 }, action: 0, ok: 0 };
  for (const f of flags) {
    if (f.status === 'ok') c.ok++;
    else if (f.status === 'action') c.action++;
    else {
      c.open++;
      c.bySeverity[f.severity]++;
    }
  }
  return c;
}
