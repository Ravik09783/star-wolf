/**
 * The red-flag inbox (section I): every rule over the period (default: this financial year), newest and most
 * serious first, with filters for severity, person, rule, category and review status. Each flag links to
 * its records and carries the owner's review (Checked – OK / Needs action + note).
 */
import {
  CATEGORY_LABELS,
  FLAG_RULES,
  runFlags,
  SEVERITY_LABELS,
  type Flag,
  type FlagCategory,
  type Severity,
} from '../flags';
import { buildFrame, type FrameVM } from '../frame';
import { inr, plural } from '../format';
import { recordLabel } from '../history';
import { pageById, recordHref } from '../pages';
import { selfHref, sharedParams } from '../query';
import type { Dataset, FlagStatus, InsightsQuery } from '../types';
import { capped, matches, personVM, type ChipVM, type LinkVM, type PersonVM } from './parts';

export interface FlagItemVM {
  flagKey: string;
  ruleId: string;
  title: string;
  why: string;
  sentence: string;
  severity: Severity;
  severityWord: string;
  category: FlagCategory;
  categoryWord: string;
  amount: number | null;
  person: PersonVM | null;
  date: string | null;
  at: string | null;
  status: FlagStatus;
  statusWord: string;
  review: { note: string; by: PersonVM | null; at: string } | null;
  records: LinkVM[];
  /** Main record link (first record). */
  href: string | null;
  fingerprint: string;
  ruleHref: string;
}

export interface FlagRuleCountVM {
  id: string;
  title: string;
  severity: Severity;
  count: number;
  href: string;
  active: boolean;
}

export interface FlagsVM {
  frame: FrameVM;
  companyId: string;
  items: FlagItemVM[];
  total: number;
  truncated: boolean;
  counts: {
    open: number;
    critical: number;
    warning: number;
    info: number;
    action: number;
    ok: number;
    all: number;
  };
  severityChips: ChipVM[];
  statusChips: ChipVM[];
  categoryChips: ChipVM[];
  personChips: ChipVM[];
  rules: FlagRuleCountVM[];
  sentences: string[];
  empty: string;
  /** Rules that need the change history and found nothing because it is empty. */
  historyMissing: boolean;
  /** Current filters as hidden inputs for the text-filter form (everything but q / page). */
  keep: Record<string, string>;
  /** The text filter in force. */
  q: string;
}

const PATH = pageById('flags').href;

/**
 * selfHref for this page. The shared links leave out period=month (the site-wide default), but this
 * page defaults to 'fy', so a chosen 'month' must stay explicit in its own links.
 */
function self(q: InsightsQuery, patch: Record<string, string | number | null | undefined> = {}): string {
  return selfHref(PATH, q, { ...(q.period.key === 'month' ? { period: 'month' } : {}), ...patch });
}

export const STATUS_WORDS: Record<FlagStatus, string> = {
  open: 'Not checked yet',
  action: 'Needs action',
  ok: 'Checked – OK',
};

export function flagItemVM(ds: Dataset, q: InsightsQuery, f: Flag): FlagItemVM {
  const keep = sharedParams(q);
  const records = f.recordIds
    .slice(0, 12)
    .map((id) => ({ label: recordLabel(ds, id), href: recordHref(id, undefined, keep) }));
  return {
    flagKey: f.flagKey,
    ruleId: f.ruleId,
    title: f.title,
    why: f.why,
    sentence: f.sentence,
    severity: f.severity,
    severityWord: SEVERITY_LABELS[f.severity],
    category: f.category,
    categoryWord: CATEGORY_LABELS[f.category],
    amount: f.amount,
    person: f.personId ? personVM(ds, f.personId) : null,
    date: f.date,
    at: f.at,
    status: f.status,
    statusWord: STATUS_WORDS[f.status],
    review: f.review
      ? {
          note: f.review.note,
          by: f.review.reviewedBy ? personVM(ds, f.review.reviewedBy) : null,
          at: f.review.reviewedAt,
        }
      : null,
    records,
    href: records[0]?.href ?? null,
    fingerprint: f.fingerprint,
    ruleHref: self(q, { rule: f.ruleId }),
  };
}

