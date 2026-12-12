/**
 * The page frame every insights page shares (side rail, header with search / company / period pickers,
 * breadcrumbs, "last updated", notices). Built by every page's loader; rendered by
 * components/insights/ui/Shell. Plain JSON (crosses the server → client boundary).
 */
import type { ISODate } from '@/lib/tally/types';
import { countFlags, runFlags } from './flags';
import { dateTime, relative } from './format';
import { INSIGHTS_PAGES, pageById } from './pages';
import { fyStartOf, PERIOD_KEYS, PERIOD_LABELS } from './periods';
import { hrefWith, sharedParams } from './query';
import type { Dataset, InsightsQuery, Period, PeriodKey } from './types';

export interface Crumb {
  label: string;
  href?: string;
}

export interface Notice {
  tone: 'info' | 'warning';
  text: string;
}

export interface NavItemVM {
  id: string;
  href: string;
  question: string;
  title: string;
  description: string;
  icon: string;
  badge: number | null;
  badgeTone: 'critical' | 'warning' | null;
  active: boolean;
}

export interface FrameVM {
  pageId: string;
  title: string;
  question: string;
  /**
   * The page body carries the main heading (h1) itself — the record detail card — so the Shell shows only
   * the breadcrumbs above it (no repeated title).
   */
  headingInBody?: boolean;
  breadcrumbs: Crumb[];
  nav: NavItemVM[];
  companies: { id: string; name: string; href: string }[];
  companyId: string;
  companyName: string;
  period: Period;
  periods: { key: PeriodKey; label: string; href: string; active: boolean }[];
  /** Hidden inputs for GET forms (pickers, search) so they keep the rest of the view. */
  keep: Record<string, string>;
  path: string;
  source: 'cloud' | 'demo';
  now: string;
  lastSavedAt: string | null;
  /** "Last saved in Tally 5 min ago (12 Dec 2026, 11:42 am)" */
  lastSavedText: string;
  searchQuery: string;
  searchHref: string;
  flagCounts: { open: number; critical: number; warning: number; info: number };
  notices: Notice[];
  /** First day of the current financial year (custom period picker bounds). */
  fyStart: ISODate;
  today: ISODate;
}

/** Hours after which the cloud copy counts as stale (Tally used in local mode, or nobody saved). */
export const STALE_HOURS = 24;

export function buildFrame(
  ds: Dataset,
  q: InsightsQuery,
  pageId: string,
  opts: {
    breadcrumbs?: Crumb[];
    title?: string;
    /** Line under the title (default: the page's question; '' for none). */
    question?: string;
    headingInBody?: boolean;
    path?: string;
    defaultPeriod?: PeriodKey;
  } = {},
): FrameVM {
  const page = pageById(pageId);
  const fyFrom = fyStartOf(ds.today, ds.books.data.fyStart);
  const flags = runFlags(ds, fyFrom, ds.today);
  const counts = countFlags(flags);
  const path = opts.path ?? page.href;
  const keep: Record<string, string> = {};
  for (const [k, v] of sharedParams(q, opts.defaultPeriod)) keep[k] = v;

  const notices: Notice[] = [];
  if (ds.source === 'demo') {
    notices.push({
      tone: 'info',
      text: 'Demo data: a sample garment company, so you can see how these pages work. Your real books appear here once your accountant saves them in Tally while signed in.',
    });
  }
  const staleMs = ds.lastSavedAt ? Date.parse(ds.now) - Date.parse(ds.lastSavedAt) : Infinity;
  if (ds.source === 'cloud' && staleMs > STALE_HOURS * 3600_000) {
    notices.push({
      tone: 'warning',
      text: ds.lastSavedAt
        ? `Nothing has been saved to the cloud since ${dateTime(ds.lastSavedAt)} (${relative(ds.lastSavedAt, ds.now)}). If your accountant is working in Tally without signing in (local mode), those entries stay on that computer and do not appear here.`
        : 'Nothing has been saved to the cloud yet.',
    });
  }
  if (ds.lockedRows > 0) {
    notices.push({
      tone: 'warning',
      text: `${ds.lockedRows} records of this company are locked with a TallyVault password, so they cannot be read here.`,
    });
  }
  if (ds.historyFrom === null && ds.source === 'cloud' && ds.history.length === 0) {
    notices.push({
      tone: 'info',
      text: 'The change history starts when the history feature was switched on; entries made before that show only their latest version.',
    });
  }

  const shared = sharedParams(q, opts.defaultPeriod);
  const withShared = (href: string) => {
    const qs = shared.toString();
    return qs ? `${href}${href.includes('?') ? '&' : '?'}${qs}` : href;
  };

  return {
    pageId: page.id,
    title: opts.title ?? page.title,
    question: opts.question ?? (page.nav ? page.question : ''),
    headingInBody: opts.headingInBody ?? false,
    breadcrumbs: [
      { label: 'Insights', href: withShared(INSIGHTS_PAGES[0]!.href) },
      // Pages outside the side rail (record detail) have no list page of their own to link back to.
      ...(page.id === 'home' || !page.nav ? [] : [{ label: page.title, href: withShared(page.href) }]),
      ...(opts.breadcrumbs ?? []),
    ],
    nav: INSIGHTS_PAGES.filter((p) => p.nav).map((p) => ({
      id: p.id,
      href: withShared(p.href),
      question: p.question,
      title: p.title,
      description: p.description,
      icon: p.icon,
      badge: p.badge === 'flags' && counts.open ? counts.open : null,
      badgeTone:
        p.badge === 'flags' && counts.open ? (counts.bySeverity.critical ? 'critical' : 'warning') : null,
      active: p.id === page.id,
    })),
    companies: ds.companies.map((c) => ({
      id: c.id,
      name: c.name,
      href: hrefWith(path, { ...q, company: c.id }, {}),
    })),
    companyId: ds.companyId,
    companyName: ds.companyName,
    period: q.period,
    periods: PERIOD_KEYS.filter((k) => k !== 'custom').map((k) => {
      const p = sharedParams(q, opts.defaultPeriod);
      p.delete('from');
      p.delete('to');
      if (k === (opts.defaultPeriod ?? 'month')) p.delete('period');
      else p.set('period', k);
      for (const [key, v] of Object.entries(q.params)) p.set(key, v);
      if (q.tab) p.set('tab', q.tab);
      const qs = p.toString();
      return {
        key: k,
        label: PERIOD_LABELS[k],
        href: qs ? `${path}?${qs}` : path,
        active: q.period.key === k,
      };
    }),
    keep,
    path,
    source: ds.source,
    now: ds.now,
    lastSavedAt: ds.lastSavedAt,
    lastSavedText: ds.lastSavedAt
      ? `Last saved in Tally ${relative(ds.lastSavedAt, ds.now)} (${dateTime(ds.lastSavedAt)})`
      : 'Nothing saved in Tally yet',
    searchQuery: pageId === 'search' ? q.q : '',
    searchHref: withShared(pageById('search').href),
    flagCounts: {
      open: counts.open,
      critical: counts.bySeverity.critical,
      warning: counts.bySeverity.warning,
      info: counts.bySeverity.info,
    },
    notices,
    fyStart: fyFrom,
    today: ds.today,
  };
}
