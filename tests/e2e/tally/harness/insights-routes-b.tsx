/**
 * Harness routes of insights page group B: sales (+ customer statement), purchases, the universal record
 * detail, search and help (see insights-routes.tsx).
 */
import { HelpView } from '@/components/insights/views/HelpView';
import { PurchasesView } from '@/components/insights/views/PurchasesView';
import { RecordView } from '@/components/insights/views/RecordView';
import { SalesView } from '@/components/insights/views/SalesView';
import { SearchView } from '@/components/insights/views/SearchView';
import { StatementView } from '@/components/insights/views/StatementView';
import { Unavailable } from '@/components/insights/views/Unavailable';
import { buildHelpVM } from '@/lib/insights/views/help';
import { buildPurchasesVM } from '@/lib/insights/views/purchases';
import { buildRecordVM } from '@/lib/insights/views/record';
import { buildSalesVM, buildStatementVM } from '@/lib/insights/views/sales';
import { buildSearchVM } from '@/lib/insights/views/search';
import type { InsightsRoute } from './insights-routes';

export const routesB: InsightsRoute[] = [
  {
    pattern: /^\/admin\/insights\/sales\/statement\/([^/]+)$/,
    render: ({ ds, q, match }) => {
      const vm = buildStatementVM(ds, q, decodeURIComponent(match[1]!));
      return vm ? <StatementView vm={vm} /> : <Unavailable message="No customer or supplier with this id." />;
    },
  },
  { pattern: /^\/admin\/insights\/sales$/, render: ({ ds, q }) => <SalesView vm={buildSalesVM(ds, q)} /> },
  {
    pattern: /^\/admin\/insights\/purchases$/,
    render: ({ ds, q }) => <PurchasesView vm={buildPurchasesVM(ds, q)} />,
  },
  {
    pattern: /^\/admin\/insights\/record\/([^/]+)$/,
    render: ({ ds, q, match }) => <RecordView vm={buildRecordVM(ds, q, decodeURIComponent(match[1]!))} />,
  },
  { pattern: /^\/admin\/insights\/search$/, render: ({ ds, q }) => <SearchView vm={buildSearchVM(ds, q)} /> },
  { pattern: /^\/admin\/insights\/help$/, render: ({ ds, q }) => <HelpView vm={buildHelpVM(ds, q)} /> },
];
