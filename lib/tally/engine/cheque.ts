/**
 * Cheque printing (TallyPrime: bank ledger "Enable cheque printing" / "Set cheque
 * books", Banking → Cheque Printing).
 *
 * A bank ledger keeps its cheque layout (`Ledger.chequePrinting`, millimetres from
 * the cheque's top-left corner). Anything not set comes from CTS_2010 — the
 * standard Indian cheque (202 × 92 mm): date boxes top right, "Pay" line, amount
 * in words over two lines, the ₹ box, and the signature area bottom right.
 *
 * A cheque is a bank ledger entry that pays money out (−Cr) with transaction type
 * Cheque/DD (or an instrument number and no type). Printing it stamps
 * `chequePrintedOn` on that entry.
 */
import { amountInWords, formatAmount, round2 } from '../format';
import type { ChequePrinting, ChequeSpot, ISODate, LedgerEntry, TallyRecord } from '../types';
import type { Books } from './books';

/** Resolved layout (every value set). */
export interface ChequeLayout {
  format: string;
  width: number;
  height: number;
  date: ChequeSpot;
  dateSpacing: number;
  payee: Required<ChequeSpot>;
  words: Required<ChequeSpot>;
  words2: Required<ChequeSpot>;
  figures: Required<ChequeSpot>;
  signatory: Required<ChequeSpot>;
  accountPayee: boolean;
  printCompany: boolean;
}

/** CTS-2010 standard cheque (202 × 92 mm), positions as most Indian banks print them. */
export const CTS_2010: ChequeLayout = {
  format: 'CTS-2010 Standard',
  width: 202,
  height: 92,
  date: { x: 159, y: 9 },
  dateSpacing: 5,
  payee: { x: 20, y: 22, width: 140 },
  words: { x: 32, y: 30.5, width: 128 },
  words2: { x: 10, y: 38.5, width: 132 },
  figures: { x: 158, y: 39, width: 38 },
  signatory: { x: 140, y: 62, width: 58 },
  accountPayee: true,
  printCompany: true,
};

const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

function spot(s: ChequeSpot | undefined, d: ChequeSpot): Required<ChequeSpot> {
  return { x: num(s?.x, d.x), y: num(s?.y, d.y), width: num(s?.width, d.width ?? 0) };
}

/** The bank's layout with the CTS-2010 defaults filled in. */
export function chequeLayout(cfg: ChequePrinting | undefined): ChequeLayout {
  const d = CTS_2010;
  return {
    format: cfg?.format?.trim() || d.format,
    width: num(cfg?.width, d.width),
    height: num(cfg?.height, d.height),
    date: { x: num(cfg?.date?.x, d.date.x), y: num(cfg?.date?.y, d.date.y) },
    dateSpacing: num(cfg?.dateSpacing, d.dateSpacing),
    payee: spot(cfg?.payee, d.payee),
    words: spot(cfg?.words, d.words),
    words2: spot(cfg?.words2, d.words2),
    figures: spot(cfg?.figures, d.figures),
    signatory: spot(cfg?.signatory, d.signatory),
    accountPayee: cfg?.accountPayee ?? d.accountPayee,
    printCompany: cfg?.printCompany ?? d.printCompany,
  };
}

/** Layout problems (field outside the cheque), for the configuration screen. */
export function chequeLayoutErrors(l: ChequeLayout): string[] {
  const out: string[] = [];
  if (!(l.width >= 100 && l.width <= 300)) out.push('Cheque width must be 100–300 mm.');
  if (!(l.height >= 50 && l.height <= 150)) out.push('Cheque height must be 50–150 mm.');
  const check = (name: string, s: ChequeSpot, w = s.width ?? 0) => {
    if (s.x < 0 || s.y < 0 || s.x + w > l.width + 0.01 || s.y > l.height)
      out.push(`${name} is outside the cheque.`);
  };
  check('Date', l.date, l.dateSpacing * 8);
  check('Party name', l.payee);
  check('Amount in words', l.words);
  check('Amount in words (line 2)', l.words2);
  check('Amount', l.figures);
  check('Signatory', l.signatory);
  return out;
}

/** Cheque date as the eight box digits, DDMMYYYY. */
export function chequeDateDigits(date: ISODate): string {
  const [y = '', m = '', d = ''] = date.split('-');
  return `${d.padStart(2, '0')}${m.padStart(2, '0')}${y.padStart(4, '0')}`.slice(0, 8);
}

