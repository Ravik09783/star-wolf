/**
 * docs/ai/FILE-INDEX.md must list exactly the source files in the repo, so agents grepping it never miss a
 * file or chase a deleted one. Only the path set is checked (sizes and summaries drift harmlessly).
 * On failure: `node scripts/gen-file-index.mjs`.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script without type declarations
import { listSourceFiles } from '../../scripts/gen-file-index.mjs';

function indexedFiles(): string[] {
  const out: string[] = [];
  let dir = '';
  for (const line of readFileSync('docs/ai/FILE-INDEX.md', 'utf8').split(/\r?\n/)) {
    const h = /^## (.+)\/$/.exec(line);
    if (h) dir = h[1];
    const f = /^- `([^`]+)`/.exec(line);
    if (f && dir) out.push(dir === '.' ? f[1] : `${dir}/${f[1]}`);
  }
  return out.sort();
}

describe('FILE-INDEX', () => {
  it('lists every source file and nothing else (run node scripts/gen-file-index.mjs)', () => {
    const want = new Set<string>(listSourceFiles());
    const have = new Set(indexedFiles());
    const missing = [...want].filter((f) => !have.has(f));
    const stale = [...have].filter((f) => !want.has(f));
    expect({ missing, stale }).toEqual({ missing: [], stale: [] });
  });
});
