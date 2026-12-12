'use client';

/**
 * Help (/admin/insights/help): "What do these words mean?" — accounting words in one line each, every
 * type of entry, every red-flag rule with why it matters, the law behind it and its current thresholds,
 * and how these pages get their data. One filter box narrows all of it.
 */
import { ChevronDown, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Card, EmptyState, SeverityChip, Shell } from '@/components/insights/ui';
import { num } from '@/lib/insights/format';
import type { HelpVM } from '@/lib/insights/views/help';

type Sev = 'critical' | 'warning' | 'info';

export function HelpView({ vm }: { vm: HelpVM }) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  // A link to one rule (#rule-<id>, from a flag) opens it.
  useEffect(() => {
    const el = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      el.scrollIntoView({ block: 'start' });
    }
  }, []);
  const has = (...t: (string | null | undefined)[]) =>
    !needle || t.some((x) => x?.toLowerCase().includes(needle));

  const glossary = vm.glossary.filter((g) => has(g.term, g.aka, g.meaning));
  const entries = vm.entries.filter((e) => has(e.word, e.tally, e.meaning));
  const rules = vm.rules.filter((r) =>
    has(r.title, r.why, r.law, r.category, ...r.thresholds.map((t) => t.label)),
  );
  const nothing = needle && !glossary.length && !entries.length && !rules.length;

  return (
    <Shell frame={vm.frame} freshness={false}>
      <Card>
        <label htmlFor="help-filter" className="text-sm font-medium">
          Look up a word
        </label>
        <div className="relative mt-1.5 max-w-xl">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="help-filter"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="For example: overdue, GST, credit note, cash limit…"
            className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <nav aria-label="On this page" className="mt-3 flex flex-wrap gap-2 text-xs">
          {[
            ['#words', `Words (${num(glossary.length)})`],
            ['#entries', `Types of entry (${num(entries.length)})`],
            ['#flags', `Red-flag checks (${num(rules.length)})`],
            ['#how', 'How these pages work'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border border-border px-3 py-1 font-medium hover:bg-secondary"
            >
              {label}
            </a>
          ))}
        </nav>
      </Card>

      {nothing ? (
        <Card>
          <EmptyState
            title={`No word matches “${q}”`}
            description="Try a shorter word, or use the search at the top to look for a bill, party or amount."
          />
        </Card>
      ) : null}

      {glossary.length ? (
        <Card id="words" title="Words" info="Accounting words you will see on these pages, each in one line.">
          <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {glossary.map((g) => (
              <div key={g.term} className="min-w-0">
                <dt className="font-semibold">{g.term}</dt>
                {g.aka ? <dd className="text-xs text-muted-foreground">In Tally: {g.aka}</dd> : null}
                <dd className="mt-0.5 text-sm leading-6">{g.meaning}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ) : null}

      {entries.length ? (
        <Card
          id="entries"
          title="Types of entry"
          info="Every entry your accountant makes in Tally is one of these types."
        >
          <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {entries.map((e) => (
              <div key={e.tally} className="min-w-0">
                <dt className="font-semibold">
                  {e.word}
                  {e.word !== e.tally ? (
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                      (Tally: {e.tally})
                    </span>
                  ) : null}
                </dt>
                <dd className="mt-0.5 text-sm leading-6">{e.meaning}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ) : null}

      {rules.length ? (
        <Card
          id="flags"
          title="Red-flag checks"
          description="Tap a check to see why it matters and the limits in use now."
          info="The checks behind “Anything suspicious?”. Each one explains why it matters; the limits are the ones in use now."
          bodyClassName="p-0"
          padded={false}
        >
          <ul className="divide-y divide-border">
            {rules.map((r) => (
              <li key={`${r.id}-${needle ? 'open' : 'shut'}`}>
                <details id={`rule-${r.id}`} open={Boolean(needle)} className="group px-4 py-3 sm:px-5">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 rounded-sm py-1 [&::-webkit-details-marker]:hidden">
                    <h3 className="font-sans text-sm font-semibold">{r.title}</h3>
                    <SeverityChip severity={r.severity.toLowerCase() as Sev} />
                    <span className="text-xs text-muted-foreground">{r.category}</span>
                    <ChevronDown
                      className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-1 text-sm leading-6">{r.why}</p>
                  {r.law ? (
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">The law: {r.law}</p>
                  ) : null}
                  {r.thresholds.length ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {r.thresholds.map((t) => (
                        <li
                          key={t.label}
                          title={t.help}
                          className="rounded-md border border-border bg-secondary/60 px-2 py-1 text-xs"
                        >
                          {t.label}: <span className="font-semibold">{t.value}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {r.needsHistory ? (
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Uses the change history, so it only covers saves made after the history was switched on.
                    </p>
                  ) : null}
                </details>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card id="how" title="How these pages work">
        <ul className="space-y-2 text-sm leading-6">
          {vm.notes.map((n) => (
            <li key={n} className="flex gap-2">
              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
              <span>{n}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Shell>
  );
}
