/**
 * Fuzzy search over the Tally docs (client-safe, no dependencies). Typo tolerant: tokens are
 * normalised (lower-case, accents stripped), matched by prefix, by Damerau-Levenshtein distance
 * ≤ 1 (≤ 2 for words of 6+ letters) and by subsequence as a last resort; title > keywords >
 * description > headings > body. Multi-word queries are AND-ish: a word may be missing from a
 * long query at a lower score. The build writes the index (public/tally-doc/search-index.json);
 * SearchDialog loads it once, calls prepareIndex() and then search() on every keystroke.
 */
import type { DocPage, SearchEntry, SearchIndexFile } from './types';

/** title, keywords, description, headings, body */
const FIELD_WEIGHT = [10, 8, 5, 4, 2] as const;
const F_TITLE = 0;
const F_HEADING = 3;
/** Matches below this quality are counted but not highlighted. */
const HIGHLIGHT_MIN = 0.5;
const TOKEN_RE = /[\p{L}\p{N}]+/gu;

export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function tokenize(s: string): string[] {
  return normalize(s).match(TOKEN_RE) ?? [];
}

interface Posting {
  e: number;
  f: number;
  /** heading index when f === F_HEADING, else -1 */
  h: number;
}

export interface PreparedIndex {
  entries: SearchEntry[];
  sections: Record<string, string>;
  words: string[];
  postings: Map<string, Posting[]>;
}

export function prepareIndex(file: SearchIndexFile): PreparedIndex {
  const postings = new Map<string, Posting[]>();
  file.entries.forEach((entry, e) => {
    const seen = new Set<string>();
    const add = (w: string, f: number, h: number) => {
      const k = `${w}|${f}|${h}`;
      if (seen.has(k)) return;
      seen.add(k);
      let arr = postings.get(w);
      if (!arr) postings.set(w, (arr = []));
      arr.push({ e, f, h });
    };
    /** `joined` also indexes adjacent pairs ("Bill-wise" → "billwise") so a run-together query finds it. */
    const addField = (text: string, f: number, h = -1, joined = false) => {
      const tokens = tokenize(text);
      tokens.forEach((w, i) => {
        add(w, f, h);
        if (joined && i > 0) add(tokens[i - 1] + w, f, h);
      });
    };
    addField(entry.title, 0, -1, true);
    for (const kw of entry.keywords) addField(kw, 1, -1, true);
    addField(entry.description, 2);
    entry.headings.forEach((hd, h) => addField(hd.text, F_HEADING, h));
    addField(entry.body, 4);
  });
  return { entries: file.entries, sections: file.sections, words: [...postings.keys()], postings };
}

/** Optimal-string-alignment distance (Damerau-Levenshtein with adjacent transpositions), capped. */
export function editDistance(a: string, b: string, max: number): number {
  const n = a.length;
  const m = b.length;
  if (Math.abs(n - m) > max) return max + 1;
  let prev2: number[] | null = null;
  let prev = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const cur = new Array<number>(m + 1);
    cur[0] = i;
    let rowMin = i;
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        v = Math.min(v, prev2[j - 2]! + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[m]!;
}

function isSubsequence(q: string, w: string): boolean {
  let i = 0;
  for (let j = 0; j < w.length && i < q.length; j++) if (w[j] === q[i]) i++;
  return i === q.length;
}

/** 0 = no match … 1 = exact. */
export function matchQuality(q: string, w: string): number {
  if (w === q) return 1;
  const ql = q.length;
  if (ql >= 2 && w.startsWith(q)) return 0.9 - Math.min(0.3, (w.length - ql) * 0.03);
  if (ql < 4) return 0;
  const maxD = ql >= 6 ? 2 : 1;
  const d = editDistance(q, w, maxD);
  if (d <= maxD) return d === 1 ? 0.7 : 0.5;
  if (w.length > ql) {
    const dp = editDistance(q, w.slice(0, ql), maxD);
    if (dp <= maxD) return dp === 1 ? 0.6 : 0.4;
  }
  if (ql >= 5 && w.length <= ql + 4 && isSubsequence(q, w)) return 0.3;
  return 0;
}

export interface Part {
  text: string;
  hit: boolean;
}

export interface SearchResult {
  entry: SearchEntry;
  score: number;
  /** The heading the query matched when the title did not. */
  heading: { id: string; text: string } | null;
  titleParts: Part[];
  snippet: Part[];
}

interface Acc {
  score: number;
  matched: number;
  titleHit: boolean;
  bestHead: number;
  bestHeadScore: number;
  words: Map<string, number>;
}

function highlight(text: string, words: Map<string, number>): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN_RE)) {
    if ((words.get(normalize(m[0])) ?? 0) < HIGHLIGHT_MIN) continue;
    const at = m.index ?? 0;
    if (at > last) parts.push({ text: text.slice(last, at), hit: false });
    parts.push({ text: m[0], hit: true });
    last = at + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), hit: false });
  return parts;
}

