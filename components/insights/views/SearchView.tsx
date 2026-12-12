'use client';

/**
 * Find anything (/admin/insights/search?q=): a bill number, party, amount, item, note or change. Results
 * are grouped (Bills, Payments, Stock, Parties, Items, Changes, Events) with the matched text highlighted.
 */
import { Boxes, FileText, History, Package, Search, Users, Wallet, Zap } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Card, EmptyState, Money, Shell, When } from '@/components/insights/ui';
import { num } from '@/lib/insights/format';
import type { SearchGroup, SearchGroupVM, SearchItemVM, SearchVM } from '@/lib/insights/views/search';

const GROUP_ICON: Record<SearchGroup, typeof FileText> = {
  Bills: FileText,
  Payments: Wallet,
  Stock: Boxes,
  Parties: Users,
  Items: Package,
  Changes: History,
  Events: Zap,
};

const GROUP_INFO: Record<SearchGroup, string> = {
  Bills: 'Sales and purchase bills, returns and notes.',
  Payments: 'Money paid or received, bank transfers and other accounting entries.',
  Stock:
    'Goods moved, made or counted: stock transfers, production, stock counts, delivery and receipt notes.',
  Parties: 'Customers, suppliers and other accounts.',
  Items: 'Stock items.',
  Changes: 'Saved versions in the change history.',
  Events: 'Things done in Tally: prints, exports, shares…',
};

/** Text with the matched ranges wrapped in <mark>. */
function Highlight({ text, ranges }: { text: string; ranges: [number, number][] }) {
  if (!ranges.length) return <>{text}</>;
  const parts: ReactNode[] = [];
  let at = 0;
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  sorted.forEach(([s, e], i) => {
    if (s < at) return;
    if (s > at) parts.push(text.slice(at, s));
    parts.push(
      <mark key={i} className="rounded-sm bg-amber-200/80 px-0.5 text-foreground">
        {text.slice(s, e)}
      </mark>,
    );
    at = e;
  });
  if (at < text.length) parts.push(text.slice(at));
  return <>{parts}</>;
}

function ResultItem({ item, now }: { item: SearchItemVM; now: string }) {
  const body = (
    <>
      <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span className="font-medium text-foreground">
          <Highlight text={item.label} ranges={item.labelMatch} />
        </span>
        {item.amount !== null ? <Money value={item.amount} className="text-sm font-semibold" /> : null}
      </span>
      <span className="mt-0.5 block text-sm leading-6 text-muted-foreground">
        <Highlight text={item.sentence} ranges={item.match} />
      </span>
      {item.date ? (
        <When value={item.date} now={now} compact className="mt-0.5 block text-xs text-muted-foreground" />
      ) : null}
    </>
  );
  return item.href ? (
    <Link
      href={item.href}
      className="block rounded-lg px-3 py-2.5 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {body}
    </Link>
  ) : (
    <div className="px-3 py-2.5">{body}</div>
  );
}

/** Results shown before "Show all" when there is more than one group. */
const FIRST = 6;

function ResultGroup({ g, now, collapse }: { g: SearchGroupVM; now: string; collapse: boolean }) {
  const [all, setAll] = useState(false);
  const Icon = GROUP_ICON[g.group];
  const items = collapse && !all ? g.items.slice(0, FIRST) : g.items;
  const hidden = g.items.length - items.length;
  return (
    <Card
      id={`results-${g.group.toLowerCase()}`}
      title={
        <span className="inline-flex items-center gap-2">
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          {g.group}
          <span className="rounded-full bg-secondary px-2 text-xs font-medium leading-5 text-secondary-foreground">
            {num(g.count)}
          </span>
        </span>
      }
      info={GROUP_INFO[g.group]}
      bodyClassName="px-2 pb-2 pt-1 sm:px-3"
    >
      <ul className="divide-y divide-border">
        {items.map((it) => (
          <li key={it.key}>
            <ResultItem item={it} now={now} />
          </li>
        ))}
      </ul>
      {hidden > 0 ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="mx-3 mb-2 mt-1 inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40"
        >
          Show {num(hidden)} more {g.group.toLowerCase()}
        </button>
      ) : g.count > g.items.length ? (
        <p className="px-3 pb-2 pt-1 text-xs text-muted-foreground">
          Showing the first {num(g.items.length)} of {num(g.count)}. Add another word to narrow it down.
        </p>
      ) : null}
    </Card>
  );
}

export function SearchView({ vm }: { vm: SearchVM }) {
  const now = vm.frame.now;
  const shown = vm.groups.filter((g) => g.count > 0);
  return (
    <Shell frame={vm.frame}>
      <Card>
        <form
          action={vm.frame.searchHref.split('?')[0]}
          method="get"
          role="search"
          className="flex flex-col gap-2 sm:flex-row"
        >
          {Object.entries(vm.frame.keep).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <label htmlFor="insights-search-page" className="sr-only">
            Search the books
          </label>
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="insights-search-page"
              name="q"
              defaultValue={vm.q}
              placeholder="Bill number, customer, amount, item or note…"
              className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Search
          </button>
        </form>
        {vm.sentence ? <p className="mt-3 text-sm text-muted-foreground">{vm.sentence}</p> : null}
        {shown.length > 1 ? (
          <nav aria-label="Jump to results" className="mt-3 flex flex-wrap gap-2">
            {shown.map((g) => (
              <a
                key={g.group}
                href={`#results-${g.group.toLowerCase()}`}
                className="rounded-full border border-border px-3 py-1 text-xs font-medium hover:bg-secondary"
              >
                {g.group} · {num(g.count)}
              </a>
            ))}
          </nav>
        ) : null}
      </Card>

      {!vm.q ? (
        <Card>
          <EmptyState
            title="What are you looking for?"
            description={
              <ul className="mx-auto mt-1 max-w-md list-disc space-y-1 pl-5 text-left">
                {vm.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            }
          />
        </Card>
      ) : shown.length === 0 ? (
        <Card>
          <EmptyState
            title={`Nothing found for “${vm.q}”`}
            description={
              <>
                <span className="block">{vm.empty}</span>
                <ul className="mx-auto mt-2 max-w-md list-disc space-y-1 pl-5 text-left">
                  {vm.tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </>
            }
          />
        </Card>
      ) : (
        <div className="grid items-start gap-5 2xl:grid-cols-2">
          {shown.map((g) => (
            <ResultGroup key={g.group} g={g} now={now} collapse={shown.length > 1} />
          ))}
        </div>
      )}
    </Shell>
  );
}
