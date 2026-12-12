'use client';

import { CircleCheck, ChevronDown, Wrench } from 'lucide-react';
import Link from 'next/link';
import { useId, useState, useTransition, type ReactNode } from 'react';
import type { Severity } from '@/lib/insights/flags/types';
import { day } from '@/lib/insights/format';
import { Avatar, SeverityChip } from './chips';
import { cx } from './cx';
import { Money } from './Money';
import { When } from './When';

export type FlagReviewStatus = 'open' | 'ok' | 'action';

export interface FlagItemData {
  flagKey: string;
  ruleId: string;
  title: string;
  /** Why it matters (one or two sentences). */
  why: string;
  /** This case in one sentence. */
  sentence: string;
  severity: Severity;
  amount: number | null;
  date: string | null;
  at?: string | null;
  person?: { name: string; initials?: string } | null;
  status: FlagReviewStatus;
  note?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  fingerprint: string;
  /** Main record. */
  href?: string | null;
  /** Other linked records. */
  links?: { label: string; href: string }[];
  /** Link to the rule's explanation / all flags of this rule. */
  ruleHref?: string;
}

export interface FlagReviewInput {
  flagKey: string;
  ruleId: string;
  fingerprint: string;
  status: Exclude<FlagReviewStatus, 'open'>;
  note: string;
}

export type ReviewHandler = (input: FlagReviewInput) => Promise<{ ok: boolean; error?: string }>;

/** Removes the review of a flag (it shows as "Not checked yet" again). */
export type ClearHandler = (input: { flagKey: string }) => Promise<{ ok: boolean; error?: string }>;

const STATUS_LABEL: Record<FlagReviewStatus, string> = {
  open: 'Not checked yet',
  ok: 'Checked – OK',
  action: 'Needs action',
};

/**
 * FlagReviewForm — mark a flag "Checked – OK" or "Needs action" with a note (optimistic; shows the error
 * and rolls back when saving fails); with `onClear`, a reviewed flag gets "Undo review".
 * Props: flag (FlagItemData), onReview (async), onClear? (async), onSaved? (status, note).
 */
export function FlagReviewForm({
  flag,
  onReview,
  onClear,
  onSaved,
}: {
  flag: FlagItemData;
  onReview: ReviewHandler;
  onClear?: ClearHandler;
  onSaved?: (status: FlagReviewStatus, note: string) => void;
}) {
  const id = useId();
  const [status, setStatus] = useState<Exclude<FlagReviewStatus, 'open'>>(
    flag.status === 'action' ? 'action' : 'ok',
  );
  const [note, setNote] = useState(flag.note ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        const previous = { status: flag.status, note: flag.note ?? '' };
        onSaved?.(status, note);
        start(async () => {
          const res = await onReview({
            flagKey: flag.flagKey,
            ruleId: flag.ruleId,
            fingerprint: flag.fingerprint,
            status,
            note,
          });
          if (!res.ok) {
            onSaved?.(previous.status, previous.note);
            setError(res.error ?? 'Could not save. Please try again.');
            setSaved(false);
          } else setSaved(true);
        });
      }}
    >
      <fieldset>
        <legend className="text-sm font-medium">Your review</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(['ok', 'action'] as const).map((s) => (
            <label
              key={s}
              className={cx(
                'inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring',
                status === s ? 'border-foreground bg-foreground text-background' : 'border-border bg-card',
              )}
            >
              <input
                type="radio"
                name={`${id}-status`}
                value={s}
                checked={status === s}
                onChange={() => setStatus(s)}
                className="sr-only"
              />
              {s === 'ok' ? (
                <CircleCheck className="size-4" aria-hidden="true" />
              ) : (
                <Wrench className="size-4" aria-hidden="true" />
              )}
              {STATUS_LABEL[s]}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm">
        <span className="font-medium">Note (optional)</span>
        <textarea
          value={note}
          maxLength={2000}
          rows={2}
          onChange={(e) => setNote(e.target.value)}
          placeholder="For example: checked with Ramesh, the supplier asked for cash."
          className="mt-1 block w-full rounded-md border border-input bg-card px-3 py-2 text-sm placeholder:text-muted-foreground"
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {pending ? 'Saving…' : 'Save review'}
        </button>
        {onClear && flag.status !== 'open' ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setError(null);
              const previous = { status: flag.status, note: flag.note ?? '' };
              onSaved?.('open', '');
              start(async () => {
                const res = await onClear({ flagKey: flag.flagKey });
                if (!res.ok) {
                  onSaved?.(previous.status, previous.note);
                  setError(res.error ?? 'Could not undo. Please try again.');
                } else {
                  setStatus('ok');
                  setNote('');
                  setSaved(false);
                }
              });
            }}
            className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40 disabled:opacity-60"
          >
            Undo review
          </button>
        ) : null}
        <p role="status" aria-live="polite" className="text-sm">
          {error ? (
            <span className="text-destructive">{error}</span>
          ) : saved ? (
            <span className="text-success">Saved.</span>
          ) : null}
        </p>
      </div>
    </form>
  );
}

