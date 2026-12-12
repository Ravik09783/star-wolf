/**
 * Red-flag rule contract. ONE FILE PER RULE in lib/insights/flags/rules/<id>.ts, registered in
 * ./registry.ts. A rule is pure: it reads the Dataset (books + history + events) for a period and returns
 * hits. The runner (./index.ts) adds the rule's title / severity / why, applies the owner's reviews
 * (`insights_flag_reviews`) and the thresholds the owner changed (`insights_settings` key 'flags').
 */
import type { Books } from '@/lib/tally/engine/books';
import type { ISODate, TallyRecord } from '@/lib/tally/types';
import type { Dataset, FlagReview, FlagStatus } from '../types';

export type Severity = 'critical' | 'warning' | 'info';

export const SEVERITY_ORDER: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };
export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: 'Critical',
  warning: 'Warning',
  info: 'Info',
};

export type FlagCategory = 'cash' | 'bills' | 'edits' | 'parties' | 'stock' | 'tax' | 'payroll' | 'bank';

export const CATEGORY_LABELS: Record<FlagCategory, string> = {
  cash: 'Cash and payments',
  bills: 'Bills',
  edits: 'Changes and deletions',
  parties: 'Customers and suppliers',
  stock: 'Stock',
  tax: 'Tax',
  payroll: 'Salaries',
  bank: 'Bank',
};

export interface ThresholdDef {
  /** Key within the rule ("amount"); stored as "<ruleId>.<key>" in settings. */
  key: string;
  label: string;
  unit: 'rupees' | 'days' | 'percent' | 'count' | 'hours' | 'minutes' | 'factor';
  default: number;
  /** One plain sentence: what raising / lowering it does. */
  help: string;
  min?: number;
  max?: number;
}

export interface FlagRule {
  /** Stable kebab-case id (stored in reviews and settings; never rename). */
  id: string;
  /** Short owner-facing title: "Big cash payment". */
  title: string;
  severity: Severity;
  category: FlagCategory;
  /** Why it matters, in one or two plain sentences. */
  why: string;
  /** Legal basis, when there is one (shown on the help page). */
  law?: string;
  thresholds: ThresholdDef[];
  /** Needs `tally_record_history` (entry times, edits, deletes). Without history the rule finds nothing. */
  needsHistory?: boolean;
  run(ctx: FlagContext): FlagHit[];
}

export interface FlagHit {
  /** Unique within the rule and stable across requests (e.g. the voucher id, or "<ledgerId>:<date>"). */
  key: string;
  /** One plain sentence about THIS case ("Cash payment of ₹45,000 to Shah Fabrics on 3 Dec"). */
  sentence: string;
  severity?: Severity;
  amount?: number;
  /** Business date of the case. */
  date?: ISODate;
  /** When it was entered / changed (ISO timestamp), when known. */
  at?: string | null;
  /** Who did it (auth user id), when known. */
  personId?: string | null;
  /** Linked records (vouchers, ledgers, items…); the first is the main one. */
  recordIds: string[];
  /**
   * Changes when the case changes (default: the seq of every linked record). A review is kept only while
   * the fingerprint matches, so an "OK" flag comes back if the record is changed again.
   */
  fingerprint?: string;
}

export interface FlagContext {
  ds: Dataset;
  books: Books;
  from: ISODate;
  to: ISODate;
  /** Threshold value of THIS rule (owner setting, else the default). */
  t(key: string): number;
  /** Vouchers dated in the period that count in the books (not optional / cancelled / future post-dated). */
  vouchers: TallyRecord<'voucher'>[];
  /** Every live voucher dated in the period, including cancelled and optional ones. */
  allVouchers: TallyRecord<'voucher'>[];
}

/** A hit as shown on the page. */
export interface Flag extends Required<Pick<FlagHit, 'key' | 'sentence' | 'recordIds'>> {
  ruleId: string;
  /** "<ruleId>:<key>" — the review key. */
  flagKey: string;
  title: string;
  why: string;
  severity: Severity;
  category: FlagCategory;
  amount: number | null;
  date: ISODate | null;
  at: string | null;
  personId: string | null;
  fingerprint: string;
  status: FlagStatus;
  review: FlagReview | null;
}
