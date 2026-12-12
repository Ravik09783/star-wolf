/**
 * /admin/insights/__kit — every insights UI component with realistic sample data (harness only).
 * Screenshot it at 1366×768, 1920×1080 and 390×844 after a design-system change.
 */
import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { FrameVM, NavItemVM } from '@/lib/insights/frame';
import { INSIGHTS_PAGES } from '@/lib/insights/pages';
import {
  ActionChip,
  AgeingBars,
  Avatar,
  BarsChart,
  Breadcrumbs,
  Card,
  DataList,
  DiffView,
  EmptyState,
  FilterChips,
  FlagItem,
  FlagList,
  Heatmap,
  InfoTip,
  KpiTile,
  Money,
  Notice,
  ProgressBar,
  RankedBars,
  RecordDetail,
  Sentence,
  SeverityChip,
  Shell,
  SkeletonCard,
  SkeletonRows,
  Sparkline,
  StatTile,
  Tabs,
  Timeline,
  TrendChart,
  When,
  WidgetBoard,
  type AgeingRow,
  type ChartPoint,
  type DataColumn,
  type DiffData,
  type FlagItemData,
  type HeatCell,
  type RankedItem,
  type ReviewHandler,
  type TimelineItem,
  type WidgetDef,
} from '@/components/insights/ui';

const KIT = '/admin/insights/__kit';
const NOW = '2026-12-12T06:12:00.000Z'; // 11:42 am in India
const TODAY = '2026-12-12';

