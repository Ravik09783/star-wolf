/**
 * Activity and audit (section H), from the server-written history (`tally_record_history`) and the event
 * log (`tally_events`). Tabs:
 *
 *   timeline · people (+ ?person=<id>) · deleted (recycle bin) · events · sessions · dates (back / future
 *   dated) · closed (changes in closed periods / after a GST return was filed) · masters (changes that
 *   matter) · numbering (gaps and reuse) · exports · security · devices (unsynced entries)
 *
 * Times are the server's (when the cloud received the save), shown in India time.
 */
import { numericPartOf } from '@/lib/tally/engine/books';
import { isEnvelope } from '@/lib/tally/security/crypto';
import { round2 } from '@/lib/tally/format';
import type { ISODate, Kind } from '@/lib/tally/types';
import { personOf } from '../dataset';
import { ruleById, thresholdOf } from '../flags';
import { buildFrame, type FrameVM } from '../frame';
import { dateTime, day, inr, ist, plural } from '../format';
import {
  describeChange,
  diffRecord,
  displayOp,
  KIND_WORDS,
  NOISE_KINDS,
  OP_LABELS,
  rawVoucherTotal,
  recordLabel,
} from '../history';
import { BASE_WORDS, ledgerName } from '../ledgers';
import { pageById, recordHref } from '../pages';
import { fyLabel, fyStartOf } from '../periods';
import { selfHref, sharedParams } from '../query';
import type { Dataset, EventRow, HistoryRow, InsightsQuery } from '../types';
import {
  capped,
  diffVM,
  matches,
  personVM,
  type ChipVM,
  type DiffVM,
  type FigureVM,
  type LinkVM,
  type PersonVM,
  type TabVM,
} from './parts';
import { deviceOf, detailText, eventWord } from './record';

type Data = Record<string, unknown>;

export const ACTIVITY_TABS = [
  'timeline',
  'people',
  'deleted',
  'events',
  'sessions',
  'dates',
  'closed',
  'masters',
  'numbering',
  'exports',
  'security',
  'devices',
] as const;
export type ActivityTab = (typeof ACTIVITY_TABS)[number];

const TAB_LABELS: Record<ActivityTab, string> = {
  timeline: 'Timeline',
  people: 'People',
  deleted: 'Deleted',
  events: 'Other actions',
  sessions: 'Sessions',
  dates: 'Old / future dates',
  closed: 'Closed periods',
  masters: 'Master changes',
  numbering: 'Bill numbers',
  exports: 'Exports',
  security: 'Security',
  devices: 'Devices',
};

const TAB_INFO: Record<ActivityTab, string> = {
  timeline: 'Every entry made, changed or deleted, newest first.',
  people: 'What each person did, day by day, and the hours they work.',
  deleted: 'Everything deleted, with its last content (read-only recycle bin).',
  events: 'Things done in Tally that are not entries: opening, printing, exporting, sharing…',
  sessions: 'When each person started and stopped working each day, and from which device.',
  dates: 'Entries typed in long after their date, or dated in the future.',
  closed: 'Entries changed after the year was closed or after that month’s GST return was filed.',
  masters:
    'Changes to parties and accounts that matter: bank details, GSTIN, credit limit, opening balance, renames.',
  numbering: 'Missing or repeated bill numbers.',
  exports: 'Data taken out of Tally: prints, PDFs, Excel exports, shares and backups.',
  security: 'Changes to Tally users, roles and passwords (TallyVault).',
  devices: 'Computers using Tally and whether they hold entries not yet saved to the cloud.',
};

const ACTION_TONE: Record<string, 'good' | 'warn' | 'bad' | 'neutral'> = {
  create: 'good',
  alter: 'warn',
  delete: 'bad',
  purge: 'bad',
  cancel: 'bad',
  uncancel: 'warn',
  restore: 'warn',
};

/* ------------------------------------------------------------------ VMs --- */

export interface TimelineItemVM {
  id: number;
  recordId: string;
  at: string;
  date: ISODate;
  person: PersonVM;
  /** The person's activity (People tab), null when unknown. */
  personHref: string | null;
  action: string;
  actionWord: string;
  tone: 'good' | 'warn' | 'bad' | 'neutral';
  kind: Kind;
  kindWord: string;
  record: string;
  href: string;
  historyHref: string;
  sentence: string;
  amount: number | null;
  /** Business date of the entry (vouchers). */
  entryDate: ISODate | null;
  diff: DiffVM | null;
}

export interface PersonDayVM {
  date: ISODate;
  created: number;
  altered: number;
  deleted: number;
  cancelled: number;
  first: string;
  last: string;
  href: string;
  /** One line for the day: "3 new · 1 changed · 1 cancelled · 1 deleted" (only the non-zero parts). */
  summary: string;
}

/** The day line of a person's activity; every kind of action counts, cancellations included. */
export function daySummaryLine(d: {
  created: number;
  altered: number;
  cancelled: number;
  deleted: number;
}): string {
  return [
    d.created && `${d.created} new`,
    d.altered && `${d.altered} changed`,
    d.cancelled && `${d.cancelled} cancelled`,
    d.deleted && `${d.deleted} deleted`,
  ]
    .filter(Boolean)
    .join(' · ');
}

export interface PersonActivityVM {
  person: PersonVM;
  href: string;
  timelineHref: string;
  created: number;
  altered: number;
  deleted: number;
  cancelled: number;
  total: number;
  firstAt: string | null;
  lastAt: string | null;
  days: PersonDayVM[];
  /** [weekday 0=Sun..6][hour 0..23] → saves (India time). */
  heatmap: number[][];
  sentence: string;
}

export interface EventRowVM {
  id: number;
  at: string;
  event: string;
  word: string;
  person: PersonVM;
  detail: string;
  /** The record the action was about (print, PDF, share…), when it still exists. */
  href: string | null;
  device: string;
  ip: string;
}

export interface DeletedRowVM {
  recordId: string;
  href: string;
  kind: Kind;
  kindWord: string;
  label: string;
  amount: number | null;
  party: string | null;
  entryDate: ISODate | null;
  deletedAt: string;
  deletedBy: PersonVM;
  madeAt: string | null;
  madeBy: PersonVM | null;
  sentence: string;
}

export interface SessionRowVM {
  key: string;
  date: ISODate;
  person: PersonVM;
  first: string;
  last: string;
  minutes: number;
  saves: number;
  events: number;
  devices: string[];
  ips: string[];
  href: string;
}

