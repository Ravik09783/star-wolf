/**
 * Read Excel workbooks (.xlsx, Office Open XML SpreadsheetML) without a dependency.
 *
 * An .xlsx is a zip (lib/tally/export/zip.ts unzip(): STORE / DEFLATE through the
 * runtime's DecompressionStream). This module reads the parts that hold values:
 *   _rels/.rels → the workbook part → its .rels → worksheets, sharedStrings, styles
 * and turns every worksheet into a grid of strings, so the importers can treat an
 * Excel sheet like a CSV:
 *   · rows[i] is Excel row i + 1 and cells[j] is column j (A = 0), gaps filled with '';
 *   · shared / inline / rich-text strings are joined (phonetic runs dropped);
 *   · numbers come as plain decimal text ("100000", "-1234.5");
 *   · cells with a date number format become ISO dates "2026-04-01" (1900 and 1904 systems);
 *   · percent-formatted cells become "18%"; booleans "TRUE" / "FALSE".
 * Formulas are not evaluated: the cached value Excel saved is used.
 *
 * Pure module (no DOM): runs in the browser and in Node (unit tests).
 */
import { isZip, unzip } from '@/lib/tally/export/zip';

export interface XlsxReadSheet {
  name: string;
  /** rows[i] = Excel row i + 1; trailing empty rows dropped. */
  rows: string[][];
}

export interface XlsxBook {
  sheets: XlsxReadSheet[];
  /** The workbook uses the 1904 date system (old Mac Excel). */
  date1904: boolean;
}

export class XlsxReadError extends Error {}

/** Columns beyond this are ignored (a stray cell in column XFD would make every row 16k wide). */
const MAX_COLS = 1024;

/* ------------------------------------------------------------ XML helpers */

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/** Decode XML entities and the OOXML `_xHHHH_` escapes (`_x000D_` → CR, `_x005F_` → "_"). */
export function decodeXmlText(s: string): string {
  let out = s;
  if (out.indexOf('&') >= 0) {
    out = out.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, body: string) => {
      if (body[0] === '#') {
        const code =
          body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : m;
      }
      return NAMED[body] ?? m;
    });
  }
  if (out.indexOf('_x') >= 0) {
    out = out.replace(/_x([0-9A-Fa-f]{4})_/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
  }
  return out;
}

/** Attributes of a start tag body: full names and local names (`r:id` is also `id` unless taken). */
function attrsOf(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  const local: [string, string][] = [];
  while ((m = re.exec(body))) {
    const value = decodeXmlText(m[2] ?? m[3] ?? '');
    out[m[1]!] = value;
    const colon = m[1]!.indexOf(':');
    if (colon >= 0) local.push([m[1]!.slice(colon + 1), value]);
  }
  for (const [k, v] of local) if (!(k in out)) out[k] = v;
  return out;
}

/** Every `<tag …>` / `<tag …/>` start tag (any namespace prefix): its attributes. */
function startTags(xml: string, tag: string): Record<string, string>[] {
  const re = new RegExp(`<(?:[\\w.-]+:)?${tag}\\b([^>]*?)\\/?>`, 'g');
  const out: Record<string, string>[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(attrsOf(m[1]!));
  return out;
}

/** Inner text of the first `<tag>…</tag>` (any prefix), or null. */
function section(xml: string, tag: string): string | null {
  const open = new RegExp(`<((?:[\\w.-]+:)?)${tag}\\b[^>]*?(\\/?)>`).exec(xml);
  if (!open) return null;
  if (open[2]) return '';
  const start = open.index + open[0].length;
  const end = xml.indexOf(`</${open[1]}${tag}>`, start);
  return end < 0 ? xml.slice(start) : xml.slice(start, end);
}

/** Text of a string item (`<si>` / `<is>`): every `<t>` joined, phonetic runs (`<rPh>`) left out. */
function stringItemText(inner: string): string {
  const body =
    inner.indexOf('rPh') >= 0 ? inner.replace(/<(?:[\w.-]+:)?rPh\b[\s\S]*?<\/(?:[\w.-]+:)?rPh>/g, '') : inner;
  let out = '';
  const re = /<(?:[\w.-]+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:[\w.-]+:)?t>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) out += m[1]!;
  return decodeXmlText(out);
}

