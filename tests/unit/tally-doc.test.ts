/**
 * Tally user docs (/tally/doc): the committed build is current, every link and image resolves,
 * every Go To label and shortcut is documented, and the fuzzy search finds what people type.
 * The coverage tests fail while docs/tally-docs is still being written: the message lists what
 * is missing. `node scripts/tally-docs.mjs build` regenerates the files.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { GOTO_ENTRIES } from '@/components/tally/screens/registry';
import { SHORTCUTS } from '@/components/tally/screens/utilities/help/shortcuts';
import { buildDocs, CONTENT_FILE, formatIssue, resolveDocsDir, SEARCH_FILE } from '@/lib/tally-doc/build';
import { embedSearchEntries, embedTables } from '@/lib/tally-doc/embed';
import { buildSearchIndex, prepareIndex, search } from '@/lib/tally-doc/search';
import type { DocPage, SearchEntry, SearchIndexFile } from '@/lib/tally-doc/types';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const docsDir = resolveDocsDir(repoRoot);

async function imageSize(abs: string) {
  const m = await sharp(abs).metadata();
  return m.width && m.height ? { width: m.width, height: m.height } : null;
}

const built = await buildDocs({ repoRoot, docsDir, imageSize });
const pages = Object.values(built.content.pages);
const readOrNull = (file: string) => {
  const abs = path.join(repoRoot, file);
  return existsSync(abs) ? readFileSync(abs, 'utf8').replace(/\r\n/g, '\n') : null;
};
const list = (items: string[], max = 40) =>
  `${items.slice(0, max).join('\n  ')}${items.length > max ? `\n  … and ${items.length - max} more` : ''}`;

describe('generated files', () => {
  it('content.generated.json and search-index.json match a fresh build (run: node scripts/tally-docs.mjs build)', () => {
    const content = readOrNull(CONTENT_FILE);
    const index = readOrNull(SEARCH_FILE);
    expect(content !== null, `${CONTENT_FILE} is missing`).toBe(true);
    expect(index !== null, `${SEARCH_FILE} is missing`).toBe(true);
    expect(content === built.contentJson, `${CONTENT_FILE} is stale`).toBe(true);
    expect(index === built.searchJson, `${SEARCH_FILE} is stale`).toBe(true);
  });

  it('the build is deterministic', async () => {
    const again = await buildDocs({ repoRoot, docsDir, imageSize });
    expect(again.contentJson).toBe(built.contentJson);
    expect(again.searchJson).toBe(built.searchJson);
  });

  it('pages have prev/next in reading order and unique heading ids', () => {
    const inOrder = built.content.sections.flatMap((s) => s.pages.map((p) => `${s.dir}/${p.slug}`));
    inOrder.forEach((key, i) => {
      const p = built.content.pages[key]!;
      expect(p.prev?.url ?? null).toBe(i > 0 ? built.content.pages[inOrder[i - 1]!]!.url : null);
      expect(p.next?.url ?? null).toBe(
        i < inOrder.length - 1 ? built.content.pages[inOrder[i + 1]!]!.url : null,
      );
      const ids = p.headings.map((h) => h.id);
      expect(new Set(ids).size, `${key}: duplicate heading ids`).toBe(ids.length);
    });
  });
});

describe('content checks', () => {
  const errorsOf = (kind: string) => built.errors.filter((e) => e.kind === kind).map(formatIssue);

  it('frontmatter is complete on every page', () => {
    expect(errorsOf('frontmatter').concat(errorsOf('slug'), errorsOf('section'), errorsOf('embed'))).toEqual(
      [],
    );
  });

  it('every internal link resolves to a page or a heading', () => {
    const errors = errorsOf('link');
    expect(errors, `${errors.length} broken links:\n  ${list(errors)}`).toEqual([]);
  });

  it('every image exists or has a _shots.json entry', () => {
    const errors = errorsOf('image');
    expect(errors, `${errors.length} image problems:\n  ${list(errors)}`).toEqual([]);
  });

  it('every _shots.json entry is valid and used by a page', () => {
    const problems = errorsOf('manifest').concat(
      built.warnings.filter((w) => w.kind === 'manifest').map(formatIssue),
    );
    expect(problems, `${problems.length} manifest problems:\n  ${list(problems)}`).toEqual([]);
  });

  it('every Go To label is explained on some page (frontmatter goto)', () => {
    const covered = new Set(pages.flatMap((p) => p.goto));
    const missing = [...new Set(GOTO_ENTRIES.map((e) => e.label))].filter((l) => !covered.has(l)).sort();
    expect(
      missing,
      `${missing.length} of ${GOTO_ENTRIES.length} Go To labels have no page yet:\n  ${list(missing, 80)}`,
    ).toEqual([]);
  });

  it('the reference pages embed the shortcuts, features and glossary', () => {
    for (const kind of ['shortcuts', 'features', 'glossary'] as const) {
      const page = built.content.pages[`reference/${kind}`];
      expect(page?.embed, `docs/tally-docs/reference/${kind}.md with "embed: ${kind}" is missing`).toBe(kind);
    }
  });

  it('every shortcut key combo is in the generated shortcuts reference', () => {
    const tables = embedTables('shortcuts');
    const inTables = new Set(
      tables.flatMap((t) => t.rows.flatMap((r) => r.cells.flatMap((c) => (c.kind === 'keys' ? c.keys : [])))),
    );
    const all = SHORTCUTS.flatMap((g) => g.items.flatMap((i) => i.keys));
    const missing = [...new Set(all)].filter((k) => !inTables.has(k));
    expect(missing).toEqual([]);
    expect(tables.map((t) => t.id)).toEqual(SHORTCUTS.map((g) => `keys-${g.id}`));
    // and the search index carries one entry per shortcut when the page exists
    if (built.content.pages['reference/shortcuts']) {
      const index = JSON.parse(built.searchJson) as SearchIndexFile;
      const refs = index.entries.filter((e) => e.id.startsWith('ref:shortcuts:'));
      expect(refs.length).toBe(SHORTCUTS.reduce((n, g) => n + g.items.length, 0));
    }
  });

  it('embedded reference entries point into their page', () => {
    for (const e of embedSearchEntries('glossary', '/tally/doc/reference/glossary', 'reference'))
      expect(e.url.startsWith('/tally/doc/reference/glossary#term-'), e.id).toBe(true);
  });
});

describe('search', () => {
  const page = (
    section: string,
    slug: string,
    title: string,
    description: string,
    keywords: string[],
    body: string,
    headings: string[] = [],
  ): { page: DocPage; text: string } => ({
    page: {
      key: `${section}/${slug}`,
      section,
      slug,
      url: `/tally/doc/${section}/${slug}`,
      title,
      description,
      order: 10,
      keywords,
      goto: [],
      screens: [],
      keys: [],
      embed: null,
      html: '',
      headings: headings.map((h) => ({ id: h.toLowerCase().replace(/\s+/g, '-'), text: h, level: 2 })),
      links: [],
      images: [],
      prev: null,
      next: null,
    },
    text: body,
  });
  const fixture = buildSearchIndex(
    [
      page(
        'masters',
        'create-ledger',
        'Create a ledger',
        'Add a customer, supplier or bank account.',
        ['ledger', 'party', 'Alt+C'],
        'A ledger is one account in your books. Press Alt+C to create one from any list.',
        ['Before you start', 'Steps', 'Opening balance'],
      ),
      page(
        'vouchers',
        'bill-wise',
        'Bill-wise details',
        'Track which invoice a payment settles.',
        ['bill wise', 'outstanding', 'agst ref'],
        'Bill-wise details let you match receipts against invoices.',
      ),
      page(
        'inventory',
        'delivery-note',
        'Delivery note',
        'Send goods before the invoice.',
        ['chalan', 'challan', 'delivery'],
        'A delivery note (challan) records goods sent.',
      ),
      page(
        'reports',
        'day-book',
        'Day Book',
        'Every voucher of a day.',
        ['daybook', 'entries'],
        'The Day Book lists every voucher.',
      ),
    ],
    [],
    { masters: 'Masters', vouchers: 'Vouchers', inventory: 'Inventory', reports: 'Reports' },
  );
  const idx = prepareIndex(fixture);
  const top = (q: string) => search(idx, q)[0]?.entry.url;

  it('is typo tolerant and ranks the title first', () => {
    expect(top('ledgr')).toBe('/tally/doc/masters/create-ledger');
    expect(top('legder')).toBe('/tally/doc/masters/create-ledger');
    expect(top('Ledger')).toBe('/tally/doc/masters/create-ledger');
  });

  it('matches multi-word queries and keywords (Hinglish too)', () => {
    expect(top('bill wise')).toBe('/tally/doc/vouchers/bill-wise');
    expect(top('billwise')).toBe('/tally/doc/vouchers/bill-wise');
    expect(top('chalan')).toBe('/tally/doc/inventory/delivery-note');
    expect(top('day book')).toBe('/tally/doc/reports/day-book');
  });

  it('returns nothing for an empty or hopeless query', () => {
    expect(search(idx, '')).toEqual([]);
    expect(search(idx, '   ')).toEqual([]);
    expect(search(idx, 'xqzvwk')).toEqual([]);
  });

  it('reports the matching heading and highlights the snippet', () => {
    const r = search(idx, 'opening balance')[0]!;
    expect(r.entry.url).toBe('/tally/doc/masters/create-ledger');
    expect(r.heading?.id).toBe('opening-balance');
    const hit = search(idx, 'alt+c')[0]!;
    expect(hit.snippet.some((p) => p.hit)).toBe(true);
  });

  it('handles 400 entries quickly', () => {
    const words =
      'ledger voucher sales purchase receipt payment journal stock item godown batch gst tds payroll bank cheque invoice party customer supplier balance'.split(
        ' ',
      );
    const entries: SearchEntry[] = Array.from({ length: 400 }, (_, i) => ({
      id: `p${i}`,
      url: `/tally/doc/x/p${i}`,
      section: 'x',
      title: `${words[i % words.length]} ${words[(i * 7) % words.length]} ${i}`,
      description: `About ${words[(i * 3) % words.length]} and ${words[(i * 5) % words.length]}.`,
      headings: [{ id: 'h', text: words[(i * 11) % words.length]! }],
      keywords: [words[(i * 13) % words.length]!],
      body: Array.from({ length: 120 }, (_, j) => words[(i + j * 3) % words.length]).join(' '),
    }));
    const big = prepareIndex({ version: 1, sections: { x: 'X' }, entries });
    const queries = ['ledgr', 'sales invoice', 'payrol', 'godown batch', 'chq', 'tds payment party'];
    const t0 = performance.now();
    for (let k = 0; k < 5; k++) for (const q of queries) search(big, q);
    const perQuery = (performance.now() - t0) / (queries.length * 5);
    // Target < 30 ms; the bound is loose because this machine runs several agents at once.
    expect(perQuery, `${perQuery.toFixed(1)} ms per query`).toBeLessThan(80);
  });
});
