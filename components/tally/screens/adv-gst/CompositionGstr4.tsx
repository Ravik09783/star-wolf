'use client';

/**
 * FORM GSTR-4, the composition dealer's annual return, for the financial year of the period:
 *
 *   report.gstr4 {section?, from?, to?}
 *     (no section)                  Table 4 (4A–4D, inward debit / credit notes), Table 5 (CMP-08 of
 *                                   each quarter; Enter → that CMP-08), Table 6 (rate-wise outward /
 *                                   reverse-charge inward), Table 8 (tax / interest payable and paid)
 *     section=4A|4B|4C|4D|cdnr|cdnur  the vouchers (Enter → voucher, Alt+R reverse charge on / off)
 *     section=rate:<direction:rate>   the vouchers of a Table 6 line
 *     section=t5:outward|t5:rcm       the vouchers of Table 5 rows 1 / 2
 *     section=exceptions            Ctrl+J
 *
 *   F12 composition category · Alt+E JSON · Ctrl+E / Ctrl+P export / print
 *
 * Calculations: lib/tally/engine/gst-composition.ts.
 */
import { useMemo } from 'react';
import {
  gstr4,
  gstr4Json,
  GSTR4_LABELS,
  type CmpDoc,
  type G4SectionId,
  type Gstr4,
} from '@/lib/tally/engine/gst-composition';
import { formatDate, formatPeriod } from '@/lib/tally/format';
import { useBooks, useNav, useTally } from '../../core/app';
import { useReportExport } from '../../core/export';
import type { ScreenProps } from '../../core/screens';
import { issueGroups } from './CompositionCmp08';
import {
  amountCells,
  categoryText,
  CMP_COLS,
  DocsView,
  IssuesView,
  NotComposition,
  useCmpChrome,
  type Amounts,
  type Period,
} from './CompositionShared';
import {
  CompanyCaption,
  confirmIssues,
  saveJson,
  Stat,
  tableExport,
  useFyPeriod,
  useTableState,
  VTable,
  type VRow,
} from './shared';

interface Params {
  section?: string;
  from?: string;
  to?: string;
}

const SELF = 'report.gstr4';