/* -------------------------------------------------------------- package */

interface Rel {
  id: string;
  type: string;
  target: string;
}

function dirOf(path: string): string {
  const i = path.lastIndexOf('/');
  return i < 0 ? '' : path.slice(0, i + 1);
}

/** Resolve a relationship target against the folder of the part that owns it. */
function resolvePath(baseDir: string, target: string): string {
  const raw = target.startsWith('/') ? target.slice(1) : baseDir + target;
  const out: string[] = [];
  for (const seg of raw.split('/')) {
    if (seg === '..') out.pop();
    else if (seg !== '.' && seg !== '') out.push(seg);
  }
  return out.join('/');
}

function parseRels(xml: string | null, baseDir: string): Rel[] {
  if (!xml) return [];
  return startTags(xml, 'Relationship')
    .filter((a) => (a.TargetMode ?? '').toLowerCase() !== 'external' && a.Target)
    .map((a) => ({ id: a.Id ?? '', type: a.Type ?? '', target: resolvePath(baseDir, a.Target!) }));
}

/* --------------------------------------------------------------- styles */

type CellFormat = 'general' | 'date' | 'time' | 'percent';

const BUILTIN_DATE = new Set([
  14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 34, 35, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58,
]);
const BUILTIN_TIME = new Set([18, 19, 20, 21, 32, 33, 45, 46, 47]);

