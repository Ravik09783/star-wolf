/**
 * QR Code encoder (lib/tally/export/qr.ts): GF(256) / Reed–Solomon against the published
 * "HELLO WORLD" 1-M vector, format and version bits against the standard's tables, module
 * matrices against the `qrcode` package (every mask, versions 1–15), structure (finders,
 * timing, dark module, both format copies, version blocks), a mini decoder that reads the
 * codewords back, checks every block's RS syndromes and recovers the text, and mask choice.
 */
import QRCode from 'qrcode';
import { describe, expect, it } from 'vitest';
import {
  gfMul,
  QR_BLOCKS_M,
  qrCapacity,
  qrCodewords,
  qrDataBytes,
  qrEncode,
  qrFormatBits,
  qrFunctionModules,
  qrMaskHit,
  qrPenalty,
  qrRuns,
  qrSvgPath,
  QrTooLongError,
  qrVersionBits,
  rsGenerator,
  rsRemainder,
  type QrCode,
} from '@/lib/tally/export/qr';

const EXP: number[] = [];
for (let i = 0, x = 1; i < 255; i++, x = gfMul(x, 2)) EXP.push(x);

const at = (q: QrCode, r: number, c: number) => q.modules[r * q.size + c]!;

/** The `qrcode` package's matrix for the same text in byte mode, level M. */
function reference(text: string, mask?: number) {
  const ref = QRCode.create([{ data: new TextEncoder().encode(text), mode: 'byte' }], {
    errorCorrectionLevel: 'M',
    ...(mask === undefined ? {} : { maskPattern: mask as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 }),
  });
  return { version: ref.version, mask: ref.maskPattern, size: ref.modules.size, data: [...ref.modules.data] };
}

/** Position of format bit i in the first and second copy (row, col). */
function formatPositions(n: number): { first: [number, number][]; second: [number, number][] } {
  const first: [number, number][] = [];
  const second: [number, number][] = [];
  for (let i = 0; i < 15; i++) {
    if (i <= 5) first.push([i, 8]);
    else if (i === 6) first.push([7, 8]);
    else if (i === 7) first.push([8, 8]);
    else if (i === 8) first.push([8, 7]);
    else first.push([8, 14 - i]);
    second.push(i < 8 ? [8, n - 1 - i] : [n - 15 + i, 8]);
  }
  return { first, second };
}

/** Read a symbol back: format, codewords (unmasked, de-interleaved), RS syndromes, text. */
function decode(q: QrCode) {
  const n = q.size;
  const pos = formatPositions(n);
  const read = (list: [number, number][]) => list.reduce((v, [r, c], i) => v | (at(q, r, c) << i), 0);
  const fmt1 = read(pos.first);
  const fmt2 = read(pos.second);
  const raw = fmt1 ^ 0x5412;
  const ecLevel = raw >>> 13;
  const mask = (raw >>> 10) & 7;

  const fn = qrFunctionModules(q.version);
  const bits: number[] = [];
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let vert = 0; vert < n; vert++) {
      const r = upward ? n - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (fn[r * n + c]) continue;
        bits.push(at(q, r, c) ^ (qrMaskHit(mask, r, c) ? 1 : 0));
      }
    }
  }
  const [ec, b1, d1, b2, d2] = QR_BLOCKS_M[q.version - 1]!;
  const total = (b1 + b2) * ec + b1 * d1 + b2 * d2;
  const codewords: number[] = [];
  for (let i = 0; i < total; i++) {
    let v = 0;
    for (let k = 0; k < 8; k++) v = (v << 1) | bits[i * 8 + k]!;
    codewords.push(v);
  }
  const remainder = bits.slice(total * 8);
  const lens = [...Array<number>(b1).fill(d1), ...Array<number>(b2).fill(d2)];
  const blocks = lens.map(() => [] as number[]);
  let k = 0;
  for (let i = 0; i < Math.max(d1, d2); i++)
    lens.forEach((len, b) => {
      if (i < len) blocks[b]!.push(codewords[k++]!);
    });
  const data = blocks.flat();
  for (let i = 0; i < ec; i++) blocks.forEach((b) => b.push(codewords[k++]!));
  const syndromes = blocks.map((b) =>
    Array.from({ length: ec }, (_, j) => b.reduce((s, c) => gfMul(s, EXP[j]!) ^ c, 0)),
  );
  // Byte-mode payload.
  const dbits = data.flatMap((v) => Array.from({ length: 8 }, (_, i) => (v >>> (7 - i)) & 1));
  const take = (from: number, len: number) => dbits.slice(from, from + len).reduce((v, b) => (v << 1) | b, 0);
  const mode = take(0, 4);
  const countBits = q.version < 10 ? 8 : 16;
  const count = take(4, countBits);
  const bytes = Uint8Array.from({ length: count }, (_, i) => take(4 + countBits + i * 8, 8));
  return {
    fmt1,
    fmt2,
    ecLevel,
    mask,
    data,
    syndromes,
    remainder,
    mode,
    text: new TextDecoder().decode(bytes),
  };
}

