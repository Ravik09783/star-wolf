/**
 * Help (F1): every key in the Keyboard Shortcuts list is a real combo name, every Feature Guide
 * entry points at a screen / Go To entry that exists, and "Keys on this screen" / search behave.
 */
import { describe, expect, it } from 'vitest';
import { GOTO_ENTRIES, SCREENS } from '@/components/tally/screens/registry';
import { FEATURE_GROUPS } from '@/components/tally/screens/utilities/help/features';
import { guideGroups, MORE_SCREENS } from '@/components/tally/screens/utilities/help/guide';
import {
  filterShortcuts,
  isCombo,
  keysOnScreen,
  keyText,
  screenKind,
  SHORTCUTS,
} from '@/components/tally/screens/utilities/help/shortcuts';

describe('Keyboard Shortcuts list', () => {
  it('every key is a valid combo and every item explains itself', () => {
    const ids = new Set<string>();
    for (const g of SHORTCUTS) {
      expect(ids.has(g.id), `duplicate group ${g.id}`).toBe(false);
      ids.add(g.id);
      expect(g.items.length, g.id).toBeGreaterThan(0);
      for (const item of g.items) {
        const where = `${g.id}: ${keyText(item)}`;
        expect(item.keys.length > 0 || Boolean(item.label), where).toBe(true);
        for (const combo of item.keys) expect(isCombo(combo), `${where} → "${combo}"`).toBe(true);
        expect(item.action.trim(), where).not.toBe('');
        expect(item.how.length, where).toBeGreaterThan(0);
      }
    }
  });

  it('isCombo accepts the keyboard core names only', () => {
    for (const ok of ['Ctrl+A', 'Alt+F2', 'Ctrl+Alt+W', 'Shift+Enter', 'PageUp', 'F12', 'y', '+', 'Ctrl+4'])
      expect(isCombo(ok), ok).toBe(true);
    for (const bad of ['Ctrl+', 'PgUp', 'ctrl+a', 'F13', 'Shift+A', 'A+B', 'Alt+Ctrl+X', ''])
      expect(isCombo(bad), bad).toBe(false);
  });

  it('lists the keys the app handles', () => {
    const keys = new Set(SHORTCUTS.flatMap((g) => g.items.flatMap((i) => i.keys)));
    for (const k of [
      'Ctrl+N',
      'Ctrl+K',
      'Ctrl+W',
      'Alt+Q',
      'F3',
      'Alt+F3',
      'Ctrl+F3',
      'Alt+S',
      'Alt+J',
      'Ctrl+O',
      'Alt+L',
      'Ctrl+Alt+R',
      'Ctrl+Alt+U',
      'Ctrl+F1',
    ])
      expect(keys.has(k), k).toBe(true);
  });

  it('search: words match actions, key queries match keys only', () => {
    const rows = (q: string) => filterShortcuts(q).flatMap((g) => g.items);
    expect(rows('debit note').map(keyText)).toEqual(['Alt+F5']);
    const ctrlE = rows('ctrl+e');
    expect(ctrlE.flatMap((i) => i.keys)).toContain('Ctrl+E');
    expect(ctrlE.every((i) => i.keys.some((k) => k.startsWith('Ctrl+E')))).toBe(true);
    expect(rows('f5').every((i) => i.keys.some((k) => k.endsWith('F5')))).toBe(true);
    expect(rows('calculator').map(keyText)).toContain('Ctrl+N');
    expect(rows('zzzz')).toEqual([]);
  });

  it('keys on this screen: button bar first, then the groups of the screen kind', () => {
    expect(screenKind('voucher.entry')).toBe('voucher');
    expect(screenKind('report.trial-balance')).toBe('report');
    expect(screenKind('ledger.create')).toBe('master');
    expect(screenKind('gateway')).toBe('gateway');
    expect(screenKind('utility.brs')).toBe('banking');

    const voucher = keysOnScreen({
      screen: 'voucher.entry',
      title: 'Accounting Voucher Creation',
      buttons: [
        { key: 'F2', label: 'Date' },
        { key: 'Ctrl+H', label: 'Change Mode' },
        { key: '-', label: '' },
        { key: 'F8', label: 'Sales' },
      ],
    });
    expect(voucher[0]!.id).toBe('buttons');
    expect(voucher[0]!.items.map((i) => i.keys[0])).toEqual(['F2', 'Ctrl+H', 'F8']);
    // The button explains itself from the voucher groups.
    expect(voucher[0]!.items[1]!.how.join(' ')).toMatch(/Change Mode/);
    const ids = voucher.map((g) => g.id);
    expect(ids).toEqual(expect.arrayContaining(['voucher', 'voucher-alter', 'voucher-type']));
    // Keys on the button bar are not repeated below it.
    expect(
      voucher.slice(1).some((g) => g.items.some((i) => i.keys.length === 1 && i.keys[0] === 'Ctrl+H')),
    ).toBe(false);

    const report = keysOnScreen({ screen: 'report.trial-balance', title: 'Trial Balance', buttons: [] });
    expect(report.map((g) => g.id)).toEqual(
      expect.arrayContaining(['report-move', 'report-view', 'report-lines']),
    );
    expect(report.map((g) => g.id)).not.toContain('voucher');
  });
});

