/**
 * Builds the Tally docs from docs/tally-docs: reads _sections.json and every <section>/*.md,
 * renders the Markdown, checks frontmatter, links, images and the screenshot manifests, and
 * returns the two generated files (content JSON + search index) as deterministic strings.
 * Used by scripts/tally-docs.mjs (bundled with esbuild) and by tests/unit/tally-doc.test.ts
 * ("is the committed build current?"). Node only: it reads the file system; never import it
 * from the app (the app reads content.generated.json through ./content.ts).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { embedHeadings, embedSearchEntries, isEmbedKind } from './embed';
import { parseFrontmatter, renderMarkdown, type ImageSize } from './markdown';
import { DOC_BASE, pageKey, pageUrl, sectionUrl, SHOTS_BASE } from './paths';
import { buildSearchIndex } from './search';
import type {
  DocHeading,
  DocNavSection,
  DocPage,
  DocSectionMeta,
  EmbedKind,
  GeneratedContent,
  SearchEntry,
} from './types';

export const CONTENT_FILE = 'lib/tally-doc/content.generated.json';
export const SEARCH_FILE = 'public/tally-doc/search-index.json';
export const DEFAULT_DOCS_DIR = 'docs/tally-docs';
const GENERATOR = 'node scripts/tally-docs.mjs build';
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TITLE_MAX = 50;
const DESCRIPTION_MAX = 160;

export interface BuildOptions {
  repoRoot: string;
  /** Defaults to $TALLY_DOCS_DIR or <repo>/docs/tally-docs. */
  docsDir?: string;
  /** Pixel size of an image on disk (sharp in the script and the test). */
  imageSize: (absPath: string) => Promise<ImageSize | null>;
}

export type IssueKind =
  'section' | 'frontmatter' | 'slug' | 'markdown' | 'link' | 'image' | 'manifest' | 'embed';

export interface BuildIssue {
  level: 'error' | 'warning';
  kind: IssueKind;
  /** File, relative to the docs dir. */
  where: string;
  message: string;
}

/** One entry of a section's _shots.json; the shots script defines the rest of the fields. */
export interface ShotEntry {
  name: string;
  section: string;
  caption?: string;
  [key: string]: unknown;
}

export interface BuildResult {
  content: GeneratedContent;
  contentJson: string;
  searchJson: string;
  issues: BuildIssue[];
  errors: BuildIssue[];
  warnings: BuildIssue[];
  shots: ShotEntry[];
  /** Image srcs used by pages that have a manifest entry but no file yet. */
  pendingImages: string[];
}

export function resolveDocsDir(
  repoRoot: string,
  override: string | undefined = process.env.TALLY_DOCS_DIR,
): string {
  return override ? path.resolve(repoRoot, override) : path.join(repoRoot, DEFAULT_DOCS_DIR);
}

export function formatIssue(i: BuildIssue): string {
  return `${i.level === 'error' ? 'ERROR' : 'warn '} [${i.kind}] ${i.where}: ${i.message}`;
}

function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const k of Object.keys(v as object).sort()) o[k] = sortKeys((v as Record<string, unknown>)[k]);
    return o;
  }
  return v;
}

/** JSON with sorted keys, so a rebuild without changes is byte-identical. */
export function stableStringify(value: unknown, indent = 1): string {
  return `${JSON.stringify(sortKeys(value), null, indent)}\n`;
}

function strList(v: unknown): string[] | null {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) return null;
  return v.map((x) => String(x).trim()).filter(Boolean);
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

interface RawPage {
  section: string;
  slug: string;
  where: string;
  meta: {
    title: string;
    description: string;
    order: number;
    keywords: string[];
    goto: string[];
    screens: string[];
    keys: string[];
    embed: EmbedKind | null;
  };
  body: string;
}