const UPI =
  'upi://pay?pa=starwolf.garments@okhdfcbank&pn=Star%20Wolf%20Garments%20Pvt%20Ltd&am=125000.00&cu=INR&tn=SW%2F26-27%2F0001';
const SAMPLES = [
  'HELLO WORLD',
  'upi://pay?pa=a@ybl&am=1.00&cu=INR',
  UPI,
  'x'.repeat(84), // version 5 full
  'नमस्ते ₹ 1,180.00', // multi-byte UTF-8
  'y'.repeat(150), // version 8 (two block sizes)
  'z'.repeat(213), // version 10 full
  'w'.repeat(400), // version 15
];

describe('GF(256) and Reed–Solomon', () => {
  it('multiplies in GF(256) modulo 0x11D', () => {
    expect(gfMul(2, 128)).toBe(0x1d);
    expect(gfMul(1, 0xab)).toBe(0xab);
    expect(gfMul(0x53, 0xca)).toBe(gfMul(0xca, 0x53));
    expect(EXP[8]).toBe(0x1d);
    expect(new Set(EXP).size).toBe(255); // α generates the multiplicative group
  });

  it('builds the degree-10 generator α^0,251,67,46,61,118,70,64,94,32,45', () => {
    expect(rsGenerator(10)).toEqual([251, 67, 46, 61, 118, 70, 64, 94, 32, 45].map((e) => EXP[e]));
  });

  it('matches the published HELLO WORLD 1-M error correction codewords', () => {
    const data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
    expect(rsRemainder(data, rsGenerator(10))).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  });
});

describe('format and version information', () => {
  it('format bits of level M equal the standard table', () => {
    const table = [
      '101010000010010',
      '101000100100101',
      '101111001111100',
      '101101101001011',
      '100010111111001',
      '100000011001110',
      '100111110010111',
      '100101010100000',
    ];
    expect(table.map((_, m) => qrFormatBits(m).toString(2).padStart(15, '0'))).toEqual(table);
  });

  it('version bits equal the standard table (7–15)', () => {
    expect([7, 8, 9, 10, 11, 12, 13, 14, 15].map(qrVersionBits)).toEqual([
      0x07c94, 0x085bc, 0x09a99, 0x0a4d3, 0x0bbf6, 0x0c762, 0x0d847, 0x0e60d, 0x0f928,
    ]);
  });
});

