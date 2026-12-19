/**
 * Takes the screenshots for the Tally user documentation (docs/tally-docs) from the e2e harness.
 * Reads every `docs/tally-docs/<section>/_shots.json` (format: docs/tally-docs/README.md §5), opens
 * `localhost:4517/admin/tally` (env TALLY_DOCS_URL) in headless Chromium, seeds the sample company once
 * per viewport, runs each entry's opener and steps and writes `public/tally-doc/shots/<name>.webp`.
 *
 *   node scripts/tally-docs-shots.mjs --all                  every manifest entry
 *   node scripts/tally-docs-shots.mjs <name> [<name>…]       only these entries
 *   node scripts/tally-docs-shots.mjs --section reports      one section folder
 *   node scripts/tally-docs-shots.mjs --list                 print every entry and exit
 *   node scripts/tally-docs-shots.mjs --dry --all            plan only, no browser
 *   node scripts/tally-docs-shots.mjs --manifest <file> …    an extra manifest (testing)
 *   --only-missing   skip names whose .webp already exists
 *   --retry <n>      attempts after a failure (default 1)
 *   --date <ISO>     app date for every shot (default: today, clamped to the sample's year)
 *   --fail-dir <d>   where failure screenshots go (default: os tmpdir /tally-docs-shots)
 *
 * Opener (one per entry): `goto` (Alt+G label), `keys` (combos from the Gateway; `[]` = Gateway itself)
 * or `screen` + `params` (window.__tally.nav.push, dev hook). Steps: `press:<Combo>`, `type:<text>`,
 * `click:<css>`, `wait:<ms>`, `goto:<label>`. `viewport`: desktop (1366×768) | phone (390×844).
 * `clip: "dialog"` crops to the open dialog / list popup with 12 px padding. Exit code 1 if any shot failed.
 * The harness (tests/e2e/tally/harness/serve.mjs) must already be running; this script never starts it.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT, 'docs', 'tally-docs');
const OUT_DIR = path.join(ROOT, 'public', 'tally-doc', 'shots');
const APP_URL = process.env.TALLY_DOCS_URL || 'http://localhost:4517/admin/tally';
const SHOT_TIMEOUT_MS = 20_000;
const SETTLE_MS = 250;
const VIEWPORTS = {
  desktop: { width: 1366, height: 768 },
  phone: { width: 390, height: 844 },
};
const KEY_NAMES = {
  Esc: 'Escape',
  Up: 'ArrowUp',
  Down: 'ArrowDown',
  Left: 'ArrowLeft',
  Right: 'ArrowRight',
  Space: ' ',
  Ctrl: 'Control',
};
const DIALOG_SELECTORS = [
  '[data-testid="t-goto"]',
  '[data-testid="t-list"]',
  '.t-dialog',
  '.t-confirm',
  '[data-testid="t-dropdown"]',
];
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/* ------------------------------------------------------------------- CLI --- */

function parseArgs(argv) {
  const o = {
    names: [],
    manifests: [],
    sections: [],
    all: false,
    list: false,
    dry: false,
    onlyMissing: false,
    retry: 1,
    date: process.env.TALLY_DOCS_DATE || null,
    failDir: path.join(tmpdir(), 'tally-docs-shots'),
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === '--all') o.all = true;
    else if (a === '--list') o.list = true;
    else if (a === '--dry') o.dry = true;
    else if (a === '--only-missing') o.onlyMissing = true;
    else if (a === '--manifest') o.manifests.push(path.resolve(next()));
    else if (a === '--section') o.sections.push(next());
    else if (a === '--retry') o.retry = Math.max(0, Number(next()) || 0);
    else if (a === '--date') o.date = next();
    else if (a === '--fail-dir') o.failDir = path.resolve(next());
    else if (a === '--help' || a === '-h') o.help = true;
    else if (a.startsWith('--')) throw new Error(`unknown flag ${a}`);
    else o.names.push(a);
  }
  return o;
}