export interface DatedRowVM {
  historyId: number;
  recordId: string;
  href: string;
  label: string;
  entryDate: ISODate;
  enteredAt: string;
  days: number;
  direction: 'back' | 'future';
  person: PersonVM;
  amount: number | null;
  sentence: string;
}

export interface ClosedRowVM {
  historyId: number;
  recordId: string;
  href: string;
  label: string;
  action: string;
  actionWord: string;
  entryDate: ISODate;
  at: string;
  person: PersonVM;
  reason: string;
  sentence: string;
}

export interface MasterChangeVM {
  historyId: number;
  recordId: string;
  href: string;
  label: string;
  kindWord: string;
  change: 'bank' | 'gstin' | 'credit-limit' | 'opening' | 'rename' | 'moved' | 'deleted' | 'pan' | 'created';
  changeWord: string;
  before: string;
  after: string;
  at: string;
  person: PersonVM;
  tone: 'bad' | 'warn' | 'neutral';
  sentence: string;
}

export interface NumberingRowVM {
  key: string;
  voucherType: string;
  fy: string;
  issue: 'gap' | 'duplicate' | 'reused';
  issueWord: string;
  numbers: string;
  sentence: string;
  links: LinkVM[];
}

export interface SecurityRowVM {
  key: string;
  at: string;
  person: PersonVM;
  sentence: string;
  href: string | null;
}

export interface DeviceRowVM {
  key: string;
  device: string;
  person: PersonVM;
  lastSeen: string;
  unsynced: number;
  lastSyncAt: string | null;
  ip: string;
  sentence: string;
}

export interface ActivityVM {
  frame: FrameVM;
  tab: ActivityTab;
  tabs: TabVM[];
  summary: FigureVM[];
  sentences: string[];
  /** History is loaded from this time only (older changes are not shown). */
  historyNote: string;
  /** Current filters as hidden inputs for the text-filter form (everything but q / page). */
  keep: Record<string, string>;
  /** The text filter in force. */
  q: string;
  timeline?: {
    items: TimelineItemVM[];
    actionChips: ChipVM[];
    kindChips: ChipVM[];
    personChips: ChipVM[];
    total: number;
    truncated: boolean;
  };
  people?: {
    rows: PersonActivityVM[];
    selected: (PersonActivityVM & { timeline: TimelineItemVM[]; events: EventRowVM[] }) | null;
  };
  deleted?: { rows: DeletedRowVM[]; total: number; truncated: boolean };
  events?: { rows: EventRowVM[]; chips: ChipVM[]; total: number; truncated: boolean };
  sessions?: { rows: SessionRowVM[]; total: number; truncated: boolean };
  dates?: { rows: DatedRowVM[]; backDays: number; futureDays: number; total: number; truncated: boolean };
  closed?: { rows: ClosedRowVM[]; total: number; truncated: boolean };
  masters?: { rows: MasterChangeVM[]; total: number; truncated: boolean };
  numbering?: { rows: NumberingRowVM[] };
  exports?: { rows: EventRowVM[]; total: number; truncated: boolean };
  security?: { rows: SecurityRowVM[] };
  devices?: { rows: DeviceRowVM[]; unsyncedDevices: number };
  empty: string;
}

const PATH = pageById('activity').href;

/**
 * selfHref for this page. The shared links leave out period=month (the site-wide default), but this
 * page defaults to 'week', so a chosen 'month' must stay explicit in its own links.
 */
/** Query params of a link, as hidden-input pairs. */
function keepOf(href: string): Record<string, string> {
  return Object.fromEntries(new URL(href, 'http://insights').searchParams);
}

function self(q: InsightsQuery, patch: Record<string, string | number | null | undefined> = {}): string {
  return selfHref(PATH, q, { ...(q.period.key === 'month' ? { period: 'month' } : {}), ...patch });
}
const MASTER_KINDS: ReadonlySet<Kind> = new Set<Kind>([
  'ledger',
  'stockItem',
  'employee',
  'group',
  'stockGroup',
  'stockCategory',
  'godown',
  'unit',
  'voucherType',
  'costCentre',
  'payHead',
  'company',
]);

/* -------------------------------------------------------------- helpers --- */

function inPeriodTs(q: InsightsQuery, ts: string): boolean {
  const d = ist(ts).date;
  return d >= q.period.from && d <= q.period.to;
}

function contentOf(h: HistoryRow): Data | null {
  if (h.data && Object.keys(h.data).length) return h.data;
  if (h.oldData && Object.keys(h.oldData).length) return h.oldData;
  return null;
}

function entryDateOf(h: HistoryRow): ISODate | null {
  if (h.kind !== 'voucher') return null;
  const d = contentOf(h);
  return d && typeof d.date === 'string' ? d.date.slice(0, 10) : null;
}

/** Keys that hold ids: useless to an owner, so the record is linked instead of its id printed. */
const ID_KEY = /^(id|.*_id|.*[a-z]Id)$/;

export function eventRowVM(ds: Dataset, e: EventRow, q?: InsightsQuery): EventRowVM {
  const raw = e.detail ?? {};
  const recordId = [raw.recordId, raw.record_id].find((v): v is string => typeof v === 'string' && v !== '');
  const known = !!recordId && (ds.historyByRecord.has(recordId) || ds.books.voucherById.has(recordId));
  return {
    id: e.id,
    at: e.at,
    event: e.event,
    word: eventWord(e.event),
    person: personVM(ds, e.userId),
    detail: detailText(Object.fromEntries(Object.entries(raw).filter(([k]) => !ID_KEY.test(k)))),
    href: known && q && recordId ? recordHref(recordId, undefined, sharedParams(q)) : null,
    device: deviceOf(e.userAgent),
    ip: e.ip ?? '',
  };
}

export function timelineItemVM(
  ds: Dataset,
  q: InsightsQuery,
  h: HistoryRow,
  withDiff = true,
): TimelineItemVM {
  const keep = sharedParams(q);
  const op = displayOp(h);
  const content = contentOf(h);
  const diff =
    withDiff && h.op === 'alter' && h.data !== undefined && h.oldData !== undefined
      ? diffRecord(ds.books, h.kind, h.oldData ?? null, h.data ?? null)
      : null;
  return {
    id: h.id,
    recordId: h.recordId,
    at: h.changedAt,
    date: ist(h.changedAt).date,
    person: personVM(ds, h.changedBy),
    personHref: h.changedBy
      ? self(q, { tab: 'people', person: h.changedBy, action: null, kind: null })
      : null,
    action: op,
    actionWord: OP_LABELS[op],
    tone: ACTION_TONE[op] ?? 'neutral',
    kind: h.kind,
    kindWord:
      h.kind === 'voucher' && content
        ? (BASE_WORDS[ds.books.voucherTypes.get(String(content.voucherTypeId))?.data.base ?? 'Journal'] ??
          'Entry')
        : (KIND_WORDS[h.kind] ?? 'Record'),
    record: recordLabel(ds, h.recordId, h.kind, content),
    href: recordHref(h.recordId, undefined, keep),
    historyHref: recordHref(h.recordId, 'history', keep),
    sentence: describeChange(ds, h),
    amount: h.kind === 'voucher' && content ? rawVoucherTotal(content) : null,
    entryDate: entryDateOf(h),
    diff: diff ? diffVM(diff) : null,
  };
}

