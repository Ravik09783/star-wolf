'use client';

/**
 * RecordView — the universal record page (/admin/insights/record/<id>): any bill, payment, party, item or
 * employee in one layout. Tabs: Summary · Items · Payments · History (versions, `?v=n`) · Related · Events ·
 * As printed (`?tab=print`, the tax-invoice sheet; Print prints only the sheet).
 */
import { FileSearch, Printer, ScrollText } from 'lucide-react';
import Link from 'next/link';
import {
  Avatar,
  Card,
  EmptyState,
  InfoTip,
  Money,
  Notice,
  RecordDetail,
  Shell,
  When,
} from '@/components/insights/ui';
import { num } from '@/lib/insights/format';
import type { RecordVM } from '@/lib/insights/views/record';
import { BADGE_TONE, Figures, SentenceList, TextLink } from './b/parts';
import { PrintInvoice } from './record/PrintInvoice';
import { EventsTab, HistoryTab, ItemsTab, PaymentsTab, RelatedTab } from './record/tabs';

const ACTION =
  'inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40';

function WhoCard({ vm }: { vm: RecordVM }) {
  const now = vm.frame.now;
  const historyHref = vm.tabs.find((t) => t.id === 'history')?.href;
  if (!vm.madeBy && !vm.changedBy && !vm.versions) return null;
  return (
    <Card
      title="Who made it and who changed it"
      info="Names come from the Tally user who saved the entry while signed in. Times are India time."
    >
      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">Entered by</dt>
          <dd className="mt-1 space-y-0.5 text-sm">
            {vm.madeBy ? (
              <Avatar name={vm.madeBy.name} initials={vm.madeBy.initials} />
            ) : (
              <span>Not known</span>
            )}
            {vm.madeAt ? (
              <When value={vm.madeAt} now={now} showTime className="block text-xs text-muted-foreground" />
            ) : null}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">{vm.deleted ? 'Deleted by' : 'Last changed by'}</dt>
          <dd className="mt-1 space-y-0.5 text-sm">
            {vm.changedBy ? (
              <Avatar name={vm.changedBy.name} initials={vm.changedBy.initials} />
            ) : (
              <span className="text-muted-foreground">Never changed</span>
            )}
            {vm.changedAt ? (
              <When value={vm.changedAt} now={now} showTime className="block text-xs text-muted-foreground" />
            ) : null}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            Saved versions
            <InfoTip text="Every save in Tally keeps a copy, so you can see what the record looked like before each change." />
          </dt>
          <dd className="mt-1 text-sm">
            {vm.versions ? (
              <TextLink href={historyHref}>
                {vm.versions === 1
                  ? '1 version — see its history'
                  : `${num(vm.versions)} versions — see what changed`}
              </TextLink>
            ) : (
              <span className="text-muted-foreground">No history yet</span>
            )}
          </dd>
        </div>
      </dl>
    </Card>
  );
}

function SummaryTab({ vm }: { vm: RecordVM }) {
  const a = vm.amount;
  return (
    <div className="space-y-5">
      {a ? (
        <div className="rounded-xl border border-border bg-secondary/40 px-4 py-3">
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            {a.label}
            <InfoTip text={a.info} />
          </p>
          <Money value={a.value} toggle className="font-sans text-3xl font-semibold tracking-tight" />
        </div>
      ) : null}
      <Figures figures={vm.figures} />
      <SentenceList sentences={vm.sentences} />
      <WhoCard vm={vm} />
    </div>
  );
}

/** Props: vm (RecordVM from buildRecordVM). */
export function RecordView({ vm }: { vm: RecordVM }) {
  const now = vm.frame.now;
  if (!vm.found) {
    return (
      <Shell frame={vm.frame}>
        <Card>
          <EmptyState
            icon={<FileSearch className="size-6" aria-hidden="true" />}
            title="We could not find this record"
            description={vm.empty}
            action={{ label: 'Search instead', href: vm.frame.searchHref }}
          />
        </Card>
      </Shell>
    );
  }
  const printTab = vm.tabs.find((t) => t.id === 'print');
  const party = vm.party;
  const actions = (
    <>
      {printTab && vm.tab !== 'print' ? (
        <Link href={printTab.href} className={ACTION}>
          <Printer className="size-4" aria-hidden="true" />
          As printed
        </Link>
      ) : null}
      {party ? (
        <Link href={party.href} className={ACTION}>
          <ScrollText className="size-4" aria-hidden="true" />
          {party.label}
        </Link>
      ) : null}
    </>
  );
  return (
    <Shell frame={vm.frame}>
      <div className="space-y-4">
        {vm.deleted ? (
          <Notice tone="warning" title="This record was deleted">
            Deleted{vm.changedBy ? ` by ${vm.changedBy.name}` : ''}
            {vm.changedAt ? (
              <>
                {' '}
                on <When value={vm.changedAt} now={now} showTime />
              </>
            ) : null}
            . It no longer counts in the books. Below is how it looked when it was last saved; the History tab
            shows every version.
          </Notice>
        ) : vm.cancelled ? (
          <Notice tone="warning" title="This bill is cancelled">
            A cancelled bill stays in Tally with its number but counts for nothing in the books.
          </Notice>
        ) : null}
        <RecordDetail
          headingLevel={vm.frame.headingInBody ? 1 : 2}
          kicker={vm.title.toLowerCase().startsWith(vm.kindWord.toLowerCase()) ? undefined : vm.kindWord}
          title={vm.title}
          subtitle={vm.subtitle || undefined}
          badges={vm.badges
            .filter((b, i) => vm.badges.findIndex((x) => x.label === b.label) === i)
            .map((b) => ({ label: b.label, tone: BADGE_TONE[b.tone] }))}
          facts={vm.facts.map((f) => ({
            label: f.label,
            value: f.href ? <TextLink href={f.href}>{f.value}</TextLink> : f.value,
            info: f.info,
          }))}
          tabs={vm.tabs.map((t) => ({ id: t.id, label: t.label, href: t.href, count: t.count }))}
          activeTab={vm.tab}
          actions={actions}
        >
          {vm.tab === 'summary' ? <SummaryTab vm={vm} /> : null}
          {vm.tab === 'items' ? <ItemsTab vm={vm} /> : null}
          {vm.tab === 'payments' ? <PaymentsTab vm={vm} /> : null}
          {vm.tab === 'history' ? <HistoryTab vm={vm} /> : null}
          {vm.tab === 'related' ? <RelatedTab vm={vm} /> : null}
          {vm.tab === 'events' ? <EventsTab vm={vm} /> : null}
          {vm.tab === 'print' ? <PrintInvoice print={vm.print} kindWord={vm.kindWord} /> : null}
        </RecordDetail>
      </div>
    </Shell>
  );
}
