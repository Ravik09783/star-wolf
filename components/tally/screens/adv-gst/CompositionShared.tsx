'use client';

/**
 * Shared pieces of the composition-scheme returns (CMP-08, GSTR-4): columns, the
 * "not a composition dealer" notice, F12 composition category, the voucher list behind
 * a row (Enter → voucher, Alt+R → reverse charge on / off) and the exception list.
 * Calculations: lib/tally/engine/gst-composition.ts.
 */
import { useMemo, useState, type ReactNode } from 'react';
import {
  COMPOSITION_CATEGORIES,
  categoryOf,
  type CmpDoc,
  type CmpIssue,
} from '@/lib/tally/engine/gst-composition';
import { formatDate, formatPeriod, round2 } from '@/lib/tally/format';
import { useBooks, useButtons, useNav, useTally, type TallyApp } from '../../core/app';
import { useReportExport } from '../../core/export';
import type { ButtonDef } from '../../core/screens';
import {
  AMT,
  applyFilter,
  chooseView,
  CompanyCaption,
  fa,
  filterText,
  GST_REPORT_VIEWS,
  isFilterActive,
  NO_FILTER,
  passes,
  pickOne,
  reportButtons,
  Spaced,
  tableExport,
  useReportKeys,
  useTableState,
  VTable,
  type ReportFilter,
  type VColumn,
  type VRow,
} from './shared';
import './composition.css';

export interface Period {
  from: string;
  to: string;
  change: () => void;
}

/** Particulars + Value + the four tax heads (the order of the CMP-08 / GSTR-4 tables). */
export const CMP_COLS: VColumn[] = [
  { key: 'name', label: <Spaced>Particulars</Spaced>, exportLabel: 'Particulars' },
  { key: 'value', label: 'Value', width: AMT + 16, rule: true },
  { key: 'igst', label: 'Integrated Tax', width: AMT },
  { key: 'cgst', label: 'Central Tax', width: AMT },
  { key: 'sgst', label: 'State/UT Tax', width: AMT },
  { key: 'cess', label: 'Cess', width: 84 },
];

export interface Amounts {
  value: number | null;
  igst: number;
  cgst: number;
  sgst: number;
  cess: number;
}

export function amountCells(r: Amounts) {
  return {
    cells: {
      value: r.value === null ? '' : fa(r.value),
      igst: fa(r.igst),
      cgst: fa(r.cgst),
      sgst: fa(r.sgst),
      cess: fa(r.cess),
    },
    raw: { value: r.value, igst: r.igst, cgst: r.cgst, sgst: r.sgst, cess: r.cess },
  };
}

/** Ctrl+H: the composition returns first, then the other GST reports. */
export function compositionViews(self: string) {
  return [
    { id: 'cmp08', label: 'CMP-08', screen: 'report.cmp08' },
    { id: 'gstr4', label: 'GSTR-4', screen: 'report.gstr4' },
    ...GST_REPORT_VIEWS,
  ].filter((v) => v.screen !== self);
}

/** F12: the composition category (sets the rate). */
export function configureCategory(app: TallyApp): void {
  const company = app.company;
  if (!company) return;
  void pickOne(
    app,
    'Composition Category',
    COMPOSITION_CATEGORIES.map((c) => ({ id: c.id, label: c.label, sub: `${c.rate}%` })),
    categoryOf(company.data).id,
  ).then((id) => {
    const cat = COMPOSITION_CATEGORIES.find((c) => c.id === id);
    const latest = app.company;
    if (!cat || !latest) return;
    app.store.put({ ...latest, data: { ...latest.data, gstCompositionCategory: cat.id } });
    app.notify(`Composition category: ${cat.label} (${cat.rate}%).`, 'success');
  });
}