function usage() {
  return [
    'node scripts/tally-docs-shots.mjs --all | <name> [<name>…] | --section <dir> | --list',
    '  [--manifest <file>] [--only-missing] [--dry] [--retry <n>] [--date <YYYY-MM-DD>] [--fail-dir <dir>]',
    `  env TALLY_DOCS_URL (default ${APP_URL}), TALLY_DOCS_DATE`,
  ].join('\n');
}

/* ------------------------------------------------------------- manifests --- */

function loadManifests(extra) {
  const files = [];
  if (existsSync(DOCS_DIR)) {
    for (const d of readdirSync(DOCS_DIR, { withFileTypes: true })) {
      if (!d.isDirectory() || d.name.startsWith('_') || d.name.startsWith('.')) continue;
      const f = path.join(DOCS_DIR, d.name, '_shots.json');
      if (existsSync(f)) files.push({ section: d.name, file: f });
    }
  }
  for (const f of extra) {
    if (!existsSync(f)) throw new Error(`manifest not found: ${f}`);
    files.push({ section: path.basename(path.dirname(f)), file: f });
  }
  const entries = [];
  const seen = new Map();
  const errors = [];
  for (const { section, file } of files) {
    let arr;
    try {
      arr = JSON.parse(readFileSync(file, 'utf8'));
    } catch (e) {
      errors.push(`${rel(file)}: invalid JSON (${e.message})`);
      continue;
    }
    if (!Array.isArray(arr)) {
      errors.push(`${rel(file)}: must be an array`);
      continue;
    }
    arr.forEach((raw, i) => {
      const where = `${rel(file)}[${i}]`;
      const problem = validate(raw);
      if (problem) {
        errors.push(`${where}: ${problem}`);
        return;
      }
      const dup = seen.get(raw.name);
      if (dup) {
        errors.push(`duplicate shot name "${raw.name}" in sections "${dup}" and "${section}"`);
        return;
      }
      seen.set(raw.name, section);
      entries.push({ ...raw, section, viewport: raw.viewport || 'desktop', steps: raw.steps || [] });
    });
  }
  return { entries, errors, files: files.length };
}

function validate(e) {
  if (!e || typeof e !== 'object') return 'entry must be an object';
  if (typeof e.name !== 'string' || !NAME_RE.test(e.name))
    return `name must be kebab-case (got ${JSON.stringify(e.name)})`;
  const openers = ['goto', 'keys', 'screen'].filter((k) => e[k] !== undefined);
  if (openers.length !== 1)
    return `needs exactly one of goto | keys | screen (has ${openers.join(', ') || 'none'})`;
  if (e.goto !== undefined && typeof e.goto !== 'string') return 'goto must be a string';
  if (e.keys !== undefined && !(Array.isArray(e.keys) && e.keys.every((k) => typeof k === 'string')))
    return 'keys must be an array of strings';
  if (e.screen !== undefined && typeof e.screen !== 'string') return 'screen must be a string';
  if (e.params !== undefined && (typeof e.params !== 'object' || e.params === null))
    return 'params must be an object';
  if (e.viewport !== undefined && !VIEWPORTS[e.viewport])
    return `viewport must be ${Object.keys(VIEWPORTS).join(' | ')}`;
  if (e.clip !== undefined && e.clip !== 'dialog') return 'clip must be "dialog"';
  if (e.steps !== undefined) {
    if (!Array.isArray(e.steps)) return 'steps must be an array';
    for (const s of e.steps) {
      if (typeof s !== 'string' || !/^(press|type|click|wait|goto):/.test(s))
        return `bad step ${JSON.stringify(s)} (press:|type:|click:|wait:|goto:)`;
    }
  }
  return null;
}

function rel(p) {
  return path.relative(ROOT, p).replaceAll('\\', '/');
}

