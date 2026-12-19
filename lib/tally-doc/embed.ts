/**
 * Reference tables built from the app's own data (the Help screen's shortcuts and feature guide,
 * the Learn glossary), so the docs never drift from the app. A reference page opts in with the
 * frontmatter `embed: shortcuts | features | glossary`: the page renders the tables below its body
 * (components/tally-doc/Embed.tsx) and the build adds one search entry per row. Pure data
 * shaping; the modules it imports are plain data (no React).
 */
import { GLOSSARY } from '@/components/tally/screens/learn/terms';
import { FEATURE_GROUPS } from '@/components/tally/screens/utilities/help/features';
import { SHORTCUTS } from '@/components/tally/screens/utilities/help/shortcuts';
import { slugId } from './markdown';
import type { DocHeading, EmbedKind, SearchEntry } from './types';

export const EMBED_KINDS: readonly EmbedKind[] = ['shortcuts', 'features', 'glossary'];

export function isEmbedKind(v: unknown): v is EmbedKind {
  return typeof v === 'string' && (EMBED_KINDS as readonly string[]).includes(v);
}

export type EmbedCell =
  | { kind: 'text'; text: string }
  | { kind: 'keys'; keys: string[]; label?: string }
  | { kind: 'lines'; lines: string[] };

export interface EmbedRow {
  /** Anchor id of the row (features, glossary terms). */
  id?: string;
  cells: EmbedCell[];
}

export interface EmbedTable {
  id: string;
  title: string;
  /** Shown under the heading ("Where it works" for a shortcut group). */
  note?: string;
  columns: string[];
  rows: EmbedRow[];
}

const text = (t: string): EmbedCell => ({ kind: 'text', text: t });
const lines = (l: string[]): EmbedCell => ({ kind: 'lines', lines: l });

export function embedTables(kind: EmbedKind): EmbedTable[] {
  if (kind === 'shortcuts')
    return SHORTCUTS.map((g) => ({
      id: `keys-${g.id}`,
      title: g.title,
      note: g.where,
      columns: ['Keys', 'What it does', 'How it works'],
      rows: g.items.map((it) => ({
        cells: [
          { kind: 'keys', keys: it.keys, label: it.label },
          text(it.action),
          lines(it.where ? [`Where: ${it.where}`, ...it.how] : it.how),
        ],
      })),
    }));
  if (kind === 'features')
    return FEATURE_GROUPS.map((g) => ({
      id: `features-${slugId(g.title)}`,
      title: g.title,
      columns: ['Feature', 'What it is for', 'Open it', 'Steps'],
      rows: g.items.map((f) => ({
        id: `feature-${slugId(f.name)}`,
        cells: [
          text(f.name),
          text(f.what),
          lines(f.needs ? [f.open, `Needs: ${f.needs}`] : [f.open]),
          lines(f.how),
        ],
      })),
    }));
  const byLetter = new Map<string, EmbedRow[]>();
  for (const t of [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, 'en'))) {
    const letter = (slugId(t.term)[0] ?? '#').toUpperCase();
    let rows = byLetter.get(letter);
    if (!rows) byLetter.set(letter, (rows = []));
    rows.push({ id: `term-${slugId(t.term)}`, cells: [text(t.term), text(t.means), text(t.example ?? '')] });
  }
  return [...byLetter.entries()].map(([letter, rows]) => ({
    id: `terms-${letter.toLowerCase()}`,
    title: letter,
    columns: ['Term', 'Meaning', 'Example'],
    rows,
  }));
}

/** The h2 of every table, appended to the page's "On this page" list. */
export function embedHeadings(kind: EmbedKind): DocHeading[] {
  return embedTables(kind).map((t) => ({ id: t.id, text: t.title, level: 2 }));
}

const words = (s: string | undefined): string[] => (s ? s.split(/\s+/).filter(Boolean) : []);

/** One search entry per shortcut, feature or term, pointing into the reference page. */
export function embedSearchEntries(kind: EmbedKind, pageUrl: string, section: string): SearchEntry[] {
  const base = { section, headings: [] as { id: string; text: string }[], kind: 'ref' as const };
  if (kind === 'shortcuts')
    return SHORTCUTS.flatMap((g) =>
      g.items.map((it, i) => ({
        ...base,
        id: `ref:shortcuts:${g.id}:${i}`,
        url: `${pageUrl}#keys-${g.id}`,
        title: `${it.label ?? it.keys.join(' / ')} — ${it.action}`,
        description: it.where ?? g.where,
        keywords: [...it.keys, g.title, ...words(it.tags)],
        body: it.how.join(' '),
      })),
    );
  if (kind === 'features')
    return FEATURE_GROUPS.flatMap((g) =>
      g.items.map((f) => ({
        ...base,
        id: `ref:features:${slugId(f.name)}`,
        url: `${pageUrl}#feature-${slugId(f.name)}`,
        title: f.name,
        description: f.what,
        keywords: [g.title, ...(f.goto ? [f.goto] : []), ...(f.also ?? []), ...words(f.tags)],
        body: [f.open, ...f.how].join(' '),
      })),
    );
  return GLOSSARY.map((t) => ({
    ...base,
    id: `ref:glossary:${slugId(t.term)}`,
    url: `${pageUrl}#term-${slugId(t.term)}`,
    title: t.term,
    description: t.means,
    keywords: words(t.tags),
    body: t.example ?? '',
  }));
}
