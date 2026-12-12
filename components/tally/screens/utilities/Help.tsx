'use client';

/**
 * Help (F1): Keyboard Shortcuts and About. The Feature Guide lives in ./help/FeatureGuide.
 *
 * Keyboard Shortcuts (Ctrl+F1, F1 → K): opened from a screen (help/open.ts) it starts with
 * "What is this screen?" (help/about.ts: its Feature Guide entry and what to do there), then
 * "Keys on this screen: <title>" — that screen's button bar and the key groups for its kind —
 * then every shortcut (help/shortcuts.ts). Type to filter; Up / Down move; Enter (or a click)
 * opens the highlighted key's explanation; Alt+F1 opens them all.
 */
import './utilities.css';
import { useMemo, useRef, useState } from 'react';
import { formatDateWithDay } from '@/lib/tally/format';
import { useButtons, useStoreVersion, useTally } from '../../core/app';
import { useReportExport } from '../../core/export';
import type { ScreenProps } from '../../core/screens';
import { GOTO_ENTRIES, SCREENS } from '../registry';
import { InfoRows } from './fields';
import { aboutScreen, findFeature, type ScreenAbout } from './help/about';
import { guideGroups } from './help/guide';
import { filterShortcuts, keyText, keysOnScreen, type HelpFrom } from './help/shortcuts';
import type { Shortcut, ShortcutGroup } from './help/types';
import { HelpFind, HowItWorks, useHelpList } from './help/ui';
import type { TallyStore } from '@/lib/tally/store/store';

export { SHORTCUTS } from './help/shortcuts';
export type { ShortcutGroup } from './help/types';

interface Section {
  id: 'screen' | 'all';
  title: string;
  groups: ShortcutGroup[];
}

interface Row {
  id: string;
  item: Shortcut;
  group: ShortcutGroup;
}

/** A voucher's base type (Sales, Payment …) from its entry params, for "What is this screen?". */
function voucherBase(store: TallyStore, params: Record<string, unknown> = {}): string | undefined {
  if (typeof params.base === 'string') return params.base;
  const voucher = typeof params.voucherId === 'string' ? store.get<'voucher'>(params.voucherId) : undefined;
  const typeId =
    typeof params.voucherTypeId === 'string' ? params.voucherTypeId : voucher?.data.voucherTypeId;
  return store.get<'voucherType'>(typeId)?.data.base;
}

/** "What is this screen?" for the screen Help was opened from. */
function useScreenAbout(from: HelpFrom | undefined): ScreenAbout | null {
  const { store } = useTally();
  return useMemo(() => {
    if (!from) return null;
    const base = from.screen.startsWith('voucher.') ? voucherBase(store, from.params) : undefined;
    const params = base ? { ...from.params, base } : (from.params ?? {});
    const feature = findFeature(guideGroups(SCREENS, GOTO_ENTRIES), GOTO_ENTRIES, from.screen, params);
    return aboutScreen(from.screen, feature);
  }, [from, store]);
}