function describeOpener(e) {
  if (e.goto !== undefined) return `goto "${e.goto}"`;
  if (e.screen !== undefined) return `screen ${e.screen}${e.params ? ' ' + JSON.stringify(e.params) : ''}`;
  return e.keys.length ? `keys ${e.keys.join(' ')}` : 'gateway';
}

/* ------------------------------------------------------------------ page --- */

async function press(page, combo) {
  const parts = combo.split('+');
  const key = parts.pop();
  const mods = parts.map((p) => KEY_NAMES[p] ?? p);
  await page.keyboard.press([...mods, KEY_NAMES[key] ?? key].join('+'));
}

const topScreenId = (page) =>
  page.evaluate(
    () => document.querySelector('[data-testid="t-screen"]')?.getAttribute('data-screen') ?? null,
  );

async function waitScreenChange(page, before, timeout = 5_000) {
  try {
    await page.waitForFunction(
      (prev) => document.querySelector('[data-testid="t-screen"]')?.getAttribute('data-screen') !== prev,
      before,
      { timeout },
    );
    return true;
  } catch {
    return false;
  }
}

async function settle(page, ms = SETTLE_MS) {
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 3_000 }).catch(() => {});
  await page.waitForTimeout(ms);
}

async function openApp(context, date) {
  const page = await context.newPage();
  await page.goto(APP_URL, { waitUntil: 'commit' });
  await page.getByTestId('t-gateway').waitFor({ state: 'visible', timeout: 60_000 });
  await page.waitForFunction(() => {
    const h = window.__tally;
    return Boolean(h?.sample && h.selectCompany && h.nav && h.app);
  });
  // Freeze everything that moves: blink caret, boot spinner, transitions.
  await page.addStyleTag({
    content: [
      '*, *::before, *::after { animation: none !important; transition: none !important; }',
      '.t-caret { animation: none !important; opacity: 1 !important; }',
      'input, textarea { caret-color: transparent !important; }',
      'html { scroll-behavior: auto !important; }',
    ].join('\n'),
  });
  const seeded = await page.evaluate(async (fixedDate) => {
    const h = window.__tally;
    const records = h.sample.createSampleCompany({});
    h.store.putMany(records);
    await h.store.flushed();
    const company = records[0];
    const fyStart = company.data.fyStart;
    const [y, m, d] = fyStart.split('-').map(Number);
    const end = new Date(Date.UTC(y + 1, m - 1, d - 1)).toISOString().slice(0, 10);
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const wanted = fixedDate || today;
    const date = wanted < fyStart ? fyStart : wanted > end ? end : wanted;
    let prefs = {};
    try {
      prefs = JSON.parse(localStorage.getItem('tally-prefs') ?? '{}');
    } catch {
      prefs = {};
    }
    prefs.companyId = company.id;
    prefs.dates = { ...prefs.dates, [company.id]: { date, from: fyStart, to: end } };
    localStorage.setItem('tally-prefs', JSON.stringify(prefs));
    h.selectCompany(company.id);
    return { id: company.id, name: company.data.name, date, from: fyStart, to: end };
  }, date);
  await page.getByTestId('t-gateway').waitFor({ state: 'visible' });
  await page.locator('.t-gw-company.is-open').filter({ hasText: seeded.name }).waitFor({ state: 'visible' });
  // selectCompany reads the date from prefs; make sure the live context agrees (deterministic shots).
  await page.evaluate((s) => {
    const app = window.__tally.app;
    if (app.date !== s.date) app.setDate(s.date);
    if (app.period.from !== s.from || app.period.to !== s.to) app.setPeriod(s.from, s.to);
  }, seeded);
  await settle(page, 300);
  return { page, seeded };
}

/** Is a dialog, list popup, Go To, confirm box or dropdown open (the Gateway stays "visible" behind its backdrop)? */
const overlayOpen = (page) =>
  page.evaluate(
    (selectors) =>
      selectors.some((sel) =>
        [...document.querySelectorAll(sel)].some((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        }),
      ),
    DIALOG_SELECTORS,
  );

