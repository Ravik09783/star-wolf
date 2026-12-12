/**
 * Owner insights (/admin/insights) — shared data types.
 *
 * The insights pages read the SAME cloud copy of the books that Tally saves (`tally_records`), plus the
 * server-written history of every saved version (`tally_record_history`, migration 13), the event log
 * (`tally_events`) and the owner's flag reviews / settings. Everything below is plain data: the pure
 * builders in lib/insights/* turn a `Dataset` into view models for components/insights/*.
 */
import type { Books } from '@/lib/tally/engine/books';
import type { TallyStore } from '@/lib/tally/store/store';
import type { ISODate, Kind } from '@/lib/tally/types';

/** How a saved version came about (derived by the history trigger from the old/new `deleted` flags). */
export type HistoryOp = 'create' | 'alter' | 'delete' | 'restore' | 'purge';

/** One row of `tally_record_history`: one saved version of one record. */
export interface HistoryRow {
  id: number;
  recordId: string;
  companyId: string;
  kind: Kind;
  op: HistoryOp;
  seq: number;
  /**
   * The record's data AFTER this change ({} for a delete, null for a purge). `undefined` = not loaded
   * (the cloud loader skips the data of plain creates to keep pages light; see server/load.ts).
   */
  data?: Record<string, unknown> | null;
  /** The record's data BEFORE this change (null on create). `undefined` = not loaded. */
  oldData?: Record<string, unknown> | null;
  /** auth user id of whoever saved it (null: unknown / system). */
  changedBy: string | null;
  /** Server time of the save (ISO timestamp, UTC). */
  changedAt: string;
}

/** One row of `tally_events`: something done in Tally that is not a record change (print, export, …). */
export interface EventRow {
  id: number;
  companyId: string | null;
  userId: string | null;
  event: string;
  detail: Record<string, unknown>;
  userAgent: string | null;
  ip: string | null;
  at: string;
}

/** A person who appears in the history (from `profiles` via `insights_people`). */
export interface Person {
  id: string;
  name: string;
  email: string | null;
  role?: string | null;
  initials: string;
}

export type FlagStatus = 'open' | 'ok' | 'action';

/** The owner's review of one red flag (`insights_flag_reviews`). */
export interface FlagReview {
  flagKey: string;
  ruleId: string;
  status: Exclude<FlagStatus, 'open'>;
  note: string;
  /** The flag's fingerprint when reviewed: if the records change again, the flag re-opens. */
  fingerprint: string;
  reviewedBy: string | null;
  reviewedAt: string;
}

/** Owner settings (`insights_settings` key 'flags'). */
export interface InsightsSettings {
  /** "<ruleId>.<thresholdKey>" → value. Missing → the rule's default. */
  thresholds: Record<string, number>;
  /** Rule ids switched off by the owner. */
  disabled: string[];
  /** Monthly targets (₹) for the dashboard progress bars (`insights_settings` key 'targets'). */
  targets?: { sales?: number; collections?: number };
}

/** Bookkeeping of a cloud row (from `tally_records`). */
export interface RowMeta {
  kind: Kind;
  seq: number;
  deleted: boolean;
  updatedAt: string;
  updatedBy: string | null;
  createdAt: string | null;
}

/** A `tally_records` row as the insights loader reads it (RemoteRow + who / when). */
export interface CloudRow {
  id: string;
  company_id: string;
  kind: Kind;
  data: Record<string, unknown>;
  deleted: boolean;
  seq: number;
  updated_at: string;
  updated_by?: string | null;
  created_at?: string | null;
}

export interface CompanyRef {
  id: string;
  name: string;
  /** Live vouchers of the company (0 → nothing to show yet). */
  vouchers: number;
}

/**
 * Everything one insights page needs about ONE company, built once per request (server) or once per
 * page load (harness). Pure data + the Tally engine's `Books` for that company.
 */
export interface Dataset {
  source: 'cloud' | 'demo';
  companyId: string;
  companyName: string;
  companies: CompanyRef[];
  books: Books;
  /** The engine's in-memory store of the company (kinds Books does not index: employees, pay heads…). */
  store: TallyStore;
  /** Every row of the company (live and deleted) by id. */
  meta: Map<string, RowMeta>;
  /** History rows of the company, oldest first (only those from `historyFrom` on, when set). */
  history: HistoryRow[];
  /** ISO timestamp the loaded history starts at (null: complete). */
  historyFrom: string | null;
  /** History rows by record id, oldest first. */
  historyByRecord: Map<string, HistoryRow[]>;
  events: EventRow[];
  people: Map<string, Person>;
  reviews: Map<string, FlagReview>;
  settings: InsightsSettings;
  /** "Now" for this request (ISO timestamp). */
  now: string;
  /** Today's date in India (Asia/Kolkata). */
  today: ISODate;
  /** Latest `updated_at` of any row of the company (when the accountant last saved). */
  lastSavedAt: string | null;
  /** Rows of the company still encrypted with TallyVault (cannot be read here). */
  lockedRows: number;
}

/** Period keys of the shared period picker (kept in the URL as `?period=`). */
export type PeriodKey =
  'today' | 'yesterday' | 'week' | 'month' | 'lastmonth' | 'quarter' | 'fy' | 'lastfy' | 'custom';

export interface Period {
  key: PeriodKey;
  from: ISODate;
  to: ISODate;
  /** "This month (1–12 Dec 2026)" */
  label: string;
  /** "this month" (for sentences) */
  phrase: string;
}

/** Shared query of every insights page (all of it lives in the URL so Back / shared links keep the view). */
export interface InsightsQuery {
  company: string | null;
  period: Period;
  /** The period came from the URL (the owner picked it): links keep it. Otherwise each page uses its default. */
  periodExplicit?: boolean;
  tab: string | null;
  q: string;
  page: number;
  sort: string | null;
  /** Every other query param (page-specific filters). */
  params: Record<string, string>;
}
