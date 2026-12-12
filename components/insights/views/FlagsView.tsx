'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Card,
  EmptyState,
  FilterChips,
  FlagItem,
  FlagList,
  Notice,
  SeverityChip,
  Shell,
  cx,
  type FlagItemData,
  type ClearHandler,
  type ReviewHandler,
} from '@/components/insights/ui';
import { num } from '@/lib/insights/format';
import type { FlagItemVM, FlagsVM } from '@/lib/insights/views/flags';
import { ChipRow, Sentences, TextFilter } from './activity/shared';

/** The server action (or the harness stand-in) that stores a review in `insights_flag_reviews`. */
export type SaveReview = (input: {
  companyId: string;
  flagKey: string;
  ruleId: string;
  status: 'ok' | 'action';
  note: string;
  fingerprint: string;
}) => Promise<{ ok: boolean; error?: string }>;

/** The server action (or harness stand-in) that removes a review (the flag shows as new again). */
export type ClearReview = (input: {
  companyId: string;
  flagKey: string;
}) => Promise<{ ok: boolean; error?: string }>;

function toFlag(f: FlagItemVM): FlagItemData {
  return {
    flagKey: f.flagKey,
    ruleId: f.ruleId,
    title: f.title,
    why: f.why,
    sentence: f.sentence,
    severity: f.severity,
    amount: f.amount,
    date: f.date,
    at: f.at,
    person: f.person ? { name: f.person.name, initials: f.person.initials } : null,
    status: f.status,
    note: f.review?.note ?? null,
    reviewedBy: f.review?.by?.name ?? null,
    reviewedAt: f.review?.at ?? null,
    fingerprint: f.fingerprint,
    href: f.href,
    links: f.records.slice(1),
    ruleHref: f.ruleHref,
  };
}

const STEP = 25;

/**
 * Red flags inbox (section I): like an e-mail inbox — severity, title, the case in one sentence, amount,
 * person, date; filters by status, severity, kind, person and rule; "Checked – OK" / "Needs action" with
 * a note. Reviewed flags stay closed until the record changes again.
 */
