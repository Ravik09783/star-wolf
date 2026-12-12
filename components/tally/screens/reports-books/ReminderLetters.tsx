'use client';

/**
 * Reminder letters (TallyPrime: Outstandings → Receivables → Print → Reminder
 * Letter). openReminderLetters() asks which party (all parties with overdue
 * bills, or one) unless the report already says (marked lines, Ledger
 * Outstandings), then shows the letters in the print layer:
 *
 *   P / Enter / Ctrl+P  print (one A4 letter per party)
 *   D                   save the letters as PDF
 *   M / Ctrl+M          e-mail the PDF        (same share path as Ctrl+M on reports)
 *   W / Ctrl+Alt+W      WhatsApp the PDF
 *   Esc / ✕             close
 */
import './credit.css';
import { useMemo, useRef } from 'react';
import type { Books } from '@/lib/tally/engine/books';
import {
  reminderLetters,
  reminderParties,
  reminderPlainText,
  reminderText,
  type ReminderLetter,
} from '@/lib/tally/engine/reminders';
import { formatAmount, formatDate } from '@/lib/tally/format';
import type { Company, ISODate } from '@/lib/tally/types';
import type { TallyApp } from '../../core/app';
import { PRIORITY, useKeys } from '../../core/keys';
import { downloadFile, shareFile, type ShareChannel } from '../utilities/files';
import { pickFromList } from './common';

/**
 * Reminder letters as on `asOf`. `scope`: the parties to write to (null → ask:
 * all parties with overdue bills among `among`, or one of them).
 */
export async function openReminderLetters(
  app: TallyApp,
  books: Books,
  asOf: ISODate,
  scope: readonly string[] | null,
  among?: ReadonlySet<string>,
): Promise<void> {
  let ids: string[] | null = scope ? [...scope] : null;
  if (!ids) {
    const parties = reminderParties(books, asOf).filter((p) => !among || among.has(p.ledgerId));
    if (!parties.length) {
      app.notify(`No party has overdue bills as on ${formatDate(asOf)}.`, 'error');
      return;
    }
    if (parties.length === 1) ids = [parties[0]!.ledgerId];
    else {
      const id = await pickFromList(app, {
        heading: 'Reminder Letter for',
        listTitle: 'Parties with Overdue Bills',
        options: [
          { id: '__all__', label: `All Parties (${parties.length})`, special: true },
          ...parties.map((p) => ({ id: p.ledgerId, label: p.name, hint: formatAmount(p.total) })),
        ],
        initialId: '__all__',
        testId: 't-reminder-pick',
      });
      if (!id) return;
      ids = id === '__all__' ? parties.map((p) => p.ledgerId) : [id];
    }
  }
  const letters = reminderLetters(books, asOf, ids);
  if (!letters.length) {
    app.notify(`Nothing is overdue for the selected part${ids.length > 1 ? 'ies' : 'y'}.`, 'error');
    return;
  }
  await app.openDialog((close) => (
    <ReminderPreview app={app} company={books.data} letters={letters} onClose={() => close()} />
  ));
}

function pdfName(letters: readonly ReminderLetter[]): string {
  const base = letters.length === 1 ? `Reminder-${letters[0]!.partyName}` : 'Reminder-Letters';
  return `${base.replace(/[^\w-]+/g, '_')}.pdf`;
}

