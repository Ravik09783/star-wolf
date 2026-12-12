'use client';

/**
 * Cheque printing (TallyPrime: Banking → Cheque Printing, and Print → Cheque on
 * a Payment voucher).
 *
 *  · utility.cheque-printing { ledgerId? } — Select Bank, then the cheques of the
 *    period not printed yet (F8: printed ones / all). Space selects, Enter / P /
 *    Ctrl+P prints the selected cheques (or the current one), Ctrl+Enter alters
 *    the voucher, F4 changes the bank, Alt+F2 the period.
 *  · openChequePreview() — the cheques on screen at the bank's layout (CTS-2010
 *    unless configured): P / Enter / Ctrl+P prints through the browser (one cheque
 *    per page, the page the size of the cheque), D saves the PDF. Either marks the
 *    cheques printed (when they belong to saved vouchers). Esc / ✕ closes.
 */
import './cheque.css';
import { useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Books } from '@/lib/tally/engine/books';
import {
  chequeFace,
  chequesToPrint,
  markChequesPrinted,
  type ChequeFace,
  type ChequeItem,
} from '@/lib/tally/engine/cheque';
import { formatAmount, formatDate, formatPeriod, round2 } from '@/lib/tally/format';
import type { ISODate } from '@/lib/tally/types';
import { useBooks, useButtons, useNav, useTally, useTitle, type TallyApp } from '../../core/app';
import { useReportExport } from '../../core/export';
import { PRIORITY, useKeys } from '../../core/keys';
import { BankSelect } from './Banking';
import { downloadFile } from './files';
import { FootRow, VirtualTable, type VColumn } from './VirtualTable';

/* ================================================================ preview */

export interface ChequePreviewOptions {
  /** Stamp "printed" on the cheques after P / D (saved vouchers only). Default true. */
  canMark?: boolean;
  /** Called with the entry ids marked (the voucher screen keeps its draft in step). */
  onMarked?: (entryIds: Set<string>, on: ISODate) => void;
}

export function openChequePreview(
  app: TallyApp,
  books: Books,
  items: readonly ChequeItem[],
  opts: ChequePreviewOptions = {},
): Promise<unknown> {
  if (!items.length) {
    app.notify('No cheques to print.', 'error');
    return Promise.resolve(undefined);
  }
  return app.openDialog((close) => (
    <ChequePreview app={app} books={books} items={items} opts={opts} onClose={() => close()} />
  ));
}

const pct = (v: number, of: number) => `${round2((v / of) * 100)}%`;

function place(x: number, y: number, w: number | undefined, W: number, H: number): CSSProperties {
  return { left: pct(x, W), top: pct(y, H), ...(w ? { width: pct(w, W) } : null) };
}

/** One cheque drawn at its layout (positions in % so it scales down on small screens). */
export function ChequeFaceView({ face }: { face: ChequeFace }) {
  const l = face.layout;
  const W = l.width;
  const H = l.height;
  return (
    <div
      className="t-chq"
      style={{ width: `${W}mm`, aspectRatio: `${W} / ${H}` }}
      data-testid="t-chq"
      data-key={face.key}
    >
      <span className="t-chq-guide t-chq-bank">{face.bankName}</span>
      {face.instrumentNo ? (
        <span className="t-chq-guide t-chq-no">Cheque No. {face.instrumentNo}</span>
      ) : null}
      {l.accountPayee ? (
        <span className="t-chq-cross" data-testid="t-chq-cross">
          A/c Payee
        </span>
      ) : null}
      <span className="t-chq-f t-chq-date" style={place(l.date.x, l.date.y, l.dateSpacing * 8, W, H)}>
        {face.dateDigits.split('').map((d, i) => (
          <span key={i} className="t-chq-digit" data-testid="t-chq-digit">
            {d}
          </span>
        ))}
      </span>
      <span className="t-chq-guide t-chq-label" style={place(l.payee.x - 10, l.payee.y, 0, W, H)}>
        Pay
      </span>
      <span
        className="t-chq-f t-chq-payee"
        style={place(l.payee.x, l.payee.y, l.payee.width, W, H)}
        data-testid="t-chq-payee"
      >
        {face.payee}
      </span>
      <span className="t-chq-guide t-chq-label" style={place(l.words.x - 14, l.words.y, 0, W, H)}>
        Rupees
      </span>
      <span
        className="t-chq-f t-chq-words"
        style={place(l.words.x, l.words.y, l.words.width, W, H)}
        data-testid="t-chq-words"
      >
        {face.words[0]}
      </span>
      <span
        className="t-chq-f t-chq-words"
        style={place(l.words2.x, l.words2.y, l.words2.width, W, H)}
        data-testid="t-chq-words2"
      >
        {face.words[1]}
      </span>
      <span
        className="t-chq-f t-chq-figures"
        style={place(l.figures.x, l.figures.y, l.figures.width, W, H)}
        data-testid="t-chq-figures"
      >
        {face.figures}
      </span>
      <span
        className="t-chq-f t-chq-sign"
        style={place(l.signatory.x, l.signatory.y, l.signatory.width, W, H)}
      >
        {face.company ? <b>{face.company}</b> : null}
        <span className="t-chq-sign-label">Authorised Signatory</span>
      </span>
    </div>
  );
}

