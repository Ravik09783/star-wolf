/**
 * Markdown subset → HTML for the Tally user docs (docs/tally-docs/README.md §4): headings h2–h4
 * with anchor ids, paragraphs, bold, italic, code (a key combo becomes <kbd>), links, images as
 * <figure>, lists with one nesting level, tables, fenced code, callout blockquotes and rules.
 * Pure TypeScript, no dependencies, and no raw HTML passes through: anything else is escaped text.
 * Also returns the headings (for "On this page"), the plain text (for search) and the links and
 * images (for the build-time checks).
 */
import type { DocHeading, DocImage, DocLink } from './types';

export interface ImageSize {
  width: number;
  height: number;
}

export interface RenderOptions {
  /** Pixel sizes by image src, measured by the build step (sharp). */
  imageSizes?: Record<string, ImageSize | undefined>;
}

export interface RenderResult {
  html: string;
  headings: DocHeading[];
  /** Plain text of the body, whitespace collapsed (search index). */
  text: string;
  links: DocLink[];
  images: DocImage[];
  warnings: string[];
}

export interface Frontmatter {
  data: Record<string, unknown>;
  body: string;
}

interface Ctx {
  opts: RenderOptions;
  text: string[];
  links: DocLink[];
  images: DocImage[];
  headings: DocHeading[];
  ids: Map<string, number>;
  warnings: string[];
}

/* ------------------------------------------------------------------ helpers */

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ESC[c]!);
}

/** Heading id: lower-case, accents stripped, non-letters become "-". */
export function slugId(text: string): string {
  const id = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return id || 'section';
}

const KEY_NAMES =
  'F(?:[1-9]|1[0-2])|Enter|Return|Esc|Escape|Tab|Space|Spacebar|Backspace|Delete|Del|Insert|Ins|Home|End|' +
  'PageUp|PageDown|PgUp|PgDn|Up|Down|Left|Right|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Plus|Minus';
const KEY_COMBO = new RegExp(
  `^(?:(?:Ctrl|Alt|Shift|Cmd|Win|Option)\\+)*(?:${KEY_NAMES}|[A-Za-z0-9]|[+\\-*/=.,;'\`~])$`,
);

/** "Ctrl+A", "F2", "Enter", "y", "+" … the inline code that renders as key caps. */
export function isKeyCombo(code: string): boolean {
  return KEY_COMBO.test(code);
}

/** One <kbd> per key; a combo gets its keys joined by "+". */
export function keyComboHtml(combo: string): string {
  const kbd = (k: string) => `<kbd class="doc-kbd">${escapeHtml(k)}</kbd>`;
  if (combo === '+' || !combo.includes('+')) return kbd(combo);
  // "Ctrl++" = Ctrl and the plus key
  const parts = combo.endsWith('+')
    ? [...combo.slice(0, -1).split('+').filter(Boolean), '+']
    : combo.split('+');
  if (parts.length === 1) return kbd(parts[0]!);
  return `<span class="doc-keys">${parts.map(kbd).join('<span class="doc-plus">+</span>')}</span>`;
}

function isSafeHref(href: string): boolean {
  return /^(?:\/(?!\/)|#|https?:\/\/|mailto:)/i.test(href);
}

function uniqueId(base: string, ids: Map<string, number>): string {
  const n = ids.get(base) ?? 0;
  ids.set(base, n + 1);
  return n === 0 ? base : `${base}-${n + 1}`;
}

/* ------------------------------------------------------------- frontmatter */

/** `---` block at the top: `key: value`, `key: [a, b]`, or `key:` followed by `- item` lines. */
export function parseFrontmatter(src: string): Frontmatter {
  const text = src.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const m = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!m) return { data: {}, body: text };
  return { data: parseYamlish(m[1]!), body: text.slice(m[0].length) };
}

