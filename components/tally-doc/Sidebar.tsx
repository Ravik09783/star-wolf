import Link from 'next/link';
import type { DocNavSection } from '@/lib/tally-doc/types';

/** Left navigation: every section open (native <details>, so it collapses without JS). */
export function SidebarNav({ sections, currentUrl }: { sections: DocNavSection[]; currentUrl: string }) {
  return (
    <nav className="doc-nav" aria-label="Documentation">
      {sections.map((s) => {
        const isCurrent = currentUrl === s.url || currentUrl.startsWith(`${s.url}/`);
        const pages = s.pages.filter((p) => p.slug !== 'index');
        return (
          <details key={s.dir} className={isCurrent ? 'doc-nav-section is-current' : 'doc-nav-section'} open>
            <summary>{s.title}</summary>
            <ul>
              <li>
                <Link href={s.url} aria-current={currentUrl === s.url ? 'page' : undefined}>
                  Overview
                </Link>
              </li>
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link href={p.url} aria-current={currentUrl === p.url ? 'page' : undefined}>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </nav>
  );
}