export function HelpShortcuts({ params }: ScreenProps<{ from?: HelpFrom }>) {
  const from = params.from;
  const about = useScreenAbout(from);
  const screenGroups = useMemo(() => (from ? keysOnScreen(from) : []), [from]);
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set());
  const [detailed, setDetailed] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const sections = useMemo<Section[]>(() => {
    const all: Section = { id: 'all', title: from ? 'All shortcuts' : '', groups: filterShortcuts(query) };
    if (!from) return [all];
    return [
      {
        id: 'screen',
        title: `Keys on this screen: ${from.title}`,
        groups: filterShortcuts(query, screenGroups),
      },
      all,
    ];
  }, [from, query, screenGroups]);
  const rows = useMemo<Row[]>(
    () =>
      sections.flatMap((s) =>
        s.groups.flatMap((group) =>
          group.items.map((item, i) => ({ id: `${s.id}:${group.id}:${i}`, item, group })),
        ),
      ),
    [sections],
  );
  const index = useMemo(() => new Map(rows.map((r, i) => [r.id, i])), [rows]);

  const toggle = (id: string | undefined) => {
    if (!id) return;
    setOpened((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };

  const list = useHelpList({
    query,
    onQuery: setQuery,
    count: rows.length,
    inputRef,
    listRef,
    onKey: (k, active) => {
      if (k.combo === 'Enter') {
        toggle(rows[active]?.id);
        return true;
      }
      if (k.combo === 'Alt+F1') {
        setDetailed((d) => !d);
        return true;
      }
      return false;
    },
  });

  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'F3', label: 'Company' },
    { key: 'Alt+F1', label: detailed ? 'Condensed' : 'Detailed', action: () => setDetailed((d) => !d) },
  ]);
  useReportExport(() => ({
    title: 'Keyboard Shortcuts',
    columns: ['Context', 'Key', 'Action', 'How it works'],
    rows: rows.map(({ item, group }) => [group.title, keyText(item), item.action, item.how.join(' ')]),
  }));

  return (
    <div className="t-shortcuts" data-testid="t-shortcuts">
      <HelpFind
        inputRef={inputRef}
        query={query}
        onQuery={list.setQuery}
        count={rows.length}
        noun="shortcut"
        placeholder="Type a key or what you want to do, e.g. “Ctrl+E” or “delete”"
        testId="t-shortcuts-find"
      />
      <div className="t-shortcuts-list" ref={listRef}>
        {about && from && !query.trim() ? (
          <section className="t-shortcuts-section t-help-about" data-testid="t-shortcuts-about">
            <h2 className="t-shortcuts-section-title">What is this screen? {from.title}</h2>
            <p className="t-help-about-what">
              {about.name ? <b>{about.name}: </b> : null}
              {about.what}
            </p>
            <div className="t-muted">What to do here:</div>
            <ol className="t-help-about-how">
              {about.how.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>
        ) : null}
        {rows.length === 0 ? <p className="t-ut-note">No shortcut matches “{query}”.</p> : null}
        {sections.map((s) =>
          s.groups.length ? (
            <section key={s.id} className="t-shortcuts-section" data-testid={`t-shortcuts-${s.id}`}>
              {s.title ? <h2 className="t-shortcuts-section-title">{s.title}</h2> : null}
              {s.groups.map((g) => (
                <div key={g.id} className="t-shortcuts-group">
                  <div className="t-shortcuts-group-title">{g.title}</div>
                  {g.items.map((item, i) => {
                    const id = `${s.id}:${g.id}:${i}`;
                    const at = index.get(id) ?? -1;
                    const on = at === list.active;
                    const open = detailed || opened.has(id);
                    return (
                      <div
                        key={id}
                        role="button"
                        tabIndex={-1}
                        aria-expanded={open}
                        className={`t-shortcuts-row ${on ? 'is-active' : ''} ${open ? 'is-open' : ''}`}
                        data-testid="t-shortcuts-row"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          list.setActive(at);
                          toggle(id);
                        }}
                      >
                        <span className="t-shortcuts-key">{keyText(item)}</span>
                        <span className="t-shortcuts-action">{item.action}</span>
                        {open ? (
                          <HowItWorks where={item.where ?? g.where} how={item.how} testId="t-shortcuts-how" />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </section>
          ) : null,
        )}
      </div>
    </div>
  );
}

export function HelpAbout() {
  const app = useTally();
  useStoreVersion();
  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'F3', label: 'Company' },
  ]);
  const companies = app.store.companies();
  return (
    <div className="t-ut-page" data-testid="t-about">
      <div className="t-form-title">About</div>
      <InfoRows
        rows={[
          ['Product', `${app.brand} · Accounts`],
          ['Style', 'TallyPrime-compatible keyboard accounting'],
          ['Mode', app.mode === 'cloud' ? 'Cloud (synchronised)' : 'Local (this browser)'],
          ['User', app.user.email ? `${app.user.name} (${app.user.email})` : app.user.name],
          ['Companies', companies.map((c) => c.data.name).join(', ') || 'None'],
          ['Records on this computer', app.store.size().toLocaleString('en-IN')],
          ['Current date', formatDateWithDay(app.date)],
          [
            'Tally data',
            'Opens XML exported from TallyPrime / Tally.ERP 9 (Alt+O) and exports back to Tally XML (Alt+E)',
          ],
        ]}
      />
      <p className="t-ut-note">
        TallyPrime and Tally.ERP 9 are trademarks of Tally Solutions Pvt. Ltd. This software is not made by or
        affiliated with Tally Solutions. Press F1 → Keyboard Shortcuts for the keys and how they work, or F1 →
        Feature Guide for what each feature is for. Press Esc to go back.
      </p>
    </div>
  );
}
