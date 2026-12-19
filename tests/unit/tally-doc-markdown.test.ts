/**
 * The docs Markdown renderer (lib/tally-doc/markdown.ts): headings with ids, key caps, lists,
 * tables, callouts, images, links, fenced code, and that raw HTML never passes through.
 */
import { describe, expect, it } from 'vitest';
import { isKeyCombo, keyComboHtml, parseFrontmatter, renderMarkdown, slugId } from '@/lib/tally-doc/markdown';

const md = (s: string) => renderMarkdown(s.replace(/^\n/, '').replace(/^ {4}/gm, ''));

describe('frontmatter', () => {
  it('parses scalars, inline lists and dash lists', () => {
    const { data, body } = parseFrontmatter(
      '---\ntitle: Create a ledger\norder: 20\nkeywords: [ledger, party, "Alt+C", Alt+G]\ngoto:\n  - Create Ledger\n  - Ledger\nembed: shortcuts\n---\n\nBody here.\n',
    );
    expect(data).toEqual({
      title: 'Create a ledger',
      order: 20,
      keywords: ['ledger', 'party', 'Alt+C', 'Alt+G'],
      goto: ['Create Ledger', 'Ledger'],
      embed: 'shortcuts',
    });
    expect(body.trim()).toBe('Body here.');
  });

  it('returns the whole text as body when there is no frontmatter', () => {
    expect(parseFrontmatter('Just text')).toEqual({ data: {}, body: 'Just text' });
  });
});

describe('headings', () => {
  it('h2–h4 get slug ids, anchors and appear in the headings list', () => {
    const r = md('## Before you start\n### Step one: the `Alt+C` key\n#### Déjà vu\n## Before you start');
    expect(r.headings).toEqual([
      { id: 'before-you-start', text: 'Before you start', level: 2 },
      { id: 'step-one-the-alt-c-key', text: 'Step one: the Alt+C key', level: 3 },
      { id: 'deja-vu', text: 'Déjà vu', level: 4 },
      { id: 'before-you-start-2', text: 'Before you start', level: 2 },
    ]);
    expect(r.html).toContain(
      '<h2 id="before-you-start">Before you start<a class="doc-anchor" href="#before-you-start"',
    );
    expect(r.html).toContain('<h4 id="deja-vu">');
  });

  it('warns about a # heading and renders it as h2; h5/h6 become h4', () => {
    const r = md('# Title\n##### Deep');
    expect(r.warnings).toHaveLength(1);
    expect(r.html).toContain('<h2 id="title">');
    expect(r.html).toContain('<h4 id="deep">');
  });

  it('slugId strips accents and punctuation', () => {
    expect(slugId('GSTR-1 & GSTR-3B (monthly)')).toBe('gstr-1-gstr-3b-monthly');
    expect(slugId('   ')).toBe('section');
  });
});

