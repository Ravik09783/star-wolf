/**
 * Learn Tally: ticks a lesson's checks by themselves. Pure (no React): the lesson panel
 * (LearnDock) passes the store, the open company, the screen on top and the screens opened
 * since the lesson began. "New" records are those missing from the baseline taken the first
 * time the panel saw that company during the lesson, so loading the sample company does not
 * count as "you created a ledger".
 */
import type { TallyStore } from '@/lib/tally/store/store';
import type { LessonCheck } from './lessons';

export type StoreView = Pick<TallyStore, 'list' | 'get' | 'getRow'>;

export interface Baseline {
  /** Ledgers, stock items, units and vouchers that were already there. */
  ids: Set<string>;
  /** Each voucher's revision when the baseline was taken ("updatedAt#rev"). */
  stamps: Map<string, string>;
}

export interface WatchCtx {
  store: StoreView;
  companyId: string | null;
  /** Screen id on top now. */
  top: string;
  /** Screens that were on top since the lesson began (the current one included). */
  visited: ReadonlySet<string>;
  /** Baseline of the open company (null when no company is open). */
  baseline: Baseline | null;
}

const BASE_KINDS = ['ledger', 'stockItem', 'unit', 'voucher'] as const;

function stamp(store: StoreView, id: string): string | null {
  const row = store.getRow(id);
  if (!row || row.deleted) return null;
  return `${row.updatedAt}#${(row as { rev?: number }).rev ?? 0}`;
}

export function takeBaseline(store: StoreView, companyId: string): Baseline {
  const ids = new Set<string>();
  const stamps = new Map<string, string>();
  for (const kind of BASE_KINDS) {
    for (const r of store.list(companyId, kind)) {
      ids.add(r.id);
      if (kind === 'voucher') stamps.set(r.id, stamp(store, r.id) ?? '');
    }
  }
  return { ids, stamps };
}

/** Is the group (or one of its parents) named `name`? */
export function isUnderGroup(store: StoreView, groupId: string | null | undefined, name: string): boolean {
  const want = name.toLowerCase();
  let id = groupId;
  for (let depth = 0; id && depth < 32; depth++) {
    const g = store.get<'group'>(id);
    if (!g || g.kind !== 'group') return false;
    if (g.data.name.toLowerCase() === want) return true;
    id = g.data.parentId;
  }
  return false;
}

export function checkPassed(check: LessonCheck, ctx: WatchCtx): boolean {
  const { store, companyId, baseline } = ctx;
  switch (check.type) {
    case 'left-home':
      return [...ctx.visited].some((s) => s !== 'gateway');
    case 'back-home':
      return ctx.top === 'gateway' && [...ctx.visited].some((s) => s !== 'gateway');
    case 'visit':
      return check.screens.some((s) => ctx.visited.has(s));
    case 'company':
      return Boolean(companyId && store.get(companyId));
  }
  if (!companyId || !baseline) return false;
  switch (check.type) {
    case 'new-ledger':
      return store
        .list(companyId, 'ledger')
        .some((l) => !baseline.ids.has(l.id) && isUnderGroup(store, l.data.groupId, check.under));
    case 'new-record':
      return store.list(companyId, check.kind).some((r) => !baseline.ids.has(r.id));
    case 'new-voucher':
      return store.list(companyId, 'voucher').some((v) => {
        if (baseline.ids.has(v.id)) return false;
        return store.get<'voucherType'>(v.data.voucherTypeId)?.data.base === check.base;
      });
    case 'changed-voucher':
      for (const [id, was] of baseline.stamps) if (stamp(store, id) !== was) return true;
      return false;
  }
  return false;
}