/** History rows of the period, newest first, with the timeline filters applied. */
export function filteredHistory(
  ds: Dataset,
  q: InsightsQuery,
  opts: { ignoreAction?: boolean; ignorePerson?: boolean; ignoreKind?: boolean } = {},
): HistoryRow[] {
  const kind = q.params.kind ?? 'business';
  const action = q.params.action ?? null;
  const person = q.params.person ?? null;
  const out: HistoryRow[] = [];
  for (let i = ds.history.length - 1; i >= 0; i--) {
    const h = ds.history[i]!;
    if (!inPeriodTs(q, h.changedAt)) continue;
    if (!opts.ignoreKind) {
      if (kind === 'vouchers' && h.kind !== 'voucher') continue;
      if (kind === 'masters' && (h.kind === 'voucher' || NOISE_KINDS.has(h.kind))) continue;
      if (kind === 'business' && NOISE_KINDS.has(h.kind)) continue;
    }
    if (!opts.ignorePerson && person && h.changedBy !== person) continue;
    if (!opts.ignoreAction && action) {
      const op = displayOp(h);
      if (action === 'delete' ? op !== 'delete' && op !== 'purge' : op !== action) continue;
    }
    out.push(h);
  }
  return out;
}

/* ---------------------------------------------------------------- people --- */

function personActivity(
  ds: Dataset,
  q: InsightsQuery,
  personId: string | null,
  rows: HistoryRow[],
): PersonActivityVM {
  const days = new Map<ISODate, PersonDayVM>();
  const heatmap = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  let created = 0;
  let altered = 0;
  let deleted = 0;
  let cancelled = 0;
  let firstAt: string | null = null;
  let lastAt: string | null = null;
  for (const h of rows) {
    const t = ist(h.changedAt);
    const op = displayOp(h);
    let d = days.get(t.date);
    if (!d) {
      d = {
        date: t.date,
        created: 0,
        altered: 0,
        deleted: 0,
        cancelled: 0,
        first: h.changedAt,
        last: h.changedAt,
        href: self(
          { ...q, tab: 'timeline' },
          { tab: 'timeline', person: personId ?? '', period: 'custom', from: t.date, to: t.date },
        ),
        summary: '',
      };
      days.set(t.date, d);
    }
    if (h.changedAt < d.first) d.first = h.changedAt;
    if (h.changedAt > d.last) d.last = h.changedAt;
    if (op === 'create') {
      created++;
      d.created++;
    } else if (op === 'delete' || op === 'purge') {
      deleted++;
      d.deleted++;
    } else if (op === 'cancel') {
      cancelled++;
      d.cancelled++;
    } else {
      altered++;
      d.altered++;
    }
    heatmap[t.weekday]![t.hour]!++;
    if (!firstAt || h.changedAt < firstAt) firstAt = h.changedAt;
    if (!lastAt || h.changedAt > lastAt) lastAt = h.changedAt;
  }
  for (const d of days.values()) d.summary = daySummaryLine(d);
  const person = personVM(ds, personId);
  const total = created + altered + deleted + cancelled;
  const parts = [
    created && `made ${plural(created, 'entry', 'entries')}`,
    altered && `changed ${altered}`,
    cancelled && `cancelled ${cancelled}`,
    deleted && `deleted ${deleted}`,
  ].filter(Boolean) as string[];
  return {
    person,
    href: self(q, { tab: 'people', person: personId ?? '' }),
    timelineHref: self(q, { tab: 'timeline', person: personId ?? '' }),
    created,
    altered,
    deleted,
    cancelled,
    total,
    firstAt,
    lastAt,
    days: [...days.values()].sort((a, b) => (a.date < b.date ? 1 : -1)),
    heatmap,
    sentence: total
      ? `${person.name} ${parts.join(', ')} ${q.period.phrase}.`
      : `${person.name} saved nothing ${q.period.phrase}.`,
  };
}

/* -------------------------------------------------------------- builder --- */

