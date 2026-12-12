/**
 * Feature Guide resolver: FEATURE_GROUPS checked against the real screen registry and Go To
 * entries (passed in, so this stays pure). Entries whose screen or Go To entry does not exist
 * are left out; Go To entries no feature covers are added under "More screens (Go To)".
 */
import type { GotoEntry, ScreenRegistry } from '../../../core/screens';
import { FEATURE_GROUPS } from './features';
import type { Feature, FeatureGroup } from './types';

export interface GuideItem {
  feature: Feature;
  /** What Enter opens (absent: the feature is reached by keys, see `open`). */
  target?: { screen: string; params?: Record<string, unknown> };
}

export interface GuideGroup {
  title: string;
  items: GuideItem[];
}

export const MORE_SCREENS = 'More screens (Go To)';

/** Screens that count as one feature: a master kind's create / alter / display / list, or one screen + params. */
export function coverKey(screen: string, params?: Record<string, unknown>): string {
  if (screen === 'master.pick' && typeof params?.kind === 'string') return `${params.kind}.*`;
  const kind = /^(\w+)\.(create|alter|display|list)$/.exec(screen);
  if (kind) return `${kind[1]}.*`;
  const p = params && Object.keys(params).length ? JSON.stringify(params) : '';
  return `${screen}${p}`;
}

export function guideGroups(
  screens: ScreenRegistry,
  gotoEntries: GotoEntry[],
  groups: FeatureGroup[] = FEATURE_GROUPS,
): GuideGroup[] {
  const byLabel = new Map(gotoEntries.map((e) => [e.label, e]));
  const covered = new Set<string>();
  const resolved: GuideGroup[] = groups
    .map((g) => ({
      title: g.title,
      items: g.items.flatMap((feature): GuideItem[] => {
        const entry = feature.goto ? byLabel.get(feature.goto) : undefined;
        if (feature.goto && !entry) return [];
        const target = entry
          ? { screen: entry.screen, params: entry.params }
          : feature.screen
            ? { screen: feature.screen, params: feature.params }
            : undefined;
        if (target && !screens[target.screen]) return [];
        for (const label of [feature.goto, ...(feature.also ?? [])]) {
          const e = label ? byLabel.get(label) : undefined;
          if (e) covered.add(coverKey(e.screen, e.params));
        }
        if (target) covered.add(coverKey(target.screen, target.params));
        return [{ feature, target }];
      }),
    }))
    .filter((g) => g.items.length);

  const seen = new Set<string>();
  const more = gotoEntries.filter((e) => {
    const key = coverKey(e.screen, e.params);
    if (e.screen.startsWith('help.') || !screens[e.screen] || covered.has(key) || seen.has(e.label))
      return false;
    seen.add(e.label);
    return true;
  });
  if (more.length)
    resolved.push({
      title: MORE_SCREENS,
      items: more.map((e) => ({
        feature: {
          name: e.label,
          what: `A screen from the Go To list (${e.group}).`,
          open: `Alt+G → ${e.label}`,
          how: ['Press Enter to open it.'],
          tags: e.keywords,
        },
        target: { screen: e.screen, params: e.params },
      })),
    });
  return resolved;
}

/** Does a feature match the (trimmed) query? Every word must appear somewhere in it. */
export function matchesFeature(item: GuideItem, groupTitle: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const f = item.feature;
  const text = [f.name, f.what, f.open, f.needs, f.tags, f.goto, ...(f.also ?? []), groupTitle]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => text.includes(word));
}