/** Keys + right bar of the composition reports. */
export function useCmpChrome(opts: {
  period: Period;
  self: string;
  hidden: number;
  filter?: { value: ReportFilter; set: (f: ReportFilter) => void };
  keys?: Record<string, (() => void) | undefined | false>;
  extra?: ButtonDef[];
  exceptions?: () => void;
  f4?: string;
}) {
  const app = useTally();
  const nav = useNav();
  const { filter } = opts;
  const openFilter = filter
    ? () => void applyFilter(app, filter.value, 'Value').then((f) => f && filter.set(f))
    : undefined;
  useReportKeys({
    F2: opts.period.change,
    'Alt+F2': opts.period.change,
    F12: () => configureCategory(app),
    'Ctrl+H': () => chooseView(app, nav, 'Change View', compositionViews(opts.self), 'replace'),
    'Ctrl+J': opts.exceptions,
    'Ctrl+L': () => app.notify('This view has no options to save.', 'info'),
    'Ctrl+F': openFilter,
    'Alt+F': filter && isFilterActive(filter.value) ? openFilter : undefined,
    ...opts.keys,
  });
  useButtons(
    reportButtons({
      f4: opts.f4,
      exceptions: Boolean(opts.exceptions),
      filterActive: Boolean(filter && isFilterActive(filter.value)),
      hiddenCount: opts.hidden,
      extra: opts.extra,
    }).filter((b) => filter || (b.key !== 'Ctrl+F' && b.key !== 'Alt+F')),
  );
}

/* ------------------------------------------------------- not composition -- */

const REG_LABEL: Record<string, string> = {
  regular: 'Regular',
  composition: 'Composition',
  unregistered: 'Unregistered',
  consumer: 'Consumer',
  sez: 'SEZ',
  overseas: 'Overseas',
};

