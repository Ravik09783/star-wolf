/**
 * Fast e2e harness for /admin/tally (no `next dev` compile waits).
 *
 *   node tests/e2e/tally/harness/serve.mjs            # http://localhost:4517/admin/tally
 *   TALLY_HARNESS_PORT=4600 node tests/e2e/tally/harness/serve.mjs
 *
 * esbuild bundles ./entry.tsx (TallyApp + the Tally CSS, local mode) and
 * rebuilds within ~1 s whenever a source file changes, so a fix is live on the
 * next page load. GET /__status → {"ok":true,"errors":[],"builtAt":…,"ms":…}
 * (a failed rebuild keeps serving the last good bundle; check this after edits).
 *
 * Owner insights (/admin/insights*): a second bundle, ./insights-entry.tsx, renders
 * renderInsightsRoute(url) from ./insights-routes.tsx; next/link → ./next-link-stub.tsx; Tailwind
 * (the admin's tokens, app/globals.css) is compiled from ./insights.css after every insights rebuild.
 * /admin/insights/__kit shows every insights UI component. /__status is ok only when the Tally
 * bundle, the insights bundle and the Tailwind css all built.
 *
 * Port 4517 writes ./dist; any other port writes ./dist-<port>, so a second instance never
 * overwrites the bundle a running one serves.
 *
 * Run the Playwright specs against it:
 *   TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts
 * The real Next page (/admin/tally on the dev/prod server) must still be checked
 * before shipping — the harness skips page.tsx, proxy.ts and the Next CSS pipeline.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { handleCloud } from './fake-cloud.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const esbuild = await import(pathToFileURL(path.join(repo, 'node_modules/esbuild/lib/main.js')).href);
const port = Number(process.env.TALLY_HARNESS_PORT || 4517);
const outdir = path.join(here, port === 4517 ? 'dist' : `dist-${port}`);

/** Combined status (ok only when every part built) + one entry per part: tally, insights, css. */
const status = { ok: false, errors: [], builtAt: 0, ms: 0, builds: 0, parts: {} };
const PARTS = ['tally', 'insights', 'css'];
function report(part, ok, errors, ms) {
  status.parts[part] = { ok, errors, builtAt: Date.now(), ms };
  status.ok = PARTS.every((p) => status.parts[p]?.ok);
  status.errors = PARTS.flatMap((p) => (status.parts[p]?.errors ?? []).map((e) => `[${p}] ${e}`));
  status.builtAt = Date.now();
  status.ms = ms;
  status.builds += 1;
  console.log(
    ok
      ? `[harness] ${part} built in ${ms} ms`
      : `[harness] ${part} BUILD FAILED (serving last good):\n  ${errors.join('\n  ')}`,
  );
}
const fmt = (e) =>
  e.location ? `${e.location.file}:${e.location.line}:${e.location.column} ${e.text}` : e.text;

/** esbuild plugin: report a part's result, then run `after` (the Tailwind build for insights). */
function statusPlugin(part, after) {
  return {
    name: `status-${part}`,
    setup(build) {
      let started = 0;
      build.onStart(() => {
        started = Date.now();
      });
      build.onEnd(async (result) => {
        report(part, result.errors.length === 0, result.errors.map(fmt), Date.now() - started);
        if (after && result.errors.length === 0) await after();
      });
    },
  };
}

// Tailwind for the insights pages: the repo's own tailwind.config.ts and app/globals.css (via
// ./insights.css), content limited to the insights code so a build takes about a second.
const requireRepo = createRequire(path.join(repo, 'package.json'));
const postcss = requireRepo('postcss');
const tailwind = requireRepo('tailwindcss');
const loadConfig = requireRepo('tailwindcss/loadConfig');
const postcssImport = requireRepo('postcss-import');
const autoprefixer = requireRepo('autoprefixer');
const cssInput = path.join(here, 'insights.css');
async function buildCss() {
  const t0 = Date.now();
  try {
    const config = loadConfig(path.join(repo, 'tailwind.config.ts'));
    config.content = [
      path.join(repo, 'components/insights/**/*.{ts,tsx}'),
      path.join(here, 'insights-*.tsx'),
      path.join(repo, 'components/ui/**/*.{ts,tsx}'),
    ].map((p) => p.split(path.sep).join('/'));
    const out = await postcss([postcssImport(), tailwind(config), autoprefixer()]).process(
      fs.readFileSync(cssInput, 'utf8'),
      { from: cssInput, to: path.join(outdir, 'insights-tw.css') },
    );
    fs.mkdirSync(outdir, { recursive: true });
    fs.writeFileSync(path.join(outdir, 'insights-tw.css'), out.css);
    report('css', true, [], Date.now() - t0);
  } catch (e) {
    report('css', false, [String(e?.message ?? e)], Date.now() - t0);
  }
}

