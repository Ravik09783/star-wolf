/**
 * Build a `Dataset` (one company's books + history + people) from plain rows. Pure: the cloud loader
 * (server/load.ts) and the demo (demo.ts) both end here, and unit tests call it directly.
 *
 * The books are built by the Tally engine itself (TallyStore.applyRemote → getBooks), so every number on
 * the insights pages is the number Tally shows.
 */
import { isEnvelope } from '@/lib/tally/security/crypto';
import { getBooks } from '@/lib/tally/engine/books';
import { TallyStore } from '@/lib/tally/store/store';
import type { RemoteRow, TallyRecord } from '@/lib/tally/types';
import { initials, istToday } from './format';
import type {
  CloudRow,
  CompanyRef,
  Dataset,
  EventRow,
  FlagReview,
  HistoryRow,
  InsightsSettings,
  Person,
  RowMeta,
} from './types';

export const DEFAULT_SETTINGS: InsightsSettings = { thresholds: {}, disabled: [] };

export interface DatasetInput {
  source: 'cloud' | 'demo';
  /** Every `tally_records` row of the companies (live and deleted). */
  rows: CloudRow[];
  /** Company to show (default: the one with the most vouchers). */
  companyId?: string | null;
  /**
   * Voucher counts the server already knows (cloud mode loads only the chosen company's rows, so the
   * other companies' counts cannot be read from `rows`). A count found in `rows` still wins.
   */
  companies?: readonly CompanyRef[];
  history?: HistoryRow[];
  historyFrom?: string | null;
  events?: EventRow[];
  people?: Person[];
  reviews?: FlagReview[];
  settings?: Partial<InsightsSettings>;
  now?: string | Date;
}

/**
 * Companies in the rows, by name, with their live voucher counts. A company whose vouchers are not in
 * `rows` (cloud mode loads one company) takes the count from `known`.
 */
export function companiesOf(rows: readonly CloudRow[], known: readonly CompanyRef[] = []): CompanyRef[] {
  const counts = new Map<string, number>();
  for (const r of rows) {
    if (r.kind === 'voucher' && !r.deleted) counts.set(r.company_id, (counts.get(r.company_id) ?? 0) + 1);
  }
  const given = new Map(known.map((c) => [c.id, c.vouchers]));
  return rows
    .filter((r) => r.kind === 'company' && !r.deleted && !isEnvelope(r.data))
    .map((r) => ({
      id: r.id,
      name: String((r.data as { name?: unknown }).name ?? 'Company'),
      vouchers: counts.get(r.id) ?? given.get(r.id) ?? 0,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The company to show: the requested one if it exists, else the one with the most vouchers. */
export function pickCompany(companies: CompanyRef[], requested?: string | null): CompanyRef | null {
  if (requested) {
    const hit = companies.find((c) => c.id === requested);
    if (hit) return hit;
  }
  return [...companies].sort((a, b) => b.vouchers - a.vouchers)[0] ?? null;
}

export function personFrom(p: {
  id: string;
  full_name?: string | null;
  email?: string | null;
  role?: string | null;
}): Person {
  const name = (p.full_name || '').trim() || (p.email ? p.email.split('@')[0]! : 'Unknown person');
  return { id: p.id, name, email: p.email ?? null, role: p.role ?? null, initials: initials(name) };
}

/** Records (TallyRecord) → cloud-style rows with increasing seq (demo, tests). */
export function rowsFromRecords(
  records: readonly TallyRecord[],
  opts: { updatedAt?: string; updatedBy?: string | null } = {},
): CloudRow[] {
  return records.map((r, i) => ({
    id: r.id,
    company_id: r.kind === 'company' ? r.id : r.companyId,
    kind: r.kind,
    data: (r.deleted ? {} : r.data) as unknown as Record<string, unknown>,
    deleted: r.deleted,
    seq: i + 1,
    updated_at: r.updatedAt || opts.updatedAt || new Date(0).toISOString(),
    updated_by: opts.updatedBy ?? null,
    created_at: null,
  }));
}

export class NoCompanyError extends Error {
  constructor() {
    super('No company in the cloud copy of the books yet.');
    this.name = 'NoCompanyError';
  }
}

export function buildDataset(input: DatasetInput): Dataset {
  const companies = companiesOf(input.rows, input.companies);
  const company = pickCompany(companies, input.companyId);
  if (!company) throw new NoCompanyError();
  const companyId = company.id;

  const rows = input.rows.filter((r) => r.company_id === companyId || r.id === companyId);
  const store = new TallyStore();
  // The store keeps rows in seq order; applyRemote expects RemoteRow (same shape minus who/when).
  store.applyRemote([...rows].sort((a, b) => a.seq - b.seq) as unknown as RemoteRow[]);
  const books = getBooks(store, companyId);

  const meta = new Map<string, RowMeta>();
  let lastSavedAt: string | null = null;
  let lockedRows = 0;
  for (const r of rows) {
    meta.set(r.id, {
      kind: r.kind,
      seq: r.seq,
      deleted: r.deleted,
      updatedAt: r.updated_at,
      updatedBy: r.updated_by ?? null,
      createdAt: r.created_at ?? null,
    });
    if (!lastSavedAt || r.updated_at > lastSavedAt) lastSavedAt = r.updated_at;
    if (!r.deleted && isEnvelope(r.data)) lockedRows++;
  }

  const history = (input.history ?? [])
    .filter((h) => h.companyId === companyId)
    .sort((a, b) => (a.changedAt === b.changedAt ? a.id - b.id : a.changedAt < b.changedAt ? -1 : 1));
  const historyByRecord = new Map<string, HistoryRow[]>();
  for (const h of history) {
    const list = historyByRecord.get(h.recordId);
    if (list) list.push(h);
    else historyByRecord.set(h.recordId, [h]);
  }

  const now = input.now ? new Date(input.now).toISOString() : new Date().toISOString();
  const reviews = new Map<string, FlagReview>();
  for (const r of input.reviews ?? []) reviews.set(r.flagKey, r);

  return {
    source: input.source,
    companyId,
    companyName: company.name,
    companies,
    books,
    store,
    meta,
    history,
    historyFrom: input.historyFrom ?? null,
    historyByRecord,
    events: (input.events ?? [])
      .filter((e) => !e.companyId || e.companyId === companyId)
      .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.id - b.id)),
    people: new Map((input.people ?? []).map((p) => [p.id, p])),
    reviews,
    settings: { ...DEFAULT_SETTINGS, ...input.settings },
    now,
    today: istToday(now),
    lastSavedAt,
    lockedRows,
  };
}

/** Display name of a person id ("Someone" when unknown, "the system" when null). */
export function personName(ds: Dataset, id: string | null | undefined): string {
  if (!id) return 'Unknown';
  return ds.people.get(id)?.name ?? 'Someone (no profile)';
}

export function personOf(ds: Dataset, id: string | null | undefined): Person {
  if (id && ds.people.has(id)) return ds.people.get(id)!;
  const name = id ? 'Someone (no profile)' : 'Unknown';
  return { id: id ?? '', name, email: null, initials: id ? '?' : '–' };
}