export function buildActivityVM(ds: Dataset, q: InsightsQuery): ActivityVM {
  const tab: ActivityTab = (ACTIVITY_TABS as readonly string[]).includes(q.tab ?? '')
    ? (q.tab as ActivityTab)
    : 'timeline';
  const keep = sharedParams(q);
  // `?person=` narrows the figures and sentences too, so they match the list below them.
  const who = q.params.person ?? null;
  const inPeriod = ds.history.filter(
    (h) => inPeriodTs(q, h.changedAt) && !NOISE_KINDS.has(h.kind) && (!who || h.changedBy === who),
  );
  const evInPeriod = ds.events.filter((e) => inPeriodTs(q, e.at) && (!who || e.userId === who));
  const people = new Set(inPeriod.map((h) => h.changedBy ?? ''));
  const deletes = inPeriod.filter((h) => h.op === 'delete' || h.op === 'purge');
  const alters = inPeriod.filter((h) => h.op === 'alter');
  const ph = q.period.phrase;
  const summary: FigureVM[] = [
    {
      label: 'Changes saved',
      value: inPeriod.length,
      unit: 'count',
      href: self(q, { tab: 'timeline', action: null }),
      info: 'Every save of an entry or master in the period (new, changed or deleted).',
    },
    {
      label: 'People',
      value: people.size,
      unit: 'count',
      href: self(q, { tab: 'people', person: null }),
      info: 'How many people saved something in the period.',
    },
    {
      label: 'Changed after saving',
      value: alters.length,
      unit: 'count',
      href: self(q, { tab: 'timeline', action: 'alter' }),
      info: 'Entries opened and saved again with changes.',
      tone: alters.length ? 'warn' : 'neutral',
    },
    {
      label: 'Deleted',
      value: deletes.length,
      unit: 'count',
      href: self(q, { tab: 'deleted' }),
      info: 'Entries and masters deleted in the period.',
      tone: deletes.length ? 'bad' : 'good',
    },
  ];
  const sentences: string[] = [];
  if (inPeriod.length) {
    const byPerson = new Map<string, number>();
    for (const h of inPeriod) byPerson.set(h.changedBy ?? '', (byPerson.get(h.changedBy ?? '') ?? 0) + 1);
    const top = [...byPerson.entries()].sort((a, b) => b[1] - a[1])[0]!;
    sentences.push(
      `${plural(inPeriod.length, 'change')} saved ${ph} by ${plural(people.size, 'person', 'people')}; most by ${personOf(ds, top[0] || null).name} (${top[1]}).`,
    );
  } else sentences.push(`Nothing was saved in Tally ${ph}.`);
  if (deletes.length)
    sentences.push(
      `${plural(deletes.length, 'record')} ${deletes.length === 1 ? 'was' : 'were'} deleted ${ph}.`,
    );

  const historyNote = ds.historyFrom
    ? `Showing changes saved since ${dateTime(ds.historyFrom)}.`
    : ds.history.length
      ? `Change history starts on ${dateTime(ds.history[0]!.changedAt)}.`
      : 'No change history yet. It is recorded from the moment the history feature is switched on (database migration 13).';

  const counts: Partial<Record<ActivityTab, number>> = {
    timeline: inPeriod.length,
    deleted: deletes.length,
    events: evInPeriod.filter((e) => e.event !== 'heartbeat').length,
  };
  const vm: ActivityVM = {
    frame: buildFrame(ds, q, 'activity', {
      defaultPeriod: 'week',
      breadcrumbs: tab === 'timeline' ? [] : [{ label: TAB_LABELS[tab] }],
    }),
    tab,
    tabs: ACTIVITY_TABS.map((t) => ({
      id: t,
      label: TAB_LABELS[t],
      count: counts[t] ?? null,
      href: self(q, {
        tab: t === 'timeline' ? null : t,
        action: null,
        kind: null,
        person: null,
        event: null,
      }),
      active: t === tab,
      info: TAB_INFO[t],
    })),
    summary,
    sentences,
    historyNote,
    keep: keepOf(self(q, { q: null })),
    q: q.q,
    empty: '',
  };

  switch (tab) {
    case 'timeline': {
      const rows = filteredHistory(ds, q).filter(
        (h) => !q.q || matches(q.q, describeChange(ds, h), recordLabel(ds, h.recordId, h.kind, contentOf(h))),
      );
      const c = capped(rows);
      const items = c.rows.map((h, i) => timelineItemVM(ds, q, h, i < 1000));
      const forChips = filteredHistory(ds, q, { ignoreAction: true });
      const action = q.params.action ?? null;
      const actionChips: ChipVM[] = (
        [
          ['all', 'Everything'],
          ['create', 'Created'],
          ['alter', 'Changed'],
          ['cancel', 'Cancelled'],
          ['delete', 'Deleted'],
          ['restore', 'Brought back'],
        ] as const
      ).map(([id, label]) => ({
        id,
        label,
        count:
          id === 'all'
            ? forChips.length
            : forChips.filter((h) =>
                id === 'delete' ? ['delete', 'purge'].includes(displayOp(h)) : displayOp(h) === id,
              ).length,
        href: self(q, { action: id === 'all' ? null : id }),
        active: (action ?? 'all') === id,
      }));
      const kind = q.params.kind ?? 'business';
      const kindRows = filteredHistory(ds, q, { ignoreKind: true });
      const kindChips: ChipVM[] = (
        [
          ['business', 'Entries and masters'],
          ['vouchers', 'Entries only'],
          ['masters', 'Masters only'],
          ['all', 'Everything (incl. Tally bookkeeping)'],
        ] as const
      ).map(([id, label]) => ({
        id,
        label,
        count:
          id === 'all'
            ? kindRows.length
            : id === 'vouchers'
              ? kindRows.filter((h) => h.kind === 'voucher').length
              : id === 'masters'
                ? kindRows.filter((h) => h.kind !== 'voucher' && !NOISE_KINDS.has(h.kind)).length
                : kindRows.filter((h) => !NOISE_KINDS.has(h.kind)).length,
        href: self(q, { kind: id === 'business' ? null : id }),
        active: kind === id,
      }));
      const personRows = filteredHistory(ds, q, { ignorePerson: true });
      const byPerson = new Map<string, number>();
      for (const h of personRows) byPerson.set(h.changedBy ?? '', (byPerson.get(h.changedBy ?? '') ?? 0) + 1);
      const personChips: ChipVM[] = [
        {
          id: 'all',
          label: 'Everyone',
          count: personRows.length,
          href: self(q, { person: null }),
          active: !q.params.person,
        },
        ...[...byPerson.entries()]
          .sort((a, b) => b[1] - a[1])
          .map(([id, n]) => ({
            id,
            label: personOf(ds, id || null).name,
            count: n,
            href: self(q, { person: id }),
            active: q.params.person === id,
          })),
      ];
      vm.timeline = { items, actionChips, kindChips, personChips, total: c.total, truncated: c.truncated };
      vm.empty = ds.history.length
        ? `Nothing matches ${ph}. Try a longer period or clear the filters.`
        : 'No changes recorded yet. Changes appear here a few seconds after your accountant saves in Tally (signed-in cloud mode).';
      break;
    }
    case 'people': {
      const byPerson = new Map<string, HistoryRow[]>();
      for (const h of inPeriod) {
        const k = h.changedBy ?? '';
        const l = byPerson.get(k);
        if (l) l.push(h);
        else byPerson.set(k, [h]);
      }
      const rows = [...byPerson.entries()]
        .map(([id, list]) => personActivity(ds, q, id || null, list))
        .sort((a, b) => b.total - a.total);
      const sel = q.params.person ?? null;
      let selected: NonNullable<ActivityVM['people']>['selected'] = null;
      if (sel) {
        const mine = inPeriod.filter((h) => (h.changedBy ?? '') === sel);
        const pa = personActivity(ds, q, sel, mine);
        selected = {
          ...pa,
          timeline: [...mine]
            .reverse()
            .slice(0, 300)
            .map((h) => timelineItemVM(ds, q, h)),
          events: evInPeriod
            .filter((e) => (e.userId ?? '') === sel && e.event !== 'heartbeat')
            .reverse()
            .slice(0, 300)
            .map((e) => eventRowVM(ds, e, q)),
        };
        vm.frame.breadcrumbs.push({ label: pa.person.name });
      }
      vm.people = { rows, selected };
      vm.empty = `Nobody saved anything ${ph}.`;
      break;
    }
    case 'deleted':
      vm.deleted = capped(deletedRows(ds, q));
      vm.empty = `Nothing was deleted ${ph}.`;
      break;
    case 'events': {
      const ev = q.params.event ?? null;
      const list = evInPeriod.filter((e) => e.event !== 'heartbeat' && (!ev || e.event === ev)).reverse();
      const types = new Map<string, number>();
      for (const e of evInPeriod)
        if (e.event !== 'heartbeat') types.set(e.event, (types.get(e.event) ?? 0) + 1);
      vm.events = {
        ...capped(
          list
            .filter((e) =>
              matches(q.q, eventWord(e.event), detailText(e.detail ?? {}), personOf(ds, e.userId).name),
            )
            .map((e) => eventRowVM(ds, e, q)),
        ),
        chips: [
          {
            id: 'all',
            label: 'All',
            count: [...types.values()].reduce((s, n) => s + n, 0),
            href: self(q, { event: null }),
            active: !ev,
          },
          ...[...types.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([id, n]) => ({
              id,
              label: eventWord(id),
              count: n,
              href: self(q, { event: id }),
              active: ev === id,
            })),
        ],
      };
      vm.empty = `No other actions recorded ${ph}. Tally reports prints, exports, backups and similar actions here once they are switched on.`;
      break;
    }
    case 'sessions':
      vm.sessions = capped(sessionRows(ds, q, inPeriod, evInPeriod));
      vm.empty = `Nobody worked in Tally (cloud mode) ${ph}.`;
      break;
    case 'dates': {
      const back = ruleById('back-dated-entry');
      const fut = ruleById('future-dated-entry');
      const backDays = back ? thresholdOf(ds, back, 'days') : 15;
      const futureDays = fut ? thresholdOf(ds, fut, 'days') : 1;
      vm.dates = { ...capped(datedRows(ds, q, inPeriod, backDays, futureDays)), backDays, futureDays };
      vm.empty = `No entries ${ph} were typed in more than ${plural(backDays, 'day')} after their date or dated in the future.`;
      break;
    }
    case 'closed':
      vm.closed = capped(closedRows(ds, q, inPeriod));
      vm.empty = `No entries of closed periods were changed ${ph}.`;
      break;
    case 'masters':
      vm.masters = capped(masterRows(ds, q, inPeriod));
      vm.empty = `No important master changes ${ph}.`;
      break;
    case 'numbering':
      vm.numbering = { rows: numberingRows(ds, q) };
      vm.empty = 'No missing or repeated numbers in the bills of this financial year.';
      break;
    case 'exports': {
      const kinds = /^(print|pdf|export|backup|restore|share\.|import\.)/;
      vm.exports = capped(
        evInPeriod
          .filter((e) => kinds.test(e.event))
          .reverse()
          .map((e) => eventRowVM(ds, e, q)),
      );
      vm.empty = `No prints, exports, shares or backups recorded ${ph}.`;
      break;
    }
    case 'security':
      vm.security = { rows: securityRows(ds, q) };
      vm.empty = `No security changes ${ph}.`;
      break;
    case 'devices': {
      const rows = deviceRows(ds);
      vm.devices = { rows, unsyncedDevices: rows.filter((r) => r.unsynced > 0).length };
      vm.empty =
        'No device has checked in yet. Devices appear here once Tally reports them (the "heartbeat" event).';
      break;
    }
  }
  void keep;
  return vm;
}

