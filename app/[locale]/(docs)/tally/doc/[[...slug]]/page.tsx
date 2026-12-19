import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Embed } from '@/components/tally-doc/Embed';
import { NavDrawer } from '@/components/tally-doc/NavDrawer';
import { SearchButton } from '@/components/tally-doc/SearchButton';
import { SidebarNav } from '@/components/tally-doc/Sidebar';
import { Toc } from '@/components/tally-doc/Toc';
import { TocSpy } from '@/components/tally-doc/TocSpy';
import { getSiteSettings } from '@/lib/data/settings';
import { type Locale, routing } from '@/lib/i18n/routing';
import { buildMetadata } from '@/lib/seo/metadata';
import {
  allSlugs,
  DOC_BASE,
  getPage,
  getSection,
  getSections,
  pageCount,
  startHere,
} from '@/lib/tally-doc/content';
import { embedHeadings } from '@/lib/tally-doc/embed';
import type { DocNavSection, DocPage } from '@/lib/tally-doc/types';

/**
 * /tally/doc            home: search, section cards, "Start here"
 * /tally/doc/<section>  the section's index.md, or a list of its pages
 * /tally/doc/<s>/<page> one page: sidebar, body, prev/next, "On this page"
 *
 * Every page is static (generateStaticParams × locales). The docs are English only; Hindi URLs
 * render the same page with the English URL as canonical.
 */
type Props = { params: Promise<{ locale: string; slug?: string[] }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => allSlugs().map((slug) => ({ locale, slug })));
}

interface Target {
  url: string;
  title: string;
  description: string;
  section: DocNavSection | null;
  page: DocPage | null;
}

function resolve(slug: string[]): Target | null {
  if (slug.length === 0)
    return {
      url: DOC_BASE,
      title: 'Tally Docs',
      description: 'How to use the accounts app, step by step.',
      section: null,
      page: null,
    };
  if (slug.length > 2) return null;
  const section = getSection(slug[0]!);
  if (!section) return null;
  const page = getPage(section.dir, slug[1] ?? 'index') ?? null;
  if (slug.length === 2 && !page) return null;
  return {
    url: page?.url ?? section.url,
    title: page?.title ?? section.title,
    description: page?.description ?? section.blurb,
    section,
    page,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug = [] } = await params;
  const locale = raw as Locale;
  const target = resolve(slug);
  if (!target) return {};
  const settings = await getSiteSettings();
  return buildMetadata({
    settings,
    locale,
    path: target.url,
    title: target.section ? `${target.title} – Tally Docs` : 'Tally Docs',
    description: target.description,
    hasHindi: false,
    canonical: locale === 'hi' ? target.url : null,
  });
}

export default async function TallyDocPage({ params }: Props) {
  const { locale, slug = [] } = await params;
  setRequestLocale(locale);
  const target = resolve(slug);
  if (!target) notFound();
  if (!target.section) return <Home />;
  return <Article target={target} section={target.section} />;
}

/* -------------------------------------------------------------------- home */

function Home() {
  const sections = getSections();
  const start = startHere();
  return (
    <main id="doc-main" className="doc-home" tabIndex={-1}>
      <section className="doc-hero">
        <h1>Tally Docs</h1>
        <p>
          How to use the accounts app, step by step: companies, ledgers, vouchers, GST, payroll and every
          report. Written for people new to Tally and to accounting.
        </p>
        <SearchButton hero />
        {start.length ? (
          <ul className="doc-start">
            <li className="doc-start-label">Start here:</li>
            {start.map((p) => (
              <li key={p.url}>
                <Link href={p.url}>{p.title}</Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <h2>Browse by topic</h2>
      <ul className="doc-cards">
        {sections.map((s) => (
          <li key={s.dir}>
            <Link href={s.url} className="doc-card">
              <h3>{s.title}</h3>
              <p>{s.blurb}</p>
              <span className="doc-card-count">
                {s.pages.length === 0
                  ? 'Coming soon'
                  : `${s.pages.length} ${s.pages.length === 1 ? 'page' : 'pages'}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="doc-card-count">
        {pageCount()} pages ·{' '}
        <Link href="/admin/tally" style={{ color: 'inherit' }}>
          Open Tally
        </Link>
      </p>
    </main>
  );
}

/* ----------------------------------------------------------------- article */

function Article({ target, section }: { target: Target; section: DocNavSection }) {
  const page = target.page;
  const headings = page
    ? page.embed
      ? [...page.headings, ...embedHeadings(page.embed)]
      : page.headings
    : [];
  const siblings = section.pages.filter((p) => p.slug !== 'index');
  return (
    <div className="doc-layout">
      <NavDrawer>
        <SidebarNav sections={getSections()} currentUrl={target.url} />
      </NavDrawer>
      <main id="doc-main" className="doc-main" tabIndex={-1}>
        <article className="doc-article">
          <ol className="doc-crumbs" aria-label="Breadcrumb">
            <li>
              <Link href={DOC_BASE}>Docs</Link>
            </li>
            <li>
              {page && page.slug !== 'index' ? (
                <Link href={section.url}>{section.title}</Link>
              ) : (
                <span aria-current="page">{section.title}</span>
              )}
            </li>
            {page && page.slug !== 'index' ? (
              <li>
                <span aria-current="page">{page.title}</span>
              </li>
            ) : null}
          </ol>
          <h1 className="doc-title">{target.title}</h1>
          {target.description ? <p className="doc-lead">{target.description}</p> : null}
          {page ? (
            <>
              <div className="doc-body" dangerouslySetInnerHTML={{ __html: page.html }} />
              {page.embed ? <Embed kind={page.embed} /> : null}
            </>
          ) : siblings.length ? (
            <ul className="doc-page-list">
              {siblings.map((p) => (
                <li key={p.slug}>
                  <Link href={p.url}>
                    <strong>{p.title}</strong>
                    <span>{p.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="doc-empty">This section is being written. Check back soon.</p>
          )}
          {page && page.slug === 'index' && siblings.length > 0 ? (
            <section className="doc-in-section">
              <h2>In this section</h2>
              <ul className="doc-page-list">
                {siblings.map((p) => (
                  <li key={p.slug}>
                    <Link href={p.url}>
                      <strong>{p.title}</strong>
                      <span>{p.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {page && (page.prev || page.next) ? (
            <nav className="doc-pager" aria-label="Previous and next page">
              {page.prev ? (
                <Link href={page.prev.url} className="is-prev">
                  <span className="doc-pager-label">Previous</span>
                  <span className="doc-pager-title">{page.prev.title}</span>
                </Link>
              ) : null}
              {page.next ? (
                <Link href={page.next.url} className="is-next">
                  <span className="doc-pager-label">Next</span>
                  <span className="doc-pager-title">{page.next.title}</span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </article>
      </main>
      <Toc headings={headings} />
      <TocSpy key={target.url} />
    </div>
  );
}
