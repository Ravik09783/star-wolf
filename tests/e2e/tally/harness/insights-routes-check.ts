/**
 * Test hook for tests/e2e/tally/insights*.spec.ts: `window.__insightsCheck()` returns numbers computed
 * straight from the Tally engine (not from lib/insights builders) plus facts about the demo company
 * (an altered bill, a deleted bill, a supplier paid this month…), so the specs can check what the pages
 * show without hard-coding demo data that moves with today's date.
 */
import { profitAndLoss } from '@/lib/tally/engine/statements';
import { addDays } from '@/lib/tally/format';
import { countFlags, runFlags } from '@/lib/insights/flags';
import { ist } from '@/lib/insights/format';
import { rawVoucherTotal } from '@/lib/insights/history';
import { fyStartOf, monthStart, weekStart } from '@/lib/insights/periods';
import type { Dataset } from '@/lib/insights/types';

type Data = Record<string, unknown>;

export interface InsightsCheck {
  today: string;
  monthFrom: string;
  weekFrom: string;
  fyFrom: string;
  /** Sales Accounts (net credit) this month / this FY, from the engine's group totals. */
  salesMonth: number;
  salesFy: number;
  /** Nett profit this FY from the engine's Profit & Loss. */
  profitFy: number;
  /** Cash-in-Hand + Bank Accounts (+ Bank OD) balances today. */
  cashBank: number;
  /** Latest change of a live sales bill's amount; `items` are the item names on the bill now. */
  alteredBill: {
    id: string;
    number: string;
    person: string;
    before: number;
    after: number;
    date: string;
    items: string[];
  } | null;
  deletedBill: {
    id: string;
    number: string;
    amount: number;
    person: string;
    date: string;
    thisWeek: boolean;
  } | null;
  supplier: { id: string; name: string; paidMonth: number } | null;
  item: { id: string; name: string; qty: number; unit: string } | null;
  personYesterday: { id: string; name: string; count: number } | null;
  bill45: { id: string; date: string } | null;
  cashPaymentsToday: number;
  criticalOpen: number;
}