/* ----------------------------------------------------------------- tabs --- */

/** The recycle bin: records deleted in the period, with their last content. */
export function deletedRows(ds: Dataset, q: InsightsQuery): DeletedRowVM[] {
  const keep = sharedParams(q);
  const out: DeletedRowVM[] = [];
  for (let i = ds.history.length - 1; i >= 0; i--) {
    const h = ds.history[i]!;
    if ((h.op !== 'delete' && h.op !== 'purge') || NOISE_KINDS.has(h.kind) || !inPeriodTs(q, h.changedAt))
      continue;
    const rows = ds.historyByRecord.get(h.recordId) ?? [];
    // Still deleted now (not brought back later)?
    if (
      rows[rows.length - 1] !== h &&
      rows.slice(rows.indexOf(h) + 1).some((x) => x.op === 'restore' || x.op === 'create')
    )
      continue;
    let content: Data | null = h.oldData && Object.keys(h.oldData).length ? h.oldData : null;
    for (let j = rows.indexOf(h) - 1; j >= 0 && !content; j--) content = contentOf(rows[j]!);
    const made = rows.find((x) => x.op === 'create') ?? null;
    const label = recordLabel(ds, h.recordId, h.kind, content);
    const amount = h.kind === 'voucher' && content ? rawVoucherTotal(content) : null;
    const partyId = content && typeof content.partyLedgerId === 'string' ? content.partyLedgerId : null;
    const party = partyId && ds.books.ledgers.has(partyId) ? ledgerName(ds.books, partyId) : null;
    const entryDate =
      h.kind === 'voucher' && content && typeof content.date === 'string' ? content.date : null;
    const by = personVM(ds, h.changedBy);
    out.push({
      recordId: h.recordId,
      href: recordHref(h.recordId, 'history', keep),
      kind: h.kind,
      kindWord: KIND_WORDS[h.kind] ?? 'Record',
      label,
      amount,
      party,
      entryDate,
      deletedAt: h.changedAt,
      deletedBy: by,
      madeAt: made?.changedAt ?? null,
      madeBy: made ? personVM(ds, made.changedBy) : null,
      sentence: `${label}${amount ? ` for ${inr(amount)}` : ''}${party ? ` (${party})` : ''}${entryDate ? `, dated ${day(entryDate)}` : ''} — deleted by ${by.name} on ${dateTime(h.changedAt)}.`,
    });
  }
  return out.filter((r) => matches(q.q, r.sentence));
}

