/**
 * proxy.ts gate for /admin/* (owner's rule 2026-12-19): admins only, /admin/tally included
 * (TALLY_PUBLIC = false). A signed-in admin's Supabase session is still refreshed and its
 * cookies written by the proxy (the page's Server Component cannot write refreshed cookies).
 */
import { NextRequest, NextResponse } from 'next/server';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ user: null as { id: string } | null, role: 'customer', getUserCalls: 0 }));

vi.mock('@supabase/ssr', () => ({
  createServerClient: (
    _url: string,
    _key: string,
    opts: { cookies: { setAll(c: { name: string; value: string; options?: object }[]): void } },
  ) => ({
    auth: {
      async getUser() {
        state.getUserCalls++;
        // What auth-js does when the access token expired: refresh and write the new tokens.
        if (state.user)
          opts.cookies.setAll([{ name: 'sb-test-auth-token', value: 'refreshed', options: { path: '/' } }]);
        return { data: { user: state.user } };
      },
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { role: state.role } }) }) }),
    }),
  }),
}));
vi.mock('next-intl/middleware', () => ({ default: () => () => NextResponse.next() }));

let proxy: (request: NextRequest) => Promise<Response>;

beforeAll(async () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');
  vi.stubGlobal(
    'fetch',
    async () => new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } }),
  );
  ({ proxy } = await import('@/proxy'));
});
afterAll(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
beforeEach(() => {
  state.user = null;
  state.role = 'customer';
  state.getUserCalls = 0;
});

describe('proxy: /admin/* is for admins only (Tally included)', () => {
  it('sends anonymous visitors to /login, also from /admin/tally', async () => {
    for (const url of [
      'http://localhost/admin/tally',
      'http://localhost/hi/admin/tally',
      'http://localhost/admin/orders',
    ]) {
      const res = await proxy(new NextRequest(url));
      expect(res.headers.get('location'), url).toContain('/login');
    }
  });

  it('turns away signed-in customers and staff', async () => {
    state.user = { id: 'u1' };
    for (const role of ['customer', 'b2b', 'staff']) {
      state.role = role;
      for (const path of ['/admin', '/admin/orders', '/admin/tally', '/admin/insights']) {
        const res = await proxy(new NextRequest(`http://localhost${path}`));
        expect(res.headers.get('location'), `${role} ${path}`).toContain('denied=admin');
      }
    }
  });

  it('lets an admin in and refreshes the session cookies', async () => {
    state.user = { id: 'u1' };
    state.role = 'admin';
    for (const path of ['/admin/tally', '/admin/orders']) {
      const res = await proxy(new NextRequest(`http://localhost${path}`));
      expect(res.headers.get('location'), path).toBeNull();
      expect(res.headers.get('set-cookie') ?? '').toContain('sb-test-auth-token=refreshed');
    }
  });
});
