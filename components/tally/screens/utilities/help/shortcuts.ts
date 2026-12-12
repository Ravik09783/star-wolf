/**
 * Keyboard Shortcuts: the full list (SHORTCUTS), key names, search, and "Keys on this screen"
 * (the right button bar of the screen Help was opened from, plus the groups for its kind).
 * Pure: no React, no registry (the caller passes the screen title and buttons in HelpFrom).
 */
import { ENTRY_GROUPS } from './keys-entry';
import { GENERAL_GROUPS } from './keys-general';
import { OTHER_GROUPS } from './keys-other';
import { REPORT_GROUPS } from './keys-reports';
import type { HelpContext, Shortcut, ShortcutGroup } from './types';

export type { HelpContext, Shortcut, ShortcutGroup } from './types';

const HELP_GROUP = GENERAL_GROUPS.filter((g) => g.id === 'help');

/** Every shortcut, grouped; the Help screens' own keys last. */
export const SHORTCUTS: ShortcutGroup[] = [
  ...GENERAL_GROUPS.filter((g) => g.id !== 'help'),
  ...ENTRY_GROUPS,
  ...REPORT_GROUPS,
  ...OTHER_GROUPS,
  ...HELP_GROUP,
];

/* ---------------------------------------------------------------- key names */

const NAMED =
  'Enter|Esc|Up|Down|Left|Right|PageUp|PageDown|Home|End|Space|Backspace|Tab|Delete|F(?:[1-9]|1[0-2])';
const NAMED_COMBO = new RegExp(`^(?:Ctrl\\+)?(?:Alt\\+)?(?:Shift\\+)?(?:${NAMED})$`);
const CHAR_COMBO = /^(?:Ctrl\+Alt\+|Ctrl\+|Alt\+)[A-Z0-9]$/;

/** True for a combo as core/keys.tsx names it ("Ctrl+A", "Alt+F2", "Shift+Enter", "PageUp", "y", "+"). */
export function isCombo(combo: string): boolean {
  if (combo.length === 1) return combo > ' ' && combo <= '~';
  return NAMED_COMBO.test(combo) || CHAR_COMBO.test(combo);
}

/** How a combo is printed: PgUp / PgDn, letters in capitals. */
export function keyName(combo: string): string {
  if (combo.length === 1) return combo.toUpperCase();
  return combo.replace(/PageUp/g, 'PgUp').replace(/PageDown/g, 'PgDn');
}

/** The key column of a shortcut. */
export function keyText(item: Pick<Shortcut, 'keys' | 'label'>): string {
  return item.label ?? item.keys.map(keyName).join(' / ');
}

/* ------------------------------------------------------------------- search */

const KEY_WORDS = new Set([
  ...Array.from({ length: 12 }, (_, i) => `f${i + 1}`),
  'esc',
  'enter',
  'tab',
  'space',
  'up',
  'down',
  'left',
  'right',
  'home',
  'end',
  'pgup',
  'pgdn',
  'pageup',
  'pagedown',
  'backspace',
  '+',
  '-',
]);

/** A query that names a key ("ctrl+e", "f5", "esc") matches keys only; other text matches words. */
export function isKeyQuery(q: string): boolean {
  return /^(ctrl|alt|shift)\+/.test(q) || KEY_WORDS.has(q);
}

/** Does this shortcut match the (lower-case, trimmed) query? */
export function matchesShortcut(item: Shortcut, groupTitle: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (isKeyQuery(q)) {
    return item.keys.some((combo) =>
      [combo, keyName(combo)].some((name) => {
        const k = name.toLowerCase();
        return q.includes('+') && q.length > 1 ? k.startsWith(q) : k.split('+').pop() === q || k === q;
      }),
    );
  }
  const text =
    `${keyText(item)} ${item.keys.join(' ')} ${item.action} ${groupTitle} ${item.tags ?? ''}`.toLowerCase();
  return q.split(/\s+/).every((word) => text.includes(word));
}

/** SHORTCUTS filtered by a query (groups without a match left out). */
export function filterShortcuts(query: string, groups: ShortcutGroup[] = SHORTCUTS): ShortcutGroup[] {
  if (!query.trim()) return groups;
  return groups
    .map((g) => ({ ...g, items: g.items.filter((item) => matchesShortcut(item, g.title, query)) }))
    .filter((g) => g.items.length);
}

/* ---------------------------------------------------- keys on this screen */

/** The screen Help was opened from (captured by help/open.ts). */
export interface HelpFrom {
  screen: string;
  title: string;
  /** Its right button bar (key + label), as the user sees it. */
  buttons: { key: string; label: string }[];
  /** Its params ("What is this screen?" tells a Sales voucher from a Payment). */
  params?: Record<string, unknown>;
}