/** Amount in words for a cheque, Indian system: "Rupees One Lakh Twenty Thousand Only". */
export function chequeWords(amount: number): string {
  return amountInWords(Math.abs(amount))
    .replace(/^INR /, 'Rupees ')
    .replace(' and ', ' and Paise ')
    .replace(/ paise Only$/, ' Only');
}

/** Amount in figures as printed in the ₹ box, guarded with stars: "**1,25,000.00". */
export function chequeFigures(amount: number): string {
  return `**${formatAmount(Math.abs(round2(amount)))}`;
}

/**
 * Split the words over the two lines of the cheque: as many whole words as fit
 * `firstChars` on the first line, the rest on the second.
 */
export function splitChequeWords(words: string, firstChars: number): [string, string] {
  if (words.length <= firstChars) return [words, ''];
  const parts = words.split(' ');
  let first = '';
  let i = 0;
  for (; i < parts.length; i++) {
    const next = first ? `${first} ${parts[i]}` : parts[i]!;
    if (next.length > firstChars && first) break;
    first = next;
  }
  return [first, parts.slice(i).join(' ')];
}

/* ---------------------------------------------------------------- cheques */

/** Entry pays out by cheque (transaction type Cheque/DD, or an instrument number without a type). */
export function isChequeEntry(e: LedgerEntry): boolean {
  if (e.amount >= 0) return false;
  return e.transactionType === 'cheque' || (!e.transactionType && Boolean(e.instrumentNo));
}

/** Bank ledger with "Enable cheque printing". */
export function chequePrintingOn(books: Books, ledgerId: string): boolean {
  return Boolean(books.ledgers.get(ledgerId)?.data.chequePrinting?.enabled);
}

export interface ChequeItem {
  /** `${voucherId}:${entryId}` */
  key: string;
  voucherId: string;
  entryId: string;
  bankLedgerId: string;
  bankName: string;
  date: ISODate;
  /** Cheque date (instrument date, else the voucher date). */
  chequeDate: ISODate;
  instrumentNo: string;
  payee: string;
  /** Positive. */
  amount: number;
  vchType: string;
  vchNo: string;
  printedOn: ISODate | null;
}

/** Name on the cheque: the favouring name, else the party's mailing name, else the ledger name. */
export function payeeOf(books: Books, v: TallyRecord<'voucher'>, e: LedgerEntry): string {
  if (e.favouringName?.trim()) return e.favouringName.trim();
  const other =
    v.data.ledgerEntries.find((x) => x.id !== e.id && x.ledgerId !== e.ledgerId && x.amount > 0) ??
    v.data.ledgerEntries.find((x) => x.id !== e.id && x.ledgerId !== e.ledgerId);
  const l = other ? books.ledgers.get(other.ledgerId)?.data : undefined;
  return (l?.mailingName?.trim() || l?.name || v.data.party?.name || '').trim();
}

/** A voucher's cheque entries (one per bank line paying out by cheque). */
export function chequesOfVoucher(
  books: Books,
  v: TallyRecord<'voucher'>,
  opts: { onlyEnabled?: boolean } = {},
): ChequeItem[] {
  const out: ChequeItem[] = [];
  for (const e of v.data.ledgerEntries) {
    if (!isChequeEntry(e)) continue;
    const bank = books.ledgers.get(e.ledgerId);
    if (!bank) continue;
    if (!books.ledgerUnder(e.ledgerId, 'Bank Accounts') && !books.ledgerUnder(e.ledgerId, 'Bank OD A/c'))
      continue;
    if (opts.onlyEnabled && !bank.data.chequePrinting?.enabled) continue;
    out.push({
      key: `${v.id}:${e.id}`,
      voucherId: v.id,
      entryId: e.id,
      bankLedgerId: e.ledgerId,
      bankName: bank.data.name,
      date: v.data.date,
      chequeDate: e.instrumentDate || v.data.date,
      instrumentNo: e.instrumentNo ?? '',
      payee: payeeOf(books, v, e),
      amount: round2(-e.amount),
      vchType: books.voucherTypeName(v),
      vchNo: v.data.number,
      printedOn: e.chequePrintedOn ?? null,
    });
  }
  return out;
}

/**
 * Cheques of the bank ledgers (cheque printing enabled) dated `from`–`to`, date order.
 * `printed`: 'no' (default) only cheques not printed yet, 'yes' only printed, 'all' both.
 */