describe('inline', () => {
  it('bold, italic, code, links', () => {
    const r = md(
      'Press **Accept** or *skip* the `Agst Ref` field, see [bills](/tally/doc/vouchers/bill-wise) and [Tally](https://tallysolutions.com).',
    );
    expect(r.html).toContain('<strong>Accept</strong>');
    expect(r.html).toContain('<em>skip</em>');
    expect(r.html).toContain('<code>Agst Ref</code>');
    expect(r.html).toContain('<a href="/tally/doc/vouchers/bill-wise">bills</a>');
    expect(r.html).toContain(
      '<a href="https://tallysolutions.com" target="_blank" rel="noopener noreferrer">Tally</a>',
    );
    expect(r.links).toEqual([
      { href: '/tally/doc/vouchers/bill-wise', text: 'bills' },
      { href: 'https://tallysolutions.com', text: 'Tally' },
    ]);
    expect(r.text).toBe('Press Accept or skip the Agst Ref field, see bills and Tally.');
  });

  it('key combos become <kbd>, one per key', () => {
    for (const k of [
      'Ctrl+A',
      'Alt+G',
      'F2',
      'Enter',
      'Esc',
      'Shift+Tab',
      'PageUp',
      'V',
      'y',
      '+',
      'Ctrl+Alt+R',
    ])
      expect(isKeyCombo(k), k).toBe(true);
    for (const k of ['Agst Ref', 'ledger', 'F13', 'Ctrl+', 'npm run']) expect(isKeyCombo(k), k).toBe(false);
    expect(keyComboHtml('F2')).toBe('<kbd class="doc-kbd">F2</kbd>');
    expect(keyComboHtml('Ctrl+A')).toBe(
      '<span class="doc-keys"><kbd class="doc-kbd">Ctrl</kbd><span class="doc-plus">+</span><kbd class="doc-kbd">A</kbd></span>',
    );
    expect(keyComboHtml('Ctrl++')).toContain('<kbd class="doc-kbd">+</kbd>');
    expect(md('Press `Ctrl+A`.').html).toBe(
      '<p>Press <span class="doc-keys"><kbd class="doc-kbd">Ctrl</kbd><span class="doc-plus">+</span><kbd class="doc-kbd">A</kbd></span>.</p>',
    );
  });

  it('escapes raw HTML and unsafe links instead of passing them through', () => {
    const r = md('Hello <script>alert(1)</script> & <b>bold</b> [x](javascript:alert(1)) [y](relative.md)');
    expect(r.html).not.toContain('<script');
    expect(r.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &lt;b&gt;bold&lt;/b&gt;');
    expect(r.html).not.toContain('javascript:');
    expect(r.html).not.toContain('href="relative.md"');
    // the links are still reported so the build can flag them
    expect(r.links.map((l) => l.href)).toEqual(['javascript:alert(1)', 'relative.md']);
  });

  it('does not treat a lone asterisk or snake_case as emphasis', () => {
    expect(md('5 * 3 and gst_rate').html).toBe('<p>5 * 3 and gst_rate</p>');
  });
});

describe('blocks', () => {
  it('lists with one level of nesting, loose items and a numbered start', () => {
    const r = md(`
    1. Press \`F7\`.
       - choose the ledger
       - type the amount
    2. Save.

    3. Done.

    - a
    - b
    `);
    expect(r.html).toBe(
      '<ol><li>Press <kbd class="doc-kbd">F7</kbd>.<ul><li>choose the ledger</li><li>type the amount</li></ul></li><li>Save.</li><li>Done.</li></ol>\n<ul><li>a</li><li>b</li></ul>',
    );
    expect(md('3. three\n4. four').html).toBe('<ol start="3"><li>three</li><li>four</li></ol>');
  });

  it('tables get a scroll wrapper, a header row and alignment classes', () => {
    const r = md(`
    | Key | What it does | Amount |
    | --- | :---: | ---: |
    | \`F2\` | Date | 1,000 |
    | \`Esc\` | Back \\| close | 2 |
    `);
    expect(r.html).toContain(
      '<div class="doc-table"><table><thead><tr><th>Key</th><th class="is-center">What it does</th><th class="is-right">Amount</th></tr></thead>',
    );
    expect(r.html).toContain(
      '<td><kbd class="doc-kbd">F2</kbd></td><td class="is-center">Date</td><td class="is-right">1,000</td>',
    );
    expect(r.html).toContain('<td class="is-center">Back | close</td>');
  });

  it('callouts: Note / Tip / Warning / Why, with inner markdown', () => {
    const r = md(`
    > **Note:** A ledger is one account.
    > It can hold a *balance*.

    > **Why:** It matters.

    > **Warning:** Careful.

    > plain quote
    `);
    expect(r.html).toContain(
      '<aside class="doc-callout doc-callout-note"><p class="doc-callout-label">Note</p><div class="doc-callout-body"><p>A ledger is one account. It can hold a <em>balance</em>.</p></div></aside>',
    );
    expect(r.html).toContain(
      '<aside class="doc-callout doc-callout-why"><p class="doc-callout-label">Why</p>',
    );
    expect(r.html).toContain('doc-callout-warning');
    expect(r.html).toContain('<blockquote><p>plain quote</p></blockquote>');
    expect(md('> **Tip:**\n> 1. one\n> 2. two').html).toContain(
      '<div class="doc-callout-body"><ol><li>one</li><li>two</li></ol></div>',
    );
  });

  it('images become figures with lazy loading, sizes and a caption', () => {
    const r = renderMarkdown(
      '![Ledger screen](/tally-doc/shots/ledger-create.webp)\n\nText ![inline](/tally-doc/shots/x.webp "Cap")',
      {
        imageSizes: { '/tally-doc/shots/ledger-create.webp': { width: 1366, height: 768 } },
      },
    );
    expect(r.html).toContain(
      '<figure class="doc-figure"><img src="/tally-doc/shots/ledger-create.webp" alt="Ledger screen" loading="lazy" decoding="async" width="1366" height="768"><figcaption>Ledger screen</figcaption></figure>',
    );
    expect(r.html).toContain(
      '<p>Text <img src="/tally-doc/shots/x.webp" alt="inline" loading="lazy" decoding="async"></p>',
    );
    expect(r.images).toEqual([
      { src: '/tally-doc/shots/ledger-create.webp', alt: 'Ledger screen' },
      { src: '/tally-doc/shots/x.webp', alt: 'inline' },
    ]);
  });

  it('fenced code is escaped and keeps its language; --- is a rule', () => {
    const r = md('```xml\n<ENVELOPE a="1">\n```\n\n---\n\nAfter');
    expect(r.html).toBe(
      '<pre class="doc-pre"><code class="language-xml">&lt;ENVELOPE a=&quot;1&quot;&gt;</code></pre>\n<hr>\n<p>After</p>',
    );
  });

  it('paragraphs join soft line breaks and stop at a list', () => {
    expect(md('line one\nline two\n- item').html).toBe('<p>line one line two</p>\n<ul><li>item</li></ul>');
  });
});