const atGateway = async (page) =>
  (await page
    .getByTestId('t-gateway')
    .isVisible()
    .catch(() => false)) && !(await overlayOpen(page));

/** Panels that stay open across screens (lesson dock, calculator); left open they leak into every later shot. */
const STICKY_CLOSERS = ['[data-testid="t-learn-close"]', '[data-testid="t-calc"] .t-close-x'];

async function closeStickyPanels(page) {
  for (const sel of STICKY_CLOSERS) {
    const btn = page.locator(sel).first();
    if (await btn.isVisible().catch(() => false)) await btn.click({ timeout: 2_000 }).catch(() => {});
  }
}

/** Esc (or "y" on a Quit ? box) until the Gateway is on top with nothing over it; nav.home() as a last resort. */
async function backToGateway(page) {
  await closeStickyPanels(page);
  for (let i = 0; i < 8; i++) {
    if (await atGateway(page)) return;
    if (
      await page
        .locator('.t-confirm')
        .isVisible()
        .catch(() => false)
    )
      await page.keyboard.press('y');
    else await press(page, 'Esc');
    await page.waitForTimeout(120);
  }
  if (await atGateway(page)) return;
  await page.evaluate(() => window.__tally.nav.home());
  await page.getByTestId('t-gateway').waitFor({ state: 'visible', timeout: 5_000 });
  if (await overlayOpen(page)) throw new Error('could not close an open dialog to return to the Gateway');
}

async function gotoLabel(page, label) {
  const before = await topScreenId(page);
  await press(page, 'Alt+G');
  const dialog = page.getByTestId('t-goto');
  await dialog.waitFor({ state: 'visible', timeout: 5_000 });
  await page.waitForTimeout(80);
  await page.keyboard.type(label);
  await page.waitForTimeout(120);
  // A row is <span.t-list-label>label</span><span.t-list-sub>group</span>; compare the label only.
  const active = dialog.locator('.t-list-item.is-active .t-list-label');
  if ((await active.count()) === 0) throw new Error(`Go To has no entry matching "${label}"`);
  const text = (await active.first().innerText({ timeout: 2_000 })).trim();
  if (text.toLowerCase() === label.toLowerCase()) {
    await press(page, 'Enter');
  } else {
    // The highlighted row is a near match: click the exact label if it is in the list, else fail.
    const exactRe = new RegExp(`^\\s*${escapeRe(label)}\\s*$`, 'i');
    const exact = dialog
      .locator('.t-list-item')
      .filter({ has: page.locator('.t-list-label', { hasText: exactRe }) });
    if (await exact.count()) await exact.first().click();
    else throw new Error(`Go To "${label}" not found (nearest: "${text}")`);
  }
  await dialog.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => {});
  await waitScreenChange(page, before, 4_000);
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function openEntry(page, e) {
  if (e.goto !== undefined) return gotoLabel(page, e.goto);
  if (e.screen !== undefined) {
    const before = await topScreenId(page);
    await page.evaluate(([id, params]) => window.__tally.nav.push(id, params), [e.screen, e.params]);
    await waitScreenChange(page, before, 4_000);
    return;
  }
  if (!e.keys.length) return;
  const before = await topScreenId(page);
  for (const k of e.keys) {
    await press(page, k);
    await page.waitForTimeout(180);
  }
  await waitScreenChange(page, before, 2_000);
}

async function runStep(page, step) {
  const i = step.indexOf(':');
  const op = step.slice(0, i);
  const arg = step.slice(i + 1);
  switch (op) {
    case 'press':
      await press(page, arg);
      await page.waitForTimeout(180);
      break;
    case 'type':
      await page.keyboard.type(arg, { delay: 8 });
      await page.waitForTimeout(120);
      break;
    case 'click':
      await page.locator(arg).first().click({ timeout: 5_000 });
      await page.waitForTimeout(180);
      break;
    case 'wait':
      await page.waitForTimeout(Math.max(0, Number(arg) || 0));
      break;
    case 'goto':
      await gotoLabel(page, arg);
      break;
    default:
      throw new Error(`unknown step ${step}`);
  }
}

