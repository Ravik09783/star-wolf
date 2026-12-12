/**
 * Browser side of the harness's fake cloud (harness/fake-cloud.mjs): a TallyRemote that
 * talks to serve.mjs over fetch, so two browser contexts behave like two computers
 * sharing one cloud. Network failures (context.setOffline, page.route aborts) surface
 * exactly like Supabase's: the call throws.
 */
import type { PushResult, PushRow, TallyRemote } from '@/lib/tally/store/sync';
import type { RemoteRow } from '@/lib/tally/types';

export function fakeRemote(ns: string): TallyRemote {
  const base = `/__cloud/${encodeURIComponent(ns)}`;
  const call = async <T>(path: string, init?: RequestInit): Promise<T> => {
    const res = await fetch(base + path, { cache: 'no-store', ...init });
    if (!res.ok) throw new Error(`cloud answered ${res.status}`);
    return (await res.json()) as T;
  };
  return {
    pull: (since, limit) => call<RemoteRow[]>(`/pull?since=${since}&limit=${limit}`),
    count: async (since) => (await call<{ count: number }>(`/count?since=${since}`)).count,
    push: (rows: PushRow[]) =>
      call<PushResult>('/push', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(rows),
      }),
  };
}
