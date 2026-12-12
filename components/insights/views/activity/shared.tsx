'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { cx, InfoTip, Money, Timeline, type DiffData, type TimelineItem } from '@/components/insights/ui';
import type { TimelineItemVM, EventRowVM } from '@/lib/insights/views/activity';
import type { DiffVM, FigureVM } from '@/lib/insights/views/parts';
import { num } from '@/lib/insights/format';

/** DiffVM (nulls) → the kit's DiffData (optional strings). */
export function toDiffData(d: DiffVM): DiffData {
  const line = (l: DiffVM['items'][number]) => ({
    type: l.type,
    name: l.name,
    before: l.before ?? undefined,
    after: l.after ?? undefined,
  });
  return {
    fields: d.fields,
    items: d.items.map(line),
    lines: d.lines.map(line),
    amountBefore: d.amountBefore,
    amountAfter: d.amountAfter,
    same: d.same,
  };
}

/** A history change as a kit Timeline item (title links to the record's history for changes). */
export function changeItem(t: TimelineItemVM): TimelineItem {
  return {
    id: String(t.id),
    person: { name: t.person.name, initials: t.person.initials, href: t.personHref ?? undefined },
    action: t.action,
    actionLabel: t.actionWord,
    title: t.record,
    href: t.action === 'create' ? t.href : t.historyHref,
    at: t.at,
    sentence: t.sentence,
    diff: t.diff ? toDiffData(t.diff) : null,
    meta: t.entryDate ? <EntryMeta t={t} /> : t.kindWord,
  };
}

function EntryMeta({ t }: { t: TimelineItemVM }) {
  return (
    <span>
      {t.kindWord} dated {t.entryDate ? formatDay(t.entryDate) : '—'}
      {t.amount ? (
        <>
          {' · '}
          <Money value={t.amount} />
        </>
      ) : null}
    </span>
  );
}

function formatDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

/** An event (print, export, open…) as a kit Timeline item. */
export function eventItem(e: EventRowVM): TimelineItem {
  // The chip already names the action and the title carries the detail, so the sentence only says where from.
  const where = [e.device && `on ${e.device}`, e.ip && `from IP ${e.ip}`].filter(Boolean).join(', ');
  return {
    id: `e${e.id}`,
    person: { name: e.person.name, initials: e.person.initials },
    action: e.event,
    actionLabel: e.word,
    title: e.detail || e.word,
    href: e.href ?? undefined,
    at: e.at,
    sentence: where ? `Done ${where}.` : '',
  };
}

/** A long timeline, shown 30 at a time ("Show 30 more"). */
export function PagedTimeline({
  items,
  now,
  empty,
  step = 30,
}: {
  items: TimelineItem[];
  now: string;
  empty?: ReactNode;
  step?: number;
}) {
  const [shown, setShown] = useState(step);
  return (
    <div>
      <Timeline items={items.slice(0, shown)} now={now} empty={empty} />
      {items.length > shown ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4 text-sm">
          <button
            type="button"
            onClick={() => setShown((n) => n + step)}
            className="rounded-md border border-border bg-card px-3 py-1.5 font-medium hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Show {Math.min(step, items.length - shown)} more
          </button>
          <span className="text-muted-foreground">
            Showing {num(shown)} of {num(items.length)}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/** A row of small figures (counts / ₹), each a link to the list it counts. */
export function Figures({ figures }: { figures: FigureVM[] }) {
  const TONE: Record<string, string> = {
    bad: 'border-destructive/40',
    warn: 'border-warning/50',
    good: 'border-border',
    neutral: 'border-border',
  };
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {figures.map((f) => {
        const value =
          f.unit === 'money' ? (
            <Money value={f.value} short />
          ) : (
            `${num(f.value)}${f.unit === 'percent' ? '%' : f.unit === 'days' ? ' days' : ''}`
          );
        const body = (
          <>
            <span className="flex items-center gap-1 pr-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {f.label}
            </span>
            <span
              className={cx(
                'mt-1.5 block font-sans text-xl font-semibold tabular-nums tracking-tight sm:text-2xl',
                f.tone === 'bad' && 'text-destructive',
              )}
            >
              {value}
            </span>
          </>
        );
        return (
          <div
            key={f.label}
            className={cx(
              'relative min-w-0 rounded-xl border bg-card p-3 shadow-soft transition-colors sm:p-4',
              TONE[f.tone ?? 'neutral'],
              f.href && 'focus-within:ring-2 focus-within:ring-ring hover:border-foreground/40',
            )}
          >
            {f.href ? (
              <Link href={f.href} className="block focus-visible:outline-none">
                {body}
              </Link>
            ) : (
              body
            )}
            <InfoTip text={f.info} className="absolute right-2.5 top-2.5" />
          </div>
        );
      })}
    </div>
  );
}

/** Plain sentences under the figures. */
export function Sentences({ items, note }: { items: string[]; note?: string }) {
  if (!items.length && !note) return null;
  return (
    <div className="space-y-1 text-sm leading-6">
      {items.map((s) => (
        <p key={s}>{s}</p>
      ))}
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}

/** GET form that filters the current list by text, keeping every other filter. */
export function TextFilter({
  keep,
  value,
  placeholder,
  label,
}: {
  keep: Record<string, string>;
  value: string;
  placeholder: string;
  label: string;
}) {
  return (
    <form method="get" role="search" className="flex w-full max-w-md items-center gap-2">
      {Object.entries(keep).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">{label}</span>
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          defaultValue={value}
          placeholder={placeholder}
          className="h-9 w-full rounded-md border border-input bg-card pl-8 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      <button
        type="submit"
        className="h-9 shrink-0 rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Filter
      </button>
    </form>
  );
}

/** A labelled row of filter chips (label on the left on desktop, above on phones). */
export function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
      <span className="shrink-0 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:w-20">
        {label}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
