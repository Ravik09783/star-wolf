'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';

/**
 * Thin brand-coloured bar at the top of the window while the next page loads. It starts on a click
 * on a same-origin link to another page (header, menus, cards…) or on Back / Forward, and finishes
 * when the new route has rendered. It drives the DOM directly (no re-renders, no dependency).
 */
function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const bar = useRef<HTMLDivElement>(null);
  const ctl = useRef<{ start: () => void; finish: () => void } | null>(null);

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    let running = false;
    let p = 0;
    let trickle = 0;
    let safety = 0;
    let hide = 0;

    const paint = (width: number, opacity: number) => {
      node.style.width = `${width}%`;
      node.style.opacity = String(opacity);
    };
    /** Move without the width animation (so a restart never shrinks the bar visibly). */
    const jump = (width: number, opacity: number) => {
      node.style.transition = 'none';
      paint(width, opacity);
      void node.offsetWidth;
      node.style.transition = '';
    };
    const finish = () => {
      if (!running) return;
      running = false;
      window.clearInterval(trickle);
      window.clearTimeout(safety);
      paint(100, 1);
      hide = window.setTimeout(() => paint(100, 0), 200);
    };
    const start = () => {
      if (running) return;
      running = true;
      window.clearTimeout(hide);
      p = 12;
      jump(p, 1);
      trickle = window.setInterval(() => {
        p += (90 - p) * 0.1;
        paint(p, 1);
      }, 300);
      // Never stay stuck (a link whose click handler cancelled the navigation, a slow server…).
      safety = window.setTimeout(finish, 15000);
    };

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!(a instanceof HTMLAnchorElement) || !a.href) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page (or only a #hash change): nothing loads.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    };
    const onPop = () => {
      if (window.location.pathname !== node.dataset.path) start();
    };

    ctl.current = { start, finish };
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
      window.clearInterval(trickle);
      window.clearTimeout(safety);
      window.clearTimeout(hide);
      ctl.current = null;
    };
  }, []);

  // A new route (or new query) has rendered: complete the bar.
  useEffect(() => {
    if (bar.current) bar.current.dataset.path = pathname;
    ctl.current?.finish();
  }, [pathname, search]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]">
      <div
        ref={bar}
        className="h-full w-0 bg-brand opacity-0 transition-[width,opacity] duration-300 ease-out"
      />
    </div>
  );
}

export function RouteProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
