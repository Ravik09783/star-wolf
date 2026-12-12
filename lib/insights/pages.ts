/**
 * Page / nav registry of /admin/insights. The insights side rail, the home tiles and the breadcrumbs all
 * read this list, phrased as the owner's own questions. To add a page: add an entry here, create
 * app/[locale]/(admin)/admin/insights/<slug>/page.tsx (copy an existing one), and document it in
 * docs/modules/insights.md.
 */

export type InsightsIcon =
  | 'home'
  | 'wallet'
  | 'hand-coins'
  | 'receipt'
  | 'arrow-out'
  | 'trend'
  | 'history'
  | 'flag'
  | 'landmark'
  | 'boxes'
  | 'search'
  | 'shopping'
  | 'truck'
  | 'help'
  | 'users'
  | 'settings';

export interface InsightsPage {
  id: string;
  /** Route under /admin (no locale prefix; the admin is English-only). */
  href: string;
  /** Short title (breadcrumbs, page heading). */
  title: string;
  /** The owner's question (side rail, home tile). */
  question: string;
  /** One line under the question. */
  description: string;
  icon: InsightsIcon;
  /** Side-rail badge source. */
  badge?: 'flags';
  /** Shown in the side rail. */
  nav: boolean;
  /** Section of the product scope (docs/modules/insights.md); 'basic' pages are extended by follow-ups. */
  section: string;
}

export const INSIGHTS_BASE = '/admin/insights';

export const INSIGHTS_PAGES: readonly InsightsPage[] = [
  {
    id: 'home',
    href: INSIGHTS_BASE,
    title: 'Dashboard',
    question: 'How is my business doing?',
    description: 'Today at a glance: money, sales, profit, dues and warnings.',
    icon: 'home',
    nav: true,
    section: 'A',
  },
  {
    id: 'money',
    href: `${INSIGHTS_BASE}/money`,
    title: 'Money',
    question: 'How much money do I have?',
    description: 'Cash and bank now, money in and out, what is coming next.',
    icon: 'wallet',
    nav: true,
    section: 'B',
  },
  {
    id: 'sales',
    href: `${INSIGHTS_BASE}/sales`,
    title: 'Sales and bills',
    question: 'What did I sell, and who owes me money?',
    description: 'Every bill, who has paid, who is late, returns and discounts.',
    icon: 'receipt',
    nav: true,
    section: 'C',
  },
  {
    id: 'purchases',
    href: `${INSIGHTS_BASE}/purchases`,
    title: 'Purchases and bills to pay',
    question: 'Whom do I have to pay?',
    description: 'Supplier bills, what is due and when, expenses by head.',
    icon: 'truck',
    nav: true,
    section: 'D (basic)',
  },
  {
    id: 'profit',
    href: `${INSIGHTS_BASE}/profit`,
    title: 'Profit',
    question: 'Am I making a profit?',
    description: 'What you sold, what it cost, what you spent, what is left.',
    icon: 'trend',
    nav: true,
    section: 'K (basic)',
  },
  {
    id: 'activity',
    href: `${INSIGHTS_BASE}/activity`,
    title: 'Activity',
    question: 'What did my accountant do?',
    description: 'Every entry made, changed or deleted — who, when, before and after.',
    icon: 'history',
    nav: true,
    section: 'H',
  },
  {
    id: 'flags',
    href: `${INSIGHTS_BASE}/flags`,
    title: 'Red flags',
    question: 'Anything suspicious?',
    description: 'Entries that need a second look, with why they matter.',
    icon: 'flag',
    badge: 'flags',
    nav: true,
    section: 'I',
  },
  {
    id: 'taxes',
    href: `${INSIGHTS_BASE}/taxes`,
    title: 'Taxes',
    question: 'What tax do I have to pay, and by when?',
    description: 'GST and TDS due, with the last dates.',
    icon: 'landmark',
    nav: true,
    section: 'G (basic)',
  },
  {
    id: 'stock',
    href: `${INSIGHTS_BASE}/stock`,
    title: 'Stock',
    question: "What's in stock?",
    description: 'Quantity and value of every item, low and negative stock.',
    icon: 'boxes',
    nav: true,
    section: 'E (basic)',
  },
  {
    id: 'search',
    href: `${INSIGHTS_BASE}/search`,
    title: 'Search',
    question: 'Find anything',
    description: 'A bill number, party, amount, item or note.',
    icon: 'search',
    nav: true,
    section: 'L (basic)',
  },
  {
    id: 'help',
    href: `${INSIGHTS_BASE}/help`,
    title: 'Help',
    question: 'What do these words mean?',
    description: 'Accounting words explained in one line each.',
    icon: 'help',
    nav: true,
    section: '—',
  },
  {
    id: 'record',
    href: `${INSIGHTS_BASE}/record`,
    title: 'Details',
    question: 'Details',
    description: 'One bill, payment, party or item with its history.',
    icon: 'receipt',
    nav: false,
    section: 'C/H',
  },
];

export function pageById(id: string): InsightsPage {
  return INSIGHTS_PAGES.find((p) => p.id === id) ?? INSIGHTS_PAGES[0]!;
}

/** Link to a record's universal detail page. */
export function recordHref(
  id: string,
  tab?: string,
  keep?: URLSearchParams | Record<string, string>,
): string {
  const p = new URLSearchParams(keep instanceof URLSearchParams ? keep : (keep ?? {}));
  if (tab) p.set('tab', tab);
  else p.delete('tab');
  p.delete('page');
  const qs = p.toString();
  return `${INSIGHTS_BASE}/record/${id}${qs ? `?${qs}` : ''}`;
}
