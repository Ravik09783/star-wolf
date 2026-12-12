/**
 * The browser's cloud remote (lib/tally/store/remote-supabase.ts) with the real supabase-js
 * client and only the network faked: the exact PostgREST requests it sends for pull, count
 * (download progress) and the tally_push RPC, and how it reads the answers (bigint seq as
 * text, content-range counts, errors). The SQL behind them is covered by tally-sync.test.ts.
 */
import { createClient as createSupabase } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface Sent {
  method: string;
  url: URL;
  headers: Headers;
  body: string | null;
}

const sent: Sent[] = [];
let answer: (req: Sent) => Response = () => new Response('[]');

async function fakeFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const req = input instanceof Request ? input : new Request(input, init);
  const body = req.method === 'GET' || req.method === 'HEAD' ? null : await req.text();
  const s: Sent = { method: req.method, url: new URL(req.url), headers: req.headers, body };
  sent.push(s);
  return answer(s);
}

vi.mock('@/lib/supabase/client', () => ({
  createClient: () =>
    createSupabase('http://supabase.test', 'anon-key', {
      global: { fetch: fakeFetch },
      auth: { persistSession: false, autoRefreshToken: false },
    }),
}));

const { supabaseRemote } = await import('@/lib/tally/store/remote-supabase');

const json = (value: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(value), {
    status: 200,
    ...init,
    headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
  });

beforeEach(() => {
  sent.length = 0;
});

describe('supabaseRemote (PostgREST requests)', () => {
  it('pull: rows with seq > since, ascending, one page; bigint seq read as a number', async () => {
    answer = () =>
      json([
        {
          id: 'a',
          company_id: 'c',
          kind: 'ledger',
          data: { name: 'Cash' },
          deleted: false,
          seq: '6',
          updated_at: '2026-12-12T10:00:00Z',
        },
      ]);
    const rows = await supabaseRemote().pull(5, 1000);
    expect(rows).toEqual([
      expect.objectContaining({ id: 'a', kind: 'ledger', seq: 6, data: { name: 'Cash' } }),
    ]);
    const [req] = sent;
    expect(req!.method).toBe('GET');
    expect(req!.url.pathname).toBe('/rest/v1/tally_records');
    expect(req!.url.searchParams.get('select')).toBe('id,company_id,kind,data,deleted,seq,updated_at');
    expect(req!.url.searchParams.get('seq')).toBe('gt.5');
    expect(req!.url.searchParams.get('order')).toBe('seq.asc');
    expect(req!.url.searchParams.get('limit')).toBe('1000');
  });

  it('count: a HEAD request with count=exact, read from content-range; no rows are sent', async () => {
    answer = () => new Response(null, { status: 200, headers: { 'content-range': '*/1234' } });
    expect(await supabaseRemote().count!(40)).toBe(1234);
    const [req] = sent;
    expect(req!.method).toBe('HEAD');
    expect(req!.url.pathname).toBe('/rest/v1/tally_records');
    expect(req!.url.searchParams.get('seq')).toBe('gt.40');
    expect(req!.headers.get('prefer')).toContain('count=exact');
  });

  it('push: the tally_push RPC with p_rows; applied / conflict seqs read as numbers', async () => {
    answer = () =>
      json({
        applied: [{ id: 'a', seq: '11' }],
        conflicts: [
          {
            id: 'b',
            company_id: 'c',
            kind: 'ledger',
            data: {},
            deleted: false,
            seq: '9',
            updated_at: '',
          },
        ],
      });
    const rows = [
      { id: 'a', company_id: 'c', kind: 'ledger', data: { name: 'Bank' }, deleted: false, base_seq: 0 },
    ];
    const result = await supabaseRemote().push(rows);
    expect(result).toEqual({
      applied: [{ id: 'a', seq: 11 }],
      conflicts: [expect.objectContaining({ id: 'b', seq: 9 })],
      rejected: [],
    });
    const [req] = sent;
    expect(req!.method).toBe('POST');
    expect(req!.url.pathname).toBe('/rest/v1/rpc/tally_push');
    expect(JSON.parse(req!.body!)).toEqual({ p_rows: rows });
  });

  it('errors (no permission, server down) are thrown, so sync retries and keeps the rows unsaved', async () => {
    answer = () =>
      json({ message: 'permission denied for table tally_records', code: '42501' }, { status: 403 });
    await expect(supabaseRemote().pull(0, 1000)).rejects.toThrow('permission denied');
    await expect(supabaseRemote().count!(0)).rejects.toThrow();
    answer = () => json({ message: 'tally_push: accounts permission required' }, { status: 400 });
    await expect(supabaseRemote().push([])).rejects.toThrow('accounts permission required');
  });
});
