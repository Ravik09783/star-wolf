'use client';

/**
 * report.credit-limits — Credit Limit of Sundry Debtors (Display More Reports →
 * Statements of Accounts → Outstandings → Credit Limits; Go To "Credit Limits").
 *
 *   Particulars | Credit Period | Credit Limit | Closing Balance | Available | Status
 *
 * Parties over their limit are highlighted ("Exceeded"). F2 changes the "as on"
 * date, F8 shows all debtors (also those without a limit), Enter opens the
 * party's Ledger Outstandings, Ctrl+Enter alters the ledger (to change the limit).
 */
import './credit.css';
import { useMemo, useRef, useState } from 'react';
import { creditLimitRows } from '@/lib/tally/engine/credit-limit';
import { formatAmount, formatDrCr, round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { useBooks, useButtons, useNav, useTally } from '../../core/app';
import { useReportExport } from '../../core/export';
import { useKeys } from '../../core/keys';
import type { Column } from '../../ui/Report';
import {
  asOnText,
  handleLineKeys,
  ReportHead,
  summaryButtons,
  useLineState,
  usePeriodKeys,
  useReportQuit,
} from './common';
import { exportRows, VirtualTable, type VRow } from './VirtualTable';

export function CreditLimits({ params }: { params: { asOf?: ISODate; all?: boolean } }) {
  const app = useTally();
  const nav = useNav();
  const books = useBooks();
  const [period, setPeriod] = useState<{ from: ISODate; to: ISODate }>(() => ({
    from: app.period.from,
    to: params.asOf ?? app.date,
  }));
  const [all, setAll] = useState(Boolean(params.all));
  const cursorKey = useRef<string | null>(null);
  const lines = useLineState();
  const asOf = period.to;
  usePeriodKeys(period, setPeriod, 'date');
  useReportQuit(() => {
    if (lines.marked.size) {
      lines.clearMarks();
      return true;
    }
    return false;
  });

  const list = useMemo(() => creditLimitRows(books, asOf, { all }), [books, asOf, all]);
  const exceeded = list.filter((r) => r.exceeded).length;

  const columns: Column[] = [
    { key: 'name', label: <span className="t-rb-letter">Particulars</span> },
    { key: 'days', label: 'Credit Period', width: 100, align: 'right' },
    { key: 'limit', label: 'Credit Limit', width: 130, align: 'right' },
    { key: 'bal', label: 'Closing Balance', width: 150, align: 'right' },
    { key: 'avail', label: 'Available', width: 130, align: 'right' },
    { key: 'status', label: 'Status', width: 90 },
  ];

  const rows = useMemo<VRow[]>(
    () =>
      list
        .filter((r) => !lines.hidden.has(r.ledgerId))
        .map((r) => {
          const status = !r.limit ? 'No limit' : r.exceeded ? 'Exceeded' : 'Within';
          return {
            key: r.ledgerId,
            className: r.exceeded ? 't-rb-exceeded' : undefined,
            onEnter: () => nav.push('report.outstanding', { kind: 'ledger', ledgerId: r.ledgerId, asOf }),
            cells: {
              name: <span className="t-rb-part">{r.name}</span>,
              days: r.creditDays ? `${r.creditDays} Days` : '',
              limit: r.limit ? formatAmount(r.limit) : '',
              bal: formatDrCr(r.balance),
              avail: r.limit
                ? r.available < 0
                  ? `(-) ${formatAmount(-r.available)}`
                  : formatAmount(r.available)
                : '',
              status: r.exceeded ? <b>{status}</b> : status,
            },
            text: {
              name: r.name,
              days: r.creditDays ?? null,
              limit: r.limit || null,
              bal: r.balance,
              avail: r.limit ? r.available : null,
              status,
            },
          };
        }),
    [list, lines.hidden, nav, asOf],
  );

  const totals = useMemo(() => {
    let limit = 0;
    let bal = 0;
    for (const r of list) {
      if (lines.hidden.has(r.ledgerId)) continue;
      limit += r.limit;
      bal += r.balance;
    }
    return { limit: round2(limit), bal: round2(bal) };
  }, [list, lines.hidden]);

  const alterLedger = (id = cursorKey.current ?? rows[0]?.key) => {
    if (!id) return false;
    nav.push('ledger.alter', { id });
    return true;
  };

  useKeys((k) => {
    if (k.inInput) return false;
    if (k.combo === 'F8') {
      setAll((v) => !v);
      return true;
    }
    return false;
  });

  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'F3', label: 'Company' },
    { key: '-', label: '' },
    { key: 'F8', label: all ? 'With Limit only' : 'All Debtors' },
    {
      key: 'Ctrl+Enter',
      label: 'Alter Ledger',
      action: () => void alterLedger(),
      disabled: rows.length === 0,
    },
    ...summaryButtons({ hasRow: rows.length > 0, hidden: lines.hiddenCount, enterLabel: 'Outstandings' }),
  ]);

  useReportExport(() => ({
    title: 'Credit Limits',
    subtitle: `Sundry Debtors — ${asOnText(asOf)}`,
    columns: [
      'Particulars',
      'Credit Period (days)',
      'Credit Limit',
      'Closing Balance',
      'Available',
      'Status',
    ],
    rows: [...exportRows(columns, rows), ['Total', '', totals.limit, totals.bal, '', '']],
  }));

  const sub = `Sundry Debtors${exceeded ? ` · ${exceeded} exceeded` : ''}${all ? ' · all debtors' : ''}`;
  return (
    <div className="t-rb-screen" data-testid="t-credit-limits">
      <VirtualTable
        columns={columns}
        rows={rows}
        totals={{
          name: <span className="t-rb-letter">Total</span>,
          limit: formatAmount(totals.limit, { blankZero: true }),
          bal: formatDrCr(totals.bal),
        }}
        marked={lines.marked}
        onToggleMark={lines.toggleMark}
        onKey={(combo, row) => {
          cursorKey.current = row?.key ?? null;
          if (combo === 'Ctrl+Enter') return row ? alterLedger(row.key) : false;
          return handleLineKeys(combo, row?.key ?? null, lines, () => rows.map((r) => r.key));
        }}
        headerTop={<ReportHead title="Credit Limits" sub={sub} right={asOnText(asOf)} />}
        emptyText={
          all
            ? 'No Sundry Debtors.'
            : 'No party has a credit limit. Turn on F12: Configure → "Use credit limits for Sundry Debtors" and set "Credit limit" in the ledger, or press F8 for all debtors.'
        }
      />
    </div>
  );
}
