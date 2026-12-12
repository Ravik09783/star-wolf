import { CircleAlert, Info, Inbox } from 'lucide-react';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from './cx';

/**
 * EmptyState — says WHY a list is empty and WHAT to do.
 * Props: title, description (why + what to do), action? ({label, href}), icon?, className?.
 */
export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: ReactNode;
  action?: { label: string; href: string };
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center',
        className,
      )}
    >
      <span
        className="grid size-10 place-items-center rounded-full bg-secondary text-muted-foreground"
        aria-hidden="true"
      >
        {icon ?? <Inbox className="size-5" />}
      </span>
      <p className="font-semibold">{title}</p>
      {description ? <p className="max-w-md text-sm leading-6 text-muted-foreground">{description}</p> : null}
      {action ? (
        <Link
          href={action.href}
          className="mt-1 inline-flex min-h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

/** Skeleton — a pulsing placeholder block. Props: className (size it). */
export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={cx('animate-pulse rounded-md bg-foreground/10 motion-reduce:animate-none', className)}
    />
  );
}

/** SkeletonCard — placeholder for a card / chart while it loads. Props: height? (Tailwind class, default h-64), label?. */
export function SkeletonCard({ height = 'h-64', label = 'Loading…' }: { height?: string; label?: string }) {
  return (
    <div role="status" aria-live="polite" className="rounded-xl border border-border bg-card p-4 shadow-soft">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-2 h-3 w-64 max-w-full" />
      <Skeleton className={cx('mt-4 w-full', height)} />
    </div>
  );
}

/** SkeletonRows — placeholder rows for a list. Props: rows? (default 6). */
export function SkeletonRows({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" className="space-y-2">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

/** Notice — a banner (info / warning) above the page content. Props: tone, children, title?. */
export function Notice({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warning';
  title?: string;
  children: ReactNode;
}) {
  const Icon = tone === 'warning' ? CircleAlert : Info;
  return (
    <div
      role={tone === 'warning' ? 'alert' : 'status'}
      className={cx(
        'flex gap-3 rounded-lg border px-4 py-3 text-sm leading-6',
        tone === 'warning'
          ? 'border-amber-300 bg-amber-50 text-amber-950'
          : 'border-sky-200 bg-sky-50 text-sky-950',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