/** What a number format code shows: a date, a time, a percentage or a plain number. */
export function formatKind(id: number, code?: string): CellFormat {
  if (code === undefined) {
    if (BUILTIN_DATE.has(id)) return 'date';
    if (BUILTIN_TIME.has(id)) return 'time';
    if (id === 9 || id === 10) return 'percent';
    return 'general';
  }
  // Only the first section (positive numbers) matters; drop literals, escapes, colours, locales, fills.
  const first = code.split(';')[0] ?? '';
  const bare = first
    .replace(/"[^"]*"/g, '')
    .replace(/\\./g, '')
    .replace(/\[(?:h+|m+|s+)\]/gi, 'h')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/[_*]./g, '');
  if (/general/i.test(bare)) return 'general';
  if (/[dy]/i.test(bare)) return 'date';
  if (/[hs]/i.test(bare) || /AM\/PM|A\/P/i.test(first)) return 'time';
  if (/m/i.test(bare) && !/[#0?]/.test(bare)) return 'date';
  if (bare.includes('%')) return 'percent';
  return 'general';
}

function parseStyles(xml: string | null): CellFormat[] {
  if (!xml) return [];
  const custom = new Map<number, string>();
  for (const a of startTags(section(xml, 'numFmts') ?? '', 'numFmt')) {
    const id = Number(a.numFmtId);
    if (Number.isFinite(id)) custom.set(id, a.formatCode ?? '');
  }
  const xfs = section(xml, 'cellXfs') ?? '';
  return startTags(xfs, 'xf').map((a) => {
    const id = Number(a.numFmtId ?? 0);
    return formatKind(id, custom.get(id));
  });
}

/* ---------------------------------------------------------------- cells */

/** Excel serial day → ISO date (the time of day is dropped). Null when out of range. */
export function excelSerialToISO(serial: number, date1904 = false): string | null {
  if (!Number.isFinite(serial) || serial < 0 || serial > 2_958_465) return null;
  const days = Math.floor(serial + 1e-9);
  let ms: number;
  if (date1904) ms = Date.UTC(1904, 0, 1) + days * 86_400_000;
  // 1900 system: serial 1 = 1-Jan-1900, and Lotus's phantom 29-Feb-1900 is serial 60.
  else if (days < 60) ms = Date.UTC(1899, 11, 31) + days * 86_400_000;
  else ms = Date.UTC(1899, 11, 30) + days * 86_400_000;
  const d = new Date(ms);
  if (d.getUTCFullYear() > 9999) return null;
  return d.toISOString().slice(0, 10);
}

/** Plain decimal text of a stored number ("0.30000000000000004" → "0.3"). */
export function numberText(v: string): string {
  const n = Number(v);
  if (!Number.isFinite(n)) return v.trim();
  const clean = Number(n.toPrecision(15));
  if (Object.is(clean, -0)) return '0';
  // Avoid exponent notation for ordinary magnitudes.
  if (Math.abs(clean) >= 1e-6 && Math.abs(clean) < 1e21) {
    const s = String(clean);
    if (!/e/i.test(s)) return s;
    return clean.toFixed(12).replace(/\.?0+$/, '');
  }
  return String(clean);
}

/** "BC12" → { col: 54, row: 11 } (0-based). */
export function cellRef(ref: string): { col: number; row: number } | null {
  const m = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(ref.trim());
  if (!m) return null;
  let col = 0;
  for (const ch of m[1]!.toUpperCase()) col = col * 26 + (ch.charCodeAt(0) - 64);
  return { col: col - 1, row: Number(m[2]) - 1 };
}

function cellValue(
  type: string | undefined,
  style: CellFormat,
  inner: string,
  shared: string[],
  date1904: boolean,
): string {
  const v = (() => {
    const m = /<(?:[\w.-]+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:[\w.-]+:)?v>/.exec(inner);
    return m ? decodeXmlText(m[1]!) : '';
  })();
  switch (type) {
    case 's':
      return shared[Number(v)] ?? '';
    case 'inlineStr': {
      const is = section(inner, 'is');
      return is === null ? v : stringItemText(is);
    }
    case 'str':
    case 'e':
      return v;
    case 'b':
      return v.trim() === '1' || v.trim().toLowerCase() === 'true' ? 'TRUE' : 'FALSE';
    case 'd':
      return v.trim().slice(0, 10);
    default: {
      if (v.trim() === '') return '';
      const n = Number(v);
      if (!Number.isFinite(n)) return v.trim();
      if (style === 'date') return excelSerialToISO(n, date1904) ?? numberText(v);
      if (style === 'percent') return `${numberText(String(n * 100))}%`;
      return numberText(v);
    }
  }
}

function parseSheet(xml: string, shared: string[], styles: CellFormat[], date1904: boolean): string[][] {
  const data = section(xml, 'sheetData');
  if (!data) return [];
  const rows: string[][] = [];
  const re = /<((?:[\w.-]+:)?)(row|c)\b([^>]*?)(\/?)>/g;
  let rowIdx = -1;
  let colIdx = -1;
  let m: RegExpExecArray | null;
  while ((m = re.exec(data))) {
    const [, prefix, tag, body, selfClose] = m;
    if (tag === 'row') {
      const r = Number(attrsOf(body!).r);
      rowIdx = Number.isInteger(r) && r > 0 ? r - 1 : rowIdx + 1;
      colIdx = -1;
      continue;
    }
    const a = attrsOf(body!);
    const ref = a.r ? cellRef(a.r) : null;
    const row = ref ? ref.row : Math.max(0, rowIdx);
    const col = ref ? ref.col : colIdx + 1;
    colIdx = col;
    let inner = '';
    if (!selfClose) {
      const close = `</${prefix}c>`;
      const end = data.indexOf(close, re.lastIndex);
      inner = end < 0 ? data.slice(re.lastIndex) : data.slice(re.lastIndex, end);
      re.lastIndex = end < 0 ? data.length : end + close.length;
    }
    if (col >= MAX_COLS || !inner) continue;
    const style = styles[Number(a.s ?? 0)] ?? 'general';
    const value = cellValue(a.t, style, inner, shared, date1904);
    if (value === '') continue;
    const cells = (rows[row] ??= []);
    while (cells.length < col) cells.push('');
    cells[col] = value;
  }
  const out: string[][] = [];
  for (let i = 0; i < rows.length; i++) out.push(rows[i] ?? []);
  while (out.length && !out[out.length - 1]!.some((c) => c.trim() !== '')) out.pop();
  return out;
}

/* ----------------------------------------------------------------- read */

/** An old binary Excel / Office file (OLE compound document). */
function isOle(bytes: Uint8Array): boolean {
  const sig = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
  return bytes.length >= 8 && sig.every((b, i) => bytes[i] === b);
}

/** Read every visible worksheet of an .xlsx file as a grid of strings. */
export async function readXlsx(bytes: Uint8Array): Promise<XlsxBook> {
  if (isOle(bytes))
    throw new XlsxReadError(
      'This is an old Excel 97–2003 (.xls) file. Open it in Excel, save it as "Excel Workbook (.xlsx)" and import that file.',
    );
  if (!isZip(bytes))
    throw new XlsxReadError('This is not an Excel workbook (.xlsx). Save the sheet as .xlsx and try again.');
  let entries: { name: string; data: Uint8Array }[];
  try {
    entries = await unzip(bytes);
  } catch (e) {
    throw new XlsxReadError(`The Excel file is damaged: ${e instanceof Error ? e.message : String(e)}`);
  }
  const decoder = new TextDecoder();
  const files = new Map(entries.map((e) => [e.name.replace(/^\/+/, '').toLowerCase(), e.data]));
  const text = (path: string): string | null => {
    const d = files.get(path.toLowerCase());
    return d ? decoder.decode(d).replace(/^﻿/, '') : null;
  };

  const rootRels = parseRels(text('_rels/.rels'), '');
  const wbPath = rootRels.find((r) => /\/officeDocument$/.test(r.type))?.target ?? 'xl/workbook.xml';
  const wbXml = text(wbPath);
  if (!wbXml) throw new XlsxReadError('No workbook was found in this file. Is it an Excel workbook (.xlsx)?');
  const wbDir = dirOf(wbPath);
  const wbRels = parseRels(text(`${wbDir}_rels/${wbPath.slice(wbDir.length)}.rels`), wbDir);
  const byId = new Map(wbRels.map((r) => [r.id, r]));
  const date1904 = startTags(wbXml, 'workbookPr').some((a) => /^(1|true)$/i.test(a.date1904 ?? ''));
  const sstPath = wbRels.find((r) => /\/sharedStrings$/.test(r.type))?.target ?? `${wbDir}sharedStrings.xml`;
  const stylesPath = wbRels.find((r) => /\/styles$/.test(r.type))?.target ?? `${wbDir}styles.xml`;

  const sstXml = text(sstPath) ?? '';
  const shared: string[] = [];
  const siRe = /<(?:[\w.-]+:)?si\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:[\w.-]+:)?si>)/g;
  let m: RegExpExecArray | null;
  while ((m = siRe.exec(sstXml))) shared.push(m[1] ? stringItemText(m[1]) : '');
  const styles = parseStyles(text(stylesPath));

  const sheets: XlsxReadSheet[] = [];
  const list = startTags(section(wbXml, 'sheets') ?? '', 'sheet');
  list.forEach((a, i) => {
    if (/hidden/i.test(a.state ?? '')) return;
    const rel = byId.get(a.id ?? '');
    if (rel && !/\/worksheet$/.test(rel.type)) return; // chart sheets, dialog sheets
    const path = rel?.target ?? `${wbDir}worksheets/sheet${i + 1}.xml`;
    const xml = text(path);
    if (xml === null) return;
    sheets.push({ name: a.name ?? `Sheet${i + 1}`, rows: parseSheet(xml, shared, styles, date1904) });
  });
  if (!sheets.length) throw new XlsxReadError('The workbook has no worksheets.');
  return { sheets, date1904 };
}