function sessionRows(ds: Dataset, q: InsightsQuery, hist: HistoryRow[], events: EventRow[]): SessionRowVM[] {
  const m = new Map<string, SessionRowVM & { devSet: Set<string>; ipSet: Set<string> }>();
  const touch = (userId: string | null, at: string, kind: 'save' | 'event', e?: EventRow) => {
    const date = ist(at).date;
    const key = `${userId ?? ''}|${date}`;
    let r = m.get(key);
    if (!r) {
      r = {
        key,
        date,
        person: personVM(ds, userId),
        first: at,
        last: at,
        minutes: 0,
        saves: 0,
        events: 0,
        devices: [],
        ips: [],
        href: self(q, {
          tab: 'timeline',
          person: userId ?? '',
          period: 'custom',
          from: date,
          to: date,
        }),
        devSet: new Set(),
        ipSet: new Set(),
      };
      m.set(key, r);
    }
    if (at < r.first) r.first = at;
    if (at > r.last) r.last = at;
    if (kind === 'save') r.saves++;
    else r.events++;
    if (e?.userAgent) r.devSet.add(deviceOf(e.userAgent));
    if (e?.ip) r.ipSet.add(e.ip);
  };
  for (const h of hist) touch(h.changedBy, h.changedAt, 'save');
  for (const e of events) touch(e.userId, e.at, 'event', e);
  return [...m.values()]
    .map(({ devSet, ipSet, ...r }) => ({
      ...r,
      devices: [...devSet],
      ips: [...ipSet],
      minutes: Math.round((Date.parse(r.last) - Date.parse(r.first)) / 60000),
    }))
    .sort((a, b) => (a.date === b.date ? (a.first < b.first ? 1 : -1) : a.date < b.date ? 1 : -1));
}

function datedRows(
  ds: Dataset,
  q: InsightsQuery,
  hist: HistoryRow[],
  backDays: number,
  futureDays: number,
): DatedRowVM[] {
  const keep = sharedParams(q);
  const out: DatedRowVM[] = [];
  for (const h of hist) {
    if (h.kind !== 'voucher' || h.op !== 'create') continue;
    const content =
      contentOf(h) ?? (ds.books.voucherById.get(h.recordId)?.data as unknown as Data | undefined) ?? null;
    if (!content || typeof content.date !== 'string') continue;
    const entryDate = content.date.slice(0, 10);
    const entered = ist(h.changedAt).date;
    const days = Math.round((Date.parse(entered) - Date.parse(entryDate)) / 86400000);
    const direction = days > backDays ? 'back' : -days > futureDays ? 'future' : null;
    if (!direction) continue;
    const label = recordLabel(ds, h.recordId, 'voucher', content);
    const person = personVM(ds, h.changedBy);
    out.push({
      historyId: h.id,
      recordId: h.recordId,
      href: recordHref(h.recordId, undefined, keep),
      label,
      entryDate,
      enteredAt: h.changedAt,
      days: Math.abs(days),
      direction,
      person,
      amount: rawVoucherTotal(content),
      sentence:
        direction === 'back'
          ? `${label} is dated ${day(entryDate)} but ${person.name} typed it in on ${day(entered)} — ${plural(days, 'day')} later.`
          : `${label} is dated ${day(entryDate)}, ${plural(-days, 'day')} after ${person.name} typed it in (${day(entered)}).`,
    });
  }
  return out.sort((a, b) => b.days - a.days);
}

/** Month (MMYYYY) → the latest filing date of GSTR-1 / GSTR-3B covering it. */
function gstFiledMonths(ds: Dataset): Map<string, { ret: string; filedOn: ISODate }> {
  const m = new Map<string, { ret: string; filedOn: ISODate }>();
  for (const f of ds.books.data.gstFilings ?? []) {
    const months: string[] = [];
    if (f.from && f.to) {
      for (let d = f.from.slice(0, 7); d <= f.to.slice(0, 7);) {
        months.push(`${d.slice(5, 7)}${d.slice(0, 4)}`);
        const [y, mm] = d.split('-').map(Number);
        d = mm === 12 ? `${y! + 1}-01` : `${y}-${String(mm! + 1).padStart(2, '0')}`;
      }
    } else months.push(f.period);
    for (const k of months) {
      const prev = m.get(k);
      if (!prev || f.filedOn < prev.filedOn) m.set(k, { ret: f.ret, filedOn: f.filedOn });
    }
  }
  return m;
}

function closedRows(ds: Dataset, q: InsightsQuery, hist: HistoryRow[]): ClosedRowVM[] {
  const keep = sharedParams(q);
  const filed = gstFiledMonths(ds);
  const fyStart = ds.books.data.fyStart;
  const out: ClosedRowVM[] = [];
  for (const h of hist) {
    if (h.kind !== 'voucher') continue;
    const entryDate = entryDateOf(h) ?? ds.books.voucherById.get(h.recordId)?.data.date ?? null;
    if (!entryDate) continue;
    const changed = ist(h.changedAt).date;
    const reasons: string[] = [];
    if (fyStartOf(entryDate, fyStart) < fyStartOf(changed, fyStart))
      reasons.push(`${fyLabel(entryDate, fyStart)} had already ended`);
    const f = filed.get(`${entryDate.slice(5, 7)}${entryDate.slice(0, 4)}`);
    if (f && f.filedOn < changed)
      reasons.push(`the ${f.ret} return for that month was filed on ${day(f.filedOn)}`);
    if (!reasons.length) continue;
    const op = displayOp(h);
    const label = recordLabel(ds, h.recordId, 'voucher', contentOf(h));
    const person = personVM(ds, h.changedBy);
    out.push({
      historyId: h.id,
      recordId: h.recordId,
      href: recordHref(h.recordId, 'history', keep),
      label,
      action: op,
      actionWord: OP_LABELS[op],
      entryDate,
      at: h.changedAt,
      person,
      reason: reasons.join(' and '),
      sentence: `${person.name} ${OP_LABELS[op].toLowerCase()} ${label} (dated ${day(entryDate)}) on ${dateTime(h.changedAt)}, after ${reasons.join(' and ')}.`,
    });
  }
  return out.reverse();
}

