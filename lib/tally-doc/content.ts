/**
 * Server-side reader of the generated docs content (content.generated.json, written by
 * `node scripts/tally-docs.mjs build`). Only the route and its server components import this;
 * client components get small props, never the whole file.
 */
import 'server-only';

import generated from './content.generated.json';
import { DOC_BASE } from './paths';
import type { DocNavPage, DocNavSection, DocPage, GeneratedContent } from './types';

const content = generated as unknown as GeneratedContent;

export { DOC_BASE };

export function getSections(): DocNavSection[] {
  return content.sections;
}

export function getSection(dir: string): DocNavSection | undefined {
  return content.sections.find((s) => s.dir === dir);
}

export function getPage(section: string, slug = 'index'): DocPage | undefined {
  return content.pages[`${section}/${slug}`];
}

export function pageCount(): number {
  return Object.keys(content.pages).length;
}

/** Every URL under /tally/doc as a slug array: [] (home), [section], [section, page]. */
export function allSlugs(): string[][] {
  const out: string[][] = [[]];
  for (const s of content.sections) {
    out.push([s.dir]);
    for (const p of s.pages) if (p.slug !== 'index') out.push([s.dir, p.slug]);
  }
  return out;
}

/** The first section's pages: the "Start here" links on the home and in the search dialog. */
export function startHere(n = 5): DocNavPage[] {
  const first = content.sections.find((s) => s.pages.length > 0);
  return first ? first.pages.slice(0, n) : [];
}

export interface PopularPage {
  url: string;
  title: string;
  section: string;
}

export function popularPages(n = 5): PopularPage[] {
  const out: PopularPage[] = [];
  for (const s of content.sections) {
    for (const p of s.pages) {
      if (out.length >= n) return out;
      out.push({ url: p.url, title: p.slug === 'index' ? s.title : p.title, section: s.title });
    }
  }
  return out;
}
