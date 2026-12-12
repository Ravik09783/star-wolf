import { ArrowRight, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { inr, inrShort, num, pct } from '@/lib/insights/format';
import { Sparkline } from '../charts/Sparkline';
import { formatValue, type ValueFormat } from './chart-theme';
import { SeverityChip } from './chips';
import { cx } from './cx';
import { SectionIcon } from './icons';
import { InfoTip } from './InfoTip';

/**
 * StatTile — a question tile on the Insights home: the owner's question, ONE big answer, one sentence and
 * "See details →". The whole tile is the link.
 * Props: question, answer (node), exact? (small exact amount under a short answer), sentence?, href, linkLabel?,
 * icon? (section icon name), badge? ({count, severity}), info?, tone? ('default' | 'warning' | 'danger'), children? (extra lines).
 */
export function StatTile({
  question,
  answer,
  exact,
  sentence,
  href,
  linkLabel = 'See details',
  icon,
  badge,
  info,
  tone = 'default',
  children,
}: {
  question: string;
  answer: ReactNode;
  exact?: string;
  sentence?: ReactNode;
  href: string;
  linkLabel?: string;
  icon?: string;
  badge?: { count: number; severity: 'critical' | 'warning' | 'info' } | null;
  info?: string;
  tone?: 'default' | 'warning' | 'danger';
  children?: ReactNode;
}) {
  return (
    <article
      className={cx(
        'group relative flex h-full min-w-0 flex-col rounded-xl border bg-card p-4 shadow-soft transition-colors focus-within:border-foreground/50 hover:border-foreground/40 sm:p-5',
        tone === 'default' && 'border-border',
        tone === 'warning' && 'border-amber-300',
        tone === 'danger' && 'border-red-300',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="flex min-w-0 items-start gap-2 font-sans text-sm font-semibold leading-5 tracking-normal text-foreground">
          {icon ? <SectionIcon name={icon} className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> : null}
          <span>{question}</span>
        </h3>
        {info ? (
          <div className="relative z-10 shrink-0">
            <InfoTip text={info} />
          </div>
        ) : null}
      </div>
      <p className="mt-2 font-sans text-xl font-semibold leading-snug tracking-tight text-foreground">
        {answer}
      </p>
      {exact ? <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">Exact: {exact}</p> : null}
      {sentence ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{sentence}</p> : null}
      {children ? <div className="mt-2 text-sm">{children}</div> : null}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-strong after:absolute after:inset-0 after:rounded-xl after:content-[''] group-hover:underline"
        >
          {linkLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
          <span className="sr-only">: {question}</span>
        </Link>
        {badge && badge.count > 0 ? <SeverityChip severity={badge.severity} count={badge.count} /> : null}
      </div>
    </article>
  );
}

export interface ChangeInfo {
  /** % change (null: nothing to compare with). */
  pct: number | null;
  /** Plain words: "₹2.1 lakh more than the same days last month". */
  text: string;
  /** Short label under the number: "vs last month". */
  label: string;
}

function ChangeLine({ change, goodWhenUp }: { change: ChangeInfo; goodWhenUp: boolean }) {
  const p = change.pct;
  if (p === null || !Number.isFinite(p)) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground" title={change.text}>
        <Minus className="size-3.5" aria-hidden="true" />
        {change.label}: no data
      </span>
    );
  }
  const up = p > 0.05;
  const down = p < -0.05;
  const good = (up && goodWhenUp) || (down && !goodWhenUp);
  const bad = (down && goodWhenUp) || (up && !goodWhenUp);
  const Icon = up ? TrendingUp : down ? TrendingDown : Minus;
  return (
    <span
      title={change.text}
      className={cx(
        'inline-flex items-center gap-1 text-xs font-medium',
        good && 'text-success',
        bad && 'text-destructive',
        !good && !bad && 'text-muted-foreground',
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="tabular-nums">
        {up ? '+' : ''}
        {pct(p)}
      </span>
      <span className="font-normal text-muted-foreground">{change.label}</span>
      <span className="sr-only">. {change.text}</span>
    </span>
  );
}

/**
 * KpiTile — one KPI of the dashboard strip: label, value (short ₹ with the exact amount below), a sparkline,
 * and the change vs the previous period and vs last year (arrow, %, plain-word tooltip). Links to its list.
 * Props: label, value, format ('inr' | 'count' | 'percent'), points?, pointsLabel?, vsPrevious?, vsLastYear?, goodWhenUp? (default true), href?, info?, note?.
 */
export function KpiTile({
  label,
  value,
  format = 'inr',
  points,
  pointsLabel,
  vsPrevious,
  vsLastYear,
  goodWhenUp = true,
  href,
  info,
  note,
}: {
  label: string;
  value: number;
  format?: ValueFormat;
  points?: number[];
  pointsLabel?: string;
  vsPrevious?: ChangeInfo | null;
  vsLastYear?: ChangeInfo | null;
  goodWhenUp?: boolean;
  href?: string;
  info?: string;
  note?: ReactNode;
}) {
  const big = format === 'inr' ? inrShort(value) : format === 'percent' ? pct(value) : num(value);
  const exact = format === 'inr' && inrShort(value) !== inr(value) ? inr(value) : null;
  return (
    <article className="group relative flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-4 shadow-soft transition-colors focus-within:border-foreground/50 hover:border-foreground/40">
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 font-sans text-xs font-medium uppercase leading-5 tracking-wide text-muted-foreground">
          {href ? (
            <Link
              href={href}
              className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none"
            >
              {label}
            </Link>
          ) : (
            label
          )}
        </h3>
        {info ? <InfoTip text={info} className="relative z-10" /> : null}
      </div>
      <div className="mt-1.5 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p
            className="font-sans text-2xl font-semibold leading-tight tracking-tight"
            title={exact ?? undefined}
          >
            {big}
          </p>
          {exact ? <p className="text-[0.6875rem] tabular-nums text-muted-foreground">{exact}</p> : null}
        </div>
        {points && points.length > 1 ? (
          <Sparkline points={points} label={pointsLabel ?? `${label} trend`} className="shrink-0" />
        ) : null}
      </div>
      <div className="mt-2 flex flex-col gap-0.5">
        {vsPrevious ? <ChangeLine change={vsPrevious} goodWhenUp={goodWhenUp} /> : null}
        {vsLastYear ? <ChangeLine change={vsLastYear} goodWhenUp={goodWhenUp} /> : null}
      </div>
      {note ? <div className="mt-1.5 text-xs text-muted-foreground">{note}</div> : null}
    </article>
  );
}

/**
 * ProgressBar — progress towards a target ("₹8.2 lakh of ₹10 lakh · 18 days left").
 * Props: label, done, target, format? ('inr' | 'count'), daysLeft?, info?, href?.
 */
export function ProgressBar({
  label,
  done,
  target,
  format = 'inr',
  daysLeft,
  info,
  href,
}: {
  label: string;
  done: number;
  target: number;
  format?: ValueFormat;
  daysLeft?: number | null;
  info?: string;
  href?: string;
}) {
  const ratio = target > 0 ? done / target : 0;
  const shown = Math.max(0, Math.min(1, ratio));
  const fmt = (v: number) => (format === 'inr' ? inrShort(v) : formatValue(v, format));
  const reached = ratio >= 1;
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-1 font-medium">
          {href ? (
            <Link href={href} className="hover:underline">
              {label}
            </Link>
          ) : (
            label
          )}
          {info ? <InfoTip text={info} /> : null}
        </span>
        <span className="tabular-nums text-muted-foreground">
          {target > 0 ? pct(ratio * 100) : 'No target'}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(shown * 100)}
        aria-valuetext={`${fmt(done)} of ${fmt(target)}`}
        className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-brand-soft"
      >
        <div
          className={cx('h-full rounded-full', reached ? 'bg-success' : 'bg-brand')}
          style={{ width: `${shown * 100}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {fmt(done)} of {fmt(target)}
        {daysLeft !== undefined && daysLeft !== null
          ? ` · ${daysLeft} day${daysLeft === 1 ? '' : 's'} left`
          : ''}
        {reached ? ' · target reached' : ''}
      </p>
    </div>
  );
}

/** Sentence — one plain sentence, optionally ending in a link. Props: text, href?, linkText? (default "See"), className?. */
export function Sentence({
  text,
  href,
  linkText = 'See',
  className,
}: {
  text: ReactNode;
  href?: string;
  linkText?: string;
  className?: string;
}) {
  return (
    <p className={cx('text-sm leading-6', className)}>
      {text}
      {href ? (
        <>
          {' '}
          <Link href={href} className="font-medium text-brand-strong hover:underline">
            {linkText} →
          </Link>
        </>
      ) : null}
    </p>
  );
}