function snippetOf(entry: SearchEntry, words: Map<string, number>): Part[] {
  const body = entry.body || entry.description;
  let hitAt = -1;
  for (const m of body.matchAll(TOKEN_RE)) {
    if ((words.get(normalize(m[0])) ?? 0) >= HIGHLIGHT_MIN) {
      hitAt = m.index ?? 0;
      break;
    }
  }
  if (hitAt < 0) {
    const d = entry.description || body;
    return highlight(d.length > 160 ? `${d.slice(0, 157).trimEnd()}…` : d, words);
  }
  const start = Math.max(0, hitAt - 60);
  const end = Math.min(body.length, hitAt + 110);
  let s = body.slice(start, end);
  if (start > 0) s = `…${s.replace(/^\S*\s/, '')}`;
  if (end < body.length) s = `${s.replace(/\s\S*$/, '')}…`;
  return highlight(s, words);
}

export function search(index: PreparedIndex, query: string, limit = 10): SearchResult[] {
  const qTokens = [...new Set(tokenize(query))].slice(0, 8);
  if (qTokens.length === 0) return [];
  const acc = new Map<number, Acc>();
  for (const q of qTokens) {
    const best = new Map<number, { s: number; f: number; h: number }>();
    for (const w of index.words) {
      const qual = matchQuality(q, w);
      if (qual <= 0) continue;
      for (const p of index.postings.get(w)!) {
        const s = qual * FIELD_WEIGHT[p.f]!;
        const cur = best.get(p.e);
        if (!cur || s > cur.s) best.set(p.e, { s, f: p.f, h: p.h });
        let a = acc.get(p.e);
        if (!a)
          acc.set(
            p.e,
            (a = { score: 0, matched: 0, titleHit: false, bestHead: -1, bestHeadScore: 0, words: new Map() }),
          );
        if ((a.words.get(w) ?? 0) < qual) a.words.set(w, qual);
      }
    }
    for (const [e, b] of best) {
      const a = acc.get(e)!;
      a.score += b.s;
      a.matched += 1;
      if (b.f === F_TITLE) a.titleHit = true;
      if (b.f === F_HEADING && b.s > a.bestHeadScore) {
        a.bestHeadScore = b.s;
        a.bestHead = b.h;
      }
    }
  }
  const n = qTokens.length;
  const need = n <= 2 ? n : n - 1;
  const nq = normalize(query).replace(/\s+/g, ' ').trim();
  const ranked: Array<{ e: number; score: number; a: Acc }> = [];
  for (const [e, a] of acc) {
    if (a.matched < need) continue;
    const entry = index.entries[e]!;
    let score = (a.score * a.matched) / n;
    if (a.matched === n) score *= 1.5;
    if (entry.kind === 'ref') score *= 0.85;
    const nt = normalize(entry.title);
    if (nt === nq) score += 10;
    else if (nq.length >= 3 && nt.includes(nq)) score += 6;
    ranked.push({ e, score, a });
  }
  ranked.sort(
    (x, y) => y.score - x.score || index.entries[x.e]!.title.localeCompare(index.entries[y.e]!.title),
  );
  return ranked.slice(0, limit).map(({ e, score, a }) => {
    const entry = index.entries[e]!;
    const heading = !a.titleHit && a.bestHead >= 0 ? (entry.headings[a.bestHead] ?? null) : null;
    return {
      entry,
      score,
      heading,
      titleParts: highlight(entry.title, a.words),
      snippet: snippetOf(entry, a.words),
    };
  });
}

/** Body text kept per page in the index (the whole page is rarely needed to find it). */
const BODY_MAX = 4000;

export function pageSearchEntry(page: DocPage, text: string): SearchEntry {
  return {
    id: page.key,
    url: page.url,
    section: page.section,
    title: page.title,
    description: page.description,
    headings: page.headings.map((h) => ({ id: h.id, text: h.text })),
    keywords: [...new Set([...page.keywords, ...page.goto, ...page.keys])],
    body: text.length > BODY_MAX ? text.slice(0, BODY_MAX) : text,
  };
}

export function buildSearchIndex(
  pages: Array<{ page: DocPage; text: string }>,
  extras: SearchEntry[],
  sections: Record<string, string>,
): SearchIndexFile {
  return {
    version: 1,
    sections,
    entries: [...pages.map(({ page, text }) => pageSearchEntry(page, text)), ...extras],
  };
}
