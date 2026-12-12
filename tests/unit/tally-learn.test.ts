/**
 * Learn Tally (F1 → Learn Tally / Glossary, "What is this screen?"): every lesson points at real
 * screens, Go To entries and keys; its checks tick from the books and the screens visited; the
 * glossary has unique terms; the Gateway hints fit their two-line slot.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GATEWAY_HINTS } from '@/components/tally/screens/gateway/hints';
import { LESSONS } from '@/components/tally/screens/learn/lessons';
import { checkPassed, takeBaseline, type WatchCtx } from '@/components/tally/screens/learn/progress';
import {
  getLearn,
  LEARN_KEY,
  nextUnfinished,
  passCheck,
  reloadLearn,
  resetLearn,
  setLearn,
  shouldWelcome,
  WELCOME_TEST_KEY,
} from '@/components/tally/screens/learn/state';
import { findTerms, GLOSSARY, matchesTerm } from '@/components/tally/screens/learn/terms';
import { GOTO_ENTRIES, SCREENS } from '@/components/tally/screens/registry';
import { aboutScreen, findFeature, KIND_ABOUT } from '@/components/tally/screens/utilities/help/about';
import { guideGroups } from '@/components/tally/screens/utilities/help/guide';
import { isCombo, SHORTCUTS } from '@/components/tally/screens/utilities/help/shortcuts';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { newId } from '@/lib/tally/ids';
import { memoryDb } from '@/lib/tally/store/idb';
import { TallyStore } from '@/lib/tally/store/store';
import type { TallyRecord } from '@/lib/tally/types';

describe('Learn Tally lessons', () => {
  const gotoLabels = new Set(GOTO_ENTRIES.map((e) => e.label));
  const shortcutKeys = new Set(SHORTCUTS.flatMap((g) => g.items.flatMap((i) => i.keys)));

  it('has ten or more lessons with unique ids, text, steps and a task', () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const l of LESSONS) {
      expect(l.title.trim() && l.summary.trim() && l.example.trim(), l.id).toBeTruthy();
      expect(l.explain.length, l.id).toBeGreaterThanOrEqual(1);
      expect(l.explain.length, l.id).toBeLessThanOrEqual(4);
      expect(l.steps.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.checks.length, l.id).toBeGreaterThanOrEqual(1);
      expect(new Set(l.checks.map((c) => c.id)).size, l.id).toBe(l.checks.length);
    }
  });

  it('names only real screens, Go To entries and keys', () => {
    for (const l of LESSONS) {
      for (const s of l.screens) expect(SCREENS[s], `${l.id}: screen ${s}`).toBeDefined();
      for (const g of l.goto ?? []) expect(gotoLabels.has(g), `${l.id}: Go To "${g}"`).toBe(true);
      if (l.open) expect(SCREENS[l.open.screen], `${l.id}: open ${l.open.screen}`).toBeDefined();
      for (const k of l.keys) {
        expect(isCombo(k), `${l.id}: "${k}"`).toBe(true);
        expect(shortcutKeys.has(k), `${l.id}: "${k}" is in Keyboard Shortcuts`).toBe(true);
      }
      for (const c of l.checks)
        if (c.type === 'visit')
          for (const s of c.screens) expect(SCREENS[s], `${l.id}/${c.id}: ${s}`).toBeDefined();
    }
  });

  it('Learn Tally and Glossary are screens with Go To entries', () => {
    expect(SCREENS['help.learn']).toBeDefined();
    expect(SCREENS['help.glossary']).toBeDefined();
    expect(gotoLabels.has('Learn Tally')).toBe(true);
    expect(gotoLabels.has('Glossary')).toBe(true);
  });
});

describe('lesson checks tick from the books and the screens', () => {
  async function setup() {
    const store = new TallyStore();
    await store.open('learn', { db: memoryDb() });
    const records = seedCompany(
      defaultCompany({ name: 'Learn Co', fyStart: '2026-04-01', state: 'Gujarat' }),
    );
    store.putMany(records);
    const companyId = records[0]!.id;
    const group = (name: string) => store.list(companyId, 'group').find((g) => g.data.name === name)!.id;
    const type = (base: string) => store.list(companyId, 'voucherType').find((v) => v.data.base === base)!.id;
    const put = <K extends TallyRecord['kind']>(kind: K, data: TallyRecord<K>['data']) =>
      store.put({ id: newId(), companyId, kind, deleted: false, updatedAt: '', data } as TallyRecord);
    const ctx = (over: Partial<WatchCtx> = {}): WatchCtx => ({
      store,
      companyId,
      top: 'gateway',
      visited: new Set(['gateway']),
      baseline,
      ...over,
    });
    const baseline = takeBaseline(store, companyId);
    return { store, companyId, group, type, put, ctx, baseline };
  }
  const check = (lesson: string, id: string) =>
    LESSONS.find((l) => l.id === lesson)!.checks.find((c) => c.id === id)!;

  it('a customer ledger under Sundry Debtors ticks "Create a customer"; a supplier does not', async () => {
    const { group, put, ctx } = await setup();
    const customer = check('ledger', 'customer');
    expect(checkPassed(customer, ctx())).toBe(false);
    put('ledger', {
      name: 'Ravi Textiles',
      groupId: group('Sundry Creditors'),
      openingBalance: 0,
      billWise: true,
      inventoryAffected: false,
      costCentresApplicable: false,
    });
    expect(checkPassed(customer, ctx())).toBe(false);
    put('ledger', {
      name: 'Sharma Fashions',
      groupId: group('Sundry Debtors'),
      openingBalance: 0,
      billWise: true,
      inventoryAffected: false,
      costCentresApplicable: false,
    });
    expect(checkPassed(customer, ctx())).toBe(true);
  });

  it('a new Sales voucher ticks the sales lesson; changing an old voucher ticks the Day Book lesson', async () => {
    const { store, companyId, type, put, ctx } = await setup();
    const voucher = (base: string) => ({
      voucherTypeId: type(base),
      number: '1',
      date: '2026-05-01',
      mode: 'double-entry' as const,
      ledgerEntries: [],
      inventoryEntries: [],
    });
    const old = put('voucher', voucher('Payment'));
    const { baseline } = { baseline: takeBaseline(store, companyId) };
    const sale = check('sales', 'sale');
    const edit = check('daybook', 'edit');
    expect(checkPassed(sale, ctx({ baseline }))).toBe(false);
    put('voucher', voucher('Receipt'));
    expect(checkPassed(sale, ctx({ baseline }))).toBe(false);
    put('voucher', voucher('Sales'));
    expect(checkPassed(sale, ctx({ baseline }))).toBe(true);
    expect(checkPassed(edit, ctx({ baseline }))).toBe(false);
    store.put({ ...old, data: { ...old.data, narration: 'fixed' } });
    expect(checkPassed(edit, ctx({ baseline }))).toBe(true);
  });

  it('screen checks: visits, leaving and coming back to the Gateway, an open company', async () => {
    const { ctx } = await setup();
    const [open, back] = LESSONS[0]!.checks;
    expect(checkPassed(open!, ctx())).toBe(false);
    const visited = new Set(['gateway', 'report.balance-sheet']);
    expect(checkPassed(open!, ctx({ visited, top: 'report.balance-sheet' }))).toBe(true);
    expect(checkPassed(back!, ctx({ visited, top: 'report.balance-sheet' }))).toBe(false);
    expect(checkPassed(back!, ctx({ visited, top: 'gateway' }))).toBe(true);
    expect(checkPassed(check('reports', 'bs'), ctx({ visited }))).toBe(true);
    expect(checkPassed(check('reports', 'pl'), ctx({ visited }))).toBe(false);
    expect(checkPassed(check('company', 'open'), ctx())).toBe(true);
    expect(checkPassed(check('company', 'open'), ctx({ companyId: null, baseline: null }))).toBe(false);
  });

  it('progress: a lesson is done when all its checks are ticked; reset starts again', () => {
    resetLearn();
    expect(passCheck('purchase', 'purchase')).toBe(false);
    expect(getLearn().done).not.toContain('purchase');
    expect(passCheck('purchase', 'payment')).toBe(true);
    expect(getLearn().done).toContain('purchase');
    expect(passCheck('purchase', 'payment')).toBe(false);
    setLearn({ done: LESSONS.slice(0, 3).map((l) => l.id) });
    expect(nextUnfinished()).toBe(LESSONS[3]!.id);
    resetLearn();
    expect(getLearn().done).toEqual([]);
    expect(getLearn().passed).toEqual([]);
  });
});

describe('Learn state in the browser', () => {
  function browser(
    stored: Record<string, string | null>,
    opts: { webdriver?: boolean; broken?: boolean } = {},
  ) {
    const fail = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('window', {});
    vi.stubGlobal('navigator', { webdriver: opts.webdriver ?? false });
    vi.stubGlobal('localStorage', {
      getItem: opts.broken ? fail : (k: string) => stored[k] ?? null,
      setItem: opts.broken ? fail : (k: string, v: string) => void (stored[k] = v),
    });
    reloadLearn();
  }
  afterEach(() => {
    vi.unstubAllGlobals();
    reloadLearn();
  });

  it('bad or missing JSON in localStorage never crashes; unknown lessons are dropped', () => {
    browser({ [LEARN_KEY]: '{not json' });
    expect(getLearn().welcomed).toBe(false);
    expect(getLearn().current).toBe(LESSONS[0]!.id);
    browser({ [LEARN_KEY]: JSON.stringify({ welcomed: true, current: 'gone', done: ['gone', 'sales', 7] }) });
    expect(getLearn()).toMatchObject({ welcomed: true, current: LESSONS[0]!.id, done: ['sales'] });
  });

  it('a storage that throws (private mode) keeps the progress for the visit', () => {
    browser({}, { broken: true });
    expect(getLearn().open).toBe(false);
    setLearn({ open: true });
    expect(getLearn().open).toBe(true);
  });

  it('welcome: once, never with companies, never for an automated browser unless asked', () => {
    const stored: Record<string, string | null> = {};
    browser(stored);
    expect(shouldWelcome(true)).toBe(false);
    expect(shouldWelcome(false)).toBe(true);
    setLearn({ welcomed: true });
    expect(shouldWelcome(false)).toBe(false);
    expect(JSON.parse(stored[LEARN_KEY]!).welcomed).toBe(true);
    browser({}, { webdriver: true });
    expect(shouldWelcome(false)).toBe(false);
    browser({ [WELCOME_TEST_KEY]: '1' }, { webdriver: true });
    expect(shouldWelcome(false)).toBe(true);
  });

  it('the Learn Tally screen documents its own keys (Alt+L beats the global GSTIN check)', () => {
    const on = (key: string) =>
      SHORTCUTS.some((g) => g.items.some((i) => i.keys.includes(key) && i.screens?.includes('help.learn')));
    for (const key of ['Alt+L', 'Alt+R', 'Alt+X']) expect(on(key), key).toBe(true);
  });
});

describe('Glossary', () => {
  it('has forty or more unique terms, each explained', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(40);
    const names = GLOSSARY.map((t) => t.term.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    for (const t of GLOSSARY) expect(t.means.trim().length, t.term).toBeGreaterThan(10);
  });

  it('search matches every word, in the term, meaning, example or tags', () => {
    const find = (q: string) => GLOSSARY.filter((t) => matchesTerm(t, q)).map((t) => t.term);
    expect(find('sundry')).toEqual(expect.arrayContaining(['Sundry Debtors', 'Sundry Creditors']));
    expect(find('agst')).toContain('Agst Ref');
    expect(find('igst')).toContain('IGST');
    expect(find('zzzz')).toEqual([]);
    expect(find('').length).toBe(GLOSSARY.length);
    // Words whose name matches come first.
    const debit = findTerms('debit').map((t) => t.term);
    expect(debit.slice(0, 3)).toEqual([
      'Debit (Dr) and Credit (Cr)',
      'Rules of debit and credit',
      'Debit Note',
    ]);
    expect(debit).toContain('Voucher type');
  });
});

describe('What is this screen?', () => {
  const groups = guideGroups(SCREENS, GOTO_ENTRIES);
  const about = (screen: string, params?: Record<string, unknown>) =>
    aboutScreen(screen, findFeature(groups, GOTO_ENTRIES, screen, params));

  it('uses the Feature Guide entry of the screen (a voucher by its base type)', () => {
    expect(about('voucher.entry', { voucherTypeId: 'x', base: 'Sales' }).name).toBe('Sales');
    expect(about('voucher.entry', { base: 'Receipt' }).name).toBe('Receipt');
    expect(about('voucher.entry', {}).name).toBe('Voucher entry');
    expect(about('ledger.create').name).toBe('Ledgers');
    expect(about('ledger.alter', { id: 'x' }).name).toBe('Ledgers');
    expect(about('report.balance-sheet').name).toBe('Balance Sheet');
  });

  it('adds what to do on that kind of screen, and falls back to it', () => {
    const sales = about('voucher.entry', { base: 'Sales' });
    expect(sales.how).toEqual(expect.arrayContaining(KIND_ABOUT.voucher.how));
    const none = aboutScreen('report.no-such-screen', undefined);
    expect(none).toEqual(KIND_ABOUT.report);
  });
});

describe('Gateway hints', () => {
  it('are short enough for their two-line slot', () => {
    for (const [label, hint] of Object.entries(GATEWAY_HINTS))
      expect(label.length + hint.length, label).toBeLessThanOrEqual(100);
  });
});