describe('capacity and data codewords', () => {
  it('holds 14 … 412 bytes at level M', () => {
    expect([1, 2, 5, 9, 10, 15].map(qrCapacity)).toEqual([14, 26, 84, 180, 213, 412]);
    expect(QR_BLOCKS_M.map(([ec, b1, d1, b2, d2]) => (b1 + b2) * ec + b1 * d1 + b2 * d2)).toEqual([
      26, 44, 70, 100, 134, 172, 196, 242, 292, 346, 404, 466, 532, 581, 655,
    ]);
  });

  it('pads with 0xEC / 0x11 after the terminator', () => {
    const bytes = qrDataBytes(new TextEncoder().encode('AB'), 1);
    expect(bytes).toHaveLength(16);
    // 0100 | 00000010 | 01000001 01000010 | 0000 → 0x40 0x24 0x14 0x20, then pads.
    expect(bytes.slice(0, 4)).toEqual([0x40, 0x24, 0x14, 0x20]);
    expect(bytes.slice(4, 8)).toEqual([0xec, 0x11, 0xec, 0x11]);
  });

  it('picks the smallest version and refuses texts past version 15', () => {
    expect(qrEncode('x'.repeat(14)).version).toBe(1);
    expect(qrEncode('x'.repeat(15)).version).toBe(2);
    expect(qrEncode('x'.repeat(412)).version).toBe(15);
    expect(() => qrEncode('x'.repeat(413))).toThrow(QrTooLongError);
    expect(qrEncode('x', { minVersion: 7 }).version).toBe(7);
  });
});

describe('module matrix', () => {
  it('equals the qrcode package for every mask (versions 1–15)', () => {
    for (const text of SAMPLES) {
      for (let mask = 0; mask < 8; mask++) {
        const mine = qrEncode(text, { mask });
        const ref = reference(text, mask);
        expect({ text, version: mine.version, mask: mine.mask }).toEqual({
          text,
          version: ref.version,
          mask,
        });
        expect([...mine.modules]).toEqual(ref.data);
      }
    }
  });

  it('has finder patterns, separators, timing patterns and the dark module', () => {
    for (const text of SAMPLES) {
      const q = qrEncode(text);
      const n = q.size;
      expect(n).toBe(17 + 4 * q.version);
      for (const [r0, c0] of [
        [0, 0],
        [0, n - 7],
        [n - 7, 0],
      ] as const) {
        for (let r = -1; r <= 7; r++)
          for (let c = -1; c <= 7; c++) {
            const rr = r0 + r;
            const cc = c0 + c;
            if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
            const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
            const want = ring === 4 || ring === 2 ? 0 : 1; // separator / light ring
            expect(at(q, rr, cc), `finder ${r0},${c0} at ${rr},${cc}`).toBe(want);
          }
      }
      for (let i = 8; i < n - 8; i++) {
        expect(at(q, 6, i)).toBe(i % 2 === 0 ? 1 : 0);
        expect(at(q, i, 6)).toBe(i % 2 === 0 ? 1 : 0);
      }
      expect(at(q, 4 * q.version + 9, 8)).toBe(1);
    }
  });

  it('carries the same valid format bits in both copies, and the version blocks', () => {
    for (const text of SAMPLES) {
      const q = qrEncode(text);
      const d = decode(q);
      expect(d.fmt1).toBe(d.fmt2);
      expect(d.fmt1).toBe(qrFormatBits(q.mask));
      expect(d.ecLevel).toBe(0); // M
      expect(d.mask).toBe(q.mask);
      if (q.version >= 7) {
        const n = q.size;
        let top = 0;
        let left = 0;
        for (let i = 0; i < 18; i++) {
          top |= at(q, Math.floor(i / 3), n - 11 + (i % 3)) << i;
          left |= at(q, n - 11 + (i % 3), Math.floor(i / 3)) << i;
        }
        expect(top).toBe(qrVersionBits(q.version));
        expect(left).toBe(qrVersionBits(q.version));
      }
    }
  });

  it('decodes back: RS syndromes are zero and the text comes out unchanged', () => {
    for (const text of SAMPLES) {
      const q = qrEncode(text);
      const d = decode(q);
      for (const s of d.syndromes) expect(s.every((v) => v === 0)).toBe(true);
      expect(d.data).toEqual(qrDataBytes(new TextEncoder().encode(text), q.version));
      expect(d.remainder.every((b) => b === 0)).toBe(true);
      expect(d.mode).toBe(0b0100);
      expect(d.text).toBe(text);
    }
  });

  it('a flipped data module gives non-zero syndromes', () => {
    const q = qrEncode(UPI);
    const fn = qrFunctionModules(q.version);
    const k = fn.findIndex((f, i) => !f && i > q.size * 9); // a data module below the top finders
    const bad: QrCode = { ...q, modules: Uint8Array.from(q.modules) };
    bad.modules[k] = bad.modules[k] ? 0 : 1;
    const d = decode(bad);
    expect(d.syndromes.some((s) => s.some((v) => v !== 0))).toBe(true);
  });

  it('interleaves the blocks of the codeword sequence round-robin', () => {
    const data = qrDataBytes(new TextEncoder().encode(UPI), 7);
    const cw = qrCodewords(data, 7);
    const [ec, b1, d1] = QR_BLOCKS_M[6]!;
    expect(cw).toHaveLength(b1 * (d1 + ec));
    expect(cw.slice(0, 4)).toEqual([data[0], data[d1], data[2 * d1], data[3 * d1]]);
    const block0 = Array.from({ length: d1 }, (_, i) => data[i]!);
    const ec0 = Array.from({ length: ec }, (_, i) => cw[b1 * d1 + i * b1]!);
    expect(ec0).toEqual(rsRemainder(block0, rsGenerator(ec)));
  });
});