async function dialogClip(page, viewport) {
  const box = await page.evaluate((selectors) => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    let best = null;
    for (const sel of selectors) {
      for (const el of document.querySelectorAll(sel)) {
        if (!visible(el)) continue;
        const r = el.getBoundingClientRect();
        best = { x: r.left, y: r.top, width: r.width, height: r.height, sel }; // last in DOM = on top
      }
    }
    return best;
  }, DIALOG_SELECTORS);
  if (!box) throw new Error('clip: "dialog" but no dialog, list popup or confirm box is open');
  const pad = 12;
  const x = Math.max(0, Math.floor(box.x - pad));
  const y = Math.max(0, Math.floor(box.y - pad));
  const width = Math.min(viewport.width - x, Math.ceil(box.width + pad * 2 + (box.x - pad - x)));
  const height = Math.min(viewport.height - y, Math.ceil(box.height + pad * 2 + (box.y - pad - y)));
  return { x, y, width, height };
}

async function takeShot(page, e, viewport) {
  await backToGateway(page);
  await openEntry(page, e);
  for (const s of e.steps) await runStep(page, s);
  await settle(page);
  const clip = e.clip === 'dialog' ? await dialogClip(page, viewport) : undefined;
  const png = await page.screenshot({ type: 'png', clip, animations: 'disabled', caret: 'initial' });
  const webp = await sharp(png).webp({ quality: 82, effort: 4 }).toBuffer();
  writeFileSync(path.join(OUT_DIR, `${e.name}.webp`), webp);
  return { bytes: webp.length, screen: (await topScreenId(page)) ?? '?' };
}

/** Same browser as playwright.tally.config.ts (system Edge via PW_CHANNEL, default msedge); falls back to a downloaded Chromium. */
async function launchBrowser() {
  const channel = process.env.PW_CHANNEL ?? 'msedge';
  try {
    return await chromium.launch({ channel, headless: true });
  } catch (first) {
    try {
      return await chromium.launch({ headless: true });
    } catch (second) {
      throw new Error(
        `no browser: channel "${channel}" failed (${String(first.message).split('\n')[0]}); bundled Chromium failed (${String(second.message).split('\n')[0]}). Set PW_CHANNEL or run npx playwright install chromium.`,
      );
    }
  }
}

function withTimeout(promise, ms, what) {
  let t;
  const timer = new Promise((_, reject) => {
    t = setTimeout(() => reject(new Error(`${what} timed out after ${ms} ms`)), ms);
  });
  return Promise.race([promise, timer]).finally(() => clearTimeout(t));
}

