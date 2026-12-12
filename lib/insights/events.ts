/**
 * Tally events that are not record changes (opened Tally, printed, exported, backup,
 * sync conflict resolved, device heartbeat …), saved to `public.tally_events` through the
 * `tally_log_event(p_company, p_event, p_detail)` RPC (migration 0013). The owner sees them
 * on /admin/insights (Activity, People). Browser-safe; never throws.
 *
 * No-op in local mode (nothing reaches the cloud) and when Supabase is not configured.
 */
import { isSupabaseConfigured } from '@/lib/env';

export type TallyEventName =
  | 'open'
  | 'signout'
  | 'company.load'
  | 'company.select'
  | 'company.shut'
  | 'print'
  | 'pdf'
  | 'export'
  | 'share.email'
  | 'share.whatsapp'
  | 'import.excel'
  | 'import.xml'
  | 'backup'
  | 'restore'
  | 'repair'
  | 'split'
  | 'sync.conflict'
  | 'security.change'
  | 'heartbeat'
  | 'insights_view'
  | (string & {});

export interface LogTallyEventOptions {
  mode: 'cloud' | 'local';
  companyId: string | null;
  event: TallyEventName;
  detail?: Record<string, unknown>;
}

type Rpc = (args: {
  p_company: string | null;
  p_event: string;
  p_detail: Record<string, unknown>;
}) => PromiseLike<{ error: { message: string } | null }>;

/** Test seams: `configured` overrides isSupabaseConfigured, `rpc` replaces the Supabase call. */
export interface LogTallyEventDeps {
  configured?: boolean;
  rpc?: Rpc;
}

export const EVENT_NAME_RE = /^[a-z][a-z0-9_.:-]{0,63}$/;
export const MAX_DETAIL_KEYS = 30;
export const MAX_DETAIL_STRING = 500;

/**
 * Keep an event's detail small (the server caps it at 8 KB): at most 30 keys, strings cut
 * to 500 characters, nested values kept only when their JSON is short, functions and
 * undefined dropped.
 */
export function trimEventDetail(detail: Record<string, unknown> | null | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!detail || typeof detail !== 'object') return out;
  let keys = 0;
  for (const [key, value] of Object.entries(detail)) {
    if (keys >= MAX_DETAIL_KEYS) break;
    if (value === undefined || typeof value === 'function' || typeof value === 'symbol') continue;
    const k = key.slice(0, 64);
    if (typeof value === 'string') out[k] = value.slice(0, MAX_DETAIL_STRING);
    else if (typeof value === 'number') out[k] = Number.isFinite(value) ? value : null;
    else if (typeof value === 'boolean' || value === null) out[k] = value;
    else if (typeof value === 'bigint') out[k] = value.toString();
    else {
      let json: string | undefined;
      try {
        json = JSON.stringify(value);
      } catch {
        json = undefined;
      }
      if (json === undefined) continue;
      out[k] = json.length <= MAX_DETAIL_STRING ? JSON.parse(json) : json.slice(0, MAX_DETAIL_STRING);
    }
    keys++;
  }
  return out;
}

let warned = false;

export async function logTallyEvent(opts: LogTallyEventOptions, deps: LogTallyEventDeps = {}): Promise<void> {
  const configured = deps.configured ?? isSupabaseConfigured;
  if (!configured || opts.mode !== 'cloud') return;
  if (!EVENT_NAME_RE.test(opts.event)) return;
  try {
    const rpc: Rpc =
      deps.rpc ??
      (async (args) => {
        // Loaded on first use: keeps the Supabase browser client out of local mode and tests.
        const { createClient } = await import('@/lib/supabase/client');
        return createClient().rpc('tally_log_event', {
          p_company: args.p_company as string,
          p_event: args.p_event,
          p_detail: args.p_detail as never,
        });
      });
    const { error } = await rpc({
      p_company: opts.companyId,
      p_event: opts.event,
      p_detail: trimEventDetail(opts.detail),
    });
    if (error) throw new Error(error.message);
  } catch (error) {
    if (!warned) {
      warned = true;
      console.warn('[tally] could not log event', opts.event, error instanceof Error ? error.message : error);
    }
  }
}
