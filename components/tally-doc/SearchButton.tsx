'use client';

import { SEARCH_EVENT } from '@/lib/tally-doc/paths';

/** Opens the SearchDialog (mounted once in the docs layout) by dispatching a window event. */
export function SearchButton({ hero = false }: { hero?: boolean }) {
  return (
    <button
      type="button"
      className={hero ? 'doc-search-btn is-hero' : 'doc-search-btn'}
      onClick={() => window.dispatchEvent(new Event(SEARCH_EVENT))}
      aria-label="Search the docs"
      aria-keyshortcuts="Control+K /"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" strokeLinecap="round" />
      </svg>
      <span className="doc-search-text">
        {hero ? 'Search the docs… (ledger, GST, Alt+G)' : 'Search docs…'}
      </span>
      <span className="doc-keys" aria-hidden="true">
        <kbd className="doc-kbd">Ctrl</kbd>
        <span className="doc-plus">+</span>
        <kbd className="doc-kbd">K</kbd>
      </span>
    </button>
  );
}