/**
 * FlagItem — one row of the red-flags inbox: severity, title, one-sentence case, amount, person, date and
 * status; expands to why it matters, the linked records and the review form.
 * Props: flag (FlagItemData), now? (frame.now), onReview? (async; omit for read-only), onClear? (async), defaultOpen?.
 */
export function FlagItem({
  flag,
  now,
  onReview,
  onClear,
  defaultOpen = false,
}: {
  flag: FlagItemData;
  now?: string;
  onReview?: ReviewHandler;
  onClear?: ClearHandler;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [status, setStatus] = useState<FlagReviewStatus>(flag.status);
  const [note, setNote] = useState(flag.note ?? '');
  const panelId = useId();
  const unread = status === 'open';

  return (
    <li className={cx('border-b border-border last:border-b-0', unread ? 'bg-card' : 'bg-secondary/30')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-3 py-3 text-left hover:bg-secondary/50 sm:px-4"
      >
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <SeverityChip severity={flag.severity} />
            <span className={cx('text-sm', unread ? 'font-semibold' : 'font-medium text-muted-foreground')}>
              {flag.title}
              {unread ? <span className="sr-only"> (not checked yet)</span> : null}
            </span>
            {status !== 'open' ? (
              <span
                className={cx(
                  'inline-flex items-center gap-1 rounded-full border px-2 text-xs leading-5',
                  status === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900',
                )}
              >
                {status === 'ok' ? (
                  <CircleCheck className="size-3.5" aria-hidden="true" />
                ) : (
                  <Wrench className="size-3.5" aria-hidden="true" />
                )}
                {STATUS_LABEL[status]}
              </span>
            ) : null}
          </span>
          <span className={cx('mt-1 block text-sm leading-5 text-muted-foreground', !open && 'sm:truncate')}>
            {flag.sentence}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {flag.person ? (
              <Avatar name={flag.person.name} initials={flag.person.initials} className="text-foreground" />
            ) : null}
            {flag.date ? <span>{day(flag.date)}</span> : null}
          </span>
        </span>
        <span className="flex items-center gap-2 self-start leading-6">
          {flag.amount !== null ? (
            <Money value={flag.amount} short className="text-sm font-semibold" />
          ) : null}
          <ChevronDown
            className={cx('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
        </span>
      </button>
      {open ? (
        <div id={panelId} className="space-y-4 px-3 pb-4 sm:px-4">
          <div className="rounded-lg border border-border bg-secondary/40 p-3 text-sm leading-6">
            <p className="font-medium">Why this matters</p>
            <p className="text-muted-foreground">{flag.why}</p>
          </div>
          {flag.at ? (
            <p className="text-xs text-muted-foreground">
              Entered: <When value={flag.at} now={now} />
            </p>
          ) : null}
          {flag.href || flag.links?.length ? (
            <ul className="flex flex-wrap gap-2 text-sm">
              {flag.href ? (
                <li>
                  <Link
                    href={flag.href}
                    className="inline-flex min-h-9 items-center rounded-md border border-border bg-card px-3 font-medium hover:border-foreground/40"
                  >
                    Open the record →
                  </Link>
                </li>
              ) : null}
              {flag.links?.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-9 items-center rounded-md border border-border bg-card px-3 hover:border-foreground/40"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              {flag.ruleHref ? (
                <li>
                  <Link
                    href={flag.ruleHref}
                    className="inline-flex min-h-9 items-center px-1 text-muted-foreground hover:underline"
                  >
                    All flags of this kind
                  </Link>
                </li>
              ) : null}
            </ul>
          ) : null}
          {status !== 'open' && note ? (
            <p className="text-sm">
              <span className="font-medium">Note: </span>
              {note}
              {flag.reviewedBy ? <span className="text-muted-foreground"> — {flag.reviewedBy}</span> : null}
            </p>
          ) : null}
          {onReview ? (
            <FlagReviewForm
              flag={{ ...flag, status, note }}
              onReview={onReview}
              onClear={onClear}
              onSaved={(s, n) => {
                setStatus(s);
                setNote(n);
              }}
            />
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** FlagList — the inbox container (a list of FlagItem). Props: children, label. */
export function FlagList({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ul aria-label={label} className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
      {children}
    </ul>
  );
}
