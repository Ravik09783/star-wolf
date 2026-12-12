/**
 * "Business at a glance" widget for the /admin dashboard: four numbers and the serious red flags, each
 * linking into /admin/insights. Light: no frame, no charts.
 */
import { cached, moneyTotal, receivables, totalsOf, figures } from '../analytics/core';
import { comparison, fyFlags, type ComparisonVM, plain } from '../analytics/trends';
import { countFlags } from '../flags';
import { day, inrShort } from '../format';
import { INSIGHTS_BASE, pageById, recordHref } from '../pages';
import { monthStart, previousPeriod } from '../periods';
import { hrefWith, parseQuery } from '../query';
import type { Dataset, InsightsQuery } from '../types';

export interface GlanceKpiVM {
  id: 'cash' | 'overdue' | 'sales' | 'profit';
  label: string;
  value: number;
  text: string;
  href: string;
  info: string;
  vsPrev: ComparisonVM | null;
}

export interface GlanceFlagVM {
  flagKey: string;
  title: string;
  sentence: string;
  href: string;
}

export interface GlanceVM {
  source: 'cloud' | 'demo';
  companyName: string;
  asOf: string;
  lastSavedAt: string | null;
  kpis: GlanceKpiVM[];
  /** Open serious red flags (this financial year). */
  critical: number;
  open: number;
  flags: GlanceFlagVM[];
  href: string;
  flagsHref: string;
  /** Every open flag (all severities). */
  allFlagsHref: string;
}

export function buildGlanceVM(ds: Dataset, q?: InsightsQuery): GlanceVM {
  const query = q ?? parseQuery({}, ds.today, { fyStart: ds.books.data.fyStart });
  return cached(ds, `glance|${JSON.stringify(query)}`, () => plain(build(ds, query)));
}

function build(ds: Dataset, q: InsightsQuery): GlanceVM {
  const today = ds.today;
  const from = monthStart(today);
  const month = { key: 'month' as const, from, to: today, label: '', phrase: 'this month' };
  const prev = previousPeriod(month, ds.books.data.fyStart);
  const fig = figures(ds, from, today);
  const figPrev = figures(ds, prev.from, prev.to);
  const cash = moneyTotal(ds, today);
  const recv = totalsOf(receivables(ds, today));
  const flags = fyFlags(ds);
  const counts = countFlags(flags);
  const keep = { period: 'month' };
  const path = (id: string) => pageById(id).href;
  const company: Record<string, string> = q.company ? { company: q.company } : {};

  return {
    source: ds.source,
    companyName: ds.companyName,
    asOf: today,
    lastSavedAt: ds.lastSavedAt,
    kpis: [
      {
        id: 'cash',
        label: 'Cash and bank',
        value: cash,
        text: inrShort(cash),
        href: hrefWith(path('money'), q, {}),
        info: `Cash in hand plus every bank account on ${day(today)}, from the ledgers in Tally.`,
        vsPrev: null,
      },
      {
        id: 'overdue',
        label: 'Overdue from customers',
        value: recv.overdue,
        text: inrShort(recv.overdue),
        href: hrefWith(path('sales'), q, { tab: 'late' }),
        info: `Customer bills past their due date, out of ${inrShort(recv.total)} customers owe you.`,
        vsPrev: null,
      },
      {
        id: 'sales',
        label: 'Sales this month',
        value: fig.sales,
        text: inrShort(fig.sales),
        href: hrefWith(path('sales'), q, { tab: 'invoices', ...keep }),
        info: 'Sales this month without GST, after returns (Tally’s Profit & Loss).',
        vsPrev: comparison(fig.sales, figPrev.sales, { phrase: prev.phrase, unit: 'money' }),
      },
      {
        id: 'profit',
        label: 'Profit this month',
        value: fig.netProfit,
        text: inrShort(fig.netProfit),
        href: hrefWith(path('profit'), q, keep),
        info: 'Net profit this month from Tally’s Profit & Loss.',
        vsPrev: comparison(fig.netProfit, figPrev.netProfit, { phrase: prev.phrase, unit: 'money' }),
      },
    ],
    critical: counts.bySeverity.critical,
    open: counts.open,
    flags: flags
      .filter((f) => f.status === 'open' && f.severity === 'critical')
      .slice(0, 3)
      .map((f) => ({
        flagKey: f.flagKey,
        title: f.title,
        sentence: f.sentence,
        href: f.recordIds[0]
          ? recordHref(f.recordIds[0], undefined, company)
          : hrefWith(path('flags'), q, { rule: f.ruleId }),
      })),
    href: hrefWith(INSIGHTS_BASE, q, {}),
    flagsHref: hrefWith(path('flags'), q, { severity: 'critical' }),
    allFlagsHref: hrefWith(path('flags'), q, {}),
  };
}
