/**
 * Harness router for /admin/insights*: the same view models and client views as the Next pages
 * (app/[locale]/(admin)/admin/insights/**), computed in the browser from the demo company. Each page
 * group registers its routes in insights-routes-{a,b,c}.tsx; /admin/insights/__kit shows the UI kit.
 */
import type { ReactNode } from 'react';
import { Card, EmptyState } from '@/components/insights/ui';
import { demoDataset } from '@/lib/insights/demo';
import { parseQuery } from '@/lib/insights/query';
import type { Dataset, InsightsQuery, PeriodKey } from '@/lib/insights/types';
import { InsightsKit } from './insights-kit';
import { insightsCheck } from './insights-routes-check';
import { routesA } from './insights-routes-a';
import { routesB } from './insights-routes-b';
import { routesC } from './insights-routes-c';

export interface InsightsRoute {
  /** Matched against the path without a locale prefix or trailing slash, e.g. /admin/insights/money. */
  pattern: RegExp;
  defaultPeriod?: PeriodKey;
  render(ctx: { ds: Dataset; q: InsightsQuery; match: RegExpMatchArray; url: URL }): ReactNode;
}

/** Stand-in for the server actions (flag reviews, settings) in the harness: always succeeds. */
export async function fakeAction(): Promise<{ ok: true; data: undefined }> {
  return { ok: true, data: undefined };
}

export function renderInsightsRoute(url: URL): ReactNode {
  const path = url.pathname.replace(/^\/[a-z]{2}(?=\/admin\/)/, '').replace(/\/$/, '');
  if (path === '/admin/insights/__kit') return <InsightsKit url={url} />;
  for (const route of [...routesA, ...routesB, ...routesC]) {
    const match = path.match(route.pattern);
    if (!match) continue;
    const ds = demoDataset({ companyId: url.searchParams.get('company') });
    // Test hook (tests/e2e/tally/insights*.spec.ts): engine numbers + demo facts, computed on demand.
    (globalThis as { __insightsCheck?: () => unknown }).__insightsCheck = () => insightsCheck(ds);
    const q = parseQuery(url.searchParams, ds.today, {
      fyStart: ds.books.data.fyStart,
      defaultPeriod: route.defaultPeriod,
    });
    return route.render({ ds, q, match, url });
  }
  return (
    <Card>
      <EmptyState
        title="Page not built yet"
        description={`${path} has no view in the harness yet. The component kit shows every building block.`}
        action={{ label: 'Open the component kit', href: '/admin/insights/__kit' }}
      />
    </Card>
  );
}
