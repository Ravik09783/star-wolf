'use client';

import Link from 'next/link';
import { Card, cx, EmptyState, FilterChips, Shell, Tabs } from '@/components/insights/ui';
import type { ActivityVM } from '@/lib/insights/views/activity';
import {
  ClosedPanel,
  DatesPanel,
  DeletedPanel,
  DevicesPanel,
  EventsPanel,
  MastersPanel,
  NumberingPanel,
  PeoplePanel,
  SecurityPanel,
  SessionsPanel,
} from './activity/panels';
import { changeItem, ChipRow, Figures, PagedTimeline, Sentences, TextFilter } from './activity/shared';

/**
 * Activity & audit (section H): who did what in Tally, when, and what changed — timeline with inline
 * before→after, people, recycle bin, other actions, sessions, dates, closed periods, master changes,
 * bill numbers, exports, security and devices. Every tab and filter lives in the URL.
 */
/** Audit checks: shown as a wrapping row under the tabs, so twelve sections fit on a laptop screen. */
const CHECK_TABS = new Set(['dates', 'closed', 'masters', 'numbering', 'exports', 'security']);

export function ActivityView({ vm }: { vm: ActivityVM }) {
  const activeTab = vm.tabs.find((t) => t.active);
  const main = vm.tabs.filter((t) => !CHECK_TABS.has(t.id));
  const checks = vm.tabs.filter((t) => CHECK_TABS.has(t.id));
  return (
    <Shell frame={vm.frame}>
      <Figures figures={vm.summary} />
      <Sentences items={vm.sentences} note={vm.historyNote} />
      <div className="space-y-2">
        <Tabs tabs={main} active={vm.tab} ariaLabel="Activity sections" />
        <nav aria-label="Checks" className="flex flex-wrap items-center gap-1.5 print:hidden">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Checks
          </span>
          {checks.map((t) => (
            <Link
              key={t.id}
              href={t.href}
              aria-current={t.active ? 'page' : undefined}
              title={t.info}
              className={cx(
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                t.active
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
              )}
            >
              {t.label}
              {t.count !== null ? <span className="tabular-nums opacity-70">{t.count}</span> : null}
            </Link>
          ))}
        </nav>
        {activeTab?.info ? <p className="text-sm text-muted-foreground">{activeTab.info}</p> : null}
      </div>
      <TabBody vm={vm} />
    </Shell>
  );
}

function TabBody({ vm }: { vm: ActivityVM }) {
  switch (vm.tab) {
    case 'timeline': {
      const t = vm.timeline;
      if (!t) return null;
      return (
        <Card padded>
          <div className="space-y-3 border-b border-border pb-4">
            <ChipRow label="Action">
              <FilterChips chips={t.actionChips} label="Filter by action" />
            </ChipRow>
            {t.personChips.length > 2 ? (
              <ChipRow label="Person">
                <FilterChips chips={t.personChips} label="Filter by person" />
              </ChipRow>
            ) : null}
            <ChipRow label="Show">
              <FilterChips chips={t.kindChips} label="Filter by kind of record" />
            </ChipRow>
            <TextFilter
              keep={vm.keep}
              value={vm.q}
              label="Filter the changes"
              placeholder="Bill number, party, item or amount…"
            />
          </div>
          <div className="pt-2">
            <PagedTimeline
              items={t.items.map(changeItem)}
              now={vm.frame.now}
              empty={<EmptyState title="No changes" description={vm.empty} />}
            />
            {t.truncated ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Only the latest {t.items.length.toLocaleString('en-IN')} of {t.total.toLocaleString('en-IN')}{' '}
                changes are listed. Pick a shorter period or a filter to see older ones.
              </p>
            ) : null}
          </div>
        </Card>
      );
    }
    case 'people':
      return vm.people ? <PeoplePanel data={vm.people} vm={vm} /> : null;
    case 'deleted':
      return vm.deleted ? <DeletedPanel data={vm.deleted} vm={vm} /> : null;
    case 'events':
      return vm.events ? (
        <div className="space-y-4">
          <FilterChips chips={vm.events.chips} label="Filter by action" />
          <TextFilter
            keep={vm.keep}
            value={vm.q}
            label="Filter the actions"
            placeholder="Person, file, device…"
          />
          <EventsPanel
            rows={vm.events.rows}
            vm={vm}
            title="Other actions in Tally"
            description="Opening Tally, printing, exporting, sharing, importing, backups and sync problems."
            info="These are not changes to the books, but they show who looked at or took data out of Tally, and when."
          />
        </div>
      ) : null;
    case 'sessions':
      return vm.sessions ? <SessionsPanel data={vm.sessions} vm={vm} /> : null;
    case 'dates':
      return vm.dates ? <DatesPanel data={vm.dates} vm={vm} /> : null;
    case 'closed':
      return vm.closed ? <ClosedPanel data={vm.closed} vm={vm} /> : null;
    case 'masters':
      return vm.masters ? <MastersPanel data={vm.masters} vm={vm} /> : null;
    case 'numbering':
      return vm.numbering ? <NumberingPanel data={vm.numbering} vm={vm} /> : null;
    case 'exports':
      return vm.exports ? (
        <EventsPanel
          rows={vm.exports.rows}
          vm={vm}
          title="Exports, prints and backups"
          description="Every time data was printed, saved as PDF or Excel, shared, imported or backed up."
          info="Data that leaves Tally: useful to know who sent bills or the books out, and when."
        />
      ) : null;
    case 'security':
      return vm.security ? <SecurityPanel data={vm.security} vm={vm} /> : null;
    case 'devices':
      return vm.devices ? <DevicesPanel data={vm.devices} vm={vm} /> : null;
  }
}