export function buildFlagsVM(ds: Dataset, q: InsightsQuery): FlagsVM {
  const all = runFlags(ds, q.period.from, q.period.to);
  const severity = (q.params.severity as Severity | undefined) ?? null;
  const status = q.params.status ?? 'open';
  const rule = q.params.rule ?? null;
  const category = (q.params.category as FlagCategory | undefined) ?? null;
  const person = q.params.person ?? null;

  const byStatus = (f: Flag) => status === 'all' || f.status === status;
  const apply = (f: Flag, skip: 'severity' | 'status' | 'rule' | 'category' | 'person' | null) =>
    (skip === 'severity' || !severity || f.severity === severity) &&
    (skip === 'status' || byStatus(f)) &&
    (skip === 'rule' || !rule || f.ruleId === rule) &&
    (skip === 'category' || !category || f.category === category) &&
    (skip === 'person' || !person || f.personId === person) &&
    (!q.q || matches(q.q, f.title, f.sentence, f.why));

  const shown = all.filter((f) => apply(f, null));
  const c = capped(shown.map((f) => flagItemVM(ds, q, f)));

  const open = all.filter((f) => f.status === 'open');
  const counts = {
    open: open.length,
    critical: open.filter((f) => f.severity === 'critical').length,
    warning: open.filter((f) => f.severity === 'warning').length,
    info: open.filter((f) => f.severity === 'info').length,
    action: all.filter((f) => f.status === 'action').length,
    ok: all.filter((f) => f.status === 'ok').length,
    all: all.length,
  };

  const sevBase = all.filter((f) => apply(f, 'severity'));
  const severityChips: ChipVM[] = [
    {
      id: 'all',
      label: 'All',
      count: sevBase.length,
      href: self(q, { severity: null }),
      active: !severity,
    },
    ...(['critical', 'warning', 'info'] as Severity[]).map((s) => ({
      id: s,
      label: SEVERITY_LABELS[s],
      count: sevBase.filter((f) => f.severity === s).length,
      href: self(q, { severity: s }),
      active: severity === s,
    })),
  ];
  const stBase = all.filter((f) => apply(f, 'status'));
  const statusChips: ChipVM[] = (['open', 'action', 'ok', 'all'] as const).map((s) => ({
    id: s,
    label: s === 'all' ? 'All' : STATUS_WORDS[s],
    count: s === 'all' ? stBase.length : stBase.filter((f) => f.status === s).length,
    href: self(q, { status: s === 'open' ? null : s }),
    active: status === s,
  }));
  const catBase = all.filter((f) => apply(f, 'category'));
  const cats = [...new Set(catBase.map((f) => f.category))];
  const categoryChips: ChipVM[] = [
    {
      id: 'all',
      label: 'All kinds',
      count: catBase.length,
      href: self(q, { category: null }),
      active: !category,
    },
    ...cats.map((cat) => ({
      id: cat,
      label: CATEGORY_LABELS[cat],
      count: catBase.filter((f) => f.category === cat).length,
      href: self(q, { category: cat }),
      active: category === cat,
    })),
  ];
  const perBase = all.filter((f) => apply(f, 'person'));
  const people = new Map<string, number>();
  for (const f of perBase) if (f.personId) people.set(f.personId, (people.get(f.personId) ?? 0) + 1);
  const personChips: ChipVM[] = [
    {
      id: 'all',
      label: 'Everyone',
      count: perBase.length,
      href: self(q, { person: null }),
      active: !person,
    },
    ...[...people.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id, n]) => ({
        id,
        label: personVM(ds, id).name,
        count: n,
        href: self(q, { person: id }),
        active: person === id,
      })),
  ];
  const ruleBase = all.filter((f) => apply(f, 'rule'));
  // A rule can raise one case above its usual level (e.g. a large amount), so show the worst case found.
  const RANK: Record<Severity, number> = { info: 0, warning: 1, critical: 2 };
  const rules: FlagRuleCountVM[] = FLAG_RULES.filter((r) => !ds.settings.disabled.includes(r.id))
    .map((r) => {
      const found = ruleBase.filter((f) => f.ruleId === r.id);
      return {
        id: r.id,
        title: r.title,
        severity: found.length
          ? found.reduce<Severity>((w, f) => (RANK[f.severity] > RANK[w] ? f.severity : w), 'info')
          : r.severity,
        count: found.length,
        href: self(q, { rule: rule === r.id ? null : r.id }),
        active: rule === r.id,
      };
    })
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));

  const ph = q.period.phrase;
  const sentences: string[] = [];
  if (counts.open) {
    sentences.push(
      `${plural(counts.open, 'thing')} to check ${ph}: ${[
        counts.critical && `${counts.critical} critical`,
        counts.warning && `${plural(counts.warning, 'warning')}`,
        counts.info && `${counts.info} for information`,
      ]
        .filter(Boolean)
        .join(', ')}.`,
    );
    const money = open
      .filter((f) => f.severity === 'critical' && f.amount)
      .reduce((s, f) => s + (f.amount ?? 0), 0);
    if (money > 0.5) sentences.push(`The critical ones involve ${inr(money)}.`);
  } else sentences.push(`Nothing new to check ${ph}.`);
  if (counts.action) sentences.push(`${plural(counts.action, 'flag')} marked "Needs action".`);

  return {
    frame: buildFrame(ds, q, 'flags', {
      defaultPeriod: 'fy',
      breadcrumbs: rule ? [{ label: FLAG_RULES.find((r) => r.id === rule)?.title ?? rule }] : [],
    }),
    companyId: ds.companyId,
    items: c.rows,
    total: c.total,
    truncated: c.truncated,
    counts,
    severityChips,
    statusChips,
    categoryChips,
    personChips,
    rules,
    sentences,
    empty:
      status === 'open'
        ? `Nothing to check ${ph}${severity || rule || category || person ? ' with these filters' : ''}. Flags appear when an entry looks unusual; reviewed ones move to "Checked – OK" or "Needs action".`
        : `No flags with this status ${ph}.`,
    historyMissing: ds.history.length === 0,
    keep: Object.fromEntries(new URL(self(q, { q: null }), 'http://insights').searchParams),
    q: q.q,
  };
}