export function chequesToPrint(
  books: Books,
  opts: { ledgerIds?: string[]; from: ISODate; to: ISODate; printed?: 'no' | 'yes' | 'all' },
): ChequeItem[] {
  const wanted = opts.ledgerIds ? new Set(opts.ledgerIds) : null;
  const mode = opts.printed ?? 'no';
  const out: ChequeItem[] = [];
  for (const v of books.vouchers) {
    if (v.data.date < opts.from || v.data.date > opts.to) continue;
    if (v.data.isCancelled || v.data.isOptional) continue;
    for (const c of chequesOfVoucher(books, v, { onlyEnabled: true })) {
      if (wanted && !wanted.has(c.bankLedgerId)) continue;
      if (mode === 'no' && c.printedOn) continue;
      if (mode === 'yes' && !c.printedOn) continue;
      out.push(c);
    }
  }
  return out.sort((a, b) =>
    a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.instrumentNo.localeCompare(b.instrumentNo),
  );
}

/** Voucher records with `chequePrintedOn` stamped on the given cheques (for store.putMany). */
export function markChequesPrinted(
  books: Books,
  keys: readonly string[],
  on: ISODate,
  now = new Date().toISOString(),
): TallyRecord<'voucher'>[] {
  const byVoucher = new Map<string, Set<string>>();
  for (const k of keys) {
    const [vid, eid] = k.split(':') as [string, string];
    if (!vid || !eid) continue;
    const s = byVoucher.get(vid) ?? new Set<string>();
    s.add(eid);
    byVoucher.set(vid, s);
  }
  const out: TallyRecord<'voucher'>[] = [];
  for (const [vid, entries] of byVoucher) {
    const v = books.voucherById.get(vid);
    if (!v) continue;
    out.push({
      ...v,
      data: {
        ...v.data,
        ledgerEntries: v.data.ledgerEntries.map((e) =>
          entries.has(e.id) ? { ...e, chequePrintedOn: on } : e,
        ),
        alteredAt: now,
      },
      updatedAt: now,
    });
  }
  return out;
}

/* ------------------------------------------------------------ the face */

/** Characters of amount-in-words that fit one mm of line (10 pt Helvetica, with room to spare). */
const CHARS_PER_MM = 1 / 1.9;

/** Everything printed on one cheque (shared by the preview and the PDF). */
export interface ChequeFace {
  key: string;
  layout: ChequeLayout;
  /** DDMMYYYY. */
  dateDigits: string;
  payee: string;
  /** Amount in words over the two lines, without the "Rupees" the cheque has printed. */
  words: [string, string];
  figures: string;
  /** "For <company>" line ('' when the layout does not print it). */
  company: string;
  instrumentNo: string;
  bankName: string;
  amount: number;
}

export function chequeFace(books: Books, item: ChequeItem): ChequeFace {
  const layout = chequeLayout(books.ledgers.get(item.bankLedgerId)?.data.chequePrinting);
  const words = chequeWords(item.amount).replace(/^Rupees /, '');
  const c = books.data;
  return {
    key: item.key,
    layout,
    dateDigits: chequeDateDigits(item.chequeDate),
    payee: item.payee,
    words: splitChequeWords(words, Math.max(10, Math.floor(layout.words.width * CHARS_PER_MM))),
    figures: chequeFigures(item.amount),
    company: layout.printCompany ? `For ${c.mailingName || c.name}` : '',
    instrumentNo: item.instrumentNo,
    bankName: item.bankName,
    amount: item.amount,
  };
}

/* ----------------------------------------------------------- cheque books */

/** Numeric part and width of a cheque number ("004518" → 4518, width 6). */
function chequeNum(s: string): { n: number; width: number } | null {
  const t = s.trim();
  if (!/^\d+$/.test(t)) return null;
  return { n: Number(t), width: t.length };
}

/**
 * The next unused cheque number of a bank ledger's cheque books (TallyPrime fills
 * Inst No. with it), or '' when it has no cheque book or all are used.
 */
export function nextChequeNumber(books: Books, bankLedgerId: string, excludeVoucherId?: string): string {
  const ranges = books.ledgers.get(bankLedgerId)?.data.chequeBooks ?? [];
  if (!ranges.length) return '';
  const used = new Set<number>();
  for (const v of books.vouchers) {
    if (v.id === excludeVoucherId || v.data.isCancelled) continue;
    for (const e of v.data.ledgerEntries) {
      if (e.ledgerId !== bankLedgerId || !e.instrumentNo) continue;
      const c = chequeNum(e.instrumentNo);
      if (c) used.add(c.n);
    }
  }
  for (const r of ranges) {
    const a = chequeNum(r.from);
    const b = chequeNum(r.to);
    if (!a || !b || b.n < a.n) continue;
    for (let n = a.n; n <= b.n; n++) {
      if (!used.has(n)) return String(n).padStart(a.width, '0');
    }
  }
  return '';
}