/** The company is not a composition dealer: say so (Enter → Company Alteration, GST details). */
export function NotComposition({ form, period }: { form: string; period: Period }) {
  const app = useTally();
  const nav = useNav();
  const books = useBooks();
  const openGst = () => nav.push('company.alter', { section: 'gst' });
  useCmpChrome({ period, self: '', hidden: 0, keys: { Enter: openGst } });
  const type = REG_LABEL[books.data.gstRegistrationType] ?? books.data.gstRegistrationType;
  return (
    <div className="t-agst-screen" data-testid="t-cmp-not-composition">
      <div className="t-agst-strip">
        <span>
          <b>{app.company?.data.name}</b> is not registered under the composition scheme (GST registration
          type: <b data-testid="t-cmp-regtype">{books.data.features.gst ? type : 'GST not enabled'}</b>).
        </span>
      </div>
      <div className="t-cmp-notice">
        <p>
          {form} is filed only by a <b>Composition</b> taxpayer. A regular taxpayer files GSTR-1 and GSTR-3B
          instead.
        </p>
        <p>
          To use it, set <b>Registration type</b> to <b>Composition</b> in the company&apos;s GST details
          (F11: Features → Enable GST, then Alt+K → Alter → Statutory Details).
        </p>
        <button type="button" className="t-agst-link" onClick={openGst} data-testid="t-cmp-open-gst">
          Enter: Company GST Details
        </button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- voucher list */

const DOC_COLS: VColumn[] = [
  { key: 'date', label: 'Date', width: 82 },
  { key: 'name', label: 'Particulars' },
  { key: 'gstin', label: 'GSTIN/UIN', width: 150 },
  { key: 'type', label: 'Vch Type', width: 100 },
  { key: 'no', label: 'Vch No.', width: 60, align: 'right' },
  ...CMP_COLS.slice(1),
];

/**
 * The vouchers behind a row. `totals` (the row's own figures) is the footer, so the
 * composition tax on the quarter total is not re-added from rounded documents.
 */
export function DocsView({
  title,
  form,
  docs,
  totals,
  period,
  self,
  rcmToggle,
}: {
  title: string;
  form: string;
  docs: CmpDoc[];
  totals?: Amounts;
  period: Period;
  self: string;
  /** Alt+R switches reverse charge on the highlighted purchase. */
  rcmToggle?: boolean;
}) {
  const app = useTally();
  const nav = useNav();
  const table = useTableState();
  const [filter, setFilter] = useState<ReportFilter>(NO_FILTER);
  const { rows, byKey, sum } = useMemo(() => {
    const out: VRow[] = [];
    const map = new Map<string, CmpDoc>();
    const t = { value: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 };
    docs.forEach((c, i) => {
      const d = c.doc;
      if (!passes(filter, `${d.partyName} ${d.number} ${d.gstin}`, c.value)) return;
      t.value += c.value;
      t.igst += c.igst;
      t.cgst += c.cgst;
      t.sgst += c.sgst;
      t.cess += c.cess;
      const a = amountCells(c);
      const base = {
        date: formatDate(d.date),
        name: c.rcm ? `${d.partyName}  (RCM)` : d.partyName,
        gstin: d.gstin,
        type: d.voucherType,
        no: d.number,
      };
      const key = `${d.voucherId}#${i}`;
      map.set(key, c);
      out.push({
        key,
        cells: { ...base, ...a.cells },
        raw: { ...base, ...a.raw },
        onEnter: () => nav.push('voucher.entry', { voucherId: d.voucherId }),
      });
    });
    return { rows: out, byKey: map, sum: t };
  }, [docs, filter, nav]);
  const foot = amountCells(
    totals && !isFilterActive(filter)
      ? totals
      : {
          value: round2(sum.value),
          igst: round2(sum.igst),
          cgst: round2(sum.cgst),
          sgst: round2(sum.sgst),
          cess: round2(sum.cess),
        },
  );
  const footer = { date: <Spaced>Total</Spaced>, ...foot.cells };
  const toggleRcm = (row: VRow | null) => {
    const c = row ? byKey.get(row.key) : undefined;
    if (!c || c.kind === 'outward' || c.kind === 'imps' || c.kind === 'impg') {
      app.notify('Reverse charge applies to purchases from Indian suppliers only.', 'info');
      return;
    }
    const rec = app.store.get<'voucher'>(c.doc.voucherId);
    if (!rec) return;
    const on = !rec.data.reverseCharge;
    app.store.put({
      ...rec,
      data: { ...rec.data, reverseCharge: on || undefined, alteredAt: new Date().toISOString() },
    });
    app.notify(
      `${c.doc.voucherType} No. ${c.doc.number}: reverse charge ${on ? 'applicable' : 'not applicable'}.`,
      'success',
    );
  };
  useCmpChrome({
    period,
    self,
    hidden: table.hidden.flat().length,
    filter: { value: filter, set: setFilter },
    extra: rcmToggle ? [{ key: 'Alt+R', label: 'Reverse Charge' }] : undefined,
  });
  const periodText = formatPeriod(period.from, period.to);
  useReportExport(() =>
    tableExport(
      `${form} — ${title}`,
      periodText,
      DOC_COLS,
      rows,
      { ...footer, date: 'Total' },
      {
        date: 'Total',
        ...foot.raw,
      },
    ),
  );
  return (
    <div className="t-agst-screen" data-testid="t-cmp-vouchers">
      {isFilterActive(filter) ? (
        <div className="t-agst-warn">Filter: {filterText(filter, 'Value')}</div>
      ) : null}
      <div className="t-agst-body">
        <VTable
          columns={DOC_COLS}
          rows={rows}
          totals={footer}
          leftCols={5}
          state={table}
          onKey={(combo, row) => {
            if (combo !== 'Alt+R' || !rcmToggle) return false;
            toggleRcm(row);
            return true;
          }}
          captionLeft={<b>{title}</b>}
          captionRight={<CompanyCaption sub={form} period={periodText} />}
          emptyText="No vouchers."
          testId="t-cmp-table"
        />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- exceptions */

export function IssuesView({
  issues,
  form,
  period,
  self,
}: {
  issues: CmpIssue[];
  form: string;
  period: Period;
  self: string;
}) {
  const app = useTally();
  const nav = useNav();
  const table = useTableState();
  const columns: VColumn[] = [
    { key: 'title', label: 'Voucher', width: '44%' },
    { key: 'issue', label: 'Exception', rule: true },
  ];
  const rows: VRow[] = issues.map((x, i) => ({
    key: `${x.voucherId ?? 'company'}#${i}`,
    cells: { title: x.title, issue: x.issue },
    onEnter: x.voucherId
      ? () => nav.push('voucher.entry', { voucherId: x.voucherId })
      : () => configureCategory(app),
  }));
  useCmpChrome({ period, self, hidden: table.hidden.flat().length });
  const periodText = formatPeriod(period.from, period.to);
  useReportExport(() => tableExport(`${form} — Exceptions`, periodText, columns, rows));
  return (
    <div className="t-agst-screen" data-testid="t-cmp-issues">
      <div className="t-agst-body">
        <VTable
          columns={columns}
          rows={rows}
          state={table}
          captionLeft={<b>Exceptions ({issues.length})</b>}
          captionRight={<CompanyCaption sub={form} period={periodText} />}
          emptyText="No exceptions: every voucher has what the return needs."
          testId="t-cmp-table"
        />
      </div>
    </div>
  );
}

/** "Composition : Manufacturer @ 1%" strip item text. */
export function categoryText(cat: { label: string; rate: number }, set: boolean): ReactNode {
  return set ? `${cat.label} @ ${cat.rate}%` : `Not set (${cat.rate}% assumed, F12)`;
}