function masterRows(ds: Dataset, q: InsightsQuery, hist: HistoryRow[]): MasterChangeVM[] {
  const keep = sharedParams(q);
  const out: MasterChangeVM[] = [];
  const CHANGE_WORDS: Record<MasterChangeVM['change'], string> = {
    bank: 'Bank details changed',
    gstin: 'GSTIN changed',
    pan: 'PAN changed',
    'credit-limit': 'Credit limit changed',
    opening: 'Opening balance changed',
    rename: 'Renamed',
    moved: 'Moved to another group',
    deleted: 'Deleted',
    created: 'New party',
  };
  for (const h of hist) {
    if (!MASTER_KINDS.has(h.kind)) continue;
    const content = contentOf(h);
    const label = recordLabel(ds, h.recordId, h.kind, content);
    const person = personVM(ds, h.changedBy);
    const push = (
      change: MasterChangeVM['change'],
      before: string,
      after: string,
      tone: MasterChangeVM['tone'],
    ) =>
      out.push({
        historyId: h.id,
        recordId: h.recordId,
        href: recordHref(h.recordId, 'history', keep),
        label,
        kindWord: KIND_WORDS[h.kind] ?? 'Record',
        change,
        changeWord: CHANGE_WORDS[change],
        before,
        after,
        at: h.changedAt,
        person,
        tone,
        sentence: `${person.name}: ${CHANGE_WORDS[change].toLowerCase()} — ${label}${before || after ? ` (${before || '(blank)'} → ${after || '(blank)'})` : ''}, ${dateTime(h.changedAt)}.`,
      });
    if (h.op === 'delete' || h.op === 'purge') {
      if (['ledger', 'stockItem', 'employee'].includes(h.kind)) push('deleted', '', '', 'bad');
      continue;
    }
    if (h.op === 'create') {
      if (
        h.kind === 'ledger' &&
        content &&
        typeof content.groupId === 'string' &&
        (ds.books.isUnder(content.groupId, 'Sundry Creditors') ||
          ds.books.isUnder(content.groupId, 'Sundry Debtors'))
      )
        push('created', '', String(content.name ?? ''), 'neutral');
      continue;
    }
    if (h.op !== 'alter' || h.data === undefined || h.oldData === undefined) continue;
    const d = diffRecord(ds.books, h.kind, h.oldData ?? null, h.data ?? null);
    for (const f of d.fields) {
      if (f.field === 'bank') push('bank', f.before, f.after, 'bad');
      else if (f.field === 'gstin') push('gstin', f.before, f.after, 'warn');
      else if (f.field === 'pan') push('pan', f.before, f.after, 'warn');
      else if (f.field === 'creditLimit') push('credit-limit', f.before, f.after, 'warn');
      else if (['openingBalance', 'openingValue', 'openingQty', 'booksFrom', 'fyStart'].includes(f.field))
        push('opening', f.before, f.after, 'bad');
      else if (f.field === 'name') push('rename', f.before, f.after, 'warn');
      else if (f.field === 'groupId' || f.field === 'parentId') push('moved', f.before, f.after, 'warn');
    }
  }
  return out.reverse();
}

/** Voucher number gaps / duplicates / reuse per voucher type (automatic numbering) per financial year. */
export function numberingRows(ds: Dataset, q: InsightsQuery): NumberingRowVM[] {
  const b = ds.books;
  const keep = sharedParams(q);
  const fyStart = b.data.fyStart;
  const fys = new Set([fyStartOf(q.period.from, fyStart), fyStartOf(q.period.to, fyStart)]);
  const out: NumberingRowVM[] = [];
  // Deleted vouchers' numbers per type (from history).
  const deletedNums = new Map<string, { number: string; recordId: string; date: string }[]>();
  for (const [id, rows] of ds.historyByRecord) {
    if (rows[0]?.kind !== 'voucher' || b.voucherById.has(id)) continue;
    const last = [...rows].reverse().map(contentOf).find(Boolean);
    if (!last || typeof last.voucherTypeId !== 'string') continue;
    const l = deletedNums.get(last.voucherTypeId) ?? [];
    l.push({ number: String(last.number ?? ''), recordId: id, date: String(last.date ?? '') });
    deletedNums.set(last.voucherTypeId, l);
  }
  for (const vt of b.voucherTypes.values()) {
    if (vt.data.numbering !== 'automatic') continue;
    const all = b.vouchers.filter((v) => v.data.voucherTypeId === vt.id);
    if (!all.length) continue;
    for (const fy of fys) {
      const inFy = all.filter((v) => fyStartOf(v.data.date, fyStart) === fy);
      if (!inFy.length) continue;
      const fyName = fyLabel(fy, fyStart);
      const byNum = new Map<number, typeof inFy>();
      for (const v of inFy) {
        const n = numericPartOf(v.data.number, vt.data.prefix, vt.data.suffix);
        if (!Number.isFinite(n)) continue;
        const l = byNum.get(n) ?? [];
        l.push(v);
        byNum.set(n, l);
      }
      const nums = [...byNum.keys()].sort((a, c) => a - c);
      // Duplicates.
      for (const [n, vs] of byNum) {
        if (vs.length < 2) continue;
        out.push({
          key: `${vt.id}:${fy}:dup:${n}`,
          voucherType: vt.data.name,
          fy: fyName,
          issue: 'duplicate',
          issueWord: 'Number used twice',
          numbers: String(n),
          sentence: `${vt.data.name} number ${vs[0]!.data.number} is used by ${vs.length} entries in ${fyName}.`,
          links: vs.map((v) => ({
            label: `${vt.data.name} ${v.data.number} (${day(v.data.date)})`,
            href: recordHref(v.id, undefined, keep),
          })),
        });
      }
      // Gaps (ranges), not counting numbers held by deleted vouchers (those are listed as "deleted").
      const ranges: [number, number][] = [];
      for (let i = 1; i < nums.length; i++) {
        const a = nums[i - 1]!;
        const c = nums[i]!;
        if (c - a > 1) ranges.push([a + 1, c - 1]);
      }
      const delInFy = (deletedNums.get(vt.id) ?? []).filter(
        (d) => d.date && fyStartOf(d.date, fyStart) === fy,
      );
      const delNums = new Set(delInFy.map((d) => numericPartOf(d.number, vt.data.prefix, vt.data.suffix)));
      if (ranges.length) {
        const text = ranges
          .slice(0, 20)
          .map(([a, c]) => (a === c ? String(a) : `${a}–${c}`))
          .join(', ');
        const missing = ranges.reduce((s, [a, c]) => s + (c - a + 1), 0);
        const explained = ranges.reduce((s, [a, c]) => {
          let k = 0;
          for (let x = a; x <= c && x - a < 10000; x++) if (delNums.has(x)) k++;
          return s + k;
        }, 0);
        out.push({
          key: `${vt.id}:${fy}:gap`,
          voucherType: vt.data.name,
          fy: fyName,
          issue: 'gap',
          issueWord: 'Missing numbers',
          numbers: `${text}${ranges.length > 20 ? ' …' : ''}`,
          sentence: `${plural(missing, `${vt.data.name.toLowerCase()} number`)} missing in ${fyName}${explained ? ` (${explained} of them belonged to deleted entries)` : ''}. Missing numbers usually mean entries were deleted.`,
          links: delInFy
            .filter((d) =>
              ranges.some(([a, c]) => {
                const n = numericPartOf(d.number, vt.data.prefix, vt.data.suffix);
                return n >= a && n <= c;
              }),
            )
            .slice(0, 20)
            .map((d) => ({
              label: `Deleted ${vt.data.name} ${d.number}`,
              href: recordHref(d.recordId, 'history', keep),
            })),
        });
      }
      // Numbers of deleted vouchers used again by a live voucher.
      for (const d of delInFy) {
        const n = numericPartOf(d.number, vt.data.prefix, vt.data.suffix);
        const reuse = byNum.get(n);
        if (!reuse?.length) continue;
        out.push({
          key: `${vt.id}:${fy}:reuse:${d.recordId}`,
          voucherType: vt.data.name,
          fy: fyName,
          issue: 'reused',
          issueWord: 'Number of a deleted entry used again',
          numbers: d.number,
          sentence: `${vt.data.name} number ${d.number} belonged to an entry that was deleted, and is now used by another entry.`,
          links: [
            { label: `Deleted ${vt.data.name} ${d.number}`, href: recordHref(d.recordId, 'history', keep) },
            ...reuse.map((v) => ({
              label: `Current ${vt.data.name} ${v.data.number} (${day(v.data.date)})`,
              href: recordHref(v.id, undefined, keep),
            })),
          ],
        });
      }
    }
  }
  const order = { reused: 0, duplicate: 1, gap: 2 } as const;
  return out.sort((a, c) => order[a.issue] - order[c.issue] || a.voucherType.localeCompare(c.voucherType));
}

