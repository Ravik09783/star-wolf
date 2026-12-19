'use client';

import { type ReactNode, useEffect, useState } from 'react';

/**
 * The sidebar container: a sticky column on desktop, a drawer with a "Menu" button under 900 px.
 * The nav itself is server-rendered and passed as children; the drawer closes when a link inside
 * it is clicked, on Esc, or on the backdrop.
 */
export function NavDrawer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="doc-menu-btn"
        aria-controls="doc-sidebar"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
        </svg>
        Menu
      </button>
      {open ? (
        <button
          type="button"
          className="doc-backdrop"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        id="doc-sidebar"
        className={open ? 'doc-sidebar is-open' : 'doc-sidebar'}
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest('a')) setOpen(false);
        }}
      >
        {children}
      </aside>
    </>
  );
}
