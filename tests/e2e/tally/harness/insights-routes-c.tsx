/** Harness routes of insights page group C: activity and red flags (see insights-routes.tsx). */
import { ActivityView } from '@/components/insights/views/ActivityView';
import { FlagsView } from '@/components/insights/views/FlagsView';
import { buildActivityVM } from '@/lib/insights/views/activity';
import { buildFlagsVM } from '@/lib/insights/views/flags';
import type { InsightsRoute } from './insights-routes';

export const routesC: InsightsRoute[] = [
  {
    pattern: /^\/admin\/insights\/activity$/,
    defaultPeriod: 'week',
    render: ({ ds, q }) => <ActivityView vm={buildActivityVM(ds, q)} />,
  },
  {
    pattern: /^\/admin\/insights\/flags$/,
    defaultPeriod: 'fy',
    // The harness has no database: reviews "save" and show optimistically, then vanish on reload.
    render: ({ ds, q }) => (
      <FlagsView
        vm={buildFlagsVM(ds, q)}
        saveReview={async () => ({ ok: true })}
        clearReview={async () => ({ ok: true })}
      />
    ),
  },
];
