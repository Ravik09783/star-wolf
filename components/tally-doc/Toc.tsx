import type { DocHeading } from '@/lib/tally-doc/types';

/** "On this page": h2 and h3 of the page. TocSpy marks the one in view. */
export function Toc({ headings }: { headings: DocHeading[] }) {
  const items = headings.filter((h) => h.level <= 3);
  if (items.length === 0) return <div />;
  return (
    <nav className="doc-toc" aria-label="On this page">
      <p className="doc-toc-title">On this page</p>
      <ul>
        {items.map((h) => (
          <li key={h.id} className={h.level === 3 ? 'is-h3' : undefined}>
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