function securityRows(ds: Dataset, q: InsightsQuery): SecurityRowVM[] {
  const keep = sharedParams(q);
  const out: SecurityRowVM[] = [];
  for (const h of ds.history) {
    if (!inPeriodTs(q, h.changedAt)) continue;
    const person = personVM(ds, h.changedBy);
    if (h.kind === 'securityUser' || h.kind === 'securityRole') {
      const content = contentOf(h);
      const name = content && typeof content.name === 'string' ? content.name : '';
      const what = h.kind === 'securityUser' ? 'Tally user' : 'user role';
      const op = displayOp(h);
      out.push({
        key: `h${h.id}`,
        at: h.changedAt,
        person,
        sentence: `${person.name} ${OP_LABELS[op].toLowerCase()} the ${what}${name ? ` '${name}'` : ''}.`,
        href: recordHref(h.recordId, 'history', keep),
      });
      continue;
    }
    if (h.kind === 'company' && h.op === 'alter' && h.data !== undefined && h.oldData !== undefined) {
      const was = isEnvelope(h.oldData);
      const now = isEnvelope(h.data);
      if (was !== now) {
        out.push({
          key: `h${h.id}`,
          at: h.changedAt,
          person,
          sentence: now
            ? `${person.name} locked the company with a TallyVault password (its data is now encrypted).`
            : `${person.name} removed the TallyVault password of the company.`,
          href: null,
        });
        continue;
      }
      if (!was && !now && Boolean(h.oldData?.securityControl) !== Boolean(h.data?.securityControl)) {
        out.push({
          key: `h${h.id}`,
          at: h.changedAt,
          person,
          sentence: h.data?.securityControl
            ? `${person.name} switched on user passwords for the company (Security Control).`
            : `${person.name} switched off user passwords for the company (Security Control).`,
          href: recordHref(h.recordId, 'history', keep),
        });
      }
    }
  }
  for (const e of ds.events) {
    if (e.event !== 'security.change' || !inPeriodTs(q, e.at)) continue;
    const p = personVM(ds, e.userId);
    out.push({
      key: `e${e.id}`,
      at: e.at,
      person: p,
      sentence: `${p.name} changed security settings${detailText(e.detail ?? {}) ? ` (${detailText(e.detail ?? {})})` : ''}.`,
      href: null,
    });
  }
  return out.sort((a, b) => (a.at < b.at ? 1 : -1));
}

/**
 * Devices from 'heartbeat' events. Expected detail: { deviceId, deviceName?, unsynced (entries not yet
 * saved to the cloud), lastSyncAt? } — `dirty` / `pending` and `lastSync` are accepted too.
 */
export function deviceRows(ds: Dataset): DeviceRowVM[] {
  const latest = new Map<string, EventRow>();
  for (const e of ds.events) {
    if (e.event !== 'heartbeat') continue;
    const d = e.detail ?? {};
    const key = `${e.userId ?? ''}|${String(d.deviceId ?? d.device ?? e.userAgent ?? '')}`;
    const prev = latest.get(key);
    if (!prev || e.at > prev.at) latest.set(key, e);
  }
  const out: DeviceRowVM[] = [];
  for (const [key, e] of latest) {
    const d = e.detail ?? {};
    const unsynced = Number(d.unsynced ?? d.dirty ?? d.pending ?? 0) || 0;
    const lastSyncAt =
      typeof d.lastSyncAt === 'string' ? d.lastSyncAt : typeof d.lastSync === 'string' ? d.lastSync : null;
    const name = String(d.deviceName ?? d.device ?? '');
    const browser = deviceOf(e.userAgent);
    const device = name && browser ? `${name} (${browser})` : name || browser || 'A device';
    const person = personVM(ds, e.userId);
    out.push({
      key,
      device,
      person,
      lastSeen: e.at,
      unsynced,
      lastSyncAt,
      ip: e.ip ?? '',
      sentence: unsynced
        ? `${person.name}'s ${name || device} holds ${plural(unsynced, 'entry', 'entries')} not yet saved to the cloud (last seen ${dateTime(e.at)}).`
        : `${person.name}'s ${name || device} is up to date (last seen ${dateTime(e.at)}).`,
    });
  }
  return out.sort((a, b) => b.unsynced - a.unsynced || (a.lastSeen < b.lastSeen ? 1 : -1));
}

/** Changes in a period as counts per person (for other pages / the dashboard). */
export function activityCounts(
  ds: Dataset,
  from: ISODate,
  to: ISODate,
): { personId: string | null; name: string; count: number }[] {
  const m = new Map<string, number>();
  for (const h of ds.history) {
    if (NOISE_KINDS.has(h.kind)) continue;
    const d = ist(h.changedAt).date;
    if (d < from || d > to) continue;
    m.set(h.changedBy ?? '', (m.get(h.changedBy ?? '') ?? 0) + 1);
  }
  return [...m.entries()]
    .map(([id, count]) => ({
      personId: id || null,
      name: personOf(ds, id || null).name,
      count: round2(count),
    }))
    .sort((a, b) => b.count - a.count);
}
