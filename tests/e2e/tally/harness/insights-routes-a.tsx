/** Harness routes for the home, money, profit, taxes and stock pages (VIEWS-A). Demo data, fake actions. */
import { HomeView } from '@/components/insights/views/HomeView';
import { MoneyView } from '@/components/insights/views/MoneyView';
import { ProfitView } from '@/components/insights/views/ProfitView';
import { StockView } from '@/components/insights/views/StockView';
import { TaxesView } from '@/components/insights/views/TaxesView';
import { buildHomeVM } from '@/lib/insights/views/home';
import { buildMoneyVM } from '@/lib/insights/views/money';
import { buildProfitVM } from '@/lib/insights/views/profit';
import { buildStockVM } from '@/lib/insights/views/stock';
import { buildTaxesVM } from '@/lib/insights/views/taxes';
import { fakeAction, type InsightsRoute } from './insights-routes';

export const routesA: InsightsRoute[] = [
  {
    pattern: /^\/admin\/insights\/?$/,
    defaultPeriod: 'month',
    render: ({ ds, q }) => (
      <HomeView vm={buildHomeVM(ds, q)} storageKey="insights.layout.harness" onSaveTargets={fakeAction} />
    ),
  },
  {
    pattern: /^\/admin\/insights\/money$/,
    defaultPeriod: 'month',
    render: ({ ds, q }) => <MoneyView vm={buildMoneyVM(ds, q)} />,
  },
  {
    pattern: /^\/admin\/insights\/profit$/,
    defaultPeriod: 'fy',
    render: ({ ds, q }) => <ProfitView vm={buildProfitVM(ds, q)} />,
  },
  {
    pattern: /^\/admin\/insights\/taxes$/,
    defaultPeriod: 'month',
    render: ({ ds, q }) => <TaxesView vm={buildTaxesVM(ds, q)} />,
  },
  {
    pattern: /^\/admin\/insights\/stock$/,
    defaultPeriod: 'month',
    render: ({ ds, q }) => <StockView vm={buildStockVM(ds, q)} />,
  },
];
