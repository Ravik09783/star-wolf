/**
 * Money ("How much money do I have?"): where money came from and went, each cash / bank book, the 90-day
 * forecast, bank reconciliation, cheques, owner's money, large amounts and payment modes.
 * Filters (URL): ?dir=in|out, ?cat=<category>, ?party=<ledger>, ?account=<ledger>, ?mode=, ?min= (large).
 */
import { round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { cached, moneyAccounts, moneyTotal } from '../analytics/core';
import {
  bankRecon,
  cheques,
  forecast,
  movements,
  totalsOfMovements,
  type Movement,
} from '../analytics/money';
import { addDays, comparison, type ComparisonVM, type PointVM, plain } from '../analytics/trends';
import { buildFrame, type FrameVM } from '../frame';
import { day, dayShort, inrShort, pct, plural } from '../format';
import {
  IN_LABELS,
  MODE_LABELS,
  OUT_LABELS,
  classify,
  voucherLabel,
  type MoneyInCategory,
  type MoneyOutCategory,
  type PaymentMode,
} from '../ledgers';
import { pageById, recordHref } from '../pages';
import { previousPeriod } from '../periods';
import { hrefWith, selfHref } from '../query';
import type { Dataset, InsightsQuery } from '../types';
import { capped, matches, type ChipVM, type FigureVM, type TabVM } from './parts';

export const MONEY_TABS = [
  'summary',
  'book',
  'forecast',
  'bank',
  'cheques',
  'owner',
  'large',
  'modes',
] as const;
export type MoneyTab = (typeof MONEY_TABS)[number];

const TAB_LABELS: Record<MoneyTab, string> = {
  summary: 'In and out',
  book: 'Cash / bank book',
  forecast: 'Next 90 days',
  bank: 'Bank matching',
  cheques: 'Cheques',
  owner: "Owner's money",
  large: 'Large amounts',
  modes: 'Cash, UPI, cheque',
};

const TAB_INFO: Record<MoneyTab, string> = {
  summary: 'Where money came from and where it went in the period, by kind.',
  book: 'Every entry in one cash or bank account with the running balance, like a passbook.',
  forecast: 'Money expected in and out from bill due dates, and the balance it leads to.',
  bank: 'Entries not yet matched with the bank statement (bank reconciliation in Tally).',
  cheques: 'Cheques received and issued: cleared, waiting, post-dated and bounced.',
  owner: 'Money the owner or partners put in or took out (capital and drawings).',
  large: 'Single payments or receipts above an amount you choose.',
  modes: 'How money moved: cash, UPI, cheque or bank transfer.',
};

export const DEFAULT_LARGE = 100000;

export interface MoveRowVM {
  key: string;
  voucherId: string;
  date: ISODate;
  dateText: string;
  dir: 'in' | 'out' | 'transfer';
  /** Always positive. */
  amount: number;
  accountId: string;
  account: string;
  category: string;
  categoryKey: string;
  partyId: string | null;
  party: string;
  mode: string;
  voucher: string;
  href: string;
  partyHref: string | null;
}

export interface CategoryRowVM {
  key: string;
  label: string;
  dir: 'in' | 'out';
  amount: number;
  count: number;
  share: number;
  href: string;
  vsPrev: ComparisonVM;
}

export interface AccountRowVM {
  id: string;
  name: string;
  kind: 'cash' | 'bank';
  opening: number;
  in: number;
  out: number;
  closing: number;
  href: string;
  info: string;
}

export interface BookRowVM {
  key: string;
  voucherId: string;
  date: ISODate;
  dateText: string;
  voucher: string;
  party: string;
  partyHref: string | null;
  narration: string;
  in: number;
  out: number;
  balance: number;
  href: string;
}

export interface ForecastRowVM {
  key: string;
  label: string;
  from: ISODate | null;
  to: ISODate;
  receipts: number;
  payments: number;
  projected: number;
  receiptsHref: string;
  paymentsHref: string;
  info: string;
}

export interface BankRowVM {
  id: string;
  name: string;
  balance: number;
  unmatched: number;
  unmatchedIn: number;
  unmatchedOut: number;
  oldest: ISODate | null;
  oldestDays: number | null;
  lastMatched: ISODate | null;
  status: 'ok' | 'warn' | 'bad';
  text: string;
  href: string;
}

export interface ChequeRowVM {
  key: string;
  voucherId: string;
  date: ISODate;
  dateText: string;
  dir: 'received' | 'issued';
  amount: number;
  number: string;
  account: string;
  party: string;
  partyHref: string | null;
  status: 'cleared' | 'waiting' | 'post-dated' | 'bounced';
  statusText: string;
  href: string;
}

export interface ModeRowVM {
  mode: PaymentMode;
  label: string;
  in: number;
  out: number;
  count: number;
  share: number;
  href: string;
}

export interface MoneyVM {
  frame: FrameVM;
  tab: MoneyTab;
  tabs: TabVM[];
  summary: FigureVM[];
  sentences: string[];
  accounts: AccountRowVM[];
  filters: {
    dir: 'in' | 'out' | null;
    cat: string | null;
    party: string | null;
    account: string | null;
    mode: string | null;
    clearHref: string | null;
  };
  inOut?: {
    chips: ChipVM[];
    categories: CategoryRowVM[];
    rows: MoveRowVM[];
    total: number;
    truncated: boolean;
    totals: { in: number; out: number; net: number };
  };
  book?: {
    account: { id: string; name: string; kind: 'cash' | 'bank' } | null;
    chips: ChipVM[];
    opening: number;
    closing: number;
    in: number;
    out: number;
    rows: BookRowVM[];
    total: number;
    truncated: boolean;
    trend: PointVM[];
  };
  forecast?: { start: number; rows: ForecastRowVM[]; weekly: PointVM[]; sentence: string };
  bank?: { rows: BankRowVM[] };
  cheques?: {
    chips: ChipVM[];
    rows: ChequeRowVM[];
    total: number;
    truncated: boolean;
    counts: Record<ChequeRowVM['status'], number>;
  };
  owner?: {
    putIn: number;
    tookOut: number;
    net: number;
    rows: MoveRowVM[];
    total: number;
    truncated: boolean;
  };
  large?: { min: number; chips: ChipVM[]; rows: MoveRowVM[]; total: number; truncated: boolean };
  modes?: { rows: ModeRowVM[]; cashShare: number };
  empty: string;
}

const PATH = pageById('money').href;

const catLabel = (m: Movement) =>
  m.transfer
    ? 'Moved between your own accounts'
    : m.amount > 0
      ? IN_LABELS[(m.inCat ?? 'other') as MoneyInCategory]
      : OUT_LABELS[(m.outCat ?? 'other') as MoneyOutCategory];
const catOf = (m: Movement) =>
  m.transfer ? 'transfer' : m.amount > 0 ? (m.inCat ?? 'other') : (m.outCat ?? 'other');

function moveRow(ds: Dataset, q: InsightsQuery, m: Movement, i: number): MoveRowVM {
  const b = ds.books;
  const v = b.voucherById.get(m.voucherId);
  const keep: Record<string, string> = q.company ? { company: q.company } : {};
  return {
    key: `${m.voucherId}:${m.accountId}:${i}`,
    voucherId: m.voucherId,
    date: m.date,
    dateText: day(m.date),
    dir: m.transfer ? 'transfer' : m.amount > 0 ? 'in' : 'out',
    amount: Math.abs(m.amount),
    accountId: m.accountId,
    account: b.ledgers.get(m.accountId)?.data.name ?? '',
    category: catLabel(m),
    categoryKey: catOf(m),
    partyId: m.counterId,
    party: m.counterId ? (b.ledgers.get(m.counterId)?.data.name ?? '') : '',
    mode: MODE_LABELS[m.mode],
    voucher: v ? voucherLabel(b, v) : '',
    href: recordHref(m.voucherId, undefined, keep),
    partyHref: m.counterId ? recordHref(m.counterId, undefined, keep) : null,
  };
}

export function buildMoneyVM(ds: Dataset, q: InsightsQuery): MoneyVM {
  return cached(ds, `money|${JSON.stringify(q)}`, () => plain(build(ds, q)));
}

function build(ds: Dataset, q: InsightsQuery): MoneyVM {
  const b = ds.books;
  const c = classify(b);
  const today = ds.today;
  const P = q.period;
  const to = P.to < today ? P.to : today;
  const tab: MoneyTab = (MONEY_TABS as readonly string[]).includes(q.tab ?? '')
    ? (q.tab as MoneyTab)
    : 'summary';
  const keep: Record<string, string> = q.company ? { company: q.company } : {};
  const dir = q.params.dir === 'in' || q.params.dir === 'out' ? q.params.dir : null;
  const cat = q.params.cat ?? null;
  const party = q.params.party ?? null;
  const account = q.params.account ?? null;
  const mode = q.params.mode ?? null;

  const all = movements(ds, P.from, to);
  const totals = totalsOfMovements(all);
  const prevP = previousPeriod(P, b.data.fyStart);
  const prevAll = movements(ds, prevP.from, prevP.to < today ? prevP.to : today);
  const prevTotals = totalsOfMovements(prevAll);
  const opening = moneyTotal(ds, addDays(P.from, -1));
  const closing = moneyTotal(ds, to);

  const crumbs = tab === 'summary' ? [] : [{ label: TAB_LABELS[tab] }];
  const frame = buildFrame(ds, q, 'money', { breadcrumbs: crumbs });

  const summary: FigureVM[] = [
    {
      label: 'Cash and bank now',
      value: closing,
      unit: 'money',
      href: selfHref(PATH, q, { tab: 'book' }),
      info: `Cash in hand plus all bank accounts on ${day(to)}, from the ledgers in Tally.`,
      tone: closing < 0 ? 'bad' : 'neutral',
    },
    {
      label: 'Came in',
      value: totals.in,
      unit: 'money',
      href: selfHref(PATH, q, { tab: null, dir: 'in', cat: null }),
      info: `Money received into cash and bank ${P.phrase} (moves between your own accounts left out).`,
      sentence: comparison(totals.in, prevTotals.in, { phrase: prevP.phrase, unit: 'money' }).text,
      tone: 'good',
    },
    {
      label: 'Went out',
      value: totals.out,
      unit: 'money',
      href: selfHref(PATH, q, { tab: null, dir: 'out', cat: null }),
      info: `Money paid out of cash and bank ${P.phrase} (moves between your own accounts left out).`,
      sentence: comparison(totals.out, prevTotals.out, {
        phrase: prevP.phrase,
        unit: 'money',
        goodWhenUp: false,
      }).text,
      tone: 'neutral',
    },
    {
      label: 'Net',
      value: totals.net,
      unit: 'money',
      href: selfHref(PATH, q, { tab: null, dir: null, cat: null }),
      info: `Came in minus went out ${P.phrase}. Cash and bank went from ${inrShort(opening)} to ${inrShort(closing)}.`,
      tone: totals.net >= 0 ? 'good' : 'bad',
    },
  ];

  const sentences: string[] = [
    totals.in < 0.5 && totals.out < 0.5
      ? `No money came in or went out of cash or bank ${P.phrase}.`
      : Math.abs(totals.net) < 0.5
        ? `${inrShort(totals.in)} came in and ${inrShort(totals.out)} went out ${P.phrase}, so cash and bank stayed the same.`
        : `${inrShort(totals.in)} came in and ${inrShort(totals.out)} went out ${P.phrase}, so cash and bank ${totals.net > 0 ? 'grew' : 'fell'} by ${inrShort(Math.abs(totals.net))}.`,
  ];
  const byCat = (d: 'in' | 'out') => {
    const map = new Map<string, { amount: number; count: number }>();
    for (const m of all) {
      if (m.transfer || (d === 'in') !== m.amount > 0) continue;
      const k = catOf(m);
      const cur = map.get(k) ?? { amount: 0, count: 0 };
      cur.amount += Math.abs(m.amount);
      cur.count++;
      map.set(k, cur);
    }
    return map;
  };
  const inMap = byCat('in');
  const outMap = byCat('out');
  const topOf = (map: Map<string, { amount: number }>) =>
    [...map.entries()].sort((a, b2) => b2[1].amount - a[1].amount)[0];
  const topIn = topOf(inMap);
  const topOut = topOf(outMap);
  if (topIn)
    sentences.push(
      `Most money came from: ${IN_LABELS[topIn[0] as MoneyInCategory].toLowerCase()} (${inrShort(topIn[1].amount)}).`,
    );
  if (topOut)
    sentences.push(
      `Most money went to: ${OUT_LABELS[topOut[0] as MoneyOutCategory].toLowerCase()} (${inrShort(topOut[1].amount)}).`,
    );

  const accounts: AccountRowVM[] = moneyAccounts(ds, to).map((a) => {
    const p = b.ledgerPeriod(a.id, P.from, to);
    return {
      id: a.id,
      name: a.name,
      kind: a.kind,
      opening: round2(p.opening),
      in: round2(p.debit),
      out: round2(p.credit),
      closing: round2(p.closing),
      href: selfHref(PATH, q, { tab: 'book', account: a.id }),
      info: `${a.name}: balance in your books on ${day(to)}${a.kind === 'bank' ? ' (the bank statement may differ until entries are matched)' : ''}.`,
    };
  });

  const vm: MoneyVM = {
    frame,
    tab,
    tabs: MONEY_TABS.map((t) => ({
      id: t,
      label: TAB_LABELS[t],
      count: null,
      href: selfHref(PATH, q, {
        tab: t === 'summary' ? null : t,
        dir: null,
        cat: null,
        party: null,
        mode: null,
        min: null,
        status: null,
      }),
      active: t === tab,
      info: TAB_INFO[t],
    })),
    summary,
    sentences,
    accounts,
    filters: {
      dir,
      cat,
      party,
      account,
      mode,
      clearHref:
        dir || cat || party || account || mode
          ? selfHref(PATH, q, { dir: null, cat: null, party: null, account: null, mode: null })
          : null,
    },
    empty: '',
  };

  const filterRows = (list: Movement[], opts: { ignoreDir?: boolean } = {}) =>
    list.filter(
      (m) =>
        (opts.ignoreDir || !dir || (dir === 'in' ? m.amount > 0 : m.amount < 0)) &&
        (!cat || catOf(m) === cat) &&
        (!party || m.counterId === party) &&
        (!account || m.accountId === account) &&
        (!mode || m.mode === mode),
    );
  const toRows = (list: Movement[]) =>
    list
      .map((m, i) => moveRow(ds, q, m, i))
      .filter((r) => matches(q.q, r.party, r.voucher, r.category, r.account, String(r.amount)))
      .reverse();

  switch (tab) {
    case 'summary': {
      const prevIn = byCatMap(prevAll, 'in');
      const prevOut = byCatMap(prevAll, 'out');
      const catRows = (
        d: 'in' | 'out',
        map: Map<string, { amount: number; count: number }>,
        prev: Map<string, number>,
        total: number,
      ) =>
        [...map.entries()]
          .sort((a, b2) => b2[1].amount - a[1].amount)
          .map(([k, x]) => ({
            key: `${d}:${k}`,
            label: d === 'in' ? IN_LABELS[k as MoneyInCategory] : OUT_LABELS[k as MoneyOutCategory],
            dir: d,
            amount: round2(x.amount),
            count: x.count,
            share: total ? round2((x.amount / total) * 100) : 0,
            href: selfHref(PATH, q, { dir: d, cat: k }),
            vsPrev: comparison(x.amount, prev.get(k) ?? 0, {
              phrase: prevP.phrase,
              unit: 'money',
              goodWhenUp: d === 'in',
            }),
          }));
      const rows = toRows(filterRows(all).filter((m) => !dir || !m.transfer));
      vm.inOut = {
        chips: [
          {
            id: 'all',
            label: 'All',
            count: all.length,
            href: selfHref(PATH, q, { dir: null, cat: null }),
            active: !dir,
          },
          {
            id: 'in',
            label: 'Money in',
            count: all.filter((m) => !m.transfer && m.amount > 0).length,
            href: selfHref(PATH, q, { dir: 'in', cat: null }),
            active: dir === 'in',
          },
          {
            id: 'out',
            label: 'Money out',
            count: all.filter((m) => !m.transfer && m.amount < 0).length,
            href: selfHref(PATH, q, { dir: 'out', cat: null }),
            active: dir === 'out',
          },
        ],
        categories: [
          ...(dir !== 'out' ? catRows('in', inMap, prevIn, totals.in) : []),
          ...(dir !== 'in' ? catRows('out', outMap, prevOut, totals.out) : []),
        ],
        ...capped(rows),
        totals,
      };
      vm.empty = `No money came in or went out ${P.phrase}.`;
      break;
    }
    case 'book': {
      const list = moneyAccounts(ds, to);
      const acc = list.find((a) => a.id === account) ?? list[0] ?? null;
      if (!acc) {
        vm.empty = 'There are no cash or bank accounts in the books yet.';
        break;
      }
      const per = b.ledgerPeriod(acc.id, P.from, to);
      let bal = per.opening;
      const rows: BookRowVM[] = [];
      for (const p of b.ledgerPostings(acc.id, P.from, to)) {
        const v = b.voucherById.get(p.voucherId);
        bal = round2(bal + p.amount);
        if (!v) continue;
        const other = v.data.ledgerEntries.find(
          (e) => e.ledgerId !== acc.id && Math.sign(e.amount) === -Math.sign(p.amount),
        );
        const otherName = other ? (b.ledgers.get(other.ledgerId)?.data.name ?? '') : '';
        rows.push({
          key: `${p.voucherId}:${rows.length}`,
          voucherId: p.voucherId,
          date: p.date,
          dateText: day(p.date),
          voucher: voucherLabel(b, v),
          party: otherName,
          partyHref:
            other && !c.money.has(other.ledgerId) ? recordHref(other.ledgerId, undefined, keep) : null,
          narration: v.data.narration ?? '',
          in: p.amount > 0 ? round2(p.amount) : 0,
          out: p.amount < 0 ? round2(-p.amount) : 0,
          balance: bal,
          href: recordHref(p.voucherId, undefined, keep),
        });
      }
      const filtered = rows
        .filter((r) => matches(q.q, r.party, r.voucher, r.narration, String(r.in || r.out)))
        .reverse();
      const days = Math.min(
        60,
        Math.max(1, Math.round((Date.parse(to) - Date.parse(P.from)) / 86400000) + 1),
      );
      vm.book = {
        account: { id: acc.id, name: acc.name, kind: acc.kind },
        chips: list.map((a) => ({
          id: a.id,
          label: a.name,
          count: null,
          href: selfHref(PATH, q, { account: a.id }),
          active: a.id === acc.id,
        })),
        opening: round2(per.opening),
        closing: round2(per.closing),
        in: round2(per.debit),
        out: round2(per.credit),
        ...capped(filtered),
        trend: Array.from({ length: days }, (_, i) => addDays(to, i - days + 1)).map((d) => ({
          x: d,
          label: dayShort(d),
          value: b.ledgerBalance(acc.id, d),
          href: selfHref(PATH, q, { period: 'custom', from: d, to: d }),
          tooltip: `${dayShort(d)}: ${inrShort(b.ledgerBalance(acc.id, d))}`,
        })),
      };
      vm.empty = `No entries in ${acc.name} ${P.phrase}.`;
      break;
    }
    case 'forecast': {
      const fc = forecast(ds);
      const late = fc.buckets[0]!;
      vm.forecast = {
        start: fc.start,
        rows: fc.buckets.map((x) => ({
          key: x.key,
          label: x.label,
          from: x.from,
          to: x.to,
          receipts: x.receipts,
          payments: x.payments,
          projected: x.projected,
          receiptsHref: hrefWith(pageById('sales').href, q, {
            tab: x.key === 'overdue' ? 'late' : 'customers',
          }),
          paymentsHref: hrefWith(pageById('purchases').href, q, {
            tab: 'due',
            when: x.key === 'overdue' ? 'overdue' : null,
          }),
          info:
            x.key === 'overdue'
              ? 'Bills already past their due date: money that should have come in or gone out.'
              : `Bills falling due ${x.label.toLowerCase()}; bills without a due date count from their bill date.`,
        })),
        weekly: fc.weekly.map((w) => ({
          x: w.date,
          label: `Week of ${dayShort(w.date)}`,
          value: w.balance,
          href: selfHref(PATH, q, {}),
          tooltip: `${dayShort(w.date)}: ${inrShort(w.balance)} if bills are paid on their due dates`,
        })),
        sentence: `You have ${inrShort(fc.start)} today. ${late.receipts > 0.5 ? `Customers are late with ${inrShort(late.receipts)}. ` : ''}If every bill is paid on its due date, you would have about ${inrShort(fc.buckets[3]!.projected)} in 90 days.`,
      };
      break;
    }
    case 'bank': {
      vm.bank = {
        rows: bankRecon(ds).map((r) => {
          const status: BankRowVM['status'] =
            r.unreconciledCount === 0 ? 'ok' : (r.oldestDays ?? 0) > 30 ? 'bad' : 'warn';
          return {
            id: r.id,
            name: r.name,
            balance: r.balance,
            unmatched: r.unreconciledCount,
            unmatchedIn: r.unreconciledIn,
            unmatchedOut: r.unreconciledOut,
            oldest: r.oldestUnreconciled,
            oldestDays: r.oldestDays,
            lastMatched: r.lastReconciled,
            status,
            text:
              status === 'ok'
                ? 'Every entry is matched with the bank statement.'
                : `${plural(r.unreconciledCount, 'entry', 'entries')} not matched yet, the oldest from ${day(r.oldestUnreconciled)} (${plural(r.oldestDays ?? 0, 'day')} ago).`,
            href: selfHref(PATH, q, { tab: 'book', account: r.id }),
          };
        }),
      };
      vm.empty = 'No bank accounts in the books.';
      break;
    }
    case 'cheques': {
      const list = [
        ...cheques(ds, P.from, to),
        ...cheques(ds, addDays(today, 1), addDays(today, 366)).filter((r) => r.postDated),
      ];
      const status = q.params.status ?? null;
      const rows: ChequeRowVM[] = list.map((r, i) => {
        const st: ChequeRowVM['status'] = r.bounced
          ? 'bounced'
          : r.cleared
            ? 'cleared'
            : r.postDated && r.date > today
              ? 'post-dated'
              : 'waiting';
        return {
          key: `${r.voucherId}:${i}`,
          voucherId: r.voucherId,
          date: r.date,
          dateText: day(r.date),
          dir: r.amount > 0 ? 'received' : 'issued',
          amount: Math.abs(r.amount),
          number: r.instrumentNo,
          account: b.ledgers.get(r.accountId)?.data.name ?? '',
          party: r.counterId ? (b.ledgers.get(r.counterId)?.data.name ?? '') : '',
          partyHref: r.counterId ? recordHref(r.counterId, undefined, keep) : null,
          status: st,
          statusText:
            st === 'bounced'
              ? 'Bounced'
              : st === 'cleared'
                ? `Cleared ${dayShort(r.cleared!)}`
                : st === 'post-dated'
                  ? `Dated ${dayShort(r.date)}`
                  : 'Not cleared yet',
          href: recordHref(r.voucherId, undefined, keep),
        };
      });
      const counts = { cleared: 0, waiting: 0, 'post-dated': 0, bounced: 0 } as Record<
        ChequeRowVM['status'],
        number
      >;
      for (const r of rows) counts[r.status]++;
      vm.cheques = {
        chips: (['all', 'waiting', 'post-dated', 'bounced', 'cleared'] as const).map((s) => ({
          id: s,
          label:
            s === 'all'
              ? 'All'
              : s === 'waiting'
                ? 'Not cleared'
                : s === 'post-dated'
                  ? 'Post-dated'
                  : s === 'bounced'
                    ? 'Bounced'
                    : 'Cleared',
          count: s === 'all' ? rows.length : counts[s],
          href: selfHref(PATH, q, { status: s === 'all' ? null : s }),
          active: (status ?? 'all') === s,
        })),
        ...capped(
          rows.filter((r) => (!status || r.status === status) && matches(q.q, r.party, r.number, r.account)),
        ),
        counts,
      };
      vm.empty = `No cheques ${P.phrase}.`;
      break;
    }
    case 'owner': {
      const own = all.filter(
        (m) =>
          !m.transfer &&
          (m.inCat === 'capital' ||
            m.outCat === 'drawings' ||
            (m.counterId !== null && (c.capital.has(m.counterId) || c.drawings.has(m.counterId)))),
      );
      const t = totalsOfMovements(own);
      vm.owner = { putIn: t.in, tookOut: t.out, net: t.net, ...capped(toRows(own)) };
      sentences.push(
        own.length
          ? `The owner put in ${inrShort(t.in)} and took out ${inrShort(t.out)} ${P.phrase}.`
          : `No money moved between the owner and the business ${P.phrase}.`,
      );
      vm.empty = `No owner's money ${P.phrase}.`;
      break;
    }
    case 'large': {
      const min = Math.max(1, Number(q.params.min) || DEFAULT_LARGE);
      const big = filterRows(all).filter((m) => !m.transfer && Math.abs(m.amount) >= min);
      vm.large = {
        min,
        chips: [25000, 50000, 100000, 200000, 500000].map((x) => ({
          id: String(x),
          label: `${inrShort(x)}+`,
          count: all.filter((m) => !m.transfer && Math.abs(m.amount) >= x).length,
          href: selfHref(PATH, q, { min: x === DEFAULT_LARGE ? null : x }),
          active: x === min,
        })),
        ...capped(toRows(big).sort((a, b2) => b2.amount - a.amount)),
      };
      vm.empty = `No single amount of ${inrShort(min)} or more ${P.phrase}.`;
      break;
    }
    case 'modes': {
      const map = new Map<PaymentMode, { in: number; out: number; count: number }>();
      for (const m of all) {
        if (m.transfer) continue;
        const cur = map.get(m.mode) ?? { in: 0, out: 0, count: 0 };
        if (m.amount > 0) cur.in += m.amount;
        else cur.out -= m.amount;
        cur.count++;
        map.set(m.mode, cur);
      }
      const gross = totals.in + totals.out;
      const rows: ModeRowVM[] = (Object.keys(MODE_LABELS) as PaymentMode[]).map((md) => {
        const x = map.get(md) ?? { in: 0, out: 0, count: 0 };
        return {
          mode: md,
          label: MODE_LABELS[md],
          in: round2(x.in),
          out: round2(x.out),
          count: x.count,
          share: gross ? round2(((x.in + x.out) / gross) * 100) : 0,
          href: selfHref(PATH, q, { tab: null, mode: md }),
        };
      });
      const cashShare = rows.find((r) => r.mode === 'cash')?.share ?? 0;
      vm.modes = { rows, cashShare };
      sentences.push(`${pct(cashShare)} of the money moved ${P.phrase} was in cash.`);
      break;
    }
  }
  if (vm.filters.mode && tab === 'summary')
    sentences.push(`Showing ${MODE_LABELS[vm.filters.mode as PaymentMode] ?? vm.filters.mode} only.`);
  return vm;
}

function byCatMap(list: readonly Movement[], d: 'in' | 'out'): Map<string, number> {
  const map = new Map<string, number>();
  for (const m of list) {
    if (m.transfer || (d === 'in') !== m.amount > 0) continue;
    const k = catOf(m);
    map.set(k, (map.get(k) ?? 0) + Math.abs(m.amount));
  }
  return map;
}
