/**
 * Purchases and bills to pay (basic section D): supplier bills with what is due when (overdue / this week /
 * later), suppliers with what you owe them, debit notes and pending purchase orders. "Whom do I have to
 * pay?" Follow-up work (rate increases, expenses by head, spikes) extends this file.
 */
import { pendingBills } from '@/lib/tally/engine/bills';
import { addDays, round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { billCounts, billIndex, type BillInfo } from '../bills';
import { buildFrame, type FrameVM } from '../frame';
import { day, inr, plural } from '../format';
import { classify, ledgerName } from '../ledgers';
import { pageById, recordHref } from '../pages';
import { daysFrom } from '../periods';
import { selfHref, sharedParams } from '../query';
import type { Dataset, InsightsQuery } from '../types';
import { capped, matches, type ChipVM, type FigureVM, type TabVM } from './parts';
import {
  billMatches,
  billRowVM,
  invoiceStatusChips,
  partyRowVM,
  pendingOrderRows,
  statusFilter,
  type BillRowVM,
  type OrderRowVM,
  type PartyRowVM,
} from './sales';

export const PURCHASE_TABS = ['due', 'bills', 'suppliers', 'returns', 'orders'] as const;
export type PurchaseTab = (typeof PURCHASE_TABS)[number];

const TAB_LABELS: Record<PurchaseTab, string> = {
  due: 'To pay',
  bills: 'Supplier bills',
  suppliers: 'Suppliers',
  returns: 'Returns (debit notes)',
  orders: 'Pending orders',
};

const TAB_INFO: Record<PurchaseTab, string> = {
  due: 'Supplier bills still to be paid, the most urgent first.',
  bills: 'Every supplier bill in the period.',
  suppliers: 'What you owe each supplier now.',
  returns: 'Goods you sent back to suppliers and price corrections (debit notes).',
  orders: 'Orders you placed that have not arrived or been billed yet.',
};

export interface DueRowVM {
  key: string;
  bill: string;
  billDate: ISODate;
  dueDate: ISODate | null;
  /** Days past due (> 0) or days left (≤ 0 → −days left). */
  days: number;
  when: 'overdue' | 'week' | 'later' | 'no-date';
  whenText: string;
  amount: number;
  party: string;
  partyHref: string;
  href: string | null;
}

export interface PurchasesVM {
  frame: FrameVM;
  tab: PurchaseTab;
  tabs: TabVM[];
  summary: FigureVM[];
  sentences: string[];
  due?: { rows: DueRowVM[]; chips: ChipVM[]; total: number; truncated: boolean };
  bills?: {
    rows: BillRowVM[];
    chips: ChipVM[];
    total: number;
    truncated: boolean;
    partyFilter: string | null;
  };
  suppliers?: { rows: PartyRowVM[]; total: number; truncated: boolean };
  returns?: { rows: BillRowVM[]; total: number; truncated: boolean };
  orders?: { rows: OrderRowVM[]; total: number; truncated: boolean };
  empty: string;
}

const PATH = pageById('purchases').href;

/** Every pending supplier bill (what you owe), with when it is due. */
export function dueRows(ds: Dataset, q: InsightsQuery): DueRowVM[] {
  const b = ds.books;
  const keep = sharedParams(q);
  const weekEnd = addDays(ds.today, 7);
  const out: DueRowVM[] = [];
  for (const id of classify(b).suppliers) {
    for (const pb of pendingBills(b, id, ds.today)) {
      const amount = round2(-pb.amount);
      if (amount <= 0.5) continue;
      const due = pb.dueDate;
      const when: DueRowVM['when'] = !due
        ? 'no-date'
        : due < ds.today
          ? 'overdue'
          : due <= weekEnd
            ? 'week'
            : 'later';
      const days = due ? daysFrom(due, ds.today) : 0;
      out.push({
        key: `${id}:${pb.name}`,
        bill: pb.name,
        billDate: pb.date,
        dueDate: due,
        days,
        when,
        whenText:
          when === 'overdue'
            ? `Overdue by ${plural(days, 'day')}`
            : when === 'week'
              ? days === 0
                ? 'Due today'
                : `Due in ${plural(-days, 'day')}`
              : when === 'later'
                ? `Due on ${day(due)}`
                : 'No due date',
        amount,
        party: ledgerName(b, id),
        partyHref: recordHref(id, undefined, keep),
        href: pb.voucherId ? recordHref(pb.voucherId, undefined, keep) : null,
      });
    }
  }
  const order = { overdue: 0, week: 1, later: 2, 'no-date': 3 } as const;
  return out.sort((a, b) => order[a.when] - order[b.when] || b.days - a.days || b.amount - a.amount);
}

export function buildPurchasesVM(ds: Dataset, q: InsightsQuery): PurchasesVM {
  const tab: PurchaseTab = (PURCHASE_TABS as readonly string[]).includes(q.tab ?? '')
    ? (q.tab as PurchaseTab)
    : 'due';
  const all = billIndex(ds).filter((x) => x.side === 'purchase');
  const period = all.filter((x) => x.date >= q.period.from && x.date <= q.period.to);
  const counted = period.filter(billCounts);
  const bought = counted.filter((x) => !x.note);
  const returned = counted.filter((x) => x.note);
  const total = round2(bought.reduce((s, x) => s + x.total, 0));
  const due = dueRows(ds, q);
  const owe = round2(due.reduce((s, r) => s + r.amount, 0));
  const overdue = round2(due.filter((r) => r.when === 'overdue').reduce((s, r) => s + r.amount, 0));
  const week = round2(due.filter((r) => r.when === 'week').reduce((s, r) => s + r.amount, 0));
  const ph = q.period.phrase;

  const summary: FigureVM[] = [
    {
      label: 'You owe suppliers now',
      value: owe,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'due', when: null }),
      info: 'Total of supplier bills not paid yet, as of today.',
    },
    {
      label: 'Overdue',
      value: overdue,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'due', when: 'overdue' }),
      info: 'Supplier bills whose due date has passed. Paying late can cost you discounts or goodwill.',
      tone: overdue > 0.5 ? 'bad' : 'good',
    },
    {
      label: 'Due in the next 7 days',
      value: week,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'due', when: 'week' }),
      info: 'Supplier bills that fall due this coming week — keep this much ready.',
      tone: 'warn',
    },
    {
      label: 'Bought',
      value: total,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'bills', status: null }),
      info: 'Total of supplier bills (including GST) in the period.',
      sentence: `${plural(bought.length, 'bill')} ${ph}.`,
    },
  ];
  const sentences = [
    owe > 0.5 ? `You owe suppliers ${inr(owe)} in total.` : 'You owe suppliers nothing right now.',
    ...(overdue > 0.5 ? [`${inr(overdue)} of it is past the due date.`] : []),
    ...(week > 0.5 ? [`${inr(week)} falls due in the next 7 days.`] : []),
    bought.length
      ? `You received ${plural(bought.length, 'supplier bill')} worth ${inr(total)} ${ph}.`
      : `No supplier bills ${ph}.`,
  ];

  const suppliers = [...classify(ds.books).suppliers].map((id) => partyRowVM(ds, q, id, 'purchase', all));
  const vm: PurchasesVM = {
    frame: buildFrame(ds, q, 'purchases', { breadcrumbs: tab === 'due' ? [] : [{ label: TAB_LABELS[tab] }] }),
    tab,
    tabs: PURCHASE_TABS.map((t) => ({
      id: t,
      label: TAB_LABELS[t],
      count:
        t === 'due'
          ? due.length
          : t === 'bills'
            ? period.length
            : t === 'returns'
              ? returned.length
              : t === 'suppliers'
                ? suppliers.filter((r) => Math.abs(r.balance) > 0.5).length
                : null,
      href: selfHref(PATH, q, { tab: t === 'due' ? null : t, status: null, party: null, when: null }),
      active: t === tab,
      info: TAB_INFO[t],
    })),
    summary,
    sentences,
    empty: '',
  };

  switch (tab) {
    case 'due': {
      const when = q.params.when ?? null;
      const rows = due.filter((r) => (!when || r.when === when) && matches(q.q, r.party, r.bill));
      const chips: ChipVM[] = [
        ['all', 'All'],
        ['overdue', 'Overdue'],
        ['week', 'Next 7 days'],
        ['later', 'Later'],
        ['no-date', 'No due date'],
      ].map(([id, label]) => ({
        id: id!,
        label: label!,
        count: id === 'all' ? due.length : due.filter((r) => r.when === id).length,
        href: selfHref(PATH, q, { when: id === 'all' ? null : id }),
        active: (when ?? 'all') === id,
      }));
      vm.due = { ...capped(rows), chips };
      vm.empty = 'Nothing to pay: every supplier bill is settled.';
      break;
    }
    case 'bills': {
      const status = q.params.status ?? null;
      const party = q.params.party ?? null;
      const base = period.filter((x) => !x.note && (!party || x.partyId === party) && billMatches(x, q.q));
      vm.bills = {
        ...capped(base.filter(statusFilter(status)).map((x: BillInfo) => billRowVM(ds, q, x))),
        chips: invoiceStatusChips(q, PATH, base, status),
        partyFilter: party ? ledgerName(ds.books, party) : null,
      };
      vm.empty = `No supplier bills ${ph}. Bills appear here a few seconds after your accountant saves them in Tally (signed-in cloud mode).`;
      break;
    }
    case 'suppliers':
      vm.suppliers = capped(
        suppliers
          .filter((r) => (Math.abs(r.balance) > 0.5 || r.bills) && matches(q.q, r.name))
          .sort((a, b) => b.balance - a.balance),
      );
      vm.empty = 'No suppliers yet.';
      break;
    case 'returns':
      vm.returns = capped(returned.filter((x) => billMatches(x, q.q)).map((x) => billRowVM(ds, q, x)));
      vm.empty = `No debit notes ${ph}.`;
      break;
    case 'orders':
      vm.orders = capped(pendingOrderRows(ds, q, 'Purchase Order'));
      vm.empty = 'No pending purchase orders.';
      break;
  }
  return vm;
}
