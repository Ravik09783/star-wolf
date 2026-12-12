/**
 * Browser side of the harness's fake cloud (harness/fake-cloud.mjs): a TallyRemote that
 * talks to serve.mjs over fetch, so two browser contexts behave like two computers
 * sharing one cloud. Network failures (context.setOffline, page.route aborts) surface
 * exactly like Supabase's: the call throws.
 *
 * fakeEventRpc() stands in for the `tally_log_event` RPC (lib/insights/events): the
 * activity events land in the same namespace (GET /__cloud/<ns>/events lists them).
 */
import type { LogTallyEventDeps } from '@/lib/insights/events';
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

/** `tally_log_event` against the fake cloud: POST /__cloud/<ns>/event, answers like Supabase's rpc(). */
export function fakeEventRpc(ns: string): NonNullable<LogTallyEventDeps['rpc']> {
  const url = `/__cloud/${encodeURIComponent(ns)}/event`;
  return async (args) => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(args),
      });
      return { error: res.ok ? null : { message: `cloud answered ${res.status}` } };
    } catch (error) {
      return { error: { message: error instanceof Error ? error.message : String(error) } };
    }
  };
}
