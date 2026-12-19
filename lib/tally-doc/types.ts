/**
 * Types shared by the Tally user docs (/tally/doc): the generated content file
 * (lib/tally-doc/content.generated.json), the search index (public/tally-doc/search-index.json)
 * and the Markdown renderer output. Types only; no runtime code.
 */

export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface DocLink {
  href: string;
  text: string;
}

export interface DocImage {
  src: string;
  alt: string;
}

/** One row of docs/tally-docs/_sections.json. */
export interface DocSectionMeta {
  dir: string;
  title: string;
  blurb: string;
  order: number;
}

export interface DocPageRef {
  url: string;
  title: string;
}

export interface DocNavPage {
  slug: string;
  url: string;
  title: string;
  description: string;
}

export interface DocNavSection extends DocSectionMeta {
  url: string;
  /** Pages in reading order; `index` (the overview) first when it exists. */
  pages: DocNavPage[];
}

/** Reference pages that render a table from the app's own data below their body. */
export type EmbedKind = 'shortcuts' | 'features' | 'glossary';

export interface DocPage {
  /** "<section>/<slug>" */
  key: string;
  section: string;
  slug: string;
  url: string;
  title: string;
  description: string;
  order: number;
  keywords: string[];
  goto: string[];
  screens: string[];
  keys: string[];
  embed: EmbedKind | null;
  html: string;
  headings: DocHeading[];
  links: string[];
  images: string[];
  prev: DocPageRef | null;
  next: DocPageRef | null;
}

export interface GeneratedContent {
  version: 1;
  generator: string;
  sections: DocNavSection[];
  /** By key, sorted. */
  pages: Record<string, DocPage>;
}

export interface SearchEntry {
  id: string;
  url: string;
  /** Section dir (the index file maps it to a title). */
  section: string;
  title: string;
  description: string;
  headings: { id: string; text: string }[];
  keywords: string[];
  body: string;
  /** 'ref' = a row generated from the app's data (shortcut, feature, glossary term); absent = a page. */
  kind?: 'ref';
}

export interface SearchIndexFile {
  version: 1;
  sections: Record<string, string>;
  entries: SearchEntry[];
}
