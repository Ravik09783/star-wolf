'use client';

/**
 * Feature Guide (F1 → Feature Guide, Alt+G → Feature Guide): every feature of the app, grouped,
 * with what it is for, how to open it and a short how-to. Built from the screen registry and the
 * Go To entries (./guide), so it lists only what exists. Type to filter; Up / Down move (the
 * highlighted feature shows its details); Enter opens its screen.
 */
import '../utilities.css';
import { useMemo, useRef, useState } from 'react';
import { useButtons, useNav, useTally } from '../../../core/app';
import { useReportExport } from '../../../core/export';
import { GOTO_ENTRIES, SCREENS } from '../../registry';
import { guideGroups, matchesFeature, type GuideGroup, type GuideItem } from './guide';
import { HelpFind, useHelpList } from './ui';

interface Row {
  id: string;
  item: GuideItem;
  group: string;
}

export function FeatureGuide() {
  const app = useTally();
  const nav = useNav();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const all = useMemo(() => guideGroups(SCREENS, GOTO_ENTRIES), []);
  const groups = useMemo<GuideGroup[]>(
    () =>
      all
        .map((g) => ({ ...g, items: g.items.filter((item) => matchesFeature(item, g.title, query)) }))
        .filter((g) => g.items.length),
    [all, query],
  );
  const rows = useMemo<Row[]>(
    () =>
      groups.flatMap((g) =>
        g.items.map((item) => ({ id: `${g.title}:${item.feature.name}`, item, group: g.title })),
      ),
    [groups],
  );
  const index = useMemo(() => new Map(rows.map((r, i) => [r.id, i])), [rows]);

  const openRow = (row: Row | undefined) => {
    if (!row) return;
    const { target, feature } = row.item;
    if (target) nav.push(target.screen, target.params);
    else app.notify(`${feature.name}: ${feature.open}.`, 'info');
  };

  const list = useHelpList({
    query,
    onQuery: setQuery,
    count: rows.length,
    inputRef,
    listRef,
    onKey: (k, active) => {
      if (k.combo !== 'Enter') return false;
      openRow(rows[active]);
      return true;
    },
  });

  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'F3', label: 'Company' },
  ]);
  useReportExport(() => ({
    title: 'Feature Guide',
    columns: ['Group', 'Feature', 'What it is for', 'How to open', 'How to use'],
    rows: rows.map(({ item: { feature: f }, group }) => [group, f.name, f.what, f.open, f.how.join(' ')]),
  }));

  return (
    <div className="t-shortcuts" data-testid="t-guide">
      <HelpFind
        inputRef={inputRef}
        query={query}
        onQuery={list.setQuery}
        count={rows.length}
        noun="feature"
        placeholder="Type what you want to do, e.g. “bank”, “gst return”, “salary”"
        testId="t-guide-find"
      />
      <div className="t-shortcuts-list" ref={listRef}>
        {rows.length === 0 ? <p className="t-ut-note">No feature matches “{query}”.</p> : null}
        {groups.map((g) => (
          <div key={g.title} className="t-shortcuts-group">
            <div className="t-shortcuts-group-title">{g.title}</div>
            {g.items.map((item) => {
              const id = `${g.title}:${item.feature.name}`;
              const at = index.get(id) ?? -1;
              const on = at === list.active;
              const f = item.feature;
              return (
                <div
                  key={id}
                  role="button"
                  tabIndex={-1}
                  aria-expanded={on}
                  className={`t-shortcuts-row t-guide-row ${on ? 'is-active is-open' : ''}`}
                  data-testid="t-guide-row"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => (on ? openRow(rows[at]) : list.setActive(at))}
                >
                  <span className="t-shortcuts-key">{f.name}</span>
                  <span className="t-shortcuts-action">{f.what}</span>
                  {on ? (
                    <div className="t-shortcuts-how" data-testid="t-guide-detail">
                      <div className="t-shortcuts-where">
                        <span className="t-muted">Open: </span>
                        {f.open}
                      </div>
                      {f.needs ? (
                        <div className="t-shortcuts-where">
                          <span className="t-muted">Needs (F11 Features): </span>
                          {f.needs}
                        </div>
                      ) : null}
                      <ol>
                        {f.how.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                      <div className="t-guide-hint">
                        {item.target
                          ? 'Press Enter (or click again) to open it.'
                          : 'Open it with the keys above.'}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
