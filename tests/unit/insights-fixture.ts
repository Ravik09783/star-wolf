/**
 * Test fixture for lib/insights: a tiny company built from plain records (no IndexedDB), with builders
 * for ledgers, items, vouchers and history rows, and `build()` → Dataset. Not a test file itself.
 */
import { buildDataset, personFrom, rowsFromRecords } from '@/lib/insights/dataset';
import type { Dataset, FlagReview, HistoryOp, HistoryRow, InsightsSettings } from '@/lib/insights/types';
import { defaultCompany, seedCompany } from '@/lib/tally/defaults';
import { newId } from '@/lib/tally/ids';
import type {
  BillAllocation,
  InventoryEntry,
  Kind,
  Ledger,
  LedgerEntry,
  StockItem,
  TallyRecord,
  Voucher,
} from '@/lib/tally/types';

export const RAMESH = '00000000-0000-4000-8000-00000000000a';
export const PRIYA = '00000000-0000-4000-8000-00000000000b';

export type Line = [ledgerId: string, amount: number, bills?: BillAllocation[], extra?: Partial<LedgerEntry>];

export function makeFixture(opts: { fyStart?: string; name?: string } = {}) {
  const records: TallyRecord[] = seedCompany(
    defaultCompany({
      name: opts.name ?? 'Flag Co',
      fyStart: opts.fyStart ?? '2026-04-01',
      state: 'Maharashtra',
      features: { inventory: true, integrateInventory: true } as never,
    }),
  );
  const companyId = records[0]!.id;
  const history: HistoryRow[] = [];
  let historyId = 1;

  const find = <K extends Kind>(kind: K, name: string) =>
    records.find((r) => r.kind === kind && (r.data as { name?: string }).name === name) as
      TallyRecord<K> | undefined;
  const groupId = (name: string) => find('group', name)!.id;
  const vtype = (name: string) => find('voucherType', name)!.id;
  const cash = records.find((r) => r.kind === 'ledger' && (r.data as Ledger).special === 'cash')!.id;

  const put = <K extends Kind>(kind: K, data: TallyRecord<K>['data'], id = newId()): string => {
    records.push({
      id,
      companyId,
      kind,
      data,
      deleted: false,
      updatedAt: '2026-04-01T04:00:00.000Z',
    } as TallyRecord);
    return id;
  };

  const ledger = (name: string, group: string, extra: Partial<Ledger> = {}) =>
    put('ledger', {
      name,
      groupId: groupId(group),
      openingBalance: 0,
      billWise: group === 'Sundry Debtors' || group === 'Sundry Creditors',
      inventoryAffected: group === 'Sales Accounts' || group === 'Purchase Accounts',
      costCentresApplicable: false,
      ...extra,
    });

  let unitId: string | null = null;
  const unit = () =>
    (unitId ??= put('unit', { type: 'simple', name: 'Nos', symbol: 'Nos', decimals: 0 } as never));

  const item = (name: string, extra: Partial<StockItem> = {}) =>
    put('stockItem', {
      name,
      groupId: null,
      categoryId: null,
      unitId: unit(),
      gstApplicable: false,
      costingMethod: 'avg',
      marketValuation: 'avg-price',
      openingQty: 0,
      openingRate: 0,
      openingValue: 0,
      ...extra,
    } as StockItem);

  const inv = (
    stockItemId: string,
    qty: number,
    rate: number,
    inward: boolean,
    extra: Partial<InventoryEntry> = {},
  ): InventoryEntry => ({
    id: newId(),
    stockItemId,
    godownId: null,
    qty,
    rate,
    amount: Math.round(qty * rate * (1 - (extra.discountPct ?? 0) / 100) * 100) / 100,
    inward,
    ...extra,
  });

  let n = 0;
  const voucher = (type: string, date: string, lines: Line[], extra: Partial<Voucher> = {}) =>
    put('voucher', {
      voucherTypeId: vtype(type),
      number: String(++n),
      date,
      mode: 'double-entry',
      ledgerEntries: lines.map(([ledgerId, amount, billAllocations, more]) => ({
        id: newId(),
        ledgerId,
        amount,
        ...(billAllocations ? { billAllocations } : {}),
        ...more,
      })),
      inventoryEntries: [],
      ...extra,
    } as Voucher);

  const get = (id: string) => records.find((r) => r.id === id)!;

  /** An employee master (payroll). */
  const employee = (name: string, extra: Record<string, unknown> = {}) =>
    put('employee', { name, groupId: null, ...extra } as never);

  /** Clone of a record's current data (to build 'before' versions for history rows). */
  const dataCopy = (id: string) => structuredClone(get(id).data) as unknown as Record<string, unknown>;

  /** Change a record in place (the "current" version). */
  const alter = (id: string, patch: (data: Record<string, unknown>) => void) => {
    const r = get(id);
    const data = structuredClone(r.data) as unknown as Record<string, unknown>;
    patch(data);
    (r as { data: unknown }).data = data;
  };

  const remove = (id: string) => {
    const r = get(id);
    (r as { deleted: boolean }).deleted = true;
  };

  /** Add a history row. `data` / `oldData` default to the record's current data (create) / null. */
  const hist = (
    recordId: string,
    op: HistoryOp,
    at: string,
    by: string | null = RAMESH,
    data?: Record<string, unknown> | null,
    oldData?: Record<string, unknown> | null,
  ) => {
    const r = get(recordId);
    history.push({
      id: historyId++,
      recordId,
      companyId,
      kind: r.kind,
      op,
      seq: historyId,
      data:
        data !== undefined
          ? data
          : op === 'delete'
            ? {}
            : (structuredClone(r.data) as unknown as Record<string, unknown>),
      oldData: oldData !== undefined ? oldData : null,
      changedBy: by,
      changedAt: at,
    });
  };

  const build = (
    o: { now?: string; settings?: Partial<InsightsSettings>; reviews?: FlagReview[] } = {},
  ): Dataset =>
    buildDataset({
      source: 'demo',
      rows: rowsFromRecords(records),
      companyId,
      history,
      events: [],
      people: [
        personFrom({ id: RAMESH, full_name: 'Ramesh Kumar', email: 'ramesh@example.test' }),
        personFrom({ id: PRIYA, full_name: 'Priya Shah', email: 'priya@example.test' }),
      ],
      reviews: o.reviews,
      settings: o.settings,
      now: o.now ?? '2026-12-12T06:30:00.000Z',
    });

  return {
    records,
    companyId,
    cash,
    history,
    ledger,
    item,
    inv,
    voucher,
    get,
    alter,
    remove,
    hist,
    build,
    groupId,
    vtype,
    put,
    employee,
    dataCopy,
  };
}

export type Fixture = ReturnType<typeof makeFixture>;
