'use client';

import { useEffect } from 'react';
import { forgetTallyCaches, TALLY_CLOUD_USER_KEY } from '@/lib/tally/pwa';
import { dbName } from '@/lib/tally/store/idb';

/**
 * Rendered when a signed-in user does NOT get cloud mode (the Accounts permission was
 * removed): delete this browser's cached copy of the cloud books for that user
 * (`tally-books:<user id>`). It can no longer be synced and must not stay readable here.
 * Their local-mode books live in a different namespace and are kept.
 *
 * The offline copies of the page (`tally-*` caches, see public/tally-sw.js) and the
 * "cloud books on this browser" marker go too, but only while this browser still held the
 * cloud books (marker or database present). On later visits the page, now in local mode,
 * stays cached so it still opens offline.
 */
export function ForgetCloudCopy({ userId }: { userId: string }) {
  useEffect(() => {
    void forget(userId);
  }, [userId]);
  return null;
}

async function forget(userId: string): Promise<void> {
  const name = dbName(userId);
  let held = false;
  try {
    held = localStorage.getItem(TALLY_CLOUD_USER_KEY) !== null;
    localStorage.removeItem(TALLY_CLOUD_USER_KEY);
  } catch {
    // Storage blocked: no marker was written.
  }
  try {
    // Look before deleting; without indexedDB.databases() assume it was there.
    const list = indexedDB.databases ? await indexedDB.databases().catch(() => null) : null;
    if (!list || list.some((d) => d.name === name)) held = true;
    indexedDB.deleteDatabase(name);
  } catch {
    // IndexedDB unavailable (private mode): nothing is stored.
  }
  if (held) await forgetTallyCaches();
}