/** Deterministic pseudo-random numbers, so every screenshot is the same. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const addDays = (iso: string, n: number) =>
  new Date(Date.parse(iso) + n * 86400000).toISOString().slice(0, 10);

const PARTIES = [
  'Mehta Textiles',
  'Sharma Fabrics & Co.',
  'Kapoor Retail Pvt Ltd',
  'Gupta Knitwear',
  'Singh Apparel House',
  'Bansal Traders',
  'Agarwal Garments',
  'Rathore Fashion Hub',
  'Jain Cloth Emporium',
  'Verma Uniforms',
  'Patel Exports',
  'Khanna Boutique',
];
const partyHref = (name: string) =>
  `/admin/insights/parties/${encodeURIComponent(name.toLowerCase().replace(/[^a-z]+/g, '-'))}`;

// ── Frame ──────────────────────────────────────────────────────────────────────────────────────────
const nav: NavItemVM[] = INSIGHTS_PAGES.filter((p) => p.nav).map((p) => ({
  id: p.id,
  href: p.href,
  question: p.question,
  title: p.title,
  description: p.description,
  icon: p.icon,
  badge: p.badge === 'flags' ? 7 : null,
  badgeTone: p.badge === 'flags' ? 'critical' : null,
  active: p.id === 'home',
}));

const PERIODS: [FrameVM['period']['key'], string][] = [
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['week', 'This week'],
  ['month', 'This month'],
  ['lastmonth', 'Last month'],
  ['quarter', 'This quarter'],
  ['fy', 'This financial year'],
  ['lastfy', 'Last financial year'],
];

function frameFor(url: URL): FrameVM {
  const company = url.searchParams.get('company') ?? 'sw';
  const period = (url.searchParams.get('period') ?? 'month') as FrameVM['period']['key'];
  const keep = { company, period };
  const withParams = (p: Record<string, string>) => `${KIT}?${new URLSearchParams({ ...keep, ...p })}`;
  const companies = [
    { id: 'sw', name: 'Star Wolf Garments', href: withParams({ company: 'sw' }) },
    { id: 'swx', name: 'Star Wolf Exports', href: withParams({ company: 'swx' }) },
  ];
  const active = PERIODS.find(([k]) => k === period) ?? PERIODS[3]!;
  return {
    pageId: 'home',
    title: 'Component kit',
    question: 'What does every insights building block look like?',
    breadcrumbs: [{ label: 'Insights', href: '/admin/insights' }, { label: 'Component kit' }],
    nav,
    companies,
    companyId: company,
    companyName: companies.find((c) => c.id === company)?.name ?? 'Star Wolf Garments',
    period: {
      key: active[0],
      from: '2026-12-01',
      to: TODAY,
      label: `${active[1]} (1–12 Dec 2026)`,
      phrase: active[1].toLowerCase(),
    },
    periods: PERIODS.map(([key, label]) => ({
      key,
      label,
      href: withParams({ period: key }),
      active: key === active[0],
    })),
    keep,
    path: KIT,
    source: 'demo',
    now: NOW,
    lastSavedAt: '2026-12-12T06:07:00.000Z',
    lastSavedText: 'Last saved in Tally 5 min ago (12 Dec 2026, 11:37 am)',
    searchQuery: url.searchParams.get('q') ?? '',
    searchHref: '/admin/insights/search',
    flagCounts: { open: 7, critical: 2, warning: 4, info: 1 },
    notices: [
      {
        tone: 'info',
        text: 'Demo data: a sample garment company, so you can see how these pages work. Your real books appear here once your accountant saves them in Tally while signed in.',
      },
    ],
    fyStart: '2026-04-01',
    today: TODAY,
  };
}

// ── Chart data ─────────────────────────────────────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function monthPoints(
  year: number,
  from: number,
  count: number,
  seed: number,
  forecastFrom = Infinity,
): ChartPoint[] {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => {
    const m = (from + i) % 12;
    const y = year + Math.floor((from + i) / 12);
    const x = `${y}-${String(m + 1).padStart(2, '0')}`;
    const season = 1 + 0.35 * Math.sin(((m - 7) / 12) * Math.PI * 2);
    const sales = Math.round((1_450_000 + r() * 420_000) * season);
    return {
      x,
      label: `${MONTHS[m]} ${String(y).slice(2)}`,
      values: { sales, received: Math.round(sales * (0.78 + r() * 0.18)) },
      href: `/admin/insights/sales?period=custom&from=${x}-01&to=${x}-28`,
      forecast: i >= forecastFrom,
    };
  });
}
const trendPoints = monthPoints(2026, 0, 15, 7, 12);
const trendLastYear = monthPoints(2025, 0, 15, 3).map((p) => ({
  ...p,
  values: {
    sales: Math.round((p.values.sales ?? 0) * 0.86),
    received: Math.round((p.values.received ?? 0) * 0.84),
  },
}));

const EXPENSE_SERIES = [
  { key: 'fabric', label: 'Fabric & trims', color: 1 },
  { key: 'wages', label: 'Wages', color: 2 },
  { key: 'rent', label: 'Rent & power', color: 3 },
  { key: 'transport', label: 'Transport', color: 4 },
];
function expensePoints(seed: number, scale = 1): ChartPoint[] {
  const r = rng(seed);
  return MONTHS.slice(6).map((m, i) => {
    const x = `2026-${String(i + 7).padStart(2, '0')}`;
    return {
      x,
      label: `${m} 26`,
      values: {
        fabric: Math.round((620_000 + r() * 240_000) * scale),
        wages: Math.round((410_000 + r() * 60_000) * scale),
        rent: Math.round((150_000 + r() * 30_000) * scale),
        transport: Math.round((60_000 + r() * 50_000) * scale),
      },
      href: `/admin/insights/expenses?period=custom&from=${x}-01&to=${x}-28`,
      hrefs: Object.fromEntries(
        EXPENSE_SERIES.map((s) => [
          s.key,
          `/admin/insights/expenses?head=${s.key}&period=custom&from=${x}-01&to=${x}-28`,
        ]),
      ),
    };
  });
}

const ranked: RankedItem[] = PARTIES.slice(0, 10).map((name, i) => ({
  key: name,
  label: name,
  value: Math.round(2_850_000 / (1 + i * 0.42) + (i % 3) * 21_000),
  href: partyHref(name),
  note: `${24 - i * 2} bills`,
}));

const ageingRows: AgeingRow[] = PARTIES.slice(0, 6).map((name, i) => {
  const r = rng(40 + i);
  const b: [number, number, number, number] = [
    Math.round(r() * 380_000),
    Math.round(r() * 240_000),
    Math.round(r() * 140_000 * (i % 2)),
    Math.round(r() * 210_000 * (i % 3 === 0 ? 1 : 0)),
  ];
  const href = `${partyHref(name)}?tab=bills`;
  return {
    key: name,
    label: name,
    buckets: b,
    href,
    bucketHrefs: [`${href}&age=0-30`, `${href}&age=31-60`, `${href}&age=61-90`, `${href}&age=90+`],
  };
});
const ageingTotal: AgeingRow = {
  key: 'total',
  label: 'Everyone',
  buckets: ageingRows.reduce<[number, number, number, number]>(
    (t, r) => [t[0] + r.buckets[0], t[1] + r.buckets[1], t[2] + r.buckets[2], t[3] + r.buckets[3]],
    [0, 0, 0, 0],
  ),
  href: '/admin/insights/receivables',
};

const heat: HeatCell[] = (() => {
  const r = rng(99);
  const cells: HeatCell[] = [];
  for (let d = 0; d < 7; d++)
    for (let h = 0; h < 24; h++) {
      const work = d < 5 ? h >= 9 && h <= 19 : d === 5 ? h >= 10 && h <= 14 : false;
      let v = work ? Math.round(4 + r() * 26 * (h === 13 ? 0.4 : 1)) : 0;
      if (d === 2 && h === 23) v = 9; // a late-night burst worth a look
      if (v) cells.push({ day: d, hour: h, value: v, href: `/admin/insights/activity?day=${d}&hour=${h}` });
    }
  return cells;
})();

// ── List data ──────────────────────────────────────────────────────────────────────────────────────
interface Bill {
  no: string;
  party: string;
  date: string;
  due: string;
  amount: number;
  balance: number;
}
const bills: Bill[] = (() => {
  const r = rng(5);
  return Array.from({ length: 137 }, (_, i) => {
    const date = addDays(TODAY, -Math.floor(r() * 150));
    const amount = Math.round((18_000 + r() * 260_000) / 10) * 10;
    const paid = r();
    return {
      no: `SW/26-27/${String(412 - i).padStart(4, '0')}`,
      party: PARTIES[Math.floor(r() * PARTIES.length)]!,
      date,
      due: addDays(date, 30),
      amount,
      balance: paid > 0.55 ? 0 : paid > 0.3 ? Math.round(amount * 0.4) : amount,
    };
  });
})();
const billState = (b: Bill) => (b.balance === 0 ? 'paid' : b.due < TODAY ? 'late' : 'due');
const billHref = (b: Bill) => `${KIT}?bill=${encodeURIComponent(b.no)}&tab=summary`;
const BILL_COLUMNS: DataColumn<Bill>[] = [
  {
    key: 'no',
    header: 'Bill',
    mobile: 'title',
    // DataList links the title cell to rowHref itself: plain text here.
    cell: (b) => b.no,
    sortValue: (b) => b.no,
  },
  {
    key: 'party',
    header: 'Customer',
    mobile: 'subtitle',
    cell: (b) => (
      <Link href={partyHref(b.party)} className="hover:underline">
        {b.party}
      </Link>
    ),
    sortValue: (b) => b.party,
  },
  {
    key: 'date',
    header: 'Date',
    cell: (b) => <When value={b.date} now={NOW} compact showTime={false} />,
    sortValue: (b) => b.date,
  },
  {
    key: 'due',
    header: 'Due',
    info: 'The day the customer should pay by: bill date plus their credit days.',
    cell: (b) => <When value={b.due} now={NOW} compact showTime={false} />,
    sortValue: (b) => b.due,
  },
  {
    key: 'amount',
    header: 'Bill amount',
    align: 'right',
    mobile: 'hidden',
    cell: (b) => <Money value={b.amount} />,
    sortValue: (b) => b.amount,
  },
  {
    key: 'balance',
    header: 'Still to get',
    align: 'right',
    mobile: 'value',
    info: 'Bill amount minus what the customer has paid against this bill.',
    cell: (b) =>
      b.balance ? <Money value={b.balance} tone="in" /> : <span className="text-muted-foreground">—</span>,
    sortValue: (b) => b.balance,
  },
  {
    key: 'state',
    header: 'Status',
    cell: (b) => {
      const s = billState(b);
      if (s !== 'late')
        return <span className="text-muted-foreground">{s === 'due' ? 'Not due yet' : 'Paid'}</span>;
      const days = Math.round((Date.parse(TODAY) - Date.parse(b.due)) / 86400000);
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap align-top font-medium text-amber-800">
          <TriangleAlert className="size-3.5" aria-hidden="true" />
          Late {days} days
        </span>
      );
    },
    sortValue: (b) => billState(b),
    exportValue: (b) => billState(b),
  },
];

// ── History / flags ────────────────────────────────────────────────────────────────────────────────
const diff: DiffData = {
  fields: [
    { label: 'Date', before: '10 Dec 2026', after: '10 Dec 2026' },
    { label: 'Customer', before: 'Mehta Textiles', after: 'Mehta Textiles' },
    { label: 'Narration', before: 'Kurta lot 14', after: 'Kurta lot 14 (rate revised)', important: false },
  ],
  items: [],
  lines: [
    { type: 'changed', name: 'Cotton kurta, M — rate', before: '₹420.00', after: '₹380.00' },
    { type: 'removed', name: 'Packing charges', before: '₹1,200.00' },
    { type: 'added', name: 'Discount 2%', after: '−₹1,824.00' },
  ],
  amountBefore: 92_400,
  amountAfter: 81_816,
};

const timeline: TimelineItem[] = [
  {
    id: 't1',
    person: { name: 'Ramesh Kumar', href: '/admin/insights/people/ramesh' },
    action: 'alter',
    title: 'Sales bill SW/26-27/0409',
    href: billHref(bills[3]!),
    at: '2026-12-12T05:31:00.000Z',
    sentence: 'Ramesh lowered the kurta rate and removed packing charges: the bill went down by ₹10,584.',
    diff,
  },
  {
    id: 't2',
    person: { name: 'Ramesh Kumar', href: '/admin/insights/people/ramesh' },
    action: 'print',
    title: 'Sales bill SW/26-27/0409',
    href: billHref(bills[3]!),
    at: '2026-12-12T05:33:00.000Z',
    sentence: 'Printed 2 copies.',
  },
  {
    id: 't3',
    person: { name: 'Priya Nair' },
    action: 'delete',
    title: 'Receipt 233',
    at: '2026-12-11T13:05:00.000Z',
    sentence: 'Priya deleted a receipt of ₹45,000 from Gupta Knitwear dated 2 Dec.',
    meta: 'Office PC · after 7 pm',
  },
  {
    id: 't4',
    person: { name: 'Priya Nair' },
    action: 'create',
    title: 'Payment 118',
    at: '2026-12-11T08:20:00.000Z',
    sentence: 'Paid ₹1,20,000 to Sharma Fabrics & Co. by bank transfer.',
  },
  {
    id: 't5',
    person: { name: 'Ramesh Kumar' },
    action: 'export',
    title: 'Ledger: Bansal Traders',
    at: '2026-12-08T10:00:00.000Z',
    sentence: 'Exported the ledger to Excel.',
  },
];

const flags: FlagItemData[] = [
  {
    flagKey: 'f1',
    ruleId: 'deleted-after-hours',
    title: 'Receipt deleted after office hours',
    why: 'A deleted receipt hides money that came in. Deleting after hours, when nobody is around to ask, deserves a quick check.',
    sentence: 'Priya deleted receipt 233 (₹45,000 from Gupta Knitwear) at 6:35 pm yesterday.',
    severity: 'critical',
    amount: 45_000,
    date: '2026-12-02',
    at: '2026-12-11T13:05:00.000Z',
    person: { name: 'Priya Nair' },
    status: 'open',
    fingerprint: 'fp1',
    href: '/admin/insights/history?record=receipt-233',
    links: [
      { label: 'Gupta Knitwear', href: partyHref('Gupta Knitwear') },
      { label: 'Bank book, 2 Dec', href: '/admin/insights/money?day=2026-12-02' },
    ],
    ruleHref: '/admin/insights/flags?rule=deleted-after-hours',
  },
  {
    flagKey: 'f2',
    ruleId: 'rate-cut',
    title: 'Selling rate cut after the bill was printed',
    why: 'Changing a printed bill means the customer may hold a copy with a different amount.',
    sentence:
      'Ramesh lowered the kurta rate on bill 0409 two minutes before printing it again: ₹10,584 less.',
    severity: 'warning',
    amount: 10_584,
    date: '2026-12-10',
    at: '2026-12-12T05:31:00.000Z',
    person: { name: 'Ramesh Kumar' },
    status: 'open',
    fingerprint: 'fp2',
    href: billHref(bills[3]!),
  },
  {
    flagKey: 'f3',
    ruleId: 'cash-limit',
    title: 'Cash payment above ₹10,000',
    why: 'Cash expenses above ₹10,000 in a day to one person are not allowed as a business expense under income tax.',
    sentence: 'Paid ₹14,500 cash to Rathore Fashion Hub on 5 Dec.',
    severity: 'info',
    amount: 14_500,
    date: '2026-12-05',
    person: { name: 'Priya Nair' },
    status: 'ok',
    note: 'Two separate deliveries, both bills attached.',
    reviewedBy: 'Owner',
    reviewedAt: '2026-12-06T09:00:00.000Z',
    fingerprint: 'fp3',
  },
];

const fakeReview: ReviewHandler = async (input) => {
  await new Promise((r) => setTimeout(r, 500));
  return input.note.toLowerCase().includes('fail')
    ? { ok: false, error: 'Could not save. Check the internet and try again.' }
    : { ok: true };
};

// ── Page ───────────────────────────────────────────────────────────────────────────────────────────
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`kit-${id}`} className="space-y-3">
      <h2
        id={`kit-${id}`}
        className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

export function InsightsKit({ url }: { url: URL }) {
  const frame = frameFor(url);
  const tab = url.searchParams.get('tab') ?? 'summary';
  const chip = url.searchParams.get('chip') ?? 'all';
  const keepTab = (p: Record<string, string>) => `${KIT}?${new URLSearchParams({ ...frame.keep, ...p })}`;
  const bill = bills[3]!;

  const widgets: WidgetDef[] = [
    {
      id: 'trend',
      title: 'Sales and money received',
      span: 2,
      element: (
        <Card>
          <TrendChart
            title="Are sales growing?"
            info="Sales are bills raised (before GST). Money received is cash and bank receipts from customers."
            summary="Sales this year are 14% above last year; Jan–Mar is a forecast from the last 6 months."
            series={[
              { key: 'sales', label: 'Sales', color: 1 },
              { key: 'received', label: 'Money received', color: 2 },
            ]}
            points={trendPoints}
            compare={{ lastYear: { label: 'Last year', points: trendLastYear } }}
          />
        </Card>
      ),
    },
    {
      id: 'top',
      title: 'Top customers',
      element: (
        <Card>
          <RankedBars
            title="Who buys the most?"
            info="Sales before GST in the chosen period, per customer."
            summary="Mehta Textiles bought the most: ₹28.5 lakh, about one sale in five."
            items={ranked}
          />
        </Card>
      ),
    },
    {
      id: 'expenses',
      title: 'Expenses by head',
      span: 2,
      element: (
        <Card>
          <BarsChart
            title="Where does the money go?"
            info="Expenses posted in the month, grouped by head. Purchases of fabric count as expenses here."
            summary="Fabric is the biggest cost every month; December is 6% below November."
            series={EXPENSE_SERIES}
            points={expensePoints(11)}
            compare={{ previous: { label: 'Previous 6 months', points: expensePoints(12, 0.92) } }}
            stacked
          />
        </Card>
      ),
    },
    {
      id: 'ageing',
      title: 'Who owes how long',
      element: (
        <Card>
          <AgeingBars
            title="How late are customers paying?"
            info="Unpaid sales bills, by days since the bill date."
            summary="₹4.1 lakh is more than 90 days late — mostly Mehta Textiles."
            rows={ageingRows}
            total={ageingTotal}
          />
        </Card>
      ),
    },
    {
      id: 'heat',
      title: 'When entries are made',
      span: 3,
      element: (
        <Card>
          <Heatmap
            title="When does the accountant work?"
            info="Saves in Tally per hour, India time, over the last 8 weeks."
            summary="Most entries are made 10 am–6 pm on weekdays; 9 saves on a Wednesday at 11 pm stand out."
            cells={heat}
          />
        </Card>
      ),
    },
  ];

  const recordTabs = [
    { id: 'summary', label: 'Summary', href: keepTab({ bill: bill.no, tab: 'summary' }) },
    { id: 'items', label: 'Items', href: keepTab({ bill: bill.no, tab: 'items' }), count: 3 },
    { id: 'payments', label: 'Payments', href: keepTab({ bill: bill.no, tab: 'payments' }), count: 1 },
    { id: 'history', label: 'History', href: keepTab({ bill: bill.no, tab: 'history' }), count: 2 },
    { id: 'related', label: 'Related', href: keepTab({ bill: bill.no, tab: 'related' }), count: 0 },
    { id: 'events', label: 'Events', href: keepTab({ bill: bill.no, tab: 'events' }), count: 1 },
  ];

  return (
    <Shell frame={frame} autoRefresh={false}>
      <Section id="tiles" title="Question tiles (home)">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile
            icon="wallet"
            question="How much money do I have?"
            answer={<Money value={1_284_650} short />}
            exact="₹12,84,650 in 2 banks and cash"
            sentence="₹3.2 lakh more than a week ago."
            href="/admin/insights/money"
            info="Cash in hand plus the balances of every bank account, as saved in Tally."
          />
          <StatTile
            icon="hand-coins"
            question="Who owes me money?"
            answer={<Money value={2_316_400} short />}
            exact="₹23,16,400 from 31 customers"
            sentence="₹4.1 lakh of it is more than 90 days late."
            href="/admin/insights/receivables"
            badge={{ count: 4, severity: 'warning' }}
            tone="warning"
          />
          <StatTile
            icon="trend"
            question="Am I making a profit?"
            answer={<Money value={612_300} short sign tone="in" />}
            exact="₹6,12,300 this month"
            sentence="Up from ₹5.4 lakh in November."
            href="/admin/insights/profit"
          />
          <StatTile
            icon="flag"
            question="Is anything wrong?"
            answer="2 need a look"
            sentence="A receipt was deleted after office hours."
            href="/admin/insights/flags"
            linkLabel="Review flags"
            badge={{ count: 2, severity: 'critical' }}
            tone="danger"
          />
        </div>
      </Section>

      <Section id="kpi" title="KPI tiles, progress and sentences">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile
            label="Sales this month"
            value={1_842_500}
            points={[11, 13, 12, 15, 14, 17, 16, 18.4]}
            pointsLabel="Sales, last 8 months"
            vsPrevious={{
              pct: 12.4,
              text: '₹2.0 lakh more than the same days last month',
              label: 'vs last month',
            }}
            vsLastYear={{ pct: 18.1, text: '₹2.8 lakh more than December 2025', label: 'vs last year' }}
            href="/admin/insights/sales"
            info="Sales bills raised this month, before GST."
          />
          <KpiTile
            label="Expenses this month"
            value={1_236_200}
            points={[10, 11, 12.5, 12, 13.1, 12.8, 13.4, 12.4]}
            pointsLabel="Expenses, last 8 months"
            vsPrevious={{
              pct: -6.1,
              text: '₹80,000 less than the same days last month',
              label: 'vs last month',
            }}
            goodWhenUp={false}
            href="/admin/insights/expenses"
          />
          <KpiTile
            label="Bills raised"
            value={142}
            format="count"
            points={[98, 110, 104, 126, 131, 120, 138, 142]}
            pointsLabel="Bills, last 8 months"
            vsPrevious={{ pct: 3, text: '4 more than last month', label: 'vs last month' }}
            href="/admin/insights/sales?view=bills"
          />
          <KpiTile
            label="Gross margin"
            value={33.2}
            format="percent"
            vsPrevious={{ pct: null, text: 'Nothing to compare with yet', label: 'vs last month' }}
            note="Sales minus cost of goods sold, as a share of sales."
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <div className="space-y-4">
              <ProgressBar
                label="December sales target"
                done={1_842_500}
                target={3_000_000}
                daysLeft={19}
                info="The target you set for the month in Settings."
                href="/admin/insights/sales"
              />
              <ProgressBar label="Bills collected this month" done={96} target={142} format="count" />
            </div>
          </Card>
          <Card>
            <div className="space-y-2">
              <Sentence
                text="You received ₹14.2 lakh this month, ₹1.1 lakh more than you spent."
                href="/admin/insights/money"
                linkText="See money"
              />
              <Sentence
                text="Mehta Textiles has not paid for 96 days."
                href={partyHref('Mehta Textiles')}
                linkText="Open Mehta Textiles"
              />
              <Sentence text="Nothing unusual was deleted this week." />
            </div>
          </Card>
        </div>
      </Section>

      <Section id="board" title="Widget board with charts">
        <WidgetBoard
          widgets={widgets}
          presets={[
            { id: 'all', label: 'Everything', widgetIds: widgets.map((w) => w.id) },
            { id: 'money', label: 'Money only', widgetIds: ['trend', 'ageing', 'top'] },
            { id: 'audit', label: 'Watch the books', widgetIds: ['heat', 'expenses'] },
          ]}
          storageKey="insights-kit-board"
          defaultPreset="all"
        />
      </Section>

      <Section id="list" title="List (sortable, chips, 50 per page, cards on phones)">
        <Card
          title="Unpaid and paid sales bills"
          description="Click a bill to open it, or a customer to see everything about them."
          info="Every sales bill of the chosen period with what is still to be received."
        >
          <DataList
            rows={bills}
            columns={BILL_COLUMNS}
            rowKey={(b) => b.no}
            rowHref={billHref}
            defaultSort={{ key: 'date', dir: 'desc' }}
            searchText={(b) => `${b.no} ${b.party}`}
            searchPlaceholder="Filter by bill or customer…"
            chips={[
              { id: 'late', label: 'Late', test: (b) => billState(b) === 'late' },
              { id: 'due', label: 'Not due yet', test: (b) => billState(b) === 'due' },
              { id: 'paid', label: 'Paid', test: (b) => billState(b) === 'paid' },
              { id: 'big', label: 'Over ₹1 lakh', test: (b) => b.amount > 100_000 },
            ]}
            exportName="Sales bills"
            caption="Sales bills"
            urlKey="bills"
            totals={{
              amount: <Money value={bills.reduce((t, b) => t + b.amount, 0)} short />,
              balance: <Money value={bills.reduce((t, b) => t + b.balance, 0)} short tone="in" />,
            }}
          />
        </Card>
      </Section>

      <Section id="flags" title="Flags inbox">
        <FlagList label="Things that need a look">
          {flags.map((f, i) => (
            <FlagItem key={f.flagKey} flag={f} now={NOW} onReview={fakeReview} defaultOpen={i === 0} />
          ))}
        </FlagList>
      </Section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Section id="timeline" title="History timeline">
          <Card>
            <Timeline items={timeline} now={NOW} />
          </Card>
        </Section>
        <Section id="record" title="Record detail (tabs in the URL)">
          <RecordDetail
            kicker="Sales bill"
            title={bill.no}
            subtitle={
              <>
                to{' '}
                <Link href={partyHref(bill.party)} className="font-medium text-foreground hover:underline">
                  {bill.party}
                </Link>{' '}
                · <When value={bill.date} now={NOW} showTime={false} />
              </>
            }
            badges={[
              { label: 'Changed after printing', tone: 'warning' },
              { label: 'Part paid', tone: 'info' },
            ]}
            facts={[
              { label: 'Bill amount', value: <Money value={81_816} /> },
              {
                label: 'Still to get',
                value: <Money value={32_726} tone="in" />,
                info: 'Bill amount minus payments received against it.',
              },
              { label: 'Due', value: <When value="2027-01-09" now={NOW} showTime={false} /> },
              { label: 'Made by', value: <Avatar name="Ramesh Kumar" /> },
            ]}
            tabs={recordTabs}
            activeTab={tab}
          >
            {tab === 'history' ? (
              <Timeline items={timeline.slice(0, 2)} now={NOW} />
            ) : tab === 'events' ? (
              <Timeline items={timeline.slice(1, 2)} now={NOW} />
            ) : tab === 'payments' ? (
              <p className="text-sm">
                <Money value={49_090} tone="in" sign /> received on{' '}
                <When value="2026-12-11" now={NOW} showTime={false} /> by bank transfer (receipt 231).
              </p>
            ) : (
              <DiffView diff={diff} beforeLabel="First saved" afterLabel="Now" />
            )}
          </RecordDetail>
        </Section>
      </div>

      <Section id="parts" title="Small parts">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Card title="Money" info="Big amounts are short (lakh, crore); hover or tap for the exact amount.">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Short</dt>
              <dd>
                <Money value={2_316_400} short toggle />
              </dd>
              <dt className="text-muted-foreground">Exact</dt>
              <dd>
                <Money value={2_316_400.5} />
              </dd>
              <dt className="text-muted-foreground">Money in</dt>
              <dd>
                <Money value={45_000} sign tone="in" />
              </dd>
              <dt className="text-muted-foreground">Money out</dt>
              <dd>
                <Money value={-120_000} sign tone="out" />
              </dd>
              <dt className="text-muted-foreground">Crore</dt>
              <dd>
                <Money value={31_250_000} short toggle />
              </dd>
            </dl>
          </Card>
          <Card title="Dates and people">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Timestamp</dt>
              <dd>
                <When value="2026-12-12T05:31:00.000Z" now={NOW} />
              </dd>
              <dt className="text-muted-foreground">Date</dt>
              <dd>
                <When value="2026-12-03" now={NOW} showTime={false} />
              </dd>
              <dt className="text-muted-foreground">Compact</dt>
              <dd>
                <When value="2026-11-02" now={NOW} compact showTime={false} />
              </dd>
              <dt className="text-muted-foreground">People</dt>
              <dd className="flex flex-wrap gap-2">
                <Avatar name="Ramesh Kumar" />
                <Avatar name="Priya Nair" />
                <Avatar name="Owner" size="md" hideName />
              </dd>
            </dl>
          </Card>
          <Card title="Chips and help">
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-2">
                <SeverityChip severity="critical" count={2} />
                <SeverityChip severity="warning" count={4} />
                <SeverityChip severity="info" />
              </div>
              <div className="flex flex-wrap gap-2">
                {['create', 'alter', 'delete', 'cancel', 'print', 'export', 'signout'].map((a) => (
                  <ActionChip key={a} action={a} />
                ))}
              </div>
              <p className="flex items-center gap-1.5">
                Net profit{' '}
                <InfoTip text="Sales minus every expense, before income tax. Stock is valued at cost." />
              </p>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Sparkline points={[4, 6, 5, 8, 7, 9, 12, 11]} label="Receipts, last 8 weeks" />
                <span>Sparkline</span>
              </div>
            </div>
          </Card>
          <Card title="Navigation" className="md:col-span-2 xl:col-span-3">
            <div className="space-y-4">
              <Breadcrumbs
                items={[
                  { label: 'Insights', href: '/admin/insights' },
                  { label: 'Who owes me', href: '/admin/insights/receivables' },
                  { label: 'Mehta Textiles', href: partyHref('Mehta Textiles') },
                  { label: 'Bill SW/26-27/0409' },
                ]}
              />
              <Tabs
                ariaLabel="Party views"
                active={url.searchParams.get('ptab') ?? 'bills'}
                tabs={[
                  { id: 'bills', label: 'Bills', href: keepTab({ ptab: 'bills' }), count: 24 },
                  { id: 'payments', label: 'Payments', href: keepTab({ ptab: 'payments' }), count: 11 },
                  { id: 'ledger', label: 'Ledger', href: keepTab({ ptab: 'ledger' }) },
                  { id: 'history', label: 'History', href: keepTab({ ptab: 'history' }), count: 6 },
                ]}
              />
              <FilterChips
                label="Show"
                chips={[
                  {
                    id: 'all',
                    label: 'All',
                    href: keepTab({ chip: 'all' }),
                    count: 137,
                    active: chip === 'all',
                  },
                  {
                    id: 'late',
                    label: 'Late',
                    href: keepTab({ chip: 'late' }),
                    count: 41,
                    active: chip === 'late',
                  },
                  {
                    id: 'big',
                    label: 'Over ₹1 lakh',
                    href: keepTab({ chip: 'big' }),
                    count: 52,
                    active: chip === 'big',
                  },
                  {
                    id: 'cash',
                    label: 'Paid in cash',
                    href: keepTab({ chip: 'cash' }),
                    count: 0,
                    active: chip === 'cash',
                  },
                ]}
              />
            </div>
          </Card>
        </div>
      </Section>

      <Section id="states" title="Loading, empty and notices">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <SkeletonCard height="h-48" label="Loading the sales chart…" />
          <Card>
            <SkeletonRows rows={5} />
          </Card>
          <EmptyState
            title="No payments this month"
            description="Nothing was paid to suppliers between 1 and 12 Dec. Pick a longer period, or check that the accountant has saved in Tally."
            action={{ label: 'Show this financial year', href: keepTab({ period: 'fy' }) }}
          />
          <Notice title="Saved 3 days ago">
            Nothing has reached the cloud since Tuesday. If your accountant works without signing in, entries
            stay on that computer.
          </Notice>
          <Notice tone="warning" title="GST return due in 8 days">
            GSTR-3B for November is due on 20 Dec 2026.
          </Notice>
        </div>
      </Section>
    </Shell>
  );
}
