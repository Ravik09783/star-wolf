/**
 * Offline app (PWA) of /admin/tally: names shared by the page side
 * (components/tally/pwa/TallyPwa.tsx), sign-out (lib/tally/signout.ts) and
 * app/[locale]/(tally)/admin/tally/ForgetCloudCopy.tsx.
 *
 * The service worker itself (public/tally-sw.js) is plain JS without imports and repeats
 * TALLY_CACHE_PREFIX: keep the two in step.
 */
import { TALLY_PATH } from './access';

export const TALLY_SW_URL = '/tally-sw.js';

/** Every Cache Storage name the worker uses starts with this (tally-pages-v1, tally-static-v1, …). */
export const TALLY_CACHE_PREFIX = 'tally-';

/**
 * localStorage marker "this browser holds the cloud books of {id, name}", written by
 * components/tally/shell/CloudSync.tsx (CLOUD_USER_KEY there; same value).
 */
export const TALLY_CLOUD_USER_KEY = 'tally-cloud-user';

/** Service-worker scope of the page at `pathname`: `/admin/tally`, `/hi/admin/tally`, … */
export function tallyScope(pathname: string): string {
  const at = pathname.indexOf(TALLY_PATH);
  return at < 0 ? TALLY_PATH : pathname.slice(0, at + TALLY_PATH.length);
}

/** Delete every `tally-*` Cache Storage entry (cached pages hold the user's name and id). Never throws. */
export async function forgetTallyCaches(): Promise<void> {
  try {
    if (typeof caches === 'undefined') return;
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith(TALLY_CACHE_PREFIX)).map((n) => caches.delete(n)));
  } catch {
    // Cache Storage unavailable (private mode, insecure origin): nothing was cached.
  }
}
