'use client';

/**
 * Glossary (F1 → Glossary, Alt+G → Glossary): accounting and Tally words in plain English.
 * Type to filter (like Keyboard Shortcuts); Up / Down move and the highlighted word shows its
 * example. Data in ./terms.
 */
import '../utilities/utilities.css';
import './learn.css';
import { useMemo, useRef, useState } from 'react';
import { useButtons } from '../../core/app';
import { useReportExport } from '../../core/export';
import { HelpFind, useHelpList } from '../utilities/help/ui';
import { findTerms } from './terms';

export function Glossary() {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const rows = useMemo(() => findTerms(query), [query]);

  const list = useHelpList({
    query,
    onQuery: setQuery,
    count: rows.length,
    inputRef,
    listRef,
    onKey: () => false,
  });

  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'F3', label: 'Company' },
  ]);
  useReportExport(() => ({
    title: 'Glossary',
    columns: ['Word', 'What it means', 'Example'],
    rows: rows.map((t) => [t.term, t.means, t.example ?? '']),
  }));

  return (
    <div className="t-shortcuts" data-testid="t-glossary">
      <HelpFind
        inputRef={inputRef}
        query={query}
        onQuery={list.setQuery}
        count={rows.length}
        noun="word"
        placeholder="Type a word, e.g. “ledger”, “debit”, “gst”"
        testId="t-glossary-find"
      />
      <div className="t-shortcuts-list" ref={listRef}>
        {rows.length === 0 ? <p className="t-ut-note">No word matches “{query}”.</p> : null}
        <div className="t-shortcuts-group">
          {rows.map((t, i) => {
            const on = i === list.active;
            return (
              <div
                key={t.term}
                role="button"
                tabIndex={-1}
                aria-expanded={on}
                className={`t-shortcuts-row t-guide-row t-gloss-row ${on ? 'is-active is-open' : ''}`}
                data-testid="t-glossary-row"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => list.setActive(i)}
              >
                <span className="t-shortcuts-key">{t.term}</span>
                <span className="t-shortcuts-action">{t.means}</span>
                {on && t.example ? (
                  <div className="t-shortcuts-how" data-testid="t-glossary-example">
                    <span className="t-muted">Example: </span>
                    {t.example}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