const common = {
  bundle: true,
  outdir,
  format: 'esm',
  jsx: 'automatic',
  sourcemap: 'linked',
  tsconfig: path.join(repo, 'tsconfig.json'),
  nodePaths: [path.join(repo, 'node_modules')],
  define: { 'process.env.NODE_ENV': '"development"' },
  banner: { js: 'var process = globalThis.process || { env: { NODE_ENV: "development" } };' },
  loader: { '.module.css': 'local-css' },
  logLevel: 'silent',
};
const ctx = await esbuild.context({
  ...common,
  entryPoints: [path.join(here, 'entry.tsx')],
  alias: { 'next/navigation': path.join(here, 'next-navigation-stub.ts') },
  plugins: [statusPlugin('tally')],
});
const insightsCtx = await esbuild.context({
  ...common,
  entryPoints: [path.join(here, 'insights-entry.tsx')],
  alias: {
    'next/navigation': path.join(here, 'next-navigation-stub.ts'),
    'next/link': path.join(here, 'next-link-stub.tsx'),
  },
  plugins: [statusPlugin('insights', buildCss)],
});
await Promise.all([ctx.watch(), insightsCtx.watch()]);
// insights.css is not part of the esbuild graph: rebuild the css when it changes.
fs.watch(cssInput, () => void buildCss());

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Accounts (harness)</title><link rel="stylesheet" href="/dist/entry.css"></head>
<body style="margin:0"><div id="root"></div><script type="module" src="/dist/entry.js"></script></body></html>`;

const insightsHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Owner insights (harness)</title><link rel="stylesheet" href="/dist/insights-tw.css"></head>
<body class="bg-background font-sans text-foreground antialiased"><div id="root"></div>
<script type="module" src="/dist/insights-entry.js"></script></body></html>`;

const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.map': 'application/json',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};
const publicDir = path.join(repo, 'public');
/**
 * URL prefix → folder: the bundle, and the site's brand images (top-bar logo) as Next serves
 * them from public/. A key without a trailing slash is one exact file of that folder: the
 * offline app's service worker and manifest (pwa.spec.ts, entry.tsx `?pwa`).
 */
const folders = {
  '/dist/': outdir,
  '/brand/': path.join(publicDir, 'brand'),
  '/tally-sw.js': publicDir,
  '/tally.webmanifest': publicDir,
};

const handler = (req, res) => {
  let url;
  try {
    url = decodeURIComponent((req.url ?? '/').split('?')[0]);
  } catch {
    // Malformed escape (e.g. GET /%E0): answer 400 instead of crashing the shared harness.
    res.writeHead(400).end('bad request');
    return;
  }
  if (url === '/__status') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(status));
    return;
  }
  // Fake cloud for cloud-mode specs (./fake-cloud.mjs).
  if (url.startsWith('/__cloud/')) {
    void handleCloud(req, res, new URL(req.url ?? '/', 'http://harness')).then((handled) => {
      if (!handled) res.writeHead(404).end('no such cloud call');
    });
    return;
  }
  const prefix = Object.keys(folders).find((p) => (p.endsWith('/') ? url.startsWith(p) : url === p));
  if (prefix) {
    const dir = folders[prefix];
    const file = path.join(dir, prefix.endsWith('/') ? url.slice(prefix.length) : prefix);
    if (!file.startsWith(dir + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end('not found');
        return;
      }
      res.writeHead(200, {
        'content-type': types[path.extname(file)] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      });
      res.end(data);
    });
    return;
  }
  if (url === '/favicon.ico') {
    res.writeHead(204).end();
    return;
  }
  // /admin/insights… (with or without a locale prefix) is the owner insights bundle.
  const insights = /^(\/[a-z]{2})?\/admin\/insights(\/|$)/.test(url);
  // Every other path (/admin/tally, /en/admin/tally, /) is the app.
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(insights ? insightsHtml : html);
};

// Loopback only: the bundle and its source maps (app source) must not be served to the LAN.
// `localhost` may resolve to either address, so listen on both (IPv6 is optional).
http
  .createServer(handler)
  .listen(port, '127.0.0.1', () =>
    console.log(`[harness] http://localhost:${port}/admin/tally · /admin/insights/__kit`),
  );
http
  .createServer(handler)
  .on('error', () => {})
  .listen(port, '::1');