export async function buildDocs(opts: BuildOptions): Promise<BuildResult> {
  const docsDir = opts.docsDir ?? resolveDocsDir(opts.repoRoot);
  const publicDir = path.join(opts.repoRoot, 'public');
  const issues: BuildIssue[] = [];
  const error = (kind: IssueKind, where: string, message: string) =>
    issues.push({ level: 'error', kind, where, message });
  const warn = (kind: IssueKind, where: string, message: string) =>
    issues.push({ level: 'warning', kind, where, message });

  /* ---------------------------------------------------------------- sections */
  const sectionsFile = path.join(docsDir, '_sections.json');
  const sectionsRaw = existsSync(sectionsFile) ? readJson(sectionsFile) : [];
  const sections: DocSectionMeta[] = [];
  if (!Array.isArray(sectionsRaw)) error('section', '_sections.json', 'must be an array');
  else
    sectionsRaw.forEach((s: unknown, i: number) => {
      const r = (s ?? {}) as Record<string, unknown>;
      const dir = typeof r.dir === 'string' ? r.dir : '';
      if (!SLUG_RE.test(dir))
        return error('section', '_sections.json', `entry ${i}: "dir" must be kebab-case`);
      if (typeof r.title !== 'string' || !r.title.trim())
        error('section', '_sections.json', `${dir}: "title" missing`);
      if (typeof r.order !== 'number') error('section', '_sections.json', `${dir}: "order" must be a number`);
      if (sections.some((x) => x.dir === dir)) error('section', '_sections.json', `${dir}: listed twice`);
      sections.push({
        dir,
        title: String(r.title ?? dir),
        blurb: typeof r.blurb === 'string' ? r.blurb : '',
        order: typeof r.order === 'number' ? r.order : 0,
      });
    });
  sections.sort((a, b) => a.order - b.order || a.dir.localeCompare(b.dir));
  const sectionDirs = new Set(sections.map((s) => s.dir));

  if (existsSync(docsDir))
    for (const name of readdirSync(docsDir)) {
      if (name.startsWith('_') || name.startsWith('.') || sectionDirs.has(name)) continue;
      if (statSync(path.join(docsDir, name)).isDirectory())
        error('section', name, 'folder is not listed in _sections.json');
    }

  /* ------------------------------------------------------- pages + manifests */
  const raws: RawPage[] = [];
  const shots: ShotEntry[] = [];
  const shotNames = new Map<string, string>();
  for (const s of sections) {
    const dir = path.join(docsDir, s.dir);
    if (!existsSync(dir)) {
      warn('section', s.dir, 'no folder yet (section listed in _sections.json)');
      continue;
    }
    const manifestFile = path.join(dir, '_shots.json');
    if (existsSync(manifestFile)) {
      const raw = readJson(manifestFile);
      if (!Array.isArray(raw)) error('manifest', `${s.dir}/_shots.json`, 'must be an array');
      else
        raw.forEach((e: unknown, i: number) => {
          const r = (e ?? {}) as Record<string, unknown>;
          const where = `${s.dir}/_shots.json`;
          if (typeof r.name !== 'string' || !SLUG_RE.test(r.name))
            return error('manifest', where, `entry ${i}: "name" must be kebab-case`);
          if (shotNames.has(r.name))
            error('manifest', where, `"${r.name}" also exists in ${shotNames.get(r.name)}`);
          shotNames.set(r.name, where);
          const opener = typeof r.goto === 'string' || Array.isArray(r.keys) || typeof r.screen === 'string';
          if (!opener)
            error('manifest', where, `"${r.name}": needs "goto", "keys" or "screen" to open the screen`);
          shots.push({ ...r, name: r.name, section: s.dir });
        });
    }
    for (const file of readdirSync(dir).sort()) {
      if (!file.endsWith('.md') || file.startsWith('_') || file === 'README.md') continue;
      const slug = file.slice(0, -3);
      const where = `${s.dir}/${file}`;
      if (!SLUG_RE.test(slug)) {
        error('slug', where, 'file name must be kebab-case (a-z, 0-9, "-")');
        continue;
      }
      const { data, body } = parseFrontmatter(readFileSync(path.join(dir, file), 'utf8'));
      const title = typeof data.title === 'string' ? data.title.trim() : '';
      const description = typeof data.description === 'string' ? data.description.trim() : '';
      const order = typeof data.order === 'number' ? data.order : Number(data.order);
      if (!title) error('frontmatter', where, '"title" is required');
      else if (title.length > TITLE_MAX)
        warn('frontmatter', where, `title is ${title.length} characters (keep it under ${TITLE_MAX})`);
      if (!description) error('frontmatter', where, '"description" is required');
      else if (description.length > DESCRIPTION_MAX)
        warn(
          'frontmatter',
          where,
          `description is ${description.length} characters (keep it under ${DESCRIPTION_MAX})`,
        );
      if (data.order === undefined || Number.isNaN(order))
        error('frontmatter', where, '"order" must be a number');
      const keywords = strList(data.keywords);
      if (!keywords) error('frontmatter', where, '"keywords" must be a list');
      else if (keywords.length === 0)
        error('frontmatter', where, '"keywords" is required (words a user would type)');
      const lists: Record<'goto' | 'screens' | 'keys', string[]> = { goto: [], screens: [], keys: [] };
      for (const k of ['goto', 'screens', 'keys'] as const) {
        const v = strList(data[k]);
        if (!v) error('frontmatter', where, `"${k}" must be a list`);
        else lists[k] = v;
      }
      let embed: EmbedKind | null = null;
      if (data.embed !== undefined) {
        if (isEmbedKind(data.embed)) embed = data.embed;
        else
          error(
            'embed',
            where,
            `"embed" must be one of shortcuts, features, glossary (got ${JSON.stringify(data.embed)})`,
          );
      }
      raws.push({
        section: s.dir,
        slug,
        where,
        meta: {
          title: title || slug,
          description,
          order: Number.isNaN(order) ? 0 : order,
          keywords: keywords ?? [],
          ...lists,
          embed,
        },
        body,
      });
    }
  }

  /* ---------------------------------------------------------- image sizes */
  const imageSizes: Record<string, ImageSize | undefined> = {};
  const srcs = new Set<string>();
  for (const r of raws)
    for (const m of r.body.matchAll(/!\[[^\]]*\]\(\s*(\S+?)(?:\s+"[^"]*")?\s*\)/g)) srcs.add(m[1]!);
  for (const src of [...srcs].sort()) {
    if (!src.startsWith('/') || src.startsWith('//')) continue;
    const abs = path.join(publicDir, ...src.split('/').filter(Boolean));
    if (existsSync(abs)) imageSizes[src] = (await opts.imageSize(abs)) ?? undefined;
  }

  /* --------------------------------------------------------------- render */
  const usedShots = new Set<string>();
  const pendingImages: string[] = [];
  const order = (a: RawPage, b: RawPage) =>
    Number(b.slug === 'index') - Number(a.slug === 'index') ||
    a.meta.order - b.meta.order ||
    a.meta.title.localeCompare(b.meta.title);
  const ordered = sections.flatMap((s) => raws.filter((r) => r.section === s.dir).sort(order));
  const pages: DocPage[] = [];
  const texts = new Map<string, string>();
  const headingsByUrl = new Map<string, Set<string>>();
  const links = new Map<string, string[]>();
  for (const r of ordered) {
    const out = renderMarkdown(r.body, { imageSizes });
    for (const w of out.warnings) warn('markdown', r.where, w);
    const url = pageUrl(r.section, r.slug);
    const headings: DocHeading[] = r.meta.embed
      ? [...out.headings, ...embedHeadings(r.meta.embed)]
      : out.headings;
    headingsByUrl.set(url, new Set(headings.map((h) => h.id)));
    links.set(
      r.where,
      out.links.map((l) => l.href),
    );
    const page: DocPage = {
      key: pageKey(r.section, r.slug),
      section: r.section,
      slug: r.slug,
      url,
      ...r.meta,
      html: out.html,
      headings: out.headings,
      links: [...new Set(out.links.map((l) => l.href))],
      images: [...new Set(out.images.map((i) => i.src))],
      prev: null,
      next: null,
    };
    pages.push(page);
    texts.set(page.key, out.text);
    for (const img of page.images) checkImage(img, r.where);
  }
  pages.forEach((p, i) => {
    const prev = pages[i - 1];
    const next = pages[i + 1];
    p.prev = prev ? { url: prev.url, title: prev.title } : null;
    p.next = next ? { url: next.url, title: next.title } : null;
  });

  /* ---------------------------------------------------------------- links */
  const pageUrls = new Set(pages.map((p) => p.url));
  for (const r of ordered) {
    const own = pageUrl(r.section, r.slug);
    for (const href of links.get(r.where) ?? []) {
      if (href.startsWith('#')) {
        if (!headingsByUrl.get(own)?.has(href.slice(1)))
          error('link', r.where, `"${href}": no such heading on this page`);
        continue;
      }
      if (/^(?:https?:\/\/|mailto:)/i.test(href)) continue;
      if (!href.startsWith('/') || href.startsWith('//')) {
        error('link', r.where, `"${href}": links must be absolute paths (/tally/doc/...) or https URLs`);
        continue;
      }
      if (href !== DOC_BASE && !href.startsWith(`${DOC_BASE}/`) && !href.startsWith(`${DOC_BASE}#`)) continue;
      const [p, hash] = href.split('#', 2) as [string, string | undefined];
      const target = p.replace(/\/$/, '');
      const rel = target.slice(DOC_BASE.length).split('/').filter(Boolean);
      let ok = rel.length === 0;
      if (rel.length === 1) ok = sectionDirs.has(rel[0]!);
      else if (rel.length === 2) ok = pageUrls.has(target);
      if (!ok) {
        error('link', r.where, `"${href}": no such page`);
        continue;
      }
      if (hash !== undefined && rel.length > 0) {
        const ids = headingsByUrl.get(target);
        if (!ids) {
          if (rel.length === 1)
            warn(
              'link',
              r.where,
              `"${href}": the section has no index page, so the anchor cannot be checked`,
            );
          else error('link', r.where, `"${href}": no such heading`);
        } else if (!ids.has(hash))
          error('link', r.where, `"${href}": no such heading (ids: ${[...ids].slice(0, 8).join(', ')}…)`);
      }
    }
  }

  /* --------------------------------------------------------------- images */
  function checkImage(src: string, where: string) {
    if (!src.startsWith('/') || src.startsWith('//'))
      return error('image', where, `"${src}": image paths must start with /tally-doc/shots/`);
    const abs = path.join(publicDir, ...src.split('/').filter(Boolean));
    const onDisk = existsSync(abs);
    if (src.startsWith(SHOTS_BASE)) {
      const name = path.basename(src).replace(/\.webp$/, '');
      const inManifest = shotNames.has(name);
      if (inManifest) usedShots.add(name);
      if (!src.endsWith('.webp')) error('image', where, `"${src}": screenshots are .webp`);
      if (!inManifest && !onDisk)
        return error('image', where, `"${src}": no file and no _shots.json entry named "${name}"`);
      if (!inManifest)
        error(
          'image',
          where,
          `"${src}": file exists but no _shots.json entry named "${name}" (add one so it can be regenerated)`,
        );
      if (!onDisk) {
        pendingImages.push(src);
        warn('image', where, `"${src}": not generated yet (node scripts/tally-docs-shots.mjs ${name})`);
      }
      return;
    }
    if (!onDisk) error('image', where, `"${src}": file not found under public/`);
  }
  for (const s of shots)
    if (!usedShots.has(s.name))
      warn('manifest', `${s.section}/_shots.json`, `"${s.name}" is not used by any page`);

  /* ---------------------------------------------------------------- output */
  const nav: DocNavSection[] = sections.map((s) => ({
    ...s,
    url: sectionUrl(s.dir),
    pages: pages
      .filter((p) => p.section === s.dir)
      .map((p) => ({ slug: p.slug, url: p.url, title: p.title, description: p.description })),
  }));
  const byKey: Record<string, DocPage> = {};
  for (const p of [...pages].sort((a, b) => a.key.localeCompare(b.key))) byKey[p.key] = p;
  const content: GeneratedContent = { version: 1, generator: GENERATOR, sections: nav, pages: byKey };

  const extras: SearchEntry[] = pages.flatMap((p) =>
    p.embed ? embedSearchEntries(p.embed, p.url, p.section) : [],
  );
  const sectionTitles: Record<string, string> = {};
  for (const s of sections) sectionTitles[s.dir] = s.title;
  const index = buildSearchIndex(
    pages.map((page) => ({ page, text: texts.get(page.key) ?? '' })),
    extras,
    sectionTitles,
  );

  return {
    content,
    contentJson: stableStringify(content),
    searchJson: stableStringify(index, 0),
    issues,
    errors: issues.filter((i) => i.level === 'error'),
    warnings: issues.filter((i) => i.level === 'warning'),
    shots,
    pendingImages,
  };
}

/** `check`: are the committed files what a fresh build produces? */
export function compareWithDisk(repoRoot: string, result: BuildResult): { stale: string[] } {
  const stale: string[] = [];
  for (const [file, fresh] of [
    [CONTENT_FILE, result.contentJson],
    [SEARCH_FILE, result.searchJson],
  ] as const) {
    const abs = path.join(repoRoot, file);
    const current = existsSync(abs) ? readFileSync(abs, 'utf8').replace(/\r\n/g, '\n') : null;
    if (current !== fresh) stale.push(file);
  }
  return { stale };
}