/* ------------------------------------------------------------------ main --- */

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(usage());
    return 0;
  }
  const { entries, errors, files } = loadManifests(opts.manifests);
  for (const err of errors) console.error(`manifest error: ${err}`);
  if (errors.length) return 1;

  let selected = entries;
  if (opts.sections.length) selected = selected.filter((e) => opts.sections.includes(e.section));
  if (opts.names.length) {
    const want = new Set(opts.names);
    const known = new Set(entries.map((e) => e.name));
    const missing = opts.names.filter((n) => !known.has(n));
    if (missing.length) {
      console.error(`unknown shot name(s): ${missing.join(', ')}`);
      return 1;
    }
    selected = selected.filter((e) => want.has(e.name));
  } else if (!opts.all && !opts.sections.length && !opts.list) {
    console.error(usage());
    return 1;
  }
  if (opts.onlyMissing) selected = selected.filter((e) => !existsSync(path.join(OUT_DIR, `${e.name}.webp`)));

  if (opts.list || opts.dry) {
    console.log(`${entries.length} entries in ${files} manifest(s); ${selected.length} selected`);
    for (const e of selected) {
      const have = existsSync(path.join(OUT_DIR, `${e.name}.webp`)) ? 'have' : 'new ';
      console.log(
        `  ${have}  ${e.name.padEnd(36)} ${e.section.padEnd(16)} ${e.viewport.padEnd(7)} ${describeOpener(e)}${e.steps.length ? '  → ' + e.steps.join(' ; ') : ''}${e.clip ? '  [clip]' : ''}`,
      );
    }
    return 0;
  }
  if (!selected.length) {
    console.log(files ? 'nothing to do' : 'no _shots.json manifests found under docs/tally-docs/');
    return 0;
  }

  const status = await fetch(new URL('/__status', APP_URL))
    .then((r) => r.json())
    .catch(() => null);
  if (!status?.ok) {
    console.error(`harness not reachable at ${APP_URL} (start it: node tests/e2e/tally/harness/serve.mjs)`);
    return 1;
  }

  mkdirSync(OUT_DIR, { recursive: true });
  mkdirSync(opts.failDir, { recursive: true });
  const browser = await launchBrowser();
  const contexts = new Map(); // viewport → { context, page }
  const openContext = async (vp) => {
    if (contexts.has(vp)) return contexts.get(vp);
    const context = await browser.newContext({
      viewport: VIEWPORTS[vp],
      deviceScaleFactor: 1,
      colorScheme: 'light',
      reducedMotion: 'reduce',
      timezoneId: 'Asia/Kolkata',
      locale: 'en-IN',
    });
    const { page, seeded } = await openApp(context, opts.date);
    console.log(`${vp}: ${seeded.name}, date ${seeded.date}, period ${seeded.from}..${seeded.to}`);
    const entry = { context, page };
    contexts.set(vp, entry);
    return entry;
  };

  let failed = 0;
  const times = [];
  try {
    // Group by viewport so each context is opened once.
    const order = [...selected].sort((a, b) => a.viewport.localeCompare(b.viewport));
    for (const e of order) {
      const vp = VIEWPORTS[e.viewport];
      let lastErr = null;
      for (let attempt = 0; attempt <= opts.retry; attempt++) {
        let t0 = Date.now();
        try {
          const { page } = await openContext(e.viewport);
          t0 = Date.now(); // time the shot itself, not the one-off page load + seed
          const { bytes, screen } = await withTimeout(takeShot(page, e, vp), SHOT_TIMEOUT_MS, e.name);
          const ms = Date.now() - t0;
          times.push(ms);
          console.log(
            `ok    ${e.name.padEnd(36)} ${e.viewport.padEnd(7)} ${String(ms).padStart(5)} ms  ${(bytes / 1024).toFixed(0).padStart(4)} KB  ${screen}${attempt ? `  (attempt ${attempt + 1})` : ''}`,
          );
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          const ctx = contexts.get(e.viewport);
          if (ctx) {
            const failPng = path.join(opts.failDir, `${e.name}${attempt ? `-${attempt + 1}` : ''}.png`);
            await ctx.page.screenshot({ path: failPng, type: 'png' }).catch(() => {});
            // A failed shot may leave a dialog or half-typed field behind: start the next attempt
            // (and the next shot) from a fresh context so nothing leaks into later images.
            await ctx.context.close().catch(() => {});
            contexts.delete(e.viewport);
          }
        }
      }
      if (lastErr) {
        failed++;
        console.error(
          `FAIL  ${e.name.padEnd(36)} ${e.viewport.padEnd(7)} ${String(lastErr.message).split('\n')[0]}  (failure screenshot in ${opts.failDir})`,
        );
      }
    }
  } finally {
    for (const { context } of contexts.values()) await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  console.log(
    `${selected.length - failed}/${selected.length} shots written to ${rel(OUT_DIR)}/ (avg ${avg} ms)${failed ? `, ${failed} failed` : ''}`,
  );
  return failed ? 1 : 0;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err?.stack || String(err));
    process.exit(1);
  },
);
