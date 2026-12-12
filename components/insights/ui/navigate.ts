'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

declare global {
  // Set by the esbuild harness (no Next router there): navigation must load the page.
  var __insightsHardNav: boolean | undefined;
}

/** Go to an insights URL: Next router in the app, a full page load in the harness. */
export function useNavigate(): (href: string) => void {
  const router = useRouter();
  return useCallback(
    (href: string) => {
      if (globalThis.__insightsHardNav) window.location.assign(href);
      else router.push(href);
    },
    [router],
  );
}
