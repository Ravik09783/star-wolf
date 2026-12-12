/**
 * QR Code encoder (ISO/IEC 18004) for short texts such as UPI payment links
 * (lib/tally/upi.ts): byte mode (UTF-8), error correction level M, versions 1–15
 * (up to 412 bytes), the mask chosen by the standard's four penalty rules. Pure —
 * no DOM, no dependencies — so the same matrix feeds the SVG of the print preview
 * (`qrSvgPath`) and the filled rectangles of the PDF (`qrRuns`).
 *
 *   const code = qrEncode('upi://pay?pa=shop@okhdfcbank&am=100.00&cu=INR');
 *   code.size        // 25 for version 2 … 77 for version 15
 *   qrDark(code, r, c)
 *
 * The internals (Reed–Solomon, format / version bits, function patterns, penalty)
 * are exported for the unit tests (tests/unit/tally-qr.test.ts).
 */

export interface QrCode {
  /** 1–15. */
  version: number;
  /** Modules per side: 17 + 4 × version. */
  size: number;
  /** Mask pattern 0–7. */
  mask: number;
  /** Row-major modules, 1 = dark. */
  modules: Uint8Array;
}

export const QR_MAX_VERSION = 15;

/** Level M block structure per version: [EC codewords per block, blocks, data cw, blocks, data cw]. */
export const QR_BLOCKS_M: readonly (readonly [number, number, number, number, number])[] = [
  [10, 1, 16, 0, 0],
  [16, 1, 28, 0, 0],
  [26, 1, 44, 0, 0],
  [18, 2, 32, 0, 0],
  [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0],
  [18, 4, 31, 0, 0],
  [22, 2, 38, 2, 39],
  [22, 3, 36, 2, 37],
  [26, 4, 43, 1, 44],
  [30, 1, 50, 4, 51],
  [22, 6, 36, 2, 37],
  [22, 8, 37, 1, 38],
  [24, 4, 40, 5, 41],
  [24, 5, 41, 5, 42],
];

/** Alignment pattern centre rows / columns per version. */
const ALIGN: readonly (readonly number[])[] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70],
];

export class QrTooLongError extends Error {
  constructor(bytes: number) {
    super(`Text too long for a QR code (${bytes} bytes; at most ${qrCapacity(QR_MAX_VERSION)})`);
    this.name = 'QrTooLongError';
  }
}

/** Data codewords of a version (level M). */
export function qrDataCodewords(version: number): number {
  const [, b1, d1, b2, d2] = QR_BLOCKS_M[version - 1]!;
  return b1 * d1 + b2 * d2;
}

/** Bytes a version holds in byte mode (level M). */
export function qrCapacity(version: number): number {
  const countBits = version < 10 ? 8 : 16;
  return Math.floor((qrDataCodewords(version) * 8 - 4 - countBits) / 8);
}

/* ------------------------------------------------------------ Reed–Solomon */

/** Multiplication in GF(2^8) modulo x^8 + x^4 + x^3 + x^2 + 1 (0x11D). */
export function gfMul(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

/** Generator polynomial (x − α^0)…(x − α^(n−1)) without its leading 1, highest power first. */
export function rsGenerator(degree: number): number[] {
  const g = new Array<number>(degree).fill(0);
  g[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      g[j] = gfMul(g[j]!, root);
      if (j + 1 < degree) g[j]! ^= g[j + 1]!;
    }
    root = gfMul(root, 0x02);
  }
  return g;
}

/** EC codewords: remainder of data(x)·x^n divided by the generator. */
export function rsRemainder(data: readonly number[], generator: readonly number[]): number[] {
  const out = new Array<number>(generator.length).fill(0);
  for (const b of data) {
    const factor = b ^ out.shift()!;
    out.push(0);
    for (let i = 0; i < generator.length; i++) out[i]! ^= gfMul(generator[i]!, factor);
  }
  return out;
}

/* ------------------------------------------------------------------ data */

function utf8(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** Data codewords of a version: mode, count, bytes, terminator, padding (0xEC / 0x11). */
export function qrDataBytes(bytes: Uint8Array, version: number): number[] {
  const bits: number[] = [];
  const put = (value: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  const cap = qrDataCodewords(version) * 8;
  put(0b0100, 4);
  put(bytes.length, version < 10 ? 8 : 16);
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, cap - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
  const out: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]!;
    out.push(v);
  }
  return out;
}