function parseYamlish(block: string): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  let listKey: string | null = null;
  for (const raw of block.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const item = /^\s+-\s+(.*)$/.exec(raw);
    if (item && listKey) {
      (data[listKey] as unknown[]).push(scalar(item[1]!));
      continue;
    }
    const kv = /^([A-Za-z_][\w-]*):(?:\s+(.*))?$/.exec(raw);
    if (!kv) continue;
    const key = kv[1]!;
    const value = (kv[2] ?? '').trim();
    if (value === '') {
      data[key] = [];
      listKey = key;
      continue;
    }
    listKey = null;
    data[key] =
      value.startsWith('[') && value.endsWith(']')
        ? splitList(value.slice(1, -1)).map(scalar)
        : scalar(value);
  }
  return data;
}

function splitList(s: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quote: string | null = null;
  for (const c of s) {
    if (quote) {
      cur += c;
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
      cur += c;
    } else if (c === ',') {
      out.push(cur);
      cur = '';
    } else cur += c;
  }
  out.push(cur);
  return out.map((v) => v.trim()).filter((v) => v !== '');
}

function scalar(v: string): unknown {
  const s = v.trim();
  if (/^(['"]).*\1$/.test(s)) return s.slice(1, -1);
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
  return s;
}

/* ------------------------------------------------------------------ inline */

function parseLinkLike(
  src: string,
  start: number,
): { text: string; url: string; title?: string; end: number } | null {
  let depth = 0;
  let i = start;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === '\\') {
      i++;
      continue;
    }
    if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) break;
    }
  }
  if (i >= src.length || src[i + 1] !== '(') return null;
  const text = src.slice(start + 1, i);
  let j = i + 2;
  let pdepth = 1;
  for (; j < src.length; j++) {
    const c = src[j];
    if (c === '\\') {
      j++;
      continue;
    }
    if (c === '(') pdepth++;
    else if (c === ')') {
      pdepth--;
      if (pdepth === 0) break;
    }
  }
  if (j >= src.length) return null;
  const inside = src.slice(i + 2, j).trim();
  const tm = /^(\S+)(?:\s+"([^"]*)")?$/.exec(inside);
  if (!tm) return null;
  return { text, url: tm[1]!, title: tm[2], end: j + 1 };
}

/** Index of `marker` at or after `from` that closes an emphasis run (not after a space or "\"). */
function findClose(src: string, from: number, marker: string): number {
  let k = src.indexOf(marker, from);
  while (k !== -1) {
    const before = src[k - 1] ?? '';
    const okAfter = marker !== '*' || src[k + 1] !== '*';
    if (k > from && !/\s/.test(before) && before !== '\\' && okAfter) return k;
    k = src.indexOf(marker, k + 1);
  }
  return -1;
}

function imageHtml(alt: string, src: string, title: string | undefined, ctx: Ctx, block: boolean): string {
  ctx.images.push({ src, alt });
  ctx.text.push(alt);
  if (!isSafeHref(src) || src.startsWith('#')) return escapeHtml(alt);
  const size = ctx.opts.imageSizes?.[src];
  const dims = size ? ` width="${size.width}" height="${size.height}"` : '';
  const img = `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"${dims}>`;
  if (!block) return img;
  const caption = title ?? alt;
  return `<figure class="doc-figure">${img}${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>`;
}

