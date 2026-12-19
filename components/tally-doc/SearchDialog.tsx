'use client';

/**
 * Docs search (Ctrl+K / Cmd+K, "/", or the SearchButton). Loads /tally-doc/search-index.json
 * once per page load, runs lib/tally-doc/search.ts on every keystroke and shows the results by
 * section with the matching heading and a highlighted snippet. Accessible dialog: role=dialog,
 * focus held inside, Esc closes, arrows + Enter pick a result.
 */
import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { SEARCH_EVENT, SEARCH_INDEX_URL } from '@/lib/tally-doc/paths';
import { type Part, type PreparedIndex, prepareIndex, search } from '@/lib/tally-doc/search';
import type { SearchIndexFile } from '@/lib/tally-doc/types';

export interface PopularPage {
  url: string;
  title: string;
  section: string;
}

interface Item {
  key: string;
  url: string;
  section: string;
  titleParts: Part[];
  heading: string | null;
  snippet: Part[];
}

let indexPromise: Promise<PreparedIndex> | null = null;
function loadIndex(): Promise<PreparedIndex> {
  if (!indexPromise)
    indexPromise = fetch(SEARCH_INDEX_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`search index: HTTP ${r.status}`);
        return r.json() as Promise<SearchIndexFile>;
      })
      .then(prepareIndex)
      .catch((e: unknown) => {
        indexPromise = null;
        throw e;
      });
  return indexPromise;
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

function Highlight({ parts }: { parts: Part[] }) {
  return <>{parts.map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}</>;
}

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
  </svg>
);

export function SearchDialog({ popular }: { popular: PopularPage[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<PreparedIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(SEARCH_EVENT, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(SEARCH_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    loadIndex().then(
      (idx) => setIndex(idx),
      () => setFailed(true),
    );
    return () => {
      document.body.style.overflow = previous;
      cancelAnimationFrame(raf);
    };
  }, [open]);

  const trimmed = query.trim();
  const items = useMemo<Item[]>(() => {
    if (!trimmed || !index)
      return popular.map((p) => ({
        key: p.url,
        url: p.url,
        section: p.section,
        titleParts: [{ text: p.title, hit: false }],
        heading: null,
        snippet: [],
      }));
    return search(index, trimmed, 12).map((r) => ({
      key: r.entry.id,
      url: r.heading ? `${r.entry.url.split('#')[0]}#${r.heading.id}` : r.entry.url,
      section: index.sections[r.entry.section] ?? r.entry.section,
      titleParts: r.titleParts,
      heading: r.heading?.text ?? null,
      snippet: r.snippet,
    }));
  }, [index, popular, trimmed]);
  const noResults = Boolean(trimmed && index && items.length === 0);
  const shown = noResults
    ? popular.map<Item>((p) => ({
        key: p.url,
        url: p.url,
        section: p.section,
        titleParts: [{ text: p.title, hit: false }],
        heading: null,
        snippet: [],
      }))
    : items;
  const groups = useMemo(() => {
    const out: Array<{ section: string; items: Array<Item & { index: number }> }> = [];
    shown.forEach((it, index) => {
      let g = out.find((x) => x.section === it.section);
      if (!g) out.push((g = { section: it.section, items: [] }));
      g.items.push({ ...it, index });
    });
    return out;
  }, [shown]);
  const activeIdx = Math.min(active, Math.max(0, shown.length - 1));

  useEffect(() => {
    panelRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeIdx, shown]);

  const close = () => {
    setOpen(false);
    setQuery('');
    setActive(0);
  };
  const go = (url: string) => {
    close();
    router.push(url);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      const it = shown[activeIdx];
      if (it) {
        e.preventDefault();
        go(it.url);
      }
    } else if (e.key === 'Tab') {
      // Keep focus inside the dialog: input ⇄ close button.
      const focusables = panelRef.current?.querySelectorAll<HTMLElement>('input, button') ?? [];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!open) return null;

  const optionId = (i: number) => `${listId}-opt-${i}`;
  return (
    <div
      className="doc-dialog-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={panelRef}
        className="doc-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search the docs"
        onKeyDown={onKeyDown}
      >
        <div className="doc-dialog-head">
          <SearchIcon />
          <input
            ref={inputRef}
            className="doc-dialog-input"
            type="search"
            placeholder="Search the docs…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={shown.length ? optionId(activeIdx) : undefined}
          />
          <button type="button" className="doc-dialog-close" onClick={close} aria-label="Close search">
            Esc
          </button>
        </div>
        <div className="doc-dialog-results" id={listId} role="listbox" aria-label="Results">
          {failed ? <p className="doc-dialog-empty">Search is not available right now.</p> : null}
          {trimmed && !index && !failed ? <p className="doc-dialog-empty">Loading…</p> : null}
          {noResults ? <p className="doc-dialog-empty">No results — try another word</p> : null}
          {groups.map((g) => (
            <div key={g.section}>
              <p className="doc-result-group">
                {!trimmed || noResults ? `Popular · ${g.section}` : g.section}
              </p>
              <ul className="doc-result-list">
                {g.items.map((it) => (
                  <li key={it.key}>
                    <a
                      id={optionId(it.index)}
                      className="doc-result"
                      href={it.url}
                      role="option"
                      aria-selected={it.index === activeIdx}
                      tabIndex={-1}
                      onMouseMove={() => setActive(it.index)}
                      onClick={(e) => {
                        e.preventDefault();
                        go(it.url);
                      }}
                    >
                      <span className="doc-result-title">
                        <span>
                          <Highlight parts={it.titleParts} />
                        </span>
                        {it.heading ? <span className="doc-result-heading">{it.heading}</span> : null}
                      </span>
                      {it.snippet.length ? (
                        <span className="doc-result-snippet">
                          <Highlight parts={it.snippet} />
                        </span>
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="doc-dialog-foot">
          <span>
            <kbd className="doc-kbd">↑</kbd>
            <kbd className="doc-kbd">↓</kbd> move
          </span>
          <span>
            <kbd className="doc-kbd">Enter</kbd> open
          </span>
          <span>
            <kbd className="doc-kbd">Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