/** Data blocks + their EC codewords, interleaved into the final codeword sequence. */
export function qrCodewords(data: readonly number[], version: number): number[] {
  const [ec, b1, d1, b2, d2] = QR_BLOCKS_M[version - 1]!;
  const gen = rsGenerator(ec);
  const blocks: number[][] = [];
  let k = 0;
  for (let i = 0; i < b1 + b2; i++) {
    const len = i < b1 ? d1 : d2;
    blocks.push(data.slice(k, k + len));
    k += len;
  }
  const ecs = blocks.map((b) => rsRemainder(b, gen));
  const out: number[] = [];
  const longest = Math.max(d1, d2);
  for (let i = 0; i < longest; i++) for (const b of blocks) if (i < b.length) out.push(b[i]!);
  for (let i = 0; i < ec; i++) for (const e of ecs) out.push(e[i]!);
  return out;
}

/* -------------------------------------------------------- format / version */

/** 15 format bits (level M = 00, mask), BCH(15,5) and XOR 0x5412. */
export function qrFormatBits(mask: number): number {
  const data = (0b00 << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | (rem & 0x3ff)) ^ 0x5412;
}

/** 18 version bits (versions ≥ 7), BCH(18,6). */
export function qrVersionBits(version: number): number {
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  return (version << 12) | (rem & 0xfff);
}

/* ---------------------------------------------------------------- matrix */

class Matrix {
  readonly modules: Uint8Array;
  readonly fn: Uint8Array;
  constructor(readonly size: number) {
    this.modules = new Uint8Array(size * size);
    this.fn = new Uint8Array(size * size);
  }
  setFn(row: number, col: number, dark: boolean) {
    const i = row * this.size + col;
    this.modules[i] = dark ? 1 : 0;
    this.fn[i] = 1;
  }
}

function drawFormat(m: Matrix, mask: number) {
  const bits = qrFormatBits(mask);
  const bit = (i: number) => ((bits >>> i) & 1) === 1;
  const n = m.size;
  // First copy, around the top-left finder.
  for (let i = 0; i <= 5; i++) m.setFn(i, 8, bit(i));
  m.setFn(7, 8, bit(6));
  m.setFn(8, 8, bit(7));
  m.setFn(8, 7, bit(8));
  for (let i = 9; i < 15; i++) m.setFn(8, 14 - i, bit(i));
  // Second copy: below the top-right finder and right of the bottom-left one.
  for (let i = 0; i < 8; i++) m.setFn(8, n - 1 - i, bit(i));
  for (let i = 8; i < 15; i++) m.setFn(n - 15 + i, 8, bit(i));
  m.setFn(n - 8, 8, true); // the dark module
}

function drawFunctionPatterns(m: Matrix, version: number) {
  const n = m.size;
  for (let i = 0; i < n; i++) {
    m.setFn(6, i, i % 2 === 0);
    m.setFn(i, 6, i % 2 === 0);
  }
  // Finder patterns with their light separators.
  for (const [cr, cc] of [
    [3, 3],
    [3, n - 4],
    [n - 4, 3],
  ] as const) {
    for (let dr = -4; dr <= 4; dr++)
      for (let dc = -4; dc <= 4; dc++) {
        const r = cr + dr;
        const c = cc + dc;
        if (r < 0 || r >= n || c < 0 || c >= n) continue;
        const dist = Math.max(Math.abs(dr), Math.abs(dc));
        m.setFn(r, c, dist !== 2 && dist !== 4);
      }
  }
  const pos = ALIGN[version - 1]!;
  const last = pos.length - 1;
  for (let i = 0; i <= last; i++)
    for (let j = 0; j <= last; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (let dr = -2; dr <= 2; dr++)
        for (let dc = -2; dc <= 2; dc++)
          m.setFn(pos[i]! + dr, pos[j]! + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  drawFormat(m, 0); // reserved now, written for the chosen mask later
  if (version >= 7) {
    const bits = qrVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = n - 11 + (i % 3);
      const b = Math.floor(i / 3);
      m.setFn(b, a, dark); // top-right block
      m.setFn(a, b, dark); // bottom-left block
    }
  }
}

/** Function-pattern map of a version (1 = finder, separator, timing, alignment, format, version, dark module). */
export function qrFunctionModules(version: number): Uint8Array {
  const m = new Matrix(17 + 4 * version);
  drawFunctionPatterns(m, version);
  return m.fn;
}

/** Codeword bits into the non-function modules, in the standard two-column zigzag. */
function drawCodewords(m: Matrix, codewords: readonly number[]) {
  const n = m.size;
  let i = 0;
  const total = codewords.length * 8;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // skip the vertical timing column
    const upward = ((right + 1) & 2) === 0;
    for (let vert = 0; vert < n; vert++) {
      const row = upward ? n - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        const k = row * n + col;
        if (m.fn[k]) continue;
        // Remainder bits (past the last codeword) stay light before masking.
        m.modules[k] = i < total ? (codewords[i >>> 3]! >>> (7 - (i & 7))) & 1 : 0;
        i++;
      }
    }
  }
}