export function insightsCheck(ds: Dataset): InsightsCheck {
  const b = ds.books;
  const today = ds.today;
  const fyFrom = fyStartOf(today, b.data.fyStart);
  const monthFrom = monthStart(today);
  const weekFrom = weekStart(today);
  const groupId = (name: string) => b.groupByName(name)?.id;
  const salesBetween = (from: string, to: string) => {
    const id = groupId('Sales Accounts');
    if (!id) return 0;
    const p = b.groupPeriod(id, from, to);
    return Math.round((p.credit - p.debit) * 100) / 100;
  };
  let cashBank = 0;
  for (const l of b.ledgers.values()) {
    if (
      l.data.special === 'cash' ||
      b.isUnder(l.data.groupId, 'Cash-in-Hand') ||
      b.isUnder(l.data.groupId, 'Bank Accounts') ||
      b.isUnder(l.data.groupId, 'Bank OD A/c')
    )
      cashBank += b.ledgerBalance(l.id, today);
  }

  const name = (id: string | null) => (id ? (ds.people.get(id)?.name ?? 'Someone') : 'Unknown');
  const baseOfData = (d: Data | null | undefined) =>
    d ? b.voucherTypes.get(String(d.voucherTypeId))?.data.base : undefined;

  // Latest alter of a sales bill that changed its amount.
  let alteredBill: InsightsCheck['alteredBill'] = null;
  for (let i = ds.history.length - 1; i >= 0 && !alteredBill; i--) {
    const h = ds.history[i]!;
    if (h.op !== 'alter' || h.kind !== 'voucher' || !h.data || !h.oldData) continue;
    if (baseOfData(h.data) !== 'Sales' || !b.voucherById.has(h.recordId)) continue;
    const before = rawVoucherTotal(h.oldData);
    const after = rawVoucherTotal(h.data);
    if (Math.abs(before - after) < 0.5) continue;
    const live = b.voucherById.get(h.recordId)!;
    alteredBill = {
      id: h.recordId,
      number: String(h.data.number),
      person: name(h.changedBy),
      before,
      after,
      date: ist(h.changedAt).date,
      items: (live.data.inventoryEntries ?? []).map((e) => b.stockItems.get(e.stockItemId)?.data.name ?? '?'),
    };
  }

  // Latest deleted sales bill (prefer one deleted this week).
  let deletedBill: InsightsCheck['deletedBill'] = null;
  for (let i = ds.history.length - 1; i >= 0; i--) {
    const h = ds.history[i]!;
    if (h.op !== 'delete' || h.kind !== 'voucher' || !h.oldData) continue;
    if (baseOfData(h.oldData) !== 'Sales') continue;
    const date = ist(h.changedAt).date;
    const hit = {
      id: h.recordId,
      number: String(h.oldData.number),
      amount: rawVoucherTotal(h.oldData),
      person: name(h.changedBy),
      date,
      thisWeek: date >= weekFrom,
    };
    if (!deletedBill || (hit.thisWeek && !deletedBill.thisWeek)) deletedBill = hit;
    if (deletedBill.thisWeek) break;
  }

  // Supplier paid the most this month (debits to the supplier in vouchers that take money out).
  const paid = new Map<string, number>();
  const moneyIds = new Set(
    [...b.ledgers.values()]
      .filter(
        (l) =>
          l.data.special === 'cash' ||
          b.isUnder(l.data.groupId, 'Cash-in-Hand') ||
          b.isUnder(l.data.groupId, 'Bank Accounts') ||
          b.isUnder(l.data.groupId, 'Bank OD A/c'),
      )
      .map((l) => l.id),
  );
  let cashPaymentsToday = 0;
  for (const v of b.vouchersIn(monthFrom, today)) {
    if (!b.postsToAccounts(v)) continue;
    const out = v.data.ledgerEntries.some((e) => moneyIds.has(e.ledgerId) && e.amount < 0);
    if (!out) continue;
    if (v.data.date === today && b.baseOf(v) === 'Payment') {
      const cashOut = v.data.ledgerEntries.some(
        (e) => b.ledgers.get(e.ledgerId)?.data.special === 'cash' && e.amount < 0,
      );
      if (cashOut) cashPaymentsToday++;
    }
    for (const e of v.data.ledgerEntries) {
      if (e.amount > 0 && b.ledgerUnder(e.ledgerId, 'Sundry Creditors'))
        paid.set(e.ledgerId, (paid.get(e.ledgerId) ?? 0) + e.amount);
    }
  }
  const top = [...paid.entries()].sort((x, y) => y[1] - x[1])[0];
  const supplier = top
    ? { id: top[0], name: b.ledgers.get(top[0])!.data.name, paidMonth: Math.round(top[1] * 100) / 100 }
    : null;

  // An item to look up: prefer Denim.
  const items = [...b.stockItems.values()];
  const pick =
    items.find((i) => /denim/i.test(i.data.name)) ?? items.find((i) => b.stockBalance(i.id, today).qty > 0);
  const item = pick
    ? {
        id: pick.id,
        name: pick.data.name,
        qty: b.stockBalance(pick.id, today).qty,
        unit: pick.data.unitId ? b.unitSymbol(pick.data.unitId) : '',
      }
    : null;

  // Who did the most yesterday (India time).
  const yesterday = addDays(today, -1);
  const byPerson = new Map<string, number>();
  for (const h of ds.history) {
    if (!h.changedBy || h.kind === 'editLog' || h.kind === 'gstPortal') continue;
    if (ist(h.changedAt).date === yesterday) byPerson.set(h.changedBy, (byPerson.get(h.changedBy) ?? 0) + 1);
  }
  const busiest = [...byPerson.entries()].sort((x, y) => y[1] - x[1])[0];
  const personYesterday = busiest ? { id: busiest[0], name: name(busiest[0]), count: busiest[1] } : null;

  const v45 = b.vouchers.find((v) => b.baseOf(v) === 'Sales' && v.data.number === '45');
  const flags = runFlags(ds, fyFrom, today);

  return {
    today,
    monthFrom,
    weekFrom,
    fyFrom,
    salesMonth: salesBetween(monthFrom, today),
    salesFy: salesBetween(fyFrom, today),
    profitFy: profitAndLoss(b, fyFrom, today).netProfit,
    cashBank: Math.round(cashBank * 100) / 100,
    alteredBill,
    deletedBill,
    supplier,
    item,
    personYesterday,
    bill45: v45 ? { id: v45.id, date: v45.data.date } : null,
    cashPaymentsToday,
    criticalOpen: countFlags(flags).bySeverity.critical,
  };
}
