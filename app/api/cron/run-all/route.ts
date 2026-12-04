import { rejectIfNotCron } from '@/lib/security/cron';
import { GET as publishScheduled } from '../../preview/publish-scheduled/route';
import { GET as abandonedCarts } from '../abandoned-carts/route';
import { GET as dailySummary } from '../daily-summary/route';
import { GET as overdueReminders } from '../overdue-reminders/route';
import { GET as reconcilePayments } from '../reconcile-payments/route';

/**
 * GET /api/cron/run-all — the ONE cron registered in vercel.json (Vercel Hobby plan:
 * one job, at most once a day). Runs every scheduled job in parallel; one failing job
 * does not stop the others. Each job still checks `Authorization: Bearer $CRON_SECRET`
 * itself, so the incoming headers are passed through. The individual routes stay
 * callable on their own (manual runs, or an external scheduler on a paid plan).
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const JOBS: ReadonlyArray<readonly [name: string, run: (request: Request) => Promise<Response>]> = [
  ['reconcile-payments', reconcilePayments],
  ['abandoned-carts', abandonedCarts],
  ['daily-summary', dailySummary],
  ['overdue-reminders', overdueReminders],
  ['publish-scheduled', publishScheduled],
];

export async function GET(request: Request): Promise<Response> {
  const denied = rejectIfNotCron(request);
  if (denied) return denied;

  const results = await Promise.all(
    JOBS.map(async ([job, run]) => {
      const startedAt = Date.now();
      try {
        const response = await run(new Request(request.url, { headers: request.headers }));
        const body: unknown = await response.json().catch(() => null);
        return { job, status: response.status, ms: Date.now() - startedAt, body };
      } catch (error) {
        console.error(`[cron] ${job} failed`, error);
        const message = error instanceof Error ? error.message : String(error);
        return { job, status: 500, ms: Date.now() - startedAt, error: message };
      }
    }),
  );

  const ok = results.every((result) => result.status < 400);
  return Response.json({ ok, results }, { status: ok ? 200 : 500, headers: { 'Cache-Control': 'no-store' } });
}