function renderInline(src: string, ctx: Ctx): string {
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    const ch = src[i]!;
    if (ch === '\\' && i + 1 < n && /[\\`*_[\]()#>|!-]/.test(src[i + 1]!)) {
      out += escapeHtml(src[i + 1]!);
      ctx.text.push(src[i + 1]!);
      i += 2;
      continue;
    }
    if (ch === '`') {
      let ticks = 1;
      while (src[i + ticks] === '`') ticks++;
      const fence = '`'.repeat(ticks);
      const end = src.indexOf(fence, i + ticks);
      if (end !== -1) {
        let code = src.slice(i + ticks, end);
        if (code.length > 2 && code.startsWith(' ') && code.endsWith(' ')) code = code.slice(1, -1);
        out += isKeyCombo(code) ? keyComboHtml(code) : `<code>${escapeHtml(code)}</code>`;
        ctx.text.push(code);
        i = end + ticks;
        continue;
      }
    }
    if (ch === '!' && src[i + 1] === '[') {
      const img = parseLinkLike(src, i + 1);
      if (img) {
        out += imageHtml(img.text, img.url, img.title, ctx, false);
        i = img.end;
        continue;
      }
    }
    if (ch === '[') {
      const link = parseLinkLike(src, i);
      if (link) {
        ctx.links.push({ href: link.url, text: link.text });
        const inner = renderInline(link.text, ctx);
        if (isSafeHref(link.url)) {
          const ext = /^https?:\/\//i.test(link.url);
          const attrs = ext ? ' target="_blank" rel="noopener noreferrer"' : '';
          out += `<a href="${escapeHtml(link.url)}"${attrs}>${inner}</a>`;
        } else out += inner;
        i = link.end;
        continue;
      }
    }
    if (ch === '*' && src[i + 1] === '*') {
      const end = findClose(src, i + 2, '**');
      if (end !== -1 && !/\s/.test(src[i + 2] ?? ' ')) {
        out += `<strong>${renderInline(src.slice(i + 2, end), ctx)}</strong>`;
        i = end + 2;
        continue;
      }
    }
    if (ch === '*' && src[i + 1] !== '*') {
      const end = findClose(src, i + 1, '*');
      if (end !== -1 && !/\s/.test(src[i + 1] ?? ' ')) {
        out += `<em>${renderInline(src.slice(i + 1, end), ctx)}</em>`;
        i = end + 1;
        continue;
      }
    }
    let j = i + 1;
    while (j < n && !'`*![\\'.includes(src[j]!)) j++;
    const run = src.slice(i, j);
    out += escapeHtml(run);
    ctx.text.push(run);
    i = j;
  }
  return out;
}

/* ------------------------------------------------------------------ blocks */