function ChequePreview({
  app,
  books,
  items,
  opts,
  onClose,
}: {
  app: TallyApp;
  books: Books;
  items: readonly ChequeItem[];
  opts: ChequePreviewOptions;
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const faces = useMemo(() => items.map((it) => chequeFace(books, it)), [books, items]);
  const canMark = opts.canMark !== false && items.every((i) => books.voucherById.has(i.voucherId));
  const [marked, setMarked] = useState(false);
  const first = faces[0]!.layout;
  const total = round2(items.reduce((s, i) => s + i.amount, 0));

  const mark = () => {
    if (!canMark || marked) return;
    const on = app.date;
    const records = markChequesPrinted(
      books,
      items.map((i) => i.key),
      on,
    );
    if (records.length) app.store.putMany(records);
    setMarked(true);
    opts.onMarked?.(new Set(items.map((i) => i.entryId)), on);
    app.notify(`${items.length} cheque(s) marked printed.`, 'success');
  };
  const doPrint = () => {
    window.print();
    mark();
  };
  const pdf = () => {
    void import('@/lib/tally/export/letters')
      .then((m) => m.chequesPdf(faces))
      .then((bytes) => {
        const name = items.length === 1 ? `Cheque-${items[0]!.instrumentNo || items[0]!.vchNo}` : 'Cheques';
        downloadFile(bytes as BlobPart, `${name.replace(/[^\w-]+/g, '_')}.pdf`, 'application/pdf');
        mark();
      })
      .catch((e: unknown) =>
        app.notify(`Could not make the PDF: ${e instanceof Error ? e.message : String(e)}`, 'error'),
      );
  };

  useKeys(
    (k) => {
      const el = scrollRef.current;
      switch (k.combo) {
        case 'Esc':
        case 'Ctrl+Q':
          onClose();
          return true;
        case 'Ctrl+P':
        case 'Enter':
        case 'p':
        case 'P':
          doPrint();
          return true;
        case 'd':
        case 'D':
          pdf();
          return true;
        case 'Up':
          el?.scrollBy({ top: -60 });
          return true;
        case 'Down':
          el?.scrollBy({ top: 60 });
          return true;
      }
      return true; // the preview owns the keyboard
    },
    { modal: true, priority: PRIORITY.dialog },
  );

  return (
    <div
      className="t-print-layer"
      role="dialog"
      aria-modal="true"
      aria-label="Cheque Printing"
      data-testid="t-chq-preview"
    >
      {/* The printer page is the cheque (CTS-2010: 202 × 92 mm). */}
      <style>{`@page t-chq { size: ${first.width}mm ${first.height}mm; margin: 0; }`}</style>
      <div className="t-print-toolbar t-print-toolbar--wrap">
        <span className="t-print-title">
          Cheque Printing — {items.length} cheque(s), {formatAmount(total)}
          {marked ? ' · marked printed' : ''}
        </span>
        <span className="t-print-actions">
          <button type="button" className="t-x-bar-btn" onClick={doPrint} data-testid="t-chq-print">
            <span className="t-x-bar-key">P:</span> Print
          </button>
          <button type="button" className="t-x-bar-btn" onClick={pdf} data-testid="t-chq-pdf">
            <span className="t-x-bar-key">D:</span> PDF
          </button>
          <button
            type="button"
            className="t-close-x"
            onClick={onClose}
            aria-label="Close (Esc)"
            title="Close (Esc)"
            data-testid="t-close-x"
          >
            ✕
          </button>
        </span>
      </div>
      <div className="t-print-scroll" ref={scrollRef}>
        <div className="t-print-doc t-chq-doc" data-testid="t-chq-doc">
          {faces.map((f) => (
            <ChequeFaceView key={f.key} face={f} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ========================================================= cheque printing */

const COLUMNS: VColumn[] = [
  { key: 'mark', label: '', width: 18 },
  { key: 'date', label: 'Date', width: 82 },
  { key: 'payee', label: 'Particulars (Payee)' },
  { key: 'bank', label: 'Bank', width: 160 },
  { key: 'vch', label: 'Vch Type / No.', width: 130 },
  { key: 'instNo', label: 'Cheque No.', width: 96 },
  { key: 'instDate', label: 'Cheque Date', width: 92 },
  { key: 'amount', label: 'Amount', width: 115, align: 'right' },
  { key: 'printed', label: 'Printed on', width: 90 },
];

type Show = 'no' | 'yes' | 'all';
const SHOW_LABEL: Record<Show, string> = { no: 'Not printed', yes: 'Printed', all: 'All cheques' };
/** F8 cycles: not printed → printed → all. */
const SHOW_KEY_LABEL: Record<Show, string> = { no: 'Unprinted', yes: 'Printed', all: 'All Cheques' };

export function ChequePrinting({ params }: { params: { ledgerId?: string } }) {
  const nav = useNav();
  if (!params.ledgerId)
    return <BankSelect allowAll onPick={(id) => nav.replace('utility.cheque-printing', { ledgerId: id })} />;
  return <ChequePrintingView ledgerId={params.ledgerId} />;
}

function ChequePrintingView({ ledgerId }: { ledgerId: string }) {
  const app = useTally();
  const nav = useNav();
  const books = useBooks();
  const [cursor, setCursor] = useState(0);
  const [show, setShow] = useState<Show>('no');
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const { from, to } = app.period;
  const all = ledgerId === '__all__';
  const bank = all ? null : books.ledgers.get(ledgerId);
  const bankName = all ? 'All Banks' : (bank?.data.name ?? '');
  const rows = useMemo(
    () => chequesToPrint(books, { ledgerIds: all ? undefined : [ledgerId], from, to, printed: show }),
    [books, all, ledgerId, from, to, show],
  );
  const cur = rows.length ? Math.min(cursor, rows.length - 1) : -1;
  const total = useMemo(() => round2(rows.reduce((s, r) => s + r.amount, 0)), [rows]);

  const toPrint = () => {
    const picked = rows.filter((r) => selected.has(r.key));
    return picked.length ? picked : cur >= 0 ? [rows[cur]!] : [];
  };
  const printNow = () => {
    const list = toPrint();
    if (!list.length) {
      app.notify('No cheques to print.', 'error');
      return;
    }
    void openChequePreview(app, books, list).then(() => setSelected(new Set()));
  };
  const toggle = (key: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });
  const alterVoucher = () => {
    if (cur >= 0) nav.push('voucher.entry', { voucherId: rows[cur]!.voucherId });
  };
  const nextShow: Show = show === 'no' ? 'yes' : show === 'yes' ? 'all' : 'no';

  useTitle('Cheque Printing');
  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'Alt+F2', label: 'Period' },
    { key: 'F4', label: 'Bank', action: () => nav.replace('utility.cheque-printing', {}) },
    { key: '-', label: '' },
    { key: 'F8', label: SHOW_KEY_LABEL[nextShow], action: () => setShow(nextShow) },
    { key: 'Ctrl+Enter', label: 'Alter Vch', action: alterVoucher, disabled: cur < 0 },
    { key: 'Ctrl+P', label: 'Print Cheque', action: printNow, disabled: cur < 0 },
    { key: 'Space', label: 'Select', bar: 'bottom', disabled: cur < 0 },
    { key: 'Enter', label: 'Print', bar: 'bottom', disabled: cur < 0 },
  ]);
  useKeys((k) => {
    if (k.inInput) return false;
    switch (k.combo) {
      case 'F4':
        nav.replace('utility.cheque-printing', {});
        return true;
      case 'F8':
        setShow(nextShow);
        return true;
      case 'Ctrl+P':
      case 'p':
      case 'P':
        printNow();
        return true;
      case 'Ctrl+Enter':
        alterVoucher();
        return true;
    }
    return false;
  });
  useReportExport(() => ({
    title: `Cheque Printing — ${bankName}`,
    subtitle: `${formatPeriod(from, to)} · ${SHOW_LABEL[show]}`,
    columns: [
      'Date',
      'Payee',
      'Bank',
      'Vch Type',
      'Vch No.',
      'Cheque No.',
      'Cheque Date',
      'Amount',
      'Printed on',
    ],
    rows: rows.map((r) => [
      formatDate(r.date),
      r.payee,
      r.bankName,
      r.vchType,
      r.vchNo,
      r.instrumentNo,
      formatDate(r.chequeDate),
      r.amount,
      formatDate(r.printedOn),
    ]),
  }));

  const disabledNote =
    bank && !bank.data.chequePrinting?.enabled
      ? `Cheque printing is not enabled for ${bank.data.name}: alter the ledger and set "Enable cheque printing" to Yes.`
      : null;

  return (
    <div style={{ height: '100%' }} data-testid="t-cheque-printing">
      <VirtualTable
        columns={COLUMNS}
        rows={rows}
        rowKey={(r) => r.key}
        cursor={cur}
        onCursor={setCursor}
        onEnter={() => printNow()}
        onKey={(combo, row) => {
          if (combo === 'Space' && row) {
            toggle(row.key);
            setCursor(Math.min(rows.length - 1, cur + 1));
            return true;
          }
          return false;
        }}
        rowClass={(r) => (selected.has(r.key) ? 'is-marked' : '')}
        emptyText={disabledNote ?? `No cheques (${SHOW_LABEL[show].toLowerCase()}) in this period.`}
        header={
          <div className="t-ut-caption">
            <div className="t-ut-caption-left">
              {bankName} · {SHOW_LABEL[show]}
            </div>
            <div className="t-ut-caption-right">
              <div>{app.company?.data.name}</div>
              <div>{formatPeriod(from, to)}</div>
            </div>
          </div>
        }
        cell={(r, col) => {
          switch (col) {
            case 'mark':
              return selected.has(r.key) ? '✓' : '';
            case 'date':
              return formatDate(r.date);
            case 'payee':
              return r.payee;
            case 'bank':
              return r.bankName;
            case 'vch':
              return `${r.vchType} ${r.vchNo}`;
            case 'instNo':
              return r.instrumentNo;
            case 'instDate':
              return formatDate(r.chequeDate);
            case 'amount':
              return formatAmount(r.amount);
            case 'printed':
              return r.printedOn ? formatDate(r.printedOn) : <span className="t-muted">No</span>;
          }
          return null;
        }}
        footer={
          <FootRow
            columns={COLUMNS}
            className="is-total"
            cells={{
              payee: `Total · ${rows.length} cheque(s)${selected.size ? `, ${selected.size} selected` : ''}`,
              amount: total ? formatAmount(total) : '',
            }}
          />
        }
        testId="t-cheque-print-table"
      />
    </div>
  );
}
