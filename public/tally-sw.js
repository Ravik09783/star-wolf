/**
 * Service worker of the accounts app (/admin/tally): lets the page open without a network.
 *
 * Registered by components/tally/pwa/TallyPwa.tsx with scope /admin/tally (or /hi/admin/tally),
 * so it only sees requests made by the accounts page. The books live in IndexedDB
 * (lib/tally/store); this worker keeps only the page and its files:
 *   pages            network first; the last good copy answers when the network fails
 *                    (or gives no answer within 8 s, or a server error)
 *   /_next/static/   cache first (hashed names; stored only when the server marks them immutable,
 *                    so `next dev` chunks are never kept)
 *   other files      stale-while-revalidate (brand images, icons, manifest, the e2e harness bundle)
 * Never touched: non-GET, other origins (Supabase), /api/, /auth/, RSC requests, Range requests.
 *
 * Messages from the page: {type:'tally-warm', urls} caches files loaded before this worker
 * controlled the page; {type:'tally-forget'} deletes every tally-* cache. Sign-out
 * (lib/tally/signout.ts) deletes the caches and unregisters this worker too.
 * Bump VERSION when the caching rules change: activate deletes every other tally-* cache.
 * Plain JS, no build step, no imports: TALLY_CACHE_PREFIX in lib/tally/pwa.ts must stay 'tally-'.
 */
'use strict';

const VERSION = 'v1';
const PREFIX = 'tally-';
const PAGES = `${PREFIX}pages-${VERSION}`;
const STATIC = `${PREFIX}static-${VERSION}`;
const ASSETS = `${PREFIX}assets-${VERSION}`;
const KEEP = [PAGES, STATIC, ASSETS];
/** Oldest entries go first (Cache Storage keeps insertion order); old deploys' chunks age out. */
const LIMITS = { [STATIC]: 400, [ASSETS]: 150 };
const NAV_TIMEOUT_MS = 8000;
const ASSET_DESTINATIONS = new Set(['script', 'style', 'font', 'image', 'manifest']);
const ASSET_PATH = /\.(?:m?js|css|woff2?|ttf|otf|png|jpe?g|gif|svg|webp|avif|ico|webmanifest)$/i;

const OFFLINE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Accounts - offline</title></head>
<body style="font:15px system-ui,sans-serif;margin:24px;max-width:36em;line-height:1.5">
<h1 style="font-size:20px">You are offline</h1>
<p>The accounts page has not been opened on this computer yet, so it cannot start without a connection.</p>
<p>Connect to the internet and open it once. After that it also opens offline on this computer.</p>
<p><a href="">Try again</a></p></body></html>`;

const noop = () => {};

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.all(
          names.filter((n) => n.startsWith(PREFIX) && !KEEP.includes(n)).map((n) => caches.delete(n)),
        );
      } catch {
        // Cache Storage unavailable: nothing to clean.
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || passThrough(url) || req.headers.has('rsc')) return;
  if (req.mode === 'navigate') event.respondWith(page(event));
  else if (url.pathname.startsWith('/_next/static/')) event.respondWith(staticFile(event));
  else if (ASSET_DESTINATIONS.has(req.destination) || isAssetPath(url)) event.respondWith(asset(event));
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'tally-warm' && Array.isArray(data.urls)) {
    event.waitUntil(warm(data.urls.slice(0, 500)).catch(noop));
  } else if (data.type === 'tally-forget') {
    event.waitUntil(forget().catch(noop));
  }
});

/* ------------------------------------------------------------------ rules --- */

function passThrough(url) {
  return (
    url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/') || url.searchParams.has('_rsc')
  );
}

function isAssetPath(url) {
  return url.pathname.startsWith('/_next/image') || ASSET_PATH.test(url.pathname);
}

/** Pages are kept by URL without search or hash. */
function pageKey(href) {
  const url = new URL(href);
  url.search = '';
  url.hash = '';
  return url.href;
}

function isGoodPage(res) {
  return (
    res.ok &&
    !res.redirected &&
    res.type === 'basic' &&
    (res.headers.get('content-type') || '').includes('text/html')
  );
}

function isStorable(res) {
  return res.status === 200 && res.type === 'basic';
}

function isImmutable(res) {
  return isStorable(res) && /immutable/i.test(res.headers.get('cache-control') || '');
}

/* --------------------------------------------------------------- handlers --- */

async function page(event) {
  const req = event.request;
  const key = pageKey(req.url);
  // Everything up to the first await runs inside the event dispatch, so waitUntil is allowed here.
  const network = fetch(req).then((res) => {
    if (isGoodPage(res)) event.waitUntil(put(PAGES, key, res.clone()));
    return res;
  });
  event.waitUntil(network.catch(noop));
  const cached = await match(PAGES, key);
  if (!cached) return network.catch(() => offlinePage());
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(cached), NAV_TIMEOUT_MS);
    network.then(
      (res) => {
        clearTimeout(timer);
        resolve(res.status >= 500 ? cached : res);
      },
      () => {
        clearTimeout(timer);
        resolve(cached);
      },
    );
  });
}

async function staticFile(event) {
  const req = event.request;
  const hit = await match(STATIC, req);
  if (hit) return hit;
  const res = await fetch(req);
  if (isImmutable(res)) event.waitUntil(put(STATIC, req, res.clone()));
  return res;
}

async function asset(event) {
  const req = event.request;
  const hit = await match(ASSETS, req);
  const network = fetch(req).then((res) => {
    if (isStorable(res)) event.waitUntil(put(ASSETS, req, res.clone()));
    return res;
  });
  if (!hit) return network;
  event.waitUntil(network.catch(noop));
  return hit;
}

function offlinePage() {
  return new Response(OFFLINE_HTML, {
    status: 503,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/* ------------------------------------------------------------------ cache --- */

async function match(cacheName, key) {
  try {
    const cache = await caches.open(cacheName);
    return await cache.match(key, { ignoreVary: true });
  } catch {
    return undefined;
  }
}

async function put(cacheName, key, res) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, res);
    const max = LIMITS[cacheName];
    if (!max) return;
    const keys = await cache.keys();
    for (const old of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(old);
  } catch {
    // Quota exceeded or storage blocked: the page still works online.
  }
}

/** Cache each URL the page sends (one failure never stops the rest); already cached ones are skipped. */
async function warm(urls) {
  const scope = self.registration.scope;
  await Promise.all(
    urls.map(async (raw) => {
      try {
        if (typeof raw !== 'string') return;
        const url = new URL(raw, scope);
        url.hash = '';
        if (url.origin !== self.location.origin || passThrough(url)) return;
        let cacheName = ASSETS;
        let ok = isStorable;
        let key = url.href;
        if (url.pathname.startsWith('/_next/static/')) {
          cacheName = STATIC;
          ok = isImmutable;
        } else if (!isAssetPath(url)) {
          // Not a file: only the accounts page itself (inside this worker's scope) is kept.
          key = pageKey(url.href);
          if (!key.startsWith(scope)) return;
          cacheName = PAGES;
          ok = isGoodPage;
        }
        if (await match(cacheName, key)) return;
        const res = await fetch(key, { credentials: 'same-origin' });
        if (ok(res)) await put(cacheName, key, res);
      } catch {
        // Offline or a bad URL: skip this one.
      }
    }),
  );
}

async function forget() {
  const names = await caches.keys();
  await Promise.all(names.filter((n) => n.startsWith(PREFIX)).map((n) => caches.delete(n)));
}