function fyLabel(from: string): string {
  const y = Number(from.slice(0, 4));
  return `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
}

function rateLabel(key: string): string {
  const [direction, rate] = key.split(':');
  return `${direction === 'outward' ? 'Outward supplies' : 'Inward supplies (reverse charge)'} @ ${rate}%`;
}

export function titleOfGstr4(p: Params): string {
  const s = p.section;
  if (!s) return 'GSTR-4';
  if (s === 'exceptions') return 'GSTR-4 — Exceptions';
  if (s.startsWith('rate:')) return `GSTR-4 — Table 6: ${rateLabel(s.slice(5))}`;
  if (s === 't5:outward') return 'GSTR-4 — Table 5: Outward supplies';
  if (s === 't5:rcm') return 'GSTR-4 — Table 5: Inward supplies (reverse charge)';
  if (s in GSTR4_LABELS)
    return `GSTR-4 — ${GSTR4_LABELS[s as G4SectionId].replace(/^4[A-D] /, `Table ${s}: `)}`;
  return 'GSTR-4';
}

export function Gstr4Screen({ params }: ScreenProps<Params>) {
  const app = useTally();
  const books = useBooks();
  const fy = useFyPeriod(params);
  const period: Period = { from: fy.from, to: fy.to, change: fy.change };
  const g = useMemo(() => gstr4(books, fy.from, app.date), [books, fy.from, app.date]);
  if (!g.composition) return <NotComposition form="GSTR-4" period={period} />;
  const s = params.section;
  const form = `GSTR-4 (FY ${fyLabel(g.from)})`;
  const docs = (title: string, list: CmpDoc[], totals?: Amounts, rcm = false) => (
    <DocsView
      title={title}
      form={form}
      docs={list}
      totals={totals}
      period={period}
      self={SELF}
      rcmToggle={rcm}
    />
  );
  if (s === 'exceptions') return <IssuesView issues={g.issues} form={form} period={period} self={SELF} />;
  if (s === 't5:outward' || s === 't5:rcm') {
    const r = s === 't5:outward' ? g.table5.outward : g.table5.rcm;
    return docs(`${r.no} ${r.label}`, r.docs, r);
  }
  if (s?.startsWith('rate:')) {
    const r = g.rates.find((x) => x.key === s.slice(5));
    if (r) return docs(rateLabel(r.key), r.docs, r.direction === 'outward' ? r : undefined);
  }
  const sec = s ? g.sections.find((x) => x.id === s) : undefined;
  if (sec) return docs(sec.label, sec.docs, sec, sec.id !== '4D');
  return <Gstr4Summary g={g} period={period} />;
}

/* ---------------------------------------------------------------- summary */

function Gstr4Summary({ g, period }: { g: Gstr4; period: Period }) {
  const app = useTally();
  const nav = useNav();
  const books = useBooks();
  const table = useTableState();
  const { from, to } = g;
  const open = (section: string) => () => nav.push(SELF, { section, from, to });
  const out: VRow[] = [];
  const head = (key: string, name: string, ruleAbove = true) =>
    out.push({ key, bold: true, ruleAbove, cells: { name } });
  const line = (key: string, name: string, a: Amounts, opts: Partial<VRow> = {}) => {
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

  head('h-4', '4 Inward supplies including supplies on which tax is to be paid on reverse charge', false);
  for (const sec of g.sections)
    line(sec.id, sec.label, sec, { onEnter: sec.docs.length ? open(sec.id) : undefined });

  head(
    'h-5',
    '5 Summary of self-assessed liability as per FORM GST CMP-08 (net of advances, credit and debit notes)',
  );
  const t5 = g.table5;
  line('t5-outward', `${t5.outward.no} ${t5.outward.label}`, t5.outward, {
    onEnter: t5.outward.docs.length ? open('t5:outward') : undefined,
  });
  line('t5-rcm', `${t5.rcm.no} ${t5.rcm.label}`, t5.rcm, {
    onEnter: t5.rcm.docs.length ? open('t5:rcm') : undefined,
  });
  line('t5-tax', '3 Tax paid (1+2)', t5.tax, { bold: true });
  line('t5-interest', '4 Interest paid, if any', { value: null, ...t5.interest });
  for (const q of g.quarters) {
    const payable = q.rows.find((r) => r.id === 'payable')!;
    line(`q-${q.quarter.retPeriod}`, `CMP-08 ${q.quarter.label}`, payable, {
      level: 2,
      italic: true,
      onEnter: () => nav.push('report.cmp08', { from: q.quarter.from, to: q.quarter.to }),
    });
  }

  head(
    'h-6',
    '6 Tax rate-wise details of outward supplies / inward supplies attracting reverse charge during the year',
  );
  for (const r of g.rates)
    line(`rate-${r.key}`, rateLabel(r.key), r, {
      onEnter: r.docs.length ? open(`rate:${r.key}`) : undefined,
    });

  head('h-8', '8 Tax, interest, late fee payable and paid');
  const t8 = (key: string, name: string, f: (h: Gstr4['table8'][number]) => number, bold = false) => {
    const by = (k: string) => f(g.table8.find((h) => h.head === k)!);
    line(
      key,
      name,
      { value: null, igst: by('igst'), cgst: by('cgst'), sgst: by('sgst'), cess: by('cess') },
      { bold },
    );
  };
  t8('t8-tax-pay', 'Tax payable', (h) => h.taxPayable, true);
  t8('t8-tax-paid', 'Tax paid', (h) => h.taxPaid);
  t8('t8-int-pay', 'Interest payable', (h) => h.interestPayable, true);
  t8('t8-int-paid', 'Interest paid', (h) => h.interestPaid);
  t8('t8-fee-paid', 'Late fee paid', (h) => h.lateFeePaid);

  const exportJson = async () => {
    if (g.issues.length) {
      const yes = await confirmIssues(
        app,
        'GSTR-4 — Exceptions',
        issueGroups(g.issues),
        1,
        'Export the GSTR-4 JSON anyway ?',
      );
      if (!yes) return;
    }
    saveJson(gstr4Json(books, g), `GSTR4_${books.data.gstin || 'GSTIN'}_${fyLabel(from)}.json`);
    app.notify(`GSTR-4 for FY ${fyLabel(from)} exported to JSON.`, 'success');
  };
  useCmpChrome({
    period,
    self: SELF,
    hidden: table.hidden.flat().length,
    exceptions: open('exceptions'),
    keys: { 'Alt+E': () => void exportJson() },
    extra: [{ key: 'Alt+E', label: 'Export JSON' }],
  });
  const periodText = formatPeriod(from, to);
  useReportExport(() => tableExport(`GSTR-4 (FY ${fyLabel(from)})`, periodText, CMP_COLS, out));
  return (
    <div className="t-agst-screen" data-testid="t-gstr4">
      <div className="t-agst-strip">
        <Stat label="Financial Year" value={fyLabel(from)} />
        <Stat label="Due Date" value={formatDate(g.due)} />
        <Stat label="Composition" value={categoryText(g.category, g.categorySet)} />
        <Stat label="Exceptions" value={g.issues.length} testId="t-gstr4-issues" />
        <span className="t-agst-note">Enter: Vouchers · Ctrl+J: Exceptions · Alt+E: Export JSON</span>
      </div>
      <div className="t-agst-body">
        <VTable
          columns={CMP_COLS}
          rows={out}
          state={table}
          captionLeft={
            <span>
              GSTIN/UIN: <b>{books.data.gstin || 'Not specified'}</b>
              <br />
              Financial Year: <b>{fyLabel(from)}</b>
            </span>
          }
          captionRight={<CompanyCaption sub="GSTR-4 Annual Return (Composition)" period={periodText} />}
          testId="t-gstr4-table"
        />
      </div>
    </div>
  );
}
