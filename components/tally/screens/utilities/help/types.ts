/**
 * Help data types (F1 → Keyboard Shortcuts / Feature Guide). Pure data, no React, so unit
 * tests can check every key and screen id (tests/unit/tally-help.test.ts).
 */

/** Kind of screen a shortcut group belongs to ("Keys on this screen"). */
export type HelpContext =
  | 'all'
  | 'gateway'
  | 'list'
  | 'form'
  | 'master'
  | 'voucher'
  | 'report'
  | 'banking'
  | 'company'
  | 'data'
  | 'help';

export interface Shortcut {
  /** Key combos exactly as the keyboard core names them: "Ctrl+A", "Alt+F2", "PageUp", "Space", "y". */
  keys: string[];
  /** Shown instead of the keys when words say it better ("Typing", "Highlighted letter"). */
  label?: string;
  /** What it does, in a few words (searched). */
  action: string;
  /** Where it works; defaults to the group's `where`. */
  where?: string;
  /** How it works, step by step, in plain words (shown when the row is opened). */
  how: string[];
  /** Extra search words. */
  tags?: string;
  /** Screen ids (or "prefix*") where this item belongs in "Keys on this screen". */
  screens?: string[];
}

export interface ShortcutGroup {
  id: string;
  title: string;
  /** Screen kinds whose "Keys on this screen" list this group ('all' = never listed there). */
  contexts: HelpContext[];
  /** Only these screens (ids or "prefix*") get the group in "Keys on this screen". */
  screens?: string[];
  /** Default "where it works" for the items. */
  where: string;
  items: Shortcut[];
}

/** One entry of the Feature Guide. */
export interface Feature {
  name: string;
  /** What it is for, for someone who is not an accountant (1–2 lines). */
  what: string;
  /** How to open it: Gateway path and / or keys. */
  open: string;
  /** Short how-to steps. */
  how: string[];
  /** Go To (Alt+G) entry that opens it: its screen and params come from there. */
  goto?: string;
  /** More Go To entries this feature covers (other views of the same screen). */
  also?: string[];
  /** Or a screen id (must exist in the registry) opened with `params`. */
  screen?: string;
  params?: Record<string, unknown>;
  /** F11 feature it needs, in words ("Maintain Payroll"). */
  needs?: string;
  /** Extra search words. */
  tags?: string;
}

export interface FeatureGroup {
  title: string;
  items: Feature[];
}
