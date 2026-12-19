/**
 * URL constants and helpers of the Tally docs, shared by the build, the route and the client
 * search (pure, no imports).
 */

export const DOC_BASE = '/tally/doc';
export const SHOTS_BASE = '/tally-doc/shots/';
export const SEARCH_INDEX_URL = '/tally-doc/search-index.json';
/** window event that opens the search dialog (dispatched by SearchButton). */
export const SEARCH_EVENT = 'tally-doc:search';

export function sectionUrl(dir: string): string {
  return `${DOC_BASE}/${dir}`;
}

export function pageUrl(dir: string, slug: string): string {
  return slug === 'index' ? sectionUrl(dir) : `${DOC_BASE}/${dir}/${slug}`;
}

export function pageKey(dir: string, slug: string): string {
  return `${dir}/${slug}`;
}
