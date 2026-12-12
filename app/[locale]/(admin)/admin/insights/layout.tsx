import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: { default: 'Business insights', template: '%s · Insights' } };

// Always fresh: the owner must see what the accountant saved a few seconds ago.
export const dynamic = 'force-dynamic';

/**
 * Owner view of the Tally books (/admin/insights). Every page checks `requirePermission('insights')`
 * itself (lib/insights/server/page.ts); this layout only scopes the styles.
 */
export default function InsightsLayout({ children }: { children: ReactNode }) {
  return <div className="insights-root">{children}</div>;
}
