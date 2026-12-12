/**
 * A fake cloud for the e2e harness: the same rules as `tally_push` / `tally_records`
 * (one global seq, base_seq conflict check, tombstones), kept in memory by serve.mjs.
 *
 * Each test uses its own namespace, so parallel workers never see each other's books:
 *   GET  /__cloud/<ns>/pull?since=&limit=   rows with seq > since, ascending
 *   GET  /__cloud/<ns>/count?since=         how many rows have seq > since
 *   POST /__cloud/<ns>/push                 body: PushRow[] → { applied, conflicts, rejected }
 *   GET  /__cloud/<ns>/state                { rows, seq } (assertions)
 *   POST /__cloud/<ns>/event                body: { p_company, p_event, p_detail } (the tally_log_event RPC)
 *   GET  /__cloud/<ns>/events               the events logged so far, oldest first (assertions)
 * Browser side: harness/fake-remote.ts. Pages open it with `?cloud=<ns>`.
 */

const MAX_ROW_BYTES = 512_000;
const clouds = new Map();

function cloud(ns) {
  let c = clouds.get(ns);
  if (!c) {
    c = { rows: new Map(), seq: 0, events: [] };
    clouds.set(ns, c);
  }
  return c;
}

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const parts = [];
    req.on('data', (p) => parts.push(p));
    req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
    req.on('error', reject);
  });
}

function push(c, batch) {
  const applied = [];
  const conflicts = [];
  const rejected = [];
  for (const r of batch) {
    const cur = c.rows.get(r.id);
    if (!r.deleted && JSON.stringify(r.data ?? {}).length > MAX_ROW_BYTES) {
      rejected.push({ id: r.id, reason: 'too large' });
      continue;
    }
    if (cur && (cur.kind !== r.kind || cur.company_id !== r.company_id)) {
      rejected.push({ id: r.id, reason: 'company or kind changed' });
      continue;
    }
    // Someone saved this row after the version this device last saw.
    if (cur && cur.seq !== r.base_seq) {
      conflicts.push(cur);
      continue;
    }
    c.seq++;
    c.rows.set(r.id, {
      id: r.id,
      company_id: r.company_id,
      kind: r.kind,
      data: r.deleted ? {} : r.data,
      deleted: r.deleted,
      seq: c.seq,
      updated_at: new Date().toISOString(),
    });
    applied.push({ id: r.id, seq: c.seq });
  }
  return { applied, conflicts, rejected };
}

/** Handles /__cloud/* requests; returns false for any other path. */
export async function handleCloud(req, res, url) {
  const m = /^\/__cloud\/([\w-]{1,64})\/(pull|count|push|state|event|events)$/.exec(url.pathname);
  if (!m) return false;
  const c = cloud(m[1]);
  const since = Number(url.searchParams.get('since') ?? 0);
  try {
    if (m[2] === 'pull') {
      const limit = Math.min(1000, Number(url.searchParams.get('limit') ?? 1000));
      const rows = [...c.rows.values()].filter((r) => r.seq > since).sort((a, b) => a.seq - b.seq);
      send(res, 200, rows.slice(0, limit));
    } else if (m[2] === 'count') {
      send(res, 200, { count: [...c.rows.values()].filter((r) => r.seq > since).length });
    } else if (m[2] === 'push') {
      if (req.method !== 'POST') return (send(res, 405, { error: 'POST only' }), true);
      send(res, 200, push(c, JSON.parse(await readBody(req))));
    } else if (m[2] === 'event') {
      if (req.method !== 'POST') return (send(res, 405, { error: 'POST only' }), true);
      const e = JSON.parse(await readBody(req));
      if (typeof e?.p_event !== 'string') return (send(res, 400, { error: 'p_event required' }), true);
      c.events.push({ ...e, at: new Date().toISOString() });
      send(res, 200, { ok: true });
    } else if (m[2] === 'events') {
      send(res, 200, c.events);
    } else {
      send(res, 200, { rows: [...c.rows.values()], seq: c.seq });
    }
  } catch (error) {
    send(res, 500, { error: String(error) });
  }
  return true;
}
