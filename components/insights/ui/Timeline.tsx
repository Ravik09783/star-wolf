'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { dayWithWeekday, ist, istToday, relative, time } from '@/lib/insights/format';
import { ActionChip, Avatar } from './chips';
import { cx } from './cx';
import { DiffView, type DiffData } from './DiffView';
import { EmptyState } from './feedback';

export interface TimelineItem {
  id: string;
  person: { name: string; initials?: string; href?: string };
  /** History op or event name (create, alter, delete, cancel, print, export …). */
  action: string;
  actionLabel?: string;
  /** The record / thing ("Sales bill 45"). */
  title: string;
  href?: string;
  /** ISO timestamp (server time). Unknown (e.g. a version saved before history began) → listed under "Time not known". */
  at?: string | null;
  /** One plain sentence (optional). */
  sentence?: string | null;
  diff?: DiffData | null;
  /** Extra line (device, IP, note). */
  meta?: ReactNode;
}

function dayHeading(date: string, now?: string): string {
  if (!date) return 'Time not known';
  if (now) {
    const today = istToday(now);
    if (date === today) return `Today · ${dayWithWeekday(date)}`;
    const y = new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10);
    if (date === y) return `Yesterday · ${dayWithWeekday(date)}`;
  }
  return dayWithWeekday(date);
}

function Row({ item, now }: { item: TimelineItem; now?: string }) {
  const [open, setOpen] = useState(false);
  const panelId = `tl-${item.id}`;
  return (
    <li className="relative flex gap-3 py-3">
      <div className="hidden shrink-0 sm:block">
        <Avatar name={item.person.name} initials={item.person.initials} hideName size="md" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="sm:hidden">
            <Avatar name={item.person.name} initials={item.person.initials} />
          </span>
          {item.person.href ? (
            <Link href={item.person.href} className="hidden font-semibold hover:underline sm:inline">
              {item.person.name}
            </Link>
          ) : (
            <span className="hidden font-semibold sm:inline">{item.person.name}</span>
          )}
          <ActionChip action={item.action} label={item.actionLabel} />
          {item.href ? (
            <Link href={item.href} className="min-w-0 font-medium text-brand-strong hover:underline">
              {item.title}
            </Link>
          ) : (
            <span className="min-w-0 font-medium">{item.title}</span>
          )}
        </div>
        {item.at ? (
          <time
            dateTime={item.at}
            title={`${dayWithWeekday(ist(item.at).date)}, ${time(item.at)}`}
            className="mt-0.5 block text-xs text-muted-foreground"
          >
            {time(item.at)}
            {now ? ` · ${relative(item.at, now)}` : ''}
          </time>
        ) : null}
        {item.sentence ? (
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.sentence}</p>
        ) : null}
        {item.meta ? <div className="mt-0.5 text-xs text-muted-foreground">{item.meta}</div> : null}
        {item.diff ? (
          <div className="mt-1.5">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-brand-strong hover:underline print:hidden"
            >
              {open ? 'Hide changes' : 'Show what changed'}
              <ChevronDown
                className={cx('size-4 transition-transform', open && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
            {open ? (
              <div id={panelId} className="mt-2">
                <DiffView diff={item.diff} />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Timeline — who did what, grouped by day (India time): avatar, action chip, record link, time, one
 * sentence and an inline "Show what changed" before→after diff.
 * Props: items (TimelineItem[], newest first), now? (frame.now, for "2 hours ago"), empty?, className?.
 */
export function Timeline({
  items,
  now,
  empty,
  className,
}: {
  items: TimelineItem[];
  now?: string;
  empty?: ReactNode;
  className?: string;
}) {
  if (!items.length) {
    return (
      <div className={className}>
        {empty ?? (
          <EmptyState
            title="No activity in this period"
            description="Changes appear here a few seconds after your accountant saves in Tally (signed-in cloud mode)."
          />
        )}
      </div>
    );
  }
  const groups: { date: string; items: TimelineItem[] }[] = [];
  for (const it of items) {
    const d = it.at ? ist(it.at).date : '';
    const last = groups[groups.length - 1];
    if (last && last.date === d) last.items.push(it);
    else groups.push({ date: d, items: [it] });
  }
  return (
    <div className={cx('space-y-4', className)}>
      {groups.map((g, i) => (
        <section key={`${g.date || 'unknown'}-${i}`} aria-label={dayHeading(g.date, now)}>
          <h3 className="sticky top-[var(--insights-sticky,0px)] z-[5] border-b border-border bg-card/95 py-1.5 font-sans text-xs font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
            {dayHeading(g.date, now)}
          </h3>
          <ol className="divide-y divide-border">
            {g.items.map((it) => (
              <Row key={it.id} item={it} now={now} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
