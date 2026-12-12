/**
 * "Accounts at a glance" — the owner's four numbers and the serious problems in the books, shown on the
 * admin dashboard (/admin) for staff with the `insights` permission. Server component: render it inside
 * <Suspense fallback={<GlanceSkeleton />}> so the dashboard never waits for the books.
 * Data: loadInsights() (the Tally cloud books) → buildGlanceVM. Every number links into /admin/insights.
 */
import Link from 'next/link';
import { OctagonAlert } from 'lucide-react';
import { Panel } from '@/components/admin/ui';
import { cn } from '@/lib/utils';
import { day, plural, relative } from '@/lib/insights/format';
import { loadErrorText, loadInsights } from '@/lib/insights/server/load';
import { buildGlanceVM, type GlanceVM } from '@/lib/insights/views/glance';

const link =
  'rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function Body({ vm }: { vm: GlanceVM }) {
  return (
    <div className="space-y-4">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {vm.kpis.map((k) => (
          <li key={k.id} className="rounded-lg border border-border px-4 py-3">
            <Link href={k.href} className={cn(link, 'block text-sm text-muted-foreground')} title={k.info}>
              {k.label}
            </Link>
            <p className="mt-1 font-sans text-2xl font-semibold tabular-nums tracking-tight">{k.text}</p>
            {k.vsPrev ? (
              <p
                title={k.vsPrev.tooltip}
                className={cn(
                  'mt-0.5 text-xs',
                  k.vsPrev.good === true && 'text-success',
                  k.vsPrev.good === false && 'text-destructive',
                  k.vsPrev.good === null && 'text-muted-foreground',
                )}
              >
                {k.vsPrev.text}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      {vm.flags.length ? (
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal text-red-800">
            <OctagonAlert aria-hidden="true" className="size-4" />
            {plural(vm.critical, 'serious problem')} in the books
          </h3>
          <ul className="divide-y divide-border rounded-lg border border-red-200 bg-red-50/60">
            {vm.flags.map((f) => (
              <li key={f.flagKey} className="px-4 py-2.5 text-sm">
                <Link href={f.href} className={cn(link, 'font-medium text-foreground')}>
                  {f.title}
                </Link>
                <span className="block text-xs text-muted-foreground">{f.sentence}</span>
              </li>
            ))}
          </ul>
          {vm.critical > vm.flags.length ? (
            <Link
              href={vm.flagsHref}
              className={cn(link, 'mt-2 inline-block text-sm font-semibold text-brand-strong')}
            >
              See all {vm.critical} serious problems
            </Link>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No serious problems found in the books.
          {vm.open ? (
            <>
              {' '}
              <Link href={vm.allFlagsHref} className={cn(link, 'text-brand-strong')}>
                {plural(vm.open, 'smaller thing')} to check
              </Link>
              .
            </>
          ) : null}
        </p>
      )}
    </div>
  );
}

/** Async: loads the books and renders the panel. Never throws — a failed load shows a sentence instead. */
export async function GlanceWidget() {
  let vm: GlanceVM | null = null;
  let error = '';
  try {
    const r = await loadInsights();
    if ('ds' in r) vm = buildGlanceVM(r.ds);
    else error = loadErrorText(r);
  } catch {
    error = 'The books could not be loaded right now. Try again in a minute.';
  }
  const open = (
    <Link
      href={vm?.href ?? '/admin/insights'}
      className="text-sm font-semibold text-brand-strong hover:underline"
    >
      Open owner view
    </Link>
  );
  return (
    <Panel
      className="mb-6"
      title="Accounts at a glance"
      description={
        vm
          ? `${vm.companyName} · ${day(vm.asOf)}${vm.lastSavedAt ? ` · books saved ${relative(vm.lastSavedAt)}` : ''}${vm.source === 'demo' ? ' · demo data' : ''}`
          : 'From the Tally books'
      }
      actions={open}
    >
      {vm ? <Body vm={vm} /> : <p className="text-sm text-muted-foreground">{error}</p>}
    </Panel>
  );
}

/** Same frame as the panel, so nothing jumps when it arrives. */
export function GlanceSkeleton() {
  return (
    <Panel className="mb-6" title="Accounts at a glance" description="Loading the books…">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Loading">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[5.25rem] animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
        ))}
      </div>
    </Panel>
  );
}
