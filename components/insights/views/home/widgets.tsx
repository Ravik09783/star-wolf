'use client';

/** The widgets of the insights dashboard (components/insights/views/HomeView.tsx). Kit components only. */
import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  ActionChip,
  Avatar,
  Card,
  DataList,
  EmptyState,
  Heatmap,
  InfoTip,
  KpiTile,
  Money,
  ProgressBar,
  RankedBars,
  Sentence,
  SeverityChip,
  Sparkline,
  StatTile,
  When,
  actionOf,
  cx,
  type ChangeInfo,
  type DataColumn,
  type HeatCell,
} from '@/components/insights/ui';
import type { FeedItem } from '@/lib/insights/analytics/activity';
import type { ComparisonVM } from '@/lib/insights/analytics/trends';
import { inr, pct } from '@/lib/insights/format';
import type {
  AccountVM,
  FlagCardVM,
  HomeVM,
  KpiVM,
  PeriodCellVM,
  PeriodRowVM,
  RankVM,
  TargetVM,
} from '@/lib/insights/views/home';
import { formatOf } from './charts';

const linkCls =
  'rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function change(c: ComparisonVM | null, label: string): ChangeInfo | null {
  if (!c) return null;
  return { pct: c.pct, text: `${c.tooltip} (${c.text})`, label };
}

/** KPI goodWhenUp from a comparison (payables, tax, flags: down is good). */
function goodWhenUp(k: KpiVM): boolean {
  const c = k.vsPrev ?? k.vsLastYear;
  if (!c || c.good === null || c.direction === 'flat') return !['payables', 'tax', 'flags'].includes(k.id);
  return (c.direction === 'up') === c.good;
}

/* ------------------------------------------------------------------ KPIs --- */

export function KpiStrip({ kpis }: { kpis: KpiVM[] }) {
  return (
    <section
      aria-label="Key numbers"
      className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3"
    >
      {kpis
        .filter((k) => k.id !== 'flags')
        .map((k) => (
          <KpiTile
            key={k.id}
            label={k.label}
            value={k.value}
            format={formatOf(k.unit)}
            points={k.spark.map((p) => p.value)}
            pointsLabel={k.spark.length ? `${k.label} over the last ${k.spark.length} points` : undefined}
            vsPrevious={change(k.vsPrev, 'vs before')}
            vsLastYear={change(k.vsLastYear, 'vs last year')}
            goodWhenUp={goodWhenUp(k)}
            href={k.href}
            info={k.info}
            note={k.sub ? k.sub.text : undefined}
          />
        ))}
    </section>
  );
}

/* ----------------------------------------------------------------- tiles --- */

/** `critical` = open critical flags: the flags tile's red chip counts those, not every open flag. */
export function QuestionTiles({ tiles, critical = 0 }: { tiles: HomeVM['tiles']; critical?: number }) {
  const help = tiles.find((t) => t.id === 'help');
  return (
    <section aria-label="Your questions">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tiles
          .filter((t) => t.id !== 'help')
          .map((t) => (
            <StatTile
              key={t.id}
              question={t.question}
              answer={t.answer}
              sentence={t.info}
              href={t.href}
              icon={t.icon}
              linkLabel={t.id === 'search' ? 'Search' : 'See details'}
              badge={
                t.badge
                  ? t.badgeTone === 'critical'
                    ? { count: t.id === 'flags' && critical ? critical : t.badge, severity: 'critical' }
                    : { count: t.badge, severity: 'warning' }
                  : null
              }
              tone={t.id === 'flags' && t.badgeTone === 'critical' ? 'danger' : 'default'}
            />
          ))}
      </div>
      {help ? (
        <p className="mt-2 text-sm text-muted-foreground">
          New to accounting words?{' '}
          <Link href={help.href} className={cx(linkCls, 'text-brand-strong')}>
            See what they mean →
          </Link>
        </p>
      ) : null}
    </section>
  );
}

/* --------------------------------------------------------------- flags --- */

