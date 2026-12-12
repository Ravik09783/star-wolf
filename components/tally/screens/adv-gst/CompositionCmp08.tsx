'use client';

/**
 * FORM GST CMP-08, the composition dealer's quarterly statement-cum-challan:
 *
 *   report.cmp08 {section?, from?, to?}
 *     (no section)              Table 3: 1 outward supplies (incl. exempt), 2 inward supplies under
 *                               reverse charge (incl. import of services), 3 tax payable, 4 interest
 *                               u/s 50; then tax / interest paid (GST Stat Payments) and the balance
 *     section=outward|rcm|payable   the vouchers (Enter → voucher, Alt+R reverse charge on / off)
 *     section=payments          the stat payments of the quarter: days late, interest
 *     section=exceptions        Ctrl+J: vouchers the return cannot take as they are
 *
 *   F4 Quarter · F12 composition category · Alt+E JSON · Ctrl+E / Ctrl+P export / print
 *
 * The quarter is the one that holds the period's start when opened for a period (drill-down,
 * F4), else the one that holds the current date inside the period. Interest runs to the
 * current date. Calculations: lib/tally/engine/gst-composition.ts.
 */
import { useMemo } from 'react';
import {
  CMP08_LABELS,
  cmp08,
  cmp08Json,
  quarterOf,
  quartersOfYear,
  type Cmp08,
  type CmpRowId,
} from '@/lib/tally/engine/gst-composition';
import { addMonths, daysBetween, formatDate, formatPeriod, round2 } from '@/lib/tally/format';
import { useBooks, useNav, useTally } from '../../core/app';
import { useReportExport } from '../../core/export';
import type { ScreenProps } from '../../core/screens';
import {
  amountCells,
  categoryText,
  CMP_COLS,
  DocsView,
  IssuesView,
  NotComposition,
  useCmpChrome,
  type Period,
} from './CompositionShared';
import {
  AMT,
  CompanyCaption,
  confirmIssues,
  fa,
  pickOne,
  saveJson,
  Spaced,
  Stat,
  tableExport,
  useReportPeriod,
  useTableState,
  VTable,
  type IssueGroup,
  type VColumn,
  type VRow,
} from './shared';

interface Params {
  section?: string;
  from?: string;
  to?: string;
}

const SELF = 'report.cmp08';
const FORM = 'CMP-08';

export function titleOfCmp08(p: Params): string {
  if (p.section === 'payments') return 'CMP-08 — Tax Paid';
  if (p.section === 'exceptions') return 'CMP-08 — Exceptions';
  if (p.section && p.section in CMP08_LABELS) return `CMP-08 — ${CMP08_LABELS[p.section as CmpRowId]}`;
  return 'CMP-08';
}

const clamp = (d: string, from: string, to: string) => (d < from ? from : d > to ? to : d);

export function Cmp08Screen({ params }: ScreenProps<Params>) {
  const app = useTally();
  const books = useBooks();
  const p = useReportPeriod(params);
  const q = quarterOf(p.local ? p.from : clamp(app.date, p.from, p.to));
  const period: Period = { from: q.from, to: q.to, change: p.change };
  const c = useMemo(() => cmp08(books, q.from, app.date), [books, q.from, app.date]);
  if (!c.composition) return <NotComposition form="CMP-08" period={period} />;
  const s = params.section;
  if (s === 'exceptions') return <IssuesView issues={c.issues} form={FORM} period={period} self={SELF} />;
  if (s === 'payments') return <PaymentsView c={c} period={period} />;
  const row = s ? c.rows.find((r) => r.id === s) : undefined;
  if (row)
    return (
      <DocsView
        title={`${row.no} ${row.label}`}
        form={`CMP-08 (${q.label})`}
        docs={row.docs}
        totals={row}
        period={period}
        self={SELF}
        rcmToggle={row.id === 'rcm'}
      />
    );
  return <Cmp08Summary c={c} period={period} />;
}

/** Issues grouped by voucher (Alt+E asks before exporting). */
export function issueGroups(issues: Cmp08['issues']): IssueGroup[] {
  const map = new Map<string, IssueGroup>();
  for (const i of issues) {
    const g = map.get(i.title) ?? { title: i.title, issues: [] };
    g.issues.push(i.issue);
    map.set(i.title, g);
  }
  return [...map.values()];
}

/* ---------------------------------------------------------------- summary */

