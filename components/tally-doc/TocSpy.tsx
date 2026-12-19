'use client';

import { useEffect } from 'react';

/**
 * Highlights the "On this page" link of the heading in view and scrolls the sidebar to the
 * current page. Renders nothing; mount it with key={page.url} so it re-runs on every page.
 */
export function TocSpy() {
  useEffect(() => {
    const sidebar = document.querySelector<HTMLElement>('.doc-sidebar');
    const current = sidebar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (sidebar && current) {
      const top =
        current.getBoundingClientRect().top - sidebar.getBoundingClientRect().top + sidebar.scrollTop;
      sidebar.scrollTop = Math.max(0, top - sidebar.clientHeight / 2);
    }

    const toc = document.querySelector('.doc-toc');
    if (!toc) return;
    const links = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    const heads = links
      .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
      .filter((h): h is HTMLElement => h !== null);
    if (heads.length === 0) return;

    let activeId = '';
    const update = () => {
      const line = window.scrollY + 96;
      let id = heads[0]!.id;
      for (const h of heads) {
        if (h.getBoundingClientRect().top + window.scrollY <= line) id = h.id;
        else break;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2)
        id = heads[heads.length - 1]!.id;
      if (id === activeId) return;
      activeId = id;
      for (const a of links) a.classList.toggle('is-active', decodeURIComponent(a.hash.slice(1)) === id);
    };
    const io = new IntersectionObserver(update, { rootMargin: '-56px 0px -60% 0px', threshold: [0, 1] });
    heads.forEach((h) => io.observe(h));
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);
  return null;
}