/** Does mask pattern `mask` invert the module at (row, col)? */
export function qrMaskHit(mask: number, row: number, col: number): boolean {
  switch (mask) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    case 7:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
    default:
      throw new RangeError(`Mask ${mask} is not 0–7`);
  }
}

function applyMask(m: Matrix, mask: number) {
  const n = m.size;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const k = r * n + c;
      if (!m.fn[k] && qrMaskHit(mask, r, c)) m.modules[k]! ^= 1;
    }
}

/* --------------------------------------------------------------- penalty */

/**
 * Penalty score of a finished symbol (ISO/IEC 18004 §7.8.3):
 *   N1  3 + (run − 5) for each row / column run of ≥ 5 same-colour modules
 *   N2  3 for each 2 × 2 block of one colour
 *   N3  40 for each 1:1:3:1:1 finder-like pattern with 4 light modules on one side
 *   N4  10 for each full 5 % the dark share deviates from 50 %
 */
export function qrPenalty(modules: Uint8Array, size: number): number {
  const at = (r: number, c: number) => modules[r * size + c]!;
  let score = 0;
  for (let pass = 0; pass < 2; pass++) {
    const get = pass === 0 ? at : (r: number, c: number) => at(c, r);
    for (let r = 0; r < size; r++) {
      let run = 0;
      let prev = -1;
      let window = 0;
      for (let c = 0; c < size; c++) {
        const v = get(r, c);
        if (v === prev) run++;
        else {
          if (run >= 5) score += 3 + (run - 5);
          prev = v;
          run = 1;
        }
        window = ((window << 1) & 0x7ff) | v;
        if (c >= 10 && (window === 0b10111010000 || window === 0b00001011101)) score += 40;
      }
      if (run >= 5) score += 3 + (run - 5);
    }
  }
  for (let r = 0; r < size - 1; r++)
    for (let c = 0; c < size - 1; c++) {
      const v = at(r, c);
      if (v === at(r, c + 1) && v === at(r + 1, c) && v === at(r + 1, c + 1)) score += 3;
    }
  let dark = 0;
  for (const v of modules) dark += v;
  score += 10 * Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5);
  return score;
}

/* ---------------------------------------------------------------- encode */

/**
 * Encode `text` (UTF-8, byte mode, level M) in the smallest version that holds it.
 * `mask` forces a mask pattern (tests); `minVersion` a larger symbol. Throws
 * QrTooLongError past version 15.
 */
export function qrEncode(text: string, opts: { mask?: number; minVersion?: number } = {}): QrCode {
  const bytes = utf8(text);
  let version = Math.max(1, opts.minVersion ?? 1);
  while (version <= QR_MAX_VERSION && qrCapacity(version) < bytes.length) version++;
  if (version > QR_MAX_VERSION) throw new QrTooLongError(bytes.length);
  const m = new Matrix(17 + 4 * version);
  drawFunctionPatterns(m, version);
  drawCodewords(m, qrCodewords(qrDataBytes(bytes, version), version));
  let mask = opts.mask ?? -1;
  if (mask < 0) {
    let best = Infinity;
    for (let k = 0; k < 8; k++) {
      applyMask(m, k);
      drawFormat(m, k);
      const p = qrPenalty(m.modules, m.size);
      if (p < best) {
        best = p;
        mask = k;
      }
      applyMask(m, k); // XOR again: back to unmasked
    }
  }
  applyMask(m, mask);
  drawFormat(m, mask);
  return { version, size: m.size, mask, modules: m.modules };
}

export function qrDark(code: QrCode, row: number, col: number): boolean {
  return code.modules[row * code.size + col] === 1;
}

/** Horizontal runs of dark modules (row, first column, length): one rectangle each. */
export function qrRuns(code: QrCode): { row: number; col: number; len: number }[] {
  const out: { row: number; col: number; len: number }[] = [];
  for (let r = 0; r < code.size; r++) {
    let c = 0;
    while (c < code.size) {
      if (!qrDark(code, r, c)) {
        c++;
        continue;
      }
      const start = c;
      while (c < code.size && qrDark(code, r, c)) c++;
      out.push({ row: r, col: start, len: c - start });
    }
  }
  return out;
}

/** SVG path of the dark modules in a viewBox of (size + 2 × quiet) units, one unit per module. */
export function qrSvgPath(code: QrCode, quiet = 4): string {
  return qrRuns(code)
    .map((r) => `M${r.col + quiet} ${r.row + quiet}h${r.len}v1h-${r.len}z`)
    .join('');
}
