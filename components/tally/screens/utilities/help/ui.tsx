'use client';

/**
 * Shared parts of the Help screens (Keyboard Shortcuts, Feature Guide): the Find line and the
 * keys of a searchable list (type to filter, Up / Down / PgUp / PgDn move, Esc clears the text).
 */
import { useEffect, useState, type RefObject } from 'react';
import { useKeys, type KeyInfo } from '../../../core/keys';

export interface HelpCursor {
  /** Highlighted row, already clamped to the rows shown. */
  active: number;
  setActive(i: number): void;
  /** Change the filter text (the highlight goes back to the first row). */
  setQuery(q: string): void;
}

/**
 * Cursor and keys of a Help list whose text filter is `query` (state of the caller).
 * `onKey` gets the keys first (Enter, Alt+F1 …); then Up / Down / PgUp / PgDn / Ctrl+Home /
 * Ctrl+End move, typed letters go to the Find field and Esc clears it (a second Esc goes back
 * through the Shell).
 */
export function useHelpList(opts: {
  query: string;
  onQuery: (q: string) => void;
  count: number;
  inputRef: RefObject<HTMLInputElement | null>;
  listRef: RefObject<HTMLDivElement | null>;
  onKey: (k: KeyInfo, active: number) => boolean;
}): HelpCursor {
  const { query, onQuery, count, inputRef, listRef, onKey } = opts;
  const [cursor, setCursor] = useState(0);
  const active = Math.max(0, Math.min(cursor, count - 1));
  const setQuery = (q: string) => {
    onQuery(q);
    setCursor(0);
  };
  const move = (by: number) => setCursor(Math.max(0, Math.min(active + by, count - 1)));

  useKeys((k) => {
    if (onKey(k, active)) return true;
    switch (k.combo) {
      case 'Up':
        move(-1);
        return true;
      case 'Down':
        move(1);
        return true;
      case 'PageUp':
        move(-10);
        return true;
      case 'PageDown':
        move(10);
        return true;
      case 'Ctrl+Home':
        setCursor(0);
        return true;
      case 'Ctrl+End':
        setCursor(count - 1);
        return true;
      case 'Esc':
        if (!query) return false;
        setQuery('');
        return true;
      case 'Backspace':
        if (k.inInput || !query) return false;
        inputRef.current?.focus();
        setQuery(query.slice(0, -1));
        return true;
    }
    if (k.char && !k.inInput) {
      inputRef.current?.focus();
      setQuery(query + k.char);
      return true;
    }
    return false;
  });

  // Keep the highlighted row in view.
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('.is-active')?.scrollIntoView?.({ block: 'nearest' });
  }, [active, query, listRef]);

  return { active, setActive: setCursor, setQuery };
}

export function HelpFind({
  inputRef,
  query,
  onQuery,
  count,
  noun,
  placeholder,
  testId,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  query: string;
  onQuery: (q: string) => void;
  count: number;
  noun: string;
  placeholder: string;
  testId: string;
}) {
  return (
    <div className="t-shortcuts-search">
      <span>Find</span>
      <span className="t-colon">:</span>
      <input
        ref={inputRef}
        className="t-input"
        value={query}
        autoFocus
        placeholder={placeholder}
        aria-label={`Find a ${noun}`}
        onChange={(e) => onQuery(e.target.value)}
        data-testid={testId}
      />
      <span className="t-muted t-shortcuts-count">
        {count} {noun}(s)
      </span>
    </div>
  );
}

/** "Where it works" and the numbered steps of an opened row. */
export function HowItWorks({ where, how, testId }: { where?: string; how: string[]; testId: string }) {
  return (
    <div className="t-shortcuts-how" data-testid={testId}>
      {where ? (
        <div className="t-shortcuts-where">
          <span className="t-muted">Where: </span>
          {where}
        </div>
      ) : null}
      <ol>
        {how.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