function Cmp08Summary({ c, period }: { c: Cmp08; period: Period }) {
  const app = useTally();
  const nav = useNav();
  const books = useBooks();
  const table = useTableState();
  const { quarter: q } = c;
  const open = (section: string) => () => nav.push(SELF, { section, from: q.from, to: q.to });
  const rows = ((): VRow[] => {
    const out: VRow[] = [];
    const line = (
      key: string,
      name: string,
      a: { value: number | null; igst: number; cgst: number; sgst: number; cess: number },
      opts: Partial<VRow> = {},
    ) => {
      const x = amountCells(a);
      out.push({
        key,
        level: 1,
        cells: { name, ...x.cells },
        raw: { name, ...x.raw },
        selectable: true,
        ...opts,
      });
    };
    out.push({
      key: 'h-3',
      bold: true,
      cells: {
        name: '3 Summary of self-assessed liability (net of advances, credit and debit notes)',
      },
    });
    for (const r of c.rows)
      line(r.id, `${r.no} ${r.label}`, r, {
        bold: r.id === 'payable',
        onEnter: r.id === 'interest' ? open('payments') : r.docs.length ? open(r.id) : undefined,
      });
    out.push({
      key: 'h-paid',
      bold: true,
      ruleAbove: true,
      cells: { name: 'Tax and interest paid (GST Stat Payments)' },
    });
    const paid = open('payments');
    line('paid-tax', 'Tax paid', { value: null, ...c.paid.tax }, { onEnter: paid });
    line('paid-interest', 'Interest paid', { value: null, ...c.paid.interest }, { onEnter: paid });
    if (c.paid.lateFee.cgst || c.paid.lateFee.sgst || c.paid.lateFee.igst)
      line('paid-fee', 'Late fee paid', { value: null, ...c.paid.lateFee }, { onEnter: paid });
    line('bal-tax', 'Balance tax payable', { value: null, ...c.balance.tax }, { bold: true, onEnter: paid });
    line(
      'bal-interest',
      'Balance interest payable',
      { value: null, ...c.balance.interest },
      { bold: true, onEnter: paid },
    );
    return out;
  })();

  const pickQuarter = () => {
    const prev = quartersOfYear(addMonths(q.from, -12));
    const list = [...prev, ...quartersOfYear(q.from)];
    void pickOne(
      app,
      'Select Quarter',
      list.map((x) => ({ id: x.from, label: x.label, sub: `Due ${formatDate(x.due)}` })),
      q.from,
    ).then((id) => {
      const x = list.find((y) => y.from === id);
      if (x) nav.replace(SELF, { from: x.from, to: x.to });
    });
  };
  const exportJson = async () => {
    if (c.issues.length) {
      const yes = await confirmIssues(
        app,
        'CMP-08 — Exceptions',
        issueGroups(c.issues),
        1,
        'Export the CMP-08 JSON anyway ?',
      );
      if (!yes) return;
    }
    saveJson(cmp08Json(books, c), `CMP08_${books.data.gstin || 'GSTIN'}_${q.retPeriod}.json`);
    // (gst-law) CMP-08 has no offline tool: it is filed online; the file is a working copy.
    app.notify(
      `CMP-08 for ${q.label} exported to JSON (working copy: CMP-08 is filed online on the portal).`,
      'success',
    );
  };
  useCmpChrome({
    period,
    self: SELF,
    hidden: table.hidden.flat().length,
    f4: 'Quarter',
    exceptions: open('exceptions'),
    keys: { F4: pickQuarter, 'Alt+E': () => void exportJson() },
    extra: [{ key: 'Alt+E', label: 'Export JSON' }],
  });
  const periodText = formatPeriod(q.from, q.to);
  useReportExport(() => tableExport(`CMP-08 (${q.label})`, periodText, CMP_COLS, rows));
  return (
    <div className="t-agst-screen" data-testid="t-cmp08">
      <div className="t-agst-strip">
        <Stat label="Quarter" value={q.label} testId="t-cmp08-quarter" />
        <Stat label="Due Date" value={formatDate(q.due)} />
        <Stat label="Composition" value={categoryText(c.category, c.categorySet)} testId="t-cmp08-category" />
        <Stat label="Exceptions" value={c.issues.length} testId="t-cmp08-issues" />
        <span className="t-agst-note">
          Enter: Vouchers · F4: Quarter · Ctrl+J: Exceptions · Alt+E: Export JSON
        </span>
      </div>
      <div className="t-agst-body">
        <VTable
          columns={CMP_COLS}
          rows={rows}
          state={table}
          captionLeft={
            <span>
              GSTIN/UIN: <b>{books.data.gstin || 'Not specified'}</b>
              <br />
              Return Period: <b>{q.label}</b>
            </span>
          }
          captionRight={
            <CompanyCaption sub="CMP-08 Statement for payment of self-assessed tax" period={periodText} />
          }
          testId="t-cmp08-table"
        />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- payments */

const PAY_COLS: VColumn[] = [
  { key: 'date', label: 'Date', width: 82 },
  { key: 'name', label: 'Particulars' },
  { key: 'type', label: 'Type', width: 78 },
  { key: 'igst', label: 'Integrated Tax', width: AMT, rule: true },
  { key: 'cgst', label: 'Central Tax', width: AMT },
  { key: 'sgst', label: 'State/UT Tax', width: AMT },
  { key: 'cess', label: 'Cess', width: 72 },
  { key: 'late', label: 'Days Late', width: 64, align: 'right' },
  { key: 'interest', label: 'Interest', width: 90 },
];

const OPTION_LABEL = { tax: 'Tax', interest: 'Interest', 'late-fee': 'Late Fee' } as const;

function PaymentsView({ c, period }: { c: Cmp08; period: Period }) {
  const nav = useNav();
  const table = useTableState();
  const { quarter: q } = c;
  const rows: VRow[] = c.payments.map((p) => {
    const cells = {
      date: formatDate(p.date),
      name: `${p.voucherType} No. ${p.number}`,
      type: OPTION_LABEL[p.option],
      igst: fa(p.igst),
      cgst: fa(p.cgst),
      sgst: fa(p.sgst),
      cess: fa(p.cess),
      late: p.daysLate ? String(p.daysLate) : '',
      interest: fa(p.interest),
    };
    return {
      key: p.voucherId,
      cells,
      raw: { ...cells, igst: p.igst, cgst: p.cgst, sgst: p.sgst, cess: p.cess, interest: p.interest },
      onEnter: () => nav.push('voucher.entry', { voucherId: p.voucherId }),
    };
  });
  const unpaid = c.balance.tax;
  const unpaidInterest = round2(
    c.unpaidInterest.igst + c.unpaidInterest.cgst + c.unpaidInterest.sgst + c.unpaidInterest.cess,
  );
  if (unpaid.igst || unpaid.cgst || unpaid.sgst || unpaid.cess) {
    const lateDays = Math.max(0, daysBetween(q.due, c.asOf));
    rows.push({
      key: 'unpaid',
      italic: true,
      selectable: true,
      cells: {
        date: formatDate(c.asOf),
        name: 'Tax not paid yet',
        type: 'Tax',
        igst: fa(unpaid.igst),
        cgst: fa(unpaid.cgst),
        sgst: fa(unpaid.sgst),
        cess: fa(unpaid.cess),
        late: lateDays ? String(lateDays) : '',
        interest: fa(unpaidInterest),
      },
    });
  }
  const interest = round2(c.interest.igst + c.interest.cgst + c.interest.sgst + c.interest.cess);
  const footer = {
    date: <Spaced>Total</Spaced>,
    igst: fa(c.paid.tax.igst + c.paid.interest.igst + c.paid.lateFee.igst),
    cgst: fa(c.paid.tax.cgst + c.paid.interest.cgst + c.paid.lateFee.cgst),
    sgst: fa(c.paid.tax.sgst + c.paid.interest.sgst + c.paid.lateFee.sgst),
    cess: fa(c.paid.tax.cess + c.paid.interest.cess + c.paid.lateFee.cess),
    interest: fa(interest),
  };
  useCmpChrome({ period, self: SELF, hidden: table.hidden.flat().length });
  const periodText = formatPeriod(q.from, q.to);
  useReportExport(() =>
    tableExport(`CMP-08 — Tax Paid (${q.label})`, periodText, PAY_COLS, rows, { ...footer, date: 'Total' }),
  );
  return (
    <div className="t-agst-screen" data-testid="t-cmp08-payments">
      <div className="t-agst-strip">
        <Stat label="Due Date" value={formatDate(q.due)} />
        <Stat label="Interest u/s 50" value="18% a year from the day after the due date" />
        <Stat label="Interest up to" value={formatDate(c.asOf)} />
      </div>
      <div className="t-agst-body">
        <VTable
          columns={PAY_COLS}
          rows={rows}
          totals={footer}
          leftCols={3}
          state={table}
          captionLeft={<b>GST Stat Payments for {q.label}</b>}
          captionRight={<CompanyCaption sub="CMP-08" period={periodText} />}
          emptyText="No GST stat payment for this quarter (Payment voucher → Ctrl+F: Stat Payment)."
          testId="t-cmp-table"
        />
      </div>
    </div>
  );
}
