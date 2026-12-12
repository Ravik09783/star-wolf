/**
 * Cheques and reminder letters as PDF (pdf-lib, standard Helvetica — so "Rs."
 * instead of ₹; pdfSafe() cleans every text).
 *
 *  · chequesPdf(): one page per cheque, the page the size of the cheque (CTS-2010
 *    202 × 92 mm unless the bank's layout says otherwise), fields at the bank's
 *    positions: A/c Payee crossing, date boxes, payee, amount in words (two
 *    lines), amount in figures, "For <company>" / Authorised Signatory.
 *  · reminderLettersPdf(): one A4 page (or more) per party: letterhead, party
 *    address, subject, the overdue bills table, total and the closing text.
 */
import { degrees, PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { pdfSafe } from '@/lib/pdf/layout';
import type { ChequeFace } from '../engine/cheque';
import { reminderText, type ReminderLetter } from '../engine/reminders';
import { formatAmount, formatDate } from '../format';
import type { Company } from '../types';
import { wrapText } from './pdf';

const MM = 72 / 25.4;
const INK = rgb(0, 0, 0);

/** Font size that makes `text` fit `width` (never above `size`, never below 6). */
function fitSize(font: PDFFont, text: string, size: number, width: number): number {
  if (!width) return size;
  let s = size;
  while (s > 6 && font.widthOfTextAtSize(text, s) > width) s -= 0.25;
  return s;
}

/* ================================================================ cheques */

export async function chequesPdf(faces: readonly ChequeFace[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle('Cheques');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const f of faces) {
    const l = f.layout;
    const page = doc.addPage([l.width * MM, l.height * MM]);
    const H = l.height * MM;
    // (x mm, y mm from the top) → PDF point on the text baseline (size pt).
    const at = (x: number, y: number, size: number) => ({ x: x * MM, y: H - y * MM - size * 0.8 });
    const text = (s: string, x: number, y: number, size: number, width = 0, face = font) => {
      const t = pdfSafe(s);
      if (!t) return;
      const sz = fitSize(face, t, size, width * MM);
      page.drawText(t, { ...at(x, y, sz), size: sz, font: face, color: INK });
    };
    if (l.accountPayee) drawCrossing(page, bold, H);
    // Date: one digit per box.
    for (let i = 0; i < f.dateDigits.length; i++) {
      const d = f.dateDigits[i]!;
      const w = bold.widthOfTextAtSize(d, 11);
      const p = at(l.date.x + i * l.dateSpacing + l.dateSpacing / 2, l.date.y, 11);
      page.drawText(d, { x: p.x - w / 2, y: p.y, size: 11, font: bold, color: INK });
    }
    text(f.payee, l.payee.x, l.payee.y, 11, l.payee.width, bold);
    text(f.words[0], l.words.x, l.words.y, 10, l.words.width);
    if (f.words[1]) text(f.words[1], l.words2.x, l.words2.y, 10, l.words2.width);
    text(f.figures, l.figures.x, l.figures.y, 11, l.figures.width, bold);
    if (f.company) text(f.company, l.signatory.x, l.signatory.y, 8, l.signatory.width, bold);
    text('Authorised Signatory', l.signatory.x, l.signatory.y + 16, 7, l.signatory.width);
  }
  return doc.save();
}

/** Two parallel lines across the top-left corner with "A/c Payee" between them. */
function drawCrossing(page: PDFPage, font: PDFFont, H: number) {
  const x0 = 8 * MM;
  const y0 = H - 22 * MM;
  const dx = 22 * MM;
  const dy = 14 * MM;
  page.drawLine({ start: { x: x0, y: y0 }, end: { x: x0 + dx, y: y0 + dy }, thickness: 0.8, color: INK });
  page.drawLine({
    start: { x: x0 + 6 * MM, y: y0 },
    end: { x: x0 + dx + 6 * MM, y: y0 + dy },
    thickness: 0.8,
    color: INK,
  });
  page.drawText('A/c Payee', {
    x: x0 + 5 * MM,
    y: y0 + 3 * MM,
    size: 8,
    font,
    color: INK,
    rotate: degrees(32),
  });
}

/* ======================================================== reminder letters */

const A4 = { w: 595.28, h: 841.89 };
const M = 48;

export async function reminderLettersPdf(
  company: Company,
  letters: readonly ReminderLetter[],
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle('Reminder Letters');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const inner = A4.w - M * 2;
  for (const r of letters) {
    let page = doc.addPage([A4.w, A4.h]);
    let y = A4.h - M;
    const line = (
      s: string,
      opts: { size?: number; face?: PDFFont; x?: number; align?: 'center' | 'right' } = {},
    ) => {
      const size = opts.size ?? 10;
      const face = opts.face ?? font;
      const t = pdfSafe(s);
      if (y < M + size) {
        page = doc.addPage([A4.w, A4.h]);
        y = A4.h - M;
      }
      const w = face.widthOfTextAtSize(t, size);
      const x =
        opts.align === 'center' ? (A4.w - w) / 2 : opts.align === 'right' ? A4.w - M - w : (opts.x ?? M);
      if (t) page.drawText(t, { x, y: y - size, size, font: face, color: INK });
      y -= size + 4;
    };
    const para = (s: string, size = 10) => {
      for (const l of wrapText(font, pdfSafe(s), size, inner, 20)) line(l, { size });
      y -= 4;
    };
    // Letterhead.
    line(company.mailingName || company.name, { size: 15, face: bold, align: 'center' });
    for (const a of (company.address ?? '').split('\n').filter((x) => x.trim()))
      line(a.trim(), { size: 9, align: 'center' });
    const contact = [company.phone || company.mobile, company.email].filter(Boolean).join('  |  ');
    if (contact) line(contact, { size: 9, align: 'center' });
    if (company.gstin) line(`GSTIN: ${company.gstin}`, { size: 9, align: 'center' });
    y -= 4;
    page.drawLine({ start: { x: M, y }, end: { x: A4.w - M, y }, thickness: 0.8, color: INK });
    y -= 14;
    line(`Date: ${formatDate(r.asOf)}`, { align: 'right' });
    line('To,');
    line(r.partyName, { face: bold });
    for (const a of r.addressLines) line(a);
    y -= 8;
    const t = reminderText(company, r);
    line(`Subject: ${t.subject}`, { face: bold });
    y -= 6;
    line(t.salutation);
    y -= 2;
    para(t.opening);
    // Bills table.
    const cols = [
      { label: 'Bill No.', x: M, w: 150 },
      { label: 'Bill Date', x: M + 150, w: 80 },
      { label: 'Due Date', x: M + 230, w: 80 },
      { label: 'Overdue (days)', x: M + 310, w: 80, right: true },
      { label: 'Amount (Rs.)', x: M + 390, w: inner - 390, right: true },
    ];
    const row = (cells: string[], face = font) => {
      if (y < M + 30) {
        page = doc.addPage([A4.w, A4.h]);
        y = A4.h - M;
      }
      cells.forEach((c, i) => {
        const col = cols[i]!;
        const s = pdfSafe(c);
        const sz = fitSize(face, s, 9.5, col.w - 6);
        const w = face.widthOfTextAtSize(s, sz);
        page.drawText(s, {
          x: col.right ? col.x + col.w - w - 3 : col.x + 3,
          y: y - 11,
          size: sz,
          font: face,
          color: INK,
        });
      });
      y -= 16;
    };
    const rule = () => {
      page.drawLine({ start: { x: M, y }, end: { x: A4.w - M, y }, thickness: 0.5, color: INK });
      y -= 2;
    };
    rule();
    row(
      cols.map((c) => c.label),
      bold,
    );
    rule();
    for (const b of r.bills)
      row([b.name, formatDate(b.date), formatDate(b.dueDate), String(b.overdueDays), formatAmount(b.amount)]);
    rule();
    row(['Total', '', '', '', formatAmount(r.total)], bold);
    rule();
    y -= 10;
    for (const c of t.closing) para(c);
    y -= 10;
    for (const s of t.signOff) line(s, { face: s.startsWith('For ') ? bold : font });
  }
  return doc.save();
}
