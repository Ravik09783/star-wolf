import { type EmbedCell, embedTables } from '@/lib/tally-doc/embed';
import { keyComboHtml } from '@/lib/tally-doc/markdown';
import type { EmbedKind } from '@/lib/tally-doc/types';

function Cell({ cell }: { cell: EmbedCell }) {
  if (cell.kind === 'keys') {
    if (cell.label && cell.keys.length === 0) return <em>{cell.label}</em>;
    // keyComboHtml escapes every key; the data is the app's own.
    const html = cell.keys.map(keyComboHtml).join('<span class="doc-or"> / </span>');
    return (
      <>
        <span dangerouslySetInnerHTML={{ __html: html }} />
        {cell.label ? <div className="doc-embed-note">{cell.label}</div> : null}
      </>
    );
  }
  if (cell.kind === 'lines') {
    if (cell.lines.length <= 1) return <>{cell.lines[0] ?? ''}</>;
    return (
      <ul className="doc-lines">
        {cell.lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    );
  }
  return <>{cell.text}</>;
}

/**
 * Reference tables rendered from the app's data (frontmatter `embed:`), below the page body.
 * Server component: the data modules are plain TypeScript, nothing reaches the client.
 */
export function Embed({ kind }: { kind: EmbedKind }) {
  return (
    <div className="doc-embed">
      {embedTables(kind).map((t) => (
        <section key={t.id}>
          <h2 id={t.id}>
            {t.title}
            <a className="doc-anchor" href={`#${t.id}`} aria-label="Link to this section">
              #
            </a>
          </h2>
          {t.note ? <p className="doc-embed-note">{t.note}</p> : null}
          <div className="doc-table">
            <table>
              <thead>
                <tr>
                  {t.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((r, i) => (
                  <tr key={r.id ?? i} id={r.id}>
                    {r.cells.map((c, j) => (
                      <td key={j}>
                        <Cell cell={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