describe('Feature Guide', () => {
  const labels = new Set(GOTO_ENTRIES.map((e) => e.label));

  it('every Go To label and screen id exists in the registry', () => {
    for (const g of FEATURE_GROUPS)
      for (const f of g.items) {
        for (const label of [f.goto, ...(f.also ?? [])].filter(Boolean) as string[])
          expect(labels.has(label), `${f.name}: Go To "${label}"`).toBe(true);
        if (f.screen) expect(SCREENS[f.screen], `${f.name}: screen ${f.screen}`).toBeTruthy();
        expect(f.what.trim() && f.open.trim() && f.how.length, f.name).toBeTruthy();
      }
  });

  it('resolves every curated feature and opens only real screens', () => {
    const groups = guideGroups(SCREENS, GOTO_ENTRIES);
    const curated = FEATURE_GROUPS.reduce((n, g) => n + g.items.length, 0);
    const resolved = groups.filter((g) => g.title !== MORE_SCREENS).reduce((n, g) => n + g.items.length, 0);
    expect(resolved).toBe(curated);
    for (const g of groups)
      for (const item of g.items)
        if (item.target) expect(SCREENS[item.target.screen], item.feature.name).toBeTruthy();
    // Masters' create / alter / display / list entries count as the one feature.
    const more = groups.find((g) => g.title === MORE_SCREENS)?.items.map((i) => i.feature.name) ?? [];
    expect(more.filter((n) => /^(Create|Alter|Display) (Ledger|Stock Item|Employee)$/.test(n))).toEqual([]);
  });

  it('explains every Go To screen in plain words (none left under "More screens")', () => {
    // A new Go To entry needs a FEATURE_GROUPS item (help/features.ts) saying what it is for and how to use it.
    const more = guideGroups(SCREENS, GOTO_ENTRIES).find((g) => g.title === MORE_SCREENS);
    expect(more?.items.map((i) => i.feature.name) ?? []).toEqual([]);
  });

  it('drops a feature whose screen or Go To entry does not exist', () => {
    const groups = guideGroups(SCREENS, GOTO_ENTRIES, [
      {
        title: 'Test',
        items: [
          { name: 'Gone', what: 'x', open: 'x', how: ['x'], goto: 'No Such Go To Entry' },
          { name: 'Missing screen', what: 'x', open: 'x', how: ['x'], screen: 'no.such.screen' },
          { name: 'Keys only', what: 'x', open: 'Ctrl+N', how: ['x'] },
        ],
      },
    ]);
    expect(groups[0]!.items.map((i) => i.feature.name)).toEqual(['Keys only']);
  });
});