const RE = {
  blank: /^\s*$/,
  fence: /^\s{0,3}(`{3,}|~{3,})(.*)$/,
  heading: /^(#{1,6})\s+(.+?)\s*#*\s*$/,
  hr: /^\s{0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/,
  quote: /^\s{0,3}>/,
  item: /^(\s*)(?:([-*+])|(\d{1,3})[.)])\s+(.*)$/,
  tableSep: /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/,
  image: /^\s*!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"([^"]*)")?\s*\)\s*$/,
  callout: /^\s*\*\*(Note|Tip|Warning|Why|Caution|Important):?\*\*:?\s*/i,
};

const CALLOUT_KIND: Record<string, string> = {
  note: 'note',
  tip: 'tip',
  warning: 'warning',
  caution: 'warning',
  important: 'warning',
  why: 'why',
};

function isTableStart(lines: string[], i: number): boolean {
  const next = lines[i + 1];
  return lines[i]!.includes('|') && next !== undefined && next.includes('-') && RE.tableSep.test(next);
}

function isBlockStart(lines: string[], i: number): boolean {
  const l = lines[i]!;
  return (
    RE.heading.test(l) ||
    RE.fence.test(l) ||
    RE.hr.test(l) ||
    RE.quote.test(l) ||
    RE.item.test(l) ||
    RE.image.test(l) ||
    isTableStart(lines, i)
  );
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === '\\' && s[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (c === '|') {
      cells.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  cells.push(cur.trim());
  return cells;
}

function alignClass(sep: string | undefined): string {
  if (!sep) return '';
  const s = sep.trim();
  if (s.startsWith(':') && s.endsWith(':')) return ' class="is-center"';
  if (s.endsWith(':')) return ' class="is-right"';
  return '';
}

function renderTable(header: string[], seps: string[], rows: string[][], ctx: Ctx): string {
  const cell = (tag: 'th' | 'td', text: string, k: number) => {
    const html = `<${tag}${alignClass(seps[k])}>${renderInline(text, ctx)}</${tag}>`;
    ctx.text.push(' ');
    return html;
  };
  const th = header.map((c, k) => cell('th', c, k)).join('');
  ctx.text.push('\n');
  const body = rows
    .map((r) => {
      const cells = header.map((_, k) => cell('td', r[k] ?? '', k)).join('');
      ctx.text.push('\n');
      return `<tr>${cells}</tr>`;
    })
    .join('');
  return `<div class="doc-table"><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function renderHeading(level: number, raw: string, ctx: Ctx): string {
  if (level === 1) ctx.warnings.push('"# heading" in the body: the title is the h1, use ## instead');
  const lvl = (level <= 2 ? 2 : Math.min(level, 4)) as 2 | 3 | 4;
  const sub: Ctx = { ...ctx, text: [] };
  const inner = renderInline(raw, sub);
  const plain = sub.text.join('').replace(/\s+/g, ' ').trim();
  ctx.text.push(plain, '\n');
  const id = uniqueId(slugId(plain), ctx.ids);
  ctx.headings.push({ id, text: plain, level: lvl });
  return `<h${lvl} id="${id}">${inner}<a class="doc-anchor" href="#${id}" aria-label="Link to this section">#</a></h${lvl}>`;
}

interface ListItem {
  text: string[];
  extra: string[];
  ordered: boolean;
  start: number;
  sub: ListItem[];
}

function listHtml(items: ListItem[], ctx: Ctx): string {
  const ordered = items[0]?.ordered ?? false;
  const start = ordered && items[0]!.start !== 1 ? ` start="${items[0]!.start}"` : '';
  const tag = ordered ? 'ol' : 'ul';
  const li = items
    .map((it) => {
      const html = `<li>${renderInline(it.text.join(' '), ctx)}${it.extra.join('')}${it.sub.length ? listHtml(it.sub, ctx) : ''}</li>`;
      ctx.text.push('\n');
      return html;
    })
    .join('');
  return `<${tag}${start}>${li}</${tag}>`;
}

function renderList(lines: string[], ctx: Ctx): string {
  const items: ListItem[] = [];
  let base = -1;
  for (const l of lines) {
    const m = RE.item.exec(l);
    if (m) {
      const indent = m[1]!.length;
      const ordered = m[3] !== undefined;
      const item: ListItem = {
        text: [m[4]!],
        extra: [],
        ordered,
        start: ordered ? Number(m[3]) : 1,
        sub: [],
      };
      if (base < 0) base = indent;
      const parent = items[items.length - 1];
      if (indent >= base + 2 && parent) parent.sub.push(item);
      else items.push(item);
      continue;
    }
    const parent = items[items.length - 1];
    if (!parent) continue;
    const target = parent.sub.length ? parent.sub[parent.sub.length - 1]! : parent;
    const img = RE.image.exec(l);
    if (img) target.extra.push(imageHtml(img[1]!, img[2]!, img[3], ctx, true));
    else target.text.push(l.trim());
  }
  return listHtml(items, ctx);
}

function renderQuote(lines: string[], ctx: Ctx): string {
  const first = lines.findIndex((l) => l.trim() !== '');
  const m = first >= 0 ? RE.callout.exec(lines[first]!) : null;
  if (m) {
    const label = m[1]!;
    const kind = CALLOUT_KIND[label.toLowerCase()] ?? 'note';
    const inner = [...lines];
    inner[first] = lines[first]!.slice(m[0].length);
    ctx.text.push(`${label}: `);
    const shown = label[0]!.toUpperCase() + label.slice(1).toLowerCase();
    return `<aside class="doc-callout doc-callout-${kind}"><p class="doc-callout-label">${shown}</p><div class="doc-callout-body">${renderBlocks(inner, ctx)}</div></aside>`;
  }
  return `<blockquote>${renderBlocks(lines, ctx)}</blockquote>`;
}

function renderBlocks(lines: string[], ctx: Ctx): string {
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (RE.blank.test(line)) {
      i++;
      continue;
    }
    let m: RegExpExecArray | null;
    if ((m = RE.fence.exec(line))) {
      const fence = m[1]!;
      const lang = m[2] ?? '';
      const buf: string[] = [];
      i++;
      while (i < lines.length && !(lines[i]!.trim().startsWith(fence) && /^[`~]+$/.test(lines[i]!.trim()))) {
        buf.push(lines[i]!);
        i++;
      }
      i++;
      const code = buf.join('\n');
      ctx.text.push(code, '\n');
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      out.push(`<pre class="doc-pre"><code${cls}>${escapeHtml(code)}</code></pre>`);
      continue;
    }
    if ((m = RE.heading.exec(line))) {
      out.push(renderHeading(m[1]!.length, m[2]!, ctx));
      i++;
      continue;
    }
    if (isTableStart(lines, i)) {
      const header = splitRow(line);
      const seps = splitRow(lines[i + 1]!);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && !RE.blank.test(lines[i]!) && lines[i]!.includes('|')) {
        rows.push(splitRow(lines[i]!));
        i++;
      }
      out.push(renderTable(header, seps, rows, ctx));
      continue;
    }
    if (RE.hr.test(line)) {
      out.push('<hr>');
      i++;
      continue;
    }
    if (RE.quote.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && RE.quote.test(lines[i]!)) {
        buf.push(lines[i]!.replace(/^\s{0,3}>\s?/, ''));
        i++;
      }
      out.push(renderQuote(buf, ctx));
      ctx.text.push('\n');
      continue;
    }
    if (RE.item.test(line)) {
      const buf: string[] = [];
      const first = RE.item.exec(line)!;
      const baseIndent = first[1]!.length;
      const baseOrdered = first[3] !== undefined;
      while (i < lines.length) {
        const l = lines[i]!;
        const it = RE.item.exec(l);
        // A top-level item of the other kind (1. vs -) starts a new list.
        if (buf.length && it && it[1]!.length <= baseIndent && (it[3] !== undefined) !== baseOrdered) break;
        if (it || /^\s{2,}\S/.test(l)) {
          buf.push(l);
          i++;
          continue;
        }
        const next = lines[i + 1];
        if (RE.blank.test(l) && next !== undefined && (RE.item.test(next) || /^\s{2,}\S/.test(next))) {
          i++;
          continue;
        }
        break;
      }
      out.push(renderList(buf, ctx));
      continue;
    }
    if ((m = RE.image.exec(line))) {
      out.push(imageHtml(m[1]!, m[2]!, m[3], ctx, true));
      ctx.text.push('\n');
      i++;
      continue;
    }
    const buf = [line.trim()];
    i++;
    while (i < lines.length && !RE.blank.test(lines[i]!) && !isBlockStart(lines, i)) {
      buf.push(lines[i]!.trim());
      i++;
    }
    out.push(`<p>${renderInline(buf.join(' '), ctx)}</p>`);
    ctx.text.push('\n');
  }
  return out.join('\n');
}

/** Render a page body (frontmatter already removed). */
export function renderMarkdown(body: string, opts: RenderOptions = {}): RenderResult {
  const ctx: Ctx = { opts, text: [], links: [], images: [], headings: [], ids: new Map(), warnings: [] };
  const html = renderBlocks(body.replace(/\r\n?/g, '\n').split('\n'), ctx);
  return {
    html,
    headings: ctx.headings,
    text: ctx.text.join('').replace(/\s+/g, ' ').trim(),
    links: ctx.links,
    images: ctx.images,
    warnings: ctx.warnings,
  };
}
