/**
 * Builds the Tally user docs (docs/tally-docs → /tally/doc):
 *
 *   node scripts/tally-docs.mjs build   writes lib/tally-doc/content.generated.json and
 *                                       public/tally-doc/search-index.json; exit 1 on errors
 *   node scripts/tally-docs.mjs check   exit 1 when those files are stale or the content has errors
 *
 * TALLY_DOCS_DIR=<dir> reads the Markdown from another folder (tests, smoke pages). The logic
 * lives in lib/tally-doc/build.ts (TypeScript, shared with tests/unit/tally-doc.test.ts); this
 * script bundles it with esbuild in memory, so the app's data modules (shortcuts, features,
 * glossary) can be imported through the "@/" alias for the reference pages.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv[2];
const quiet = process.argv.includes('--quiet');
if (mode !== 'build' && mode !== 'check') {
  console.error('usage: node scripts/tally-docs.mjs build|check [--quiet]');
  process.exit(2);
}

async function loadBuild() {
  const esbuild = await import('esbuild');
  const result = await esbuild.build({
    entryPoints: [path.join(repo, 'lib/tally-doc/build.ts')],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    tsconfig: path.join(repo, 'tsconfig.json'),
    loader: { '.css': 'empty' },
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}

async function imageSize(abs) {
  try {
    const m = await sharp(abs).metadata();
    return m.width && m.height ? { width: m.width, height: m.height } : null;
  } catch {
    return null;
  }
}

const { buildDocs, compareWithDisk, formatIssue, resolveDocsDir, CONTENT_FILE, SEARCH_FILE } =
  await loadBuild();
const docsDir = resolveDocsDir(repo);
const t0 = Date.now();
const result = await buildDocs({ repoRoot: repo, docsDir, imageSize });
const pages = Object.keys(result.content.pages).length;

for (const issue of result.issues) if (issue.level === 'error' || !quiet) console.log(formatIssue(issue));

if (mode === 'build') {
  for (const [file, text] of [
    [CONTENT_FILE, result.contentJson],
    [SEARCH_FILE, result.searchJson],
  ]) {
    const abs = path.join(repo, file);
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, text);
  }
  console.log(
    `[tally-docs] ${pages} pages, ${result.content.sections.length} sections, ${result.errors.length} errors, ` +
      `${result.warnings.length} warnings → ${CONTENT_FILE}, ${SEARCH_FILE} (${Date.now() - t0} ms)`,
  );
  process.exit(result.errors.length ? 1 : 0);
}

const { stale } = compareWithDisk(repo, result);
for (const file of stale) console.log(`STALE ${file}: run node scripts/tally-docs.mjs build`);
console.log(
  `[tally-docs] check: ${pages} pages, ${result.errors.length} errors, ${result.warnings.length} warnings, ` +
    `${stale.length ? `${stale.length} stale file(s)` : 'files current'}`,
);
process.exit(result.errors.length || stale.length ? 1 : 0);