describe('mask choice and penalty', () => {
  it('scores simple patterns by the four rules', () => {
    // All light 5×5: N1 5 rows + 5 columns × 3, N2 16 blocks × 3, N4 100 % off → 10 × 10.
    expect(qrPenalty(new Uint8Array(25), 5)).toBe(30 + 48 + 100);
    // Checkerboard: no runs, no blocks, 52 % dark.
    const chess = (n: number) =>
      Uint8Array.from({ length: n * n }, (_, i) => ((Math.floor(i / n) + (i % n)) % 2 === 0 ? 1 : 0));
    expect(qrPenalty(chess(5), 5)).toBe(0);
    expect(qrPenalty(chess(11), 11)).toBe(0);
    // 1:1:3:1:1 then 4 light modules along row 0 of an 11 × 11 checkerboard: N3 only (60 dark).
    const rowPattern = chess(11);
    rowPattern.set([1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], 0);
    expect(qrPenalty(rowPattern, 11)).toBe(40);
    // 4 light modules then 1:1:3:1:1 down column 0.
    const colPattern = chess(11);
    [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1].forEach((v, r) => (colPattern[r * 11] = v));
    expect(qrPenalty(colPattern, 11)).toBe(40);
  });

  it('chooses the mask with the lowest penalty', () => {
    for (const text of SAMPLES.slice(0, 5)) {
      const q = qrEncode(text);
      const scores = Array.from({ length: 8 }, (_, m) => {
        const f = qrEncode(text, { mask: m });
        return qrPenalty(f.modules, f.size);
      });
      expect(scores[q.mask]).toBe(Math.min(...scores));
      expect(scores.indexOf(Math.min(...scores))).toBe(q.mask);
    }
  });
});

describe('rendering helpers', () => {
  it('SVG path and runs cover exactly the dark modules, offset by the quiet zone', () => {
    const q = qrEncode(UPI);
    const dark = q.modules.reduce((s, v) => s + v, 0);
    const runs = qrRuns(q);
    expect(runs.reduce((s, r) => s + r.len, 0)).toBe(dark);
    for (const r of runs) for (let c = r.col; c < r.col + r.len; c++) expect(at(q, r.row, c)).toBe(1);
    const path = qrSvgPath(q, 4);
    expect(path.startsWith('M4 4h7v1h-7z')).toBe(true); // top-left finder's first row
    expect(path.match(/M/g)).toHaveLength(runs.length);
  });
});