function FlagRows({ items }: { items: FlagCardVM[] }) {
  return (
    <ul className="divide-y divide-border">
      {items.map((f) => (
        <li
          key={f.flagKey}
          className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:gap-3"
        >
          <SeverityChip severity={f.severity} className="shrink-0 self-start" />
          <div className="min-w-0 flex-1">
            <Link href={f.href} className={cx(linkCls, 'block')}>
              {f.title}
            </Link>
            <p className="mt-0.5 text-sm text-muted-foreground">{f.sentence}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-sm sm:flex-col sm:items-end sm:gap-0.5">
            {f.amount !== null ? <Money value={f.amount} short className="font-semibold" /> : null}
            {f.date ? (
              <When value={f.date} showRelative={false} compact className="text-xs text-muted-foreground" />
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Pinned above the dashboard while serious red flags are open. */
export function PinnedFlags({ flags }: { flags: HomeVM['flags'] }) {
  const critical = flags.items.filter((f) => f.severity === 'critical');
  if (!flags.critical || !critical.length) return null;
  return (
    <section
      aria-labelledby="pinned-flags"
      className="mb-4 rounded-xl border border-destructive/40 bg-destructive/[0.04] p-4 shadow-soft sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2
          id="pinned-flags"
          className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal"
        >
          <SeverityChip severity="critical" count={flags.critical} />
          Needs your attention now
        </h2>
        <Link
          href={`${flags.href}${flags.href.includes('?') ? '&' : '?'}severity=critical`}
          className={cx(linkCls, 'text-sm')}
        >
          See all critical flags →
        </Link>
      </div>
      <FlagRows items={critical.slice(0, 3)} />
    </section>
  );
}

export function FlagsCard({ flags }: { flags: HomeVM['flags'] }) {
  return (
    <Card
      title="Serious red flags"
      info="Entries a careful owner would look at twice: deleted or changed bills, big cash payments, and so on."
      actions={
        <Link href={flags.href} className={cx(linkCls, 'text-sm')}>
          All flags →
        </Link>
      }
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {(['critical', 'warning', 'info'] as const).map((s) => (
          <Link
            key={s}
            href={`${flags.href}${flags.href.includes('?') ? '&' : '?'}severity=${s}`}
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SeverityChip severity={s} count={flags[s]} />
          </Link>
        ))}
      </div>
      {flags.items.length ? (
        <FlagRows items={flags.items} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Nothing serious to check. New flags appear here as soon as the accountant saves.
        </p>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------ sentences --- */

export function SentencesCard({ sentences }: { sentences: HomeVM['sentences'] }) {
  return (
    <Card title="Your business in short" info="Written from the books each time the page loads.">
      {sentences.length ? (
        <ul className="space-y-2.5">
          {sentences.map((s) => (
            <li key={s.id} className="flex gap-2.5 text-[0.9375rem] leading-6">
              <span
                aria-hidden="true"
                className={cx(
                  'mt-2 size-2 shrink-0 rounded-full',
                  s.tone === 'good' && 'bg-success',
                  s.tone === 'bad' && 'bg-destructive',
                  s.tone === 'warn' && 'bg-warning',
                  s.tone === 'neutral' && 'bg-muted-foreground/50',
                )}
              />
              <Sentence text={s.text} href={s.href} linkText="See" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Not enough entries yet to say anything.</p>
      )}
    </Card>
  );
}

/* --------------------------------------------------------------- periods --- */

function Cell({ c }: { c: PeriodCellVM | undefined }) {
  if (!c) return <span className="text-muted-foreground">—</span>;
  const good = c.vsPrev.good;
  return (
    <div className="text-right">
      <Link href={c.href} className={cx(linkCls, 'tabular-nums')} title={inr(c.value)}>
        <Money value={c.value} short />
      </Link>
      <div
        className={cx(
          'text-xs tabular-nums',
          good === true && 'text-success',
          good === false && 'text-destructive',
          good === null && 'text-muted-foreground',
        )}
        title={c.vsPrev.tooltip}
      >
        {c.vsPrev.text.replace(/ vs .*/, '')}
        <span className="sr-only">. {c.vsPrev.tooltip}</span>
      </div>
    </div>
  );
}

export function PeriodsCard({ rows }: { rows: PeriodRowVM[] }) {
  const metric = (r: PeriodRowVM, m: PeriodCellVM['metric']) => r.cells.find((c) => c.metric === m);
  const col = (m: PeriodCellVM['metric'], header: string, info: string): DataColumn<PeriodRowVM> => ({
    key: m,
    header,
    info,
    align: 'right',
    mobile: 'meta',
    cell: (r) => <Cell c={metric(r, m)} />,
    exportValue: (r) => metric(r, m)?.value ?? 0,
  });
  return (
    <Card
      title="Today, this week, this month and this year"
      info="Each number is compared with the period just before it (same number of days). Without GST."
    >
      <DataList
        rows={rows}
        rowKey={(r) => r.key}
        exportName="Periods"
        columns={[
          {
            key: 'period',
            header: 'Period',
            mobile: 'title',
            cell: (r) => (
              <Link href={r.href} className={linkCls}>
                {r.label}
              </Link>
            ),
            exportValue: (r) => r.label,
          },
          col('sales', 'Sales', 'What you billed customers, without GST, after returns.'),
          col('purchases', 'Purchases', 'What you bought for resale or production, without GST.'),
          col('expenses', 'Expenses', 'Rent, salaries, power and other running costs.'),
          col('profit', 'Profit', 'Sales minus the cost of goods sold and the expenses.'),
        ]}
      />
    </Card>
  );
}

/* --------------------------------------------------------- margins, runway --- */

export function MarginsCard({ margins }: { margins: HomeVM['margins'] }) {
  return (
    <Card title="Margins" info="How much of every ₹100 of sales is left at each step.">
      <ul className="space-y-3">
        {margins.map((m) => (
          <li key={m.id} className="flex items-start justify-between gap-3">
            <span className="flex items-center gap-1.5 text-sm">
              {m.label}
              <InfoTip text={m.info} />
            </span>
            <span className="text-right">
              <Link href={m.href} className={cx(linkCls, 'text-lg tabular-nums')}>
                {m.value === null ? '—' : pct(m.value)}
              </Link>
              {m.vsPrev ? (
                <span className="block text-xs text-muted-foreground" title={m.vsPrev.tooltip}>
                  {m.vsPrev.text}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function RunwayCard({ runway }: { runway: HomeVM['runway'] }) {
  const months = runway.months;
  return (
    <Card title="How long would the cash last?" info={runway.info}>
      <Link
        href={runway.href}
        className={cx(linkCls, 'block font-sans text-3xl font-semibold tracking-tight')}
      >
        {months === null
          ? 'No spending'
          : months >= 24
            ? '2 years +'
            : `${months >= 10 ? Math.round(months) : months.toFixed(1)} months`}
      </Link>
      <p className="mt-1 text-sm text-muted-foreground">{runway.text}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Comes in a month</dt>
          <dd>
            <Money value={runway.monthlyIn} short sign tone="in" />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Goes out a month</dt>
          <dd>
            <Money value={-runway.monthlyOut} short sign tone="out" />
          </dd>
        </div>
      </dl>
    </Card>
  );
}

/* --------------------------------------------------------------- accounts --- */

export function AccountsCard({ accounts }: { accounts: AccountVM[] }) {
  return (
    <Card
      title="Cash and bank accounts"
      info="Balance now in each cash and bank account, and its last 30 days."
    >
      {accounts.length ? (
        <ul className="divide-y divide-border">
          {accounts.map((a) => (
            <li key={a.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <Link href={a.href} className={cx(linkCls, 'block truncate')}>
                  {a.name}
                </Link>
                <span className="text-xs text-muted-foreground" title={a.vs30Days.tooltip}>
                  {a.kind === 'cash' ? 'Cash' : 'Bank'} · {a.vs30Days.text.replace('vs ', 'vs ')}
                </span>
              </div>
              <Sparkline
                points={a.trend.map((p) => p.value)}
                label={`${a.name}, last 30 days`}
                width={72}
                height={24}
                className="hidden shrink-0 min-[420px]:block"
              />
              <Money
                value={a.balance}
                short
                className={cx('shrink-0 text-right font-semibold', a.balance < 0 && 'text-destructive')}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No cash or bank accounts"
          description="Cash and bank ledgers appear here once your accountant creates them in Tally."
        />
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ ranks --- */

export function RankCard({
  title,
  info,
  items,
  empty,
}: {
  title: string;
  info: string;
  items: RankVM[];
  empty: string;
}) {
  return (
    <Card>
      <RankedBars
        title={title}
        info={info}
        summary={
          items.length ? `${items[0]!.name} is first with ${pct(items[0]!.share)} of the total.` : empty
        }
        items={items.map((r) => ({
          key: r.id || r.name,
          label: r.name,
          value: r.value,
          href: r.href,
          note: r.sub ?? undefined,
        }))}
        limit={5}
        emptyText={empty}
      />
    </Card>
  );
}

/* --------------------------------------------------------------- tax due --- */

const TAX_STATUS: Record<HomeVM['taxDue'][number]['status'], string> = {
  filed: 'text-success',
  late: 'text-destructive',
  soon: 'text-warning',
  ok: 'text-muted-foreground',
};

export function TaxDueCard({ items, href }: { items: HomeVM['taxDue']; href: string }) {
  return (
    <Card
      title="Tax to pay, and by when"
      info="GST returns and TDS deposits for last month, with their last dates."
      actions={
        <Link href={href} className={cx(linkCls, 'text-sm')}>
          Taxes →
        </Link>
      }
    >
      {items.length ? (
        <ul className="divide-y divide-border">
          {items.map((t) => (
            <li key={`${t.kind}-${t.due}`} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <Link href={t.href} className={cx(linkCls, 'block')}>
                  {t.what}
                </Link>
                <span className={cx('text-xs font-medium', TAX_STATUS[t.status])}>{t.statusText}</span>
                <span className="text-xs text-muted-foreground"> · {t.dueText}</span>
              </div>
              <Money value={t.amount} short className="shrink-0 font-semibold" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nothing due. GST and TDS dues appear once there are taxed bills.
        </p>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ feed --- */

const noSubscribe = () => () => {};

/** Latest changes; items saved since the owner last looked carry a "New" badge (ids kept in localStorage). */
export function FeedCard({ feed, storageKey, href }: { feed: FeedItem[]; storageKey: string; href: string }) {
  const newest = feed.reduce((m, f) => Math.max(m, f.id), 0);
  // The newest id the owner had seen when this list was last on screen (null on the server).
  const stored = useSyncExternalStore(
    noSubscribe,
    () => window.localStorage.getItem(storageKey),
    () => null,
  );
  const seen = Number(stored ?? '0') || 0;
  useEffect(() => {
    // What is on screen now counts as seen once the owner leaves (or the list refreshes with newer items).
    const save = () => {
      if (newest > (Number(window.localStorage.getItem(storageKey) ?? '0') || 0))
        window.localStorage.setItem(storageKey, String(newest));
    };
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [storageKey, newest]);
  const fresh = seen === 0 ? 0 : feed.filter((f) => f.id > seen).length;
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          Latest changes in Tally
          {fresh ? (
            <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-brand-foreground">
              {fresh} new
            </span>
          ) : null}
        </span>
      }
      info="Every save in Tally, newest first, with who did it. Updates every minute while this page is open."
      actions={
        <Link href={href} className={cx(linkCls, 'text-sm')}>
          All activity →
        </Link>
      }
    >
      {feed.length ? (
        <ol className="divide-y divide-border" aria-live="polite">
          {feed.slice(0, 8).map((f) => (
            <li key={f.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
              <Avatar name={f.personName} initials={f.initials} size="sm" hideName />
              <div className="min-w-0 flex-1 text-sm">
                <p>
                  <span className="font-medium">{f.personName}</span>{' '}
                  <Link href={f.href} className={cx(linkCls, 'font-normal')}>
                    {f.sentence.charAt(0).toLowerCase() + f.sentence.slice(1)}
                  </Link>
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <ActionChip action={actionOf(f.op)} label={f.actionLabel} />
                  <span title={f.atText}>{f.relative}</span>
                  {seen && f.id > seen ? <span className="font-semibold text-brand-strong">New</span> : null}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          title="No changes yet"
          description="Entries appear here a few seconds after your accountant saves them in Tally (signed-in cloud mode)."
        />
      )}
    </Card>
  );
}

/* --------------------------------------------------------------- targets --- */

export function TargetsCard({
  targets,
  onSave,
}: {
  targets: TargetVM[];
  onSave?: (t: { sales: number; collections: number }) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const value = (id: TargetVM['id']) => targets.find((t) => t.id === id)?.target ?? 0;
  const [sales, setSales] = useState(String(value('sales') || ''));
  const [collections, setCollections] = useState(String(value('collections') || ''));
  const anySet = targets.some((t) => t.target > 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!onSave) return;
    setBusy(true);
    setError(null);
    const res = await onSave({ sales: Number(sales) || 0, collections: Number(collections) || 0 });
    setBusy(false);
    if (!res.ok) setError(res.error ?? 'Could not save.');
    else {
      setSaved('Saved. The bars update in a moment.');
      setEditing(false);
    }
  }

  return (
    <Card
      title="Targets this month"
      info="Set a monthly sales and collection target; the bars show how far you are, and what is needed each remaining day."
      actions={
        onSave ? (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="rounded-md border border-border px-2.5 py-1 text-sm hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-expanded={editing}
          >
            {editing ? 'Close' : anySet ? 'Change targets' : 'Set targets'}
          </button>
        ) : null
      }
    >
      {editing ? (
        <form onSubmit={submit} className="mb-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ['sales', 'Sales target for the month (₹)', sales, setSales],
              ['collections', 'Collection target for the month (₹)', collections, setCollections],
            ] as const
          ).map(([id, label, v, set]) => (
            <label key={id} className="grid gap-1 text-sm">
              {label}
              <input
                type="number"
                min={0}
                step={1000}
                inputMode="numeric"
                value={v}
                onChange={(e) => set(e.target.value)}
                className="h-10 rounded-md border border-input bg-card px-3 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          ))}
          <div className="flex items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save targets'}
            </button>
            <span className="text-xs text-muted-foreground">Leave empty for no target.</span>
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive sm:col-span-2">
              {error}
            </p>
          ) : null}
        </form>
      ) : null}
      {saved ? (
        <p role="status" className="mb-3 text-sm text-success">
          {saved}
        </p>
      ) : null}
      <div className="space-y-4">
        {targets.map((t) =>
          t.target > 0 ? (
            <div key={t.id}>
              <ProgressBar
                label={t.label}
                done={t.actual}
                target={t.target}
                daysLeft={t.daysLeft}
                info={t.info}
                href={t.href}
              />
              {t.daysLeft >= 0 && t.actual < t.target ? (
                <p className={cx('mt-1 text-xs', t.onTrack ? 'text-muted-foreground' : 'text-destructive')}>
                  About <Money value={t.perDayNeeded} short /> a day needed
                  {t.onTrack ? ' — on track.' : ' — behind the pace.'}
                </p>
              ) : (
                <p className="mt-1 text-xs text-success">Target reached.</p>
              )}
            </div>
          ) : (
            <div key={t.id} className="text-sm">
              <span className="font-medium">{t.label}:</span>{' '}
              <Link href={t.href} className={linkCls}>
                <Money value={t.actual} short />
              </Link>{' '}
              <span className="text-muted-foreground">so far — {t.text}</span>
            </div>
          ),
        )}
      </div>
    </Card>
  );
}

/* --------------------------------------------------------------- activity --- */

export function HeatmapCard({ heatmap }: { heatmap: HomeVM['activity']['heatmap'] }) {
  const cells: HeatCell[] = [];
  heatmap.cells.forEach((row, day) =>
    row.forEach((value, hour) => {
      if (value > 0) cells.push({ day, hour, value, href: heatmap.href });
    }),
  );
  const total = cells.reduce((s, c) => s + c.value, 0);
  const busiest = cells.reduce<HeatCell | null>((m, c) => (!m || c.value > m.value ? c : m), null);
  const LONG: Record<string, string> = {
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday',
    Fri: 'Friday',
    Sat: 'Saturday',
    Sun: 'Sunday',
  };
  const DAYS = heatmap.rows.map((d) => `${LONG[d] ?? d}s`);
  return (
    <Card>
      <Heatmap
        title="When entries are saved"
        info={heatmap.info}
        summary={
          busiest
            ? `${total} saves; busiest on ${DAYS[busiest.day]} around ${busiest.hour}:00 (India time).`
            : 'No saves in this time.'
        }
        cells={cells}
        rows={heatmap.rows}
      />
    </Card>
  );
}

export function PeopleCard({ people, href }: { people: HomeVM['activity']['people']; href: string }) {
  return (
    <Card
      title="Who is entering"
      info="Changes saved by each person in the last 30 days."
      actions={
        <Link href={href} className={cx(linkCls, 'text-sm')}>
          People →
        </Link>
      }
    >
      {people.length ? (
        <ul className="divide-y divide-border">
          {people.map((p) => (
            <li key={p.id ?? p.name} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <Avatar name={p.name} initials={p.initials} size="sm" hideName />
              <div className="min-w-0 flex-1">
                <Link href={p.href} className={cx(linkCls, 'block truncate')}>
                  {p.name}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {p.created} made · {p.altered} changed · {p.deleted} deleted · {p.cancelled} cancelled
                </span>
              </div>
              <div className="shrink-0 text-right">
                <span className="block font-semibold tabular-nums">{p.total}</span>
                {p.last ? (
                  <When value={p.last} showTime={false} compact className="text-xs text-muted-foreground" />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No one has saved anything in the last 30 days.</p>
      )}
    </Card>
  );
}