export function FlagsView({
  vm,
  saveReview,
  clearReview,
}: {
  vm: FlagsVM;
  saveReview?: SaveReview;
  clearReview?: ClearReview;
}) {
  const [shown, setShown] = useState(STEP);
  const onReview: ReviewHandler | undefined = saveReview
    ? async (input) => {
        try {
          const r = await saveReview({ ...input, companyId: vm.companyId });
          return { ok: r.ok, error: r.ok ? undefined : (r.error ?? 'Could not save the review.') };
        } catch {
          return { ok: false, error: 'Could not save the review. Please try again.' };
        }
      }
    : undefined;
  const onClear: ClearHandler | undefined = clearReview
    ? async ({ flagKey }) => {
        try {
          const r = await clearReview({ companyId: vm.companyId, flagKey });
          return { ok: r.ok, error: r.ok ? undefined : (r.error ?? 'Could not undo the review.') };
        } catch {
          return { ok: false, error: 'Could not undo the review. Please try again.' };
        }
      }
    : undefined;
  const c = vm.counts;
  const activeRule = vm.rules.find((r) => r.active);

  return (
    <Shell frame={vm.frame}>
      <section aria-label="Open flags by severity" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(
          [
            ['critical', c.critical, 'Critical', 'Look at these first: money may be lost or the law broken.'],
            ['warning', c.warning, 'Warnings', 'Unusual entries worth a second look.'],
            ['info', c.info, 'For information', 'Good to know; often fine.'],
          ] as const
        ).map(([sev, n, label, hint]) => {
          const chip = vm.severityChips.find((x) => x.id === sev);
          return (
            <Link
              key={sev}
              href={chip?.href ?? '#'}
              aria-current={chip?.active ? 'true' : undefined}
              className={cx(
                'rounded-xl border bg-card p-4 shadow-soft transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                chip?.active ? 'border-foreground' : 'border-border',
              )}
            >
              <SeverityChip severity={sev} />
              <span className="mt-2 block font-sans text-2xl font-semibold tabular-nums tracking-tight">
                {num(n)}
                <span className="ml-1.5 text-sm font-normal text-muted-foreground">open</span>
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {label}: {hint}
              </span>
            </Link>
          );
        })}
        <Link
          href={vm.statusChips.find((x) => x.id === 'action')?.href ?? '#'}
          className="rounded-xl border border-border bg-card p-4 shadow-soft transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="text-xs font-medium text-muted-foreground">Reviewed</span>
          <span className="mt-2 block font-sans text-2xl font-semibold tabular-nums tracking-tight">
            {num(c.action + c.ok)}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {num(c.action)} need action · {num(c.ok)} checked OK
          </span>
        </Link>
      </section>

      <Sentences items={vm.sentences} />

      {vm.historyMissing ? (
        <Notice tone="info">
          Flags about changes, deletions and entry times need the change history, which is recorded from the
          moment it is switched on (database migration 13). Until then only flags read from the books
          themselves appear.
        </Notice>
      ) : null}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          <Card padded>
            <div className="space-y-3">
              <ChipRow label="Status">
                <FilterChips chips={vm.statusChips} label="Filter by review status" />
              </ChipRow>
              <ChipRow label="Severity">
                <FilterChips chips={vm.severityChips} label="Filter by severity" />
              </ChipRow>
              {vm.categoryChips.length > 2 ? (
                <ChipRow label="Kind">
                  <FilterChips chips={vm.categoryChips} label="Filter by kind of problem" />
                </ChipRow>
              ) : null}
              {vm.personChips.length > 2 ? (
                <ChipRow label="Person">
                  <FilterChips chips={vm.personChips} label="Filter by person" />
                </ChipRow>
              ) : null}
              <TextFilter
                keep={vm.keep}
                value={vm.q}
                label="Filter the flags"
                placeholder="Party, bill, amount…"
              />
              {activeRule ? (
                <p className="text-sm">
                  Showing only <strong>{activeRule.title}</strong>.{' '}
                  <Link href={activeRule.href} className="font-medium text-brand-strong hover:underline">
                    Show every rule
                  </Link>
                </p>
              ) : null}
            </div>
          </Card>

          {vm.items.length ? (
            <>
              <FlagList label="Red flags">
                {vm.items.slice(0, shown).map((f) => (
                  <FlagItem
                    key={f.flagKey}
                    flag={toFlag(f)}
                    now={vm.frame.now}
                    onReview={onReview}
                    onClear={onClear}
                  />
                ))}
              </FlagList>
              {vm.items.length > shown ? (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => setShown((n) => n + STEP)}
                    className="rounded-md border border-border bg-card px-3 py-1.5 font-medium hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Show {Math.min(STEP, vm.items.length - shown)} more
                  </button>
                  <span className="text-muted-foreground">
                    Showing {num(shown)} of {num(vm.items.length)}
                    {vm.truncated ? ` (latest ${num(vm.items.length)} of ${num(vm.total)})` : ''}
                  </span>
                </div>
              ) : null}
            </>
          ) : (
            <Card>
              <EmptyState title="Nothing suspicious here" description={vm.empty} />
            </Card>
          )}
        </div>

        <Card
          title="By rule"
          info="Each rule looks for one kind of problem. Click one to see only its flags; click it again to see all."
          className="xl:sticky xl:top-[calc(var(--insights-sticky,0px)+1rem)] xl:self-start"
          padded={false}
        >
          <ul className="max-h-[32rem] divide-y divide-border overflow-y-auto">
            {vm.rules.map((r) => (
              <li key={r.id}>
                <Link
                  href={r.href}
                  aria-current={r.active ? 'true' : undefined}
                  className={cx(
                    'flex items-center justify-between gap-3 px-4 py-2 text-sm hover:bg-foreground/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5',
                    r.active && 'bg-foreground/[0.05] font-semibold',
                    !r.count && 'text-muted-foreground',
                  )}
                >
                  <span className="min-w-0">{r.title}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    {r.count ? (
                      <SeverityChip severity={r.severity} count={r.count} />
                    ) : (
                      <span className="text-xs">0</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Shell>
  );
}
