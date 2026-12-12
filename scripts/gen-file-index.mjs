#!/usr/bin/env node
/**
 * Generates docs/ai/FILE-INDEX.md: one line per source file with its size, the first sentence of
 * its header comment and its exported names. AI agents grep this file to find code without
 * opening the repo. Re-run after adding, moving or deleting files:
 *
 *   node scripts/gen-file-index.mjs
 *
 * Plain Node, no dependencies. Reads tracked and new, non-ignored files (git ls-files), never node_modules or
 * build output.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = 'docs/ai/FILE-INDEX.md';
const SOURCE = /\.(ts|tsx|mjs|cjs|js|sql)$/;
const SKIP = [
  /^public\//,
  /^tests\/fixtures\//,
  /^tests\/e2e\/tally\/harness\/dist\//,
  /\.d\.ts$/,
  /^types\/database\.ts$/,
];

/** Every file the index lists (tests/unit/file-index.test.ts checks the index against this). */
export function listSourceFiles() {
  return execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    encoding: 'utf8',
  })
    .split('\n')
    .filter((f) => SOURCE.test(f) && !SKIP.some((re) => re.test(f)))
    .sort();
}

/** First sentence of the file's leading comment (JSDoc block, // lines or SQL -- lines). */
function summary(text) {
  const head = text.replace(
    /^(\s*(['"]use (client|server|strict)['"];?|import 'server-only';|#!.*)\s*\n)+/,
    '',
  );
  let m = head.match(/^\s*\/\*\*?([\s\S]*?)\*\//);
  let body = m?.[1];
  if (!body) {
    m = head.match(/^((?:\s*(?:\/\/|--).*\n)+)/);
    body = m?.[1]?.replace(/^\s*(?:\/\/|--)\s?/gm, '');
    if (body && /eslint-|prettier-|@ts-/.test(body)) body = undefined;
  }
  // otherwise the first JSDoc block anywhere (usually above the main export)
  if (!body) body = text.match(/\/\*\*(?!\s*@)([\s\S]*?)\*\//)?.[1];
  if (!body) return '';
  const flat = body
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .filter((l) => l && !/^[=\-·]{3,}/.test(l) && !/^@/.test(l))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentence = flat.match(/^(.+?[.!?])(\s|$)/)?.[1] ?? flat;
  return sentence.length > 140 ? `${sentence.slice(0, 137).trimEnd()}…` : sentence;
}

/** Exported runtime names (functions, components, consts, classes); types are left out. */
function exportsOf(text, file) {
  if (file.endsWith('.sql')) {
    const fns = [
      ...text.matchAll(
        /create\s+(?:or\s+replace\s+)?(?:function|table)\s+(?:if\s+not\s+exists\s+)?public\.(\w+)/gi,
      ),
    ];
    return [...new Set(fns.map((x) => x[1]))];
  }
  const names = new Set();
  for (const x of text.matchAll(
    /export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/g,
  ))
    names.add(x[1]);
  for (const x of text.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of x[1].split(',')) {
      const name = part
        .trim()
        .split(/\s+as\s+/)
        .pop()
        ?.trim();
      if (name && !name.startsWith('type ')) names.add(name);
    }
  }
  if (/export\s+default\s+(?!async|function|class|const)/.test(text) && !names.size) names.add('default');
  return [...names];
}

function main() {
  const files = listSourceFiles();
  const groups = new Map();
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const lines = text.split('\n').length;
    const dir = dirname(file);
    const ex = exportsOf(text, file);
    const exList = ex.length > 8 ? `${ex.slice(0, 8).join(', ')}, +${ex.length - 8}` : ex.join(', ');
    const parts = [`\`${basename(file)}\` ${lines}L`];
    const s = summary(text);
    if (s) parts.push(s);
    if (exList) parts.push(`exports: ${exList}`);
    if (!groups.has(dir)) groups.set(dir, []);
    groups.get(dir).push(`- ${parts.join(' — ')}`);
  }

  let out = `# File index (generated)

One line per source file: name, line count (L), header-comment summary, exported names.
**Do not read this file whole. Grep it**, e.g. \`grep -n "quote" docs/ai/FILE-INDEX.md\`, then open only the
files you need (with offset/limit for files over ~400 lines).

Regenerate after adding, moving or deleting files: \`node scripts/gen-file-index.mjs\`.
${files.length} files. Skipped: public/, tests/fixtures/, generated types/database.ts.
`;
  for (const [dir, rows] of groups) out += `\n## ${dir}/\n${rows.join('\n')}\n`;

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, out);
  console.log(`${OUT}: ${files.length} files, ${groups.size} folders, ${out.split('\n').length} lines`);
}

// Run only as a script (`node scripts/gen-file-index.mjs`), not when a test imports listSourceFiles.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
