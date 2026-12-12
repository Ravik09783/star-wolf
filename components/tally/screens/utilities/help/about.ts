/**
 * "What is this screen?" at the top of Keyboard Shortcuts (Ctrl+F1): what the screen is for and
 * what to do on it. Uses the Feature Guide entry for the screen when there is one, plus a short
 * text for the kind of screen (voucher, report, master form, list …). Pure: the caller passes the
 * resolved guide (./guide) and the voucher's base type.
 */
import { coverKey, type GuideGroup } from './guide';
import type { GotoEntry } from '../../../core/screens';
import { screenKind } from './shortcuts';
import type { Feature, HelpContext } from './types';

export interface ScreenAbout {
  /** Feature Guide name, when the text comes from there. */
  name?: string;
  what: string;
  how: string[];
}

/** What every screen of a kind is and how it is used. */
export const KIND_ABOUT: Record<HelpContext, ScreenAbout> = {
  gateway: {
    what: 'The home screen. Every part of the app starts from the menu on the right.',
    how: [
      'Press the highlighted letter of a line, or move with Up / Down and press Enter. A click works too.',
      'Esc on any other screen brings you back here. Alt+G (Go To) finds any screen by name.',
    ],
  },
  list: {
    what: 'A menu or list to choose from.',
    how: [
      'Up / Down move the highlight; Enter (or a click) opens it. The highlighted letter opens a line directly.',
      'Esc goes back.',
    ],
  },
  master: {
    what: 'A master form: the details of one ledger, stock item, group or other list entry. You fill it once and use it in many vouchers.',
    how: [
      'Fill the fields from top to bottom; Enter moves to the next field.',
      'The list on the right shows the choices for the field you are in. Type to find one.',
      'Ctrl+A saves. Esc leaves (it asks before throwing away what you typed).',
    ],
  },
  form: {
    what: 'A settings form. What you choose here changes how other screens work.',
    how: ['Enter moves from field to field; Y / N answers a Yes / No field.', 'Ctrl+A saves, Esc leaves.'],
  },
  voucher: {
    what: 'Voucher entry: one transaction such as a sale, a purchase, or money paid or received.',
    how: [
      'Fill the fields from top to bottom with Enter. Choose ledgers and items from the list on the right.',
      'The keys on the right change the voucher type: F8 Sales, F9 Purchase, F5 Payment, F6 Receipt.',
      'Ctrl+A saves (Accept). Esc leaves without saving.',
    ],
  },
  report: {
    what: 'A report, made from your vouchers. You read it; you do not type into it.',
    how: [
      'Up / Down move. Enter on a line opens the details behind it (drill down); Esc comes back.',
      'F2 changes the date and Alt+F2 the period. Ctrl+P prints, Ctrl+E saves to Excel or PDF.',
    ],
  },
  banking: {
    what: 'A banking screen: cheques, deposit slips or matching your books with the bank statement.',
    how: ['Choose the bank first, then work down the list. Ctrl+A saves, Esc goes back.'],
  },
  company: {
    what: 'A company screen: create, open or change a company (one set of books).',
    how: ['Fill the details and press Ctrl+A. F3 switches between open companies.'],
  },
  data: {
    what: 'A data screen: backup, restore, import, export or sync of your books.',
    how: ['Follow the steps on the screen. Esc goes back.'],
  },
  help: {
    what: 'A Help screen.',
    how: ['Type to search, Up / Down move, Enter opens. Esc goes back.'],
  },
  all: {
    what: 'A screen of the accounts app.',
    how: ['Esc goes back. F1 opens Help.'],
  },
};

/** The Feature Guide entry for a screen: same screen and params first, then the screen alone. */
export function findFeature(
  groups: GuideGroup[],
  gotoEntries: GotoEntry[],
  screen: string,
  params: Record<string, unknown> = {},
): Feature | undefined {
  const byLabel = new Map(gotoEntries.map((e) => [e.label, e]));
  const kind = coverKey(screen, params);
  let loose: Feature | undefined;
  for (const g of groups) {
    for (const item of g.items) {
      const f = item.feature;
      const targets = [
        ...(item.target ? [item.target] : []),
        ...(f.also ?? []).flatMap((label) => {
          const e = byLabel.get(label);
          return e ? [{ screen: e.screen, params: e.params }] : [];
        }),
      ];
      for (const t of targets) {
        // Same screen (or the same master kind: Ledger Creation covers Ledger Alteration).
        if (coverKey(t.screen, t.params) === kind) return f;
        if (t.screen !== screen) continue;
        const p = t.params ?? {};
        const keys = Object.keys(p);
        if (keys.length && keys.every((k) => params[k] === p[k])) return f;
        if (!keys.length) loose ??= f;
      }
    }
  }
  return loose;
}

/** "What is this screen?" for a screen id: its Feature Guide entry (findFeature) plus the text for its kind. */
export function aboutScreen(screen: string, feature: Feature | undefined): ScreenAbout {
  const generic = KIND_ABOUT[screenKind(screen)];
  if (!feature) return generic;
  const how = [...feature.how, ...generic.how.filter((h) => !feature.how.includes(h))];
  return { name: feature.name, what: feature.what, how };
}