/** Which kind of screen an id is (decides the shortcut groups of "Keys on this screen"). */
export function screenKind(screen: string): HelpContext {
  if (screen === 'gateway') return 'gateway';
  if (screen.startsWith('help.')) return 'help';
  if (screen === 'voucher.entry' || screen === 'voucher.pos') return 'voucher';
  if (screen.startsWith('company.')) return 'company';
  if (
    screen === 'voucher.other' ||
    screen === 'report.more' ||
    screen === 'master.pick' ||
    screen.startsWith('masters.') ||
    screen.startsWith('report.pick') ||
    /\.(list|pick)$/.test(screen)
  )
    return 'list';
  if (screen.startsWith('report.') || screen.startsWith('group.') || screen.startsWith('gst.'))
    return 'report';
  if (screen.startsWith('utility.') && screen !== 'utility.interest-params') return 'banking';
  if (
    ['data.', 'export.', 'security.', 'forex.', 'tools.'].some((p) => screen.startsWith(p)) &&
    !/\.(create|alter|display)$/.test(screen)
  )
    return 'data';
  if (screen === 'features' || screen === 'configure' || screen === 'utility.interest-params') return 'form';
  return 'master';
}

function screenMatches(patterns: string[] | undefined, screen: string): boolean {
  if (!patterns) return true;
  return patterns.some((p) => (p.endsWith('*') ? screen.startsWith(p.slice(0, -1)) : p === screen));
}

/** Groups listed under "Keys on this screen" for a screen. */
export function groupsForScreen(screen: string): ShortcutGroup[] {
  const kind = screenKind(screen);
  return SHORTCUTS.filter((g) => g.contexts.includes(kind) && screenMatches(g.screens, screen))
    .map((g) => ({ ...g, items: g.items.filter((item) => screenMatches(item.screens, screen)) }))
    .filter((g) => g.items.length);
}

const WORD = /[a-z]{3,}/g;
const COMMON = new Set(['the', 'and', 'for', 'this', 'all', 'vch', 'one']);

/** The shortcut that best explains a button key on a screen (null when none does). */
export function explainButton(screen: string, button: { key: string; label: string }): Shortcut | null {
  const kind = screenKind(screen);
  const words = (button.label.toLowerCase().match(WORD) ?? []).filter((w) => !COMMON.has(w));
  let best: { item: Shortcut; score: number } | null = null;
  for (const g of SHORTCUTS) {
    const inGroup = g.contexts.includes(kind) && screenMatches(g.screens, screen);
    for (const item of g.items) {
      if (!item.keys.includes(button.key)) continue;
      let score = inGroup ? 4 : g.contexts.includes('all') ? 2 : 0;
      if (item.screens) score += screenMatches(item.screens, screen) ? 4 : -3;
      const text = `${item.action} ${item.label ?? ''}`.toLowerCase();
      if (words.some((w) => text.includes(w))) score += 3;
      if (!best || score > best.score) best = { item, score };
    }
  }
  return best && best.score > 0 ? best.item : null;
}

/** A line of the "Keys on this screen" list for one button. */
export function buttonShortcut(screen: string, button: { key: string; label: string }): Shortcut {
  const match = explainButton(screen, button);
  const generic = `Press ${keyName(button.key)}, or click “${button.label}” on the button bar.`;
  return {
    keys: [button.key],
    action: button.label,
    where: 'This screen (its button bar).',
    how: !match
      ? [generic]
      : match.action.toLowerCase() === button.label.toLowerCase()
        ? match.how
        : [`${match.action}.`, ...match.how],
  };
}

/** "Keys on this screen": the button bar first, then the groups for the screen's kind (keys not repeated). */
export function keysOnScreen(from: HelpFrom): ShortcutGroup[] {
  const seen = new Set<string>();
  const buttons: Shortcut[] = [];
  for (const b of from.buttons) {
    if (!b.label.trim() || b.key === '-' || seen.has(b.key)) continue;
    seen.add(b.key);
    buttons.push(buttonShortcut(from.screen, b));
  }
  const groups = groupsForScreen(from.screen)
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => !item.keys.length || item.keys.some((k) => !seen.has(k))),
    }))
    .filter((g) => g.items.length);
  return [
    ...(buttons.length
      ? [
          {
            id: 'buttons',
            title: 'Buttons on the right',
            contexts: [],
            where: 'This screen.',
            items: buttons,
          },
        ]
      : []),
    ...groups,
  ];
}