function ReminderPreview({
  app,
  company,
  letters,
  onClose,
}: {
  app: TallyApp;
  company: Company;
  letters: readonly ReminderLetter[];
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pdfBytes = () =>
    import('@/lib/tally/export/letters').then((m) => m.reminderLettersPdf(company, letters));
  const failed = (e: unknown) =>
    app.notify(`Could not make the PDF: ${e instanceof Error ? e.message : String(e)}`, 'error');
  const doPrint = () => window.print();
  const pdf = () => {
    void pdfBytes()
      .then((bytes) => {
        downloadFile(bytes as BlobPart, pdfName(letters), 'application/pdf');
        app.notify(`${letters.length} reminder letter(s) saved as PDF.`, 'success');
      })
      .catch(failed);
  };
  const share = (channel: ShareChannel) => {
    void pdfBytes()
      .then((bytes) =>
        shareFile(
          { data: bytes as BlobPart, filename: pdfName(letters), mime: 'application/pdf' },
          {
            title: `Reminder Letter — ${company.mailingName || company.name}`,
            body:
              letters.length === 1
                ? reminderPlainText(company, letters[0]!)
                : letters.map((l) => `${l.partyName}: Rs. ${formatAmount(l.total)} overdue`).join('\n'),
          },
          channel,
        ),
      )
      .then((r) => {
        if (r === 'shared') app.notify('Shared.', 'success');
        else if (r === 'fallback') app.notify('The PDF was downloaded — attach it to the message.', 'info');
      })
      .catch(failed);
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
        case 'm':
        case 'M':
        case 'Ctrl+M':
          share('email');
          return true;
        case 'w':
        case 'W':
        case 'Ctrl+Alt+W':
          share('whatsapp');
          return true;
        case 'Up':
          el?.scrollBy({ top: -60 });
          return true;
        case 'Down':
          el?.scrollBy({ top: 60 });
          return true;
        case 'PageUp':
          el?.scrollBy({ top: -(el.clientHeight - 40) });
          return true;
        case 'PageDown':
          el?.scrollBy({ top: el.clientHeight - 40 });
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
      aria-label="Reminder Letters"
      data-testid="t-reminder-preview"
    >
      <div className="t-print-toolbar t-print-toolbar--wrap">
        <span className="t-print-title">
          Reminder Letters — {letters.length} part{letters.length > 1 ? 'ies' : 'y'}
        </span>
        <span className="t-print-actions">
          <button type="button" className="t-x-bar-btn" onClick={doPrint} data-testid="t-reminder-print">
            <span className="t-x-bar-key">P:</span> Print
          </button>
          <button type="button" className="t-x-bar-btn" onClick={pdf} data-testid="t-reminder-pdf">
            <span className="t-x-bar-key">D:</span> PDF
          </button>
          <button
            type="button"
            className="t-x-bar-btn"
            onClick={() => share('email')}
            data-testid="t-reminder-email"
          >
            <span className="t-x-bar-key">M:</span> E-mail
          </button>
          <button
            type="button"
            className="t-x-bar-btn"
            onClick={() => share('whatsapp')}
            data-testid="t-reminder-whatsapp"
          >
            <span className="t-x-bar-key">W:</span> WhatsApp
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
        {letters.map((l) => (
          <Letter key={l.ledgerId} company={company} letter={l} />
        ))}
      </div>
    </div>
  );
}

function Letter({ company, letter }: { company: Company; letter: ReminderLetter }) {
  const t = useMemo(() => reminderText(company, letter, '₹'), [company, letter]);
  const address = (company.address ?? '').split('\n').filter((x) => x.trim());
  const contact = [company.phone || company.mobile, company.email].filter(Boolean).join('  |  ');
  return (
    <div className="t-print-doc t-rl-letter" data-testid="t-reminder-letter" data-party={letter.partyName}>
      <div className="t-rl-head">
        <div className="t-rl-company">{company.mailingName || company.name}</div>
        {address.map((a, i) => (
          <div key={i}>{a}</div>
        ))}
        {contact ? <div>{contact}</div> : null}
        {company.gstin ? <div>GSTIN: {company.gstin}</div> : null}
      </div>
      <div className="t-rl-date">Date: {formatDate(letter.asOf)}</div>
      <div className="t-rl-to">
        <div>To,</div>
        <b>{letter.partyName}</b>
        {letter.addressLines.map((a, i) => (
          <div key={i}>{a}</div>
        ))}
      </div>
      <div className="t-rl-subject">Subject: {t.subject}</div>
      <p>{t.salutation}</p>
      <p>{t.opening}</p>
      <table className="t-rl-table">
        <thead>
          <tr>
            <th>Bill No.</th>
            <th>Bill Date</th>
            <th>Due Date</th>
            <th className="is-num">Overdue (days)</th>
            <th className="is-num">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {letter.bills.map((b) => (
            <tr key={`${b.name}|${b.date}`}>
              <td>{b.name}</td>
              <td>{formatDate(b.date)}</td>
              <td>{formatDate(b.dueDate)}</td>
              <td className="is-num">{b.overdueDays}</td>
              <td className="is-num">{formatAmount(b.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={4}>Total</td>
            <td className="is-num" data-testid="t-reminder-total">
              {formatAmount(letter.total)}
            </td>
          </tr>
        </tfoot>
      </table>
      {t.closing.map((c, i) => (
        <p key={i}>{c}</p>
      ))}
      <div className="t-rl-sign">
        {t.signOff.map((s, i) =>
          s ? <div key={i}>{s.startsWith('For ') ? <b>{s}</b> : s}</div> : <br key={i} />,
        )}
      </div>
    </div>
  );
}
