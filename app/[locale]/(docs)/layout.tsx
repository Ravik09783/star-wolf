import { setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { DocHeader } from '@/components/tally-doc/DocHeader';
import { SearchDialog } from '@/components/tally-doc/SearchDialog';
import { brandName } from '@/lib/brand';
import { getSiteSettings } from '@/lib/data/settings';
import { popularPages } from '@/lib/tally-doc/content';
import '@/components/tally-doc/docs.css';

/**
 * Tally user docs (/tally/doc): own shell, like nextjs.org/docs. No site header or footer, no
 * admin shell and no Tally CSS. Public and indexable; the content is static JSON built by
 * `node scripts/tally-docs.mjs build`.
 */
export default async function DocsLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const settings = await getSiteSettings();

  return (
    <div className="doc-root">
      <a href="#doc-main" className="doc-skip">
        Skip to content
      </a>
      <DocHeader
        brand={brandName(settings.brand.name, settings.isPlaceholder)}
        logo={settings.brand.logo_url ?? null}
      />
      {children}
      <SearchDialog popular={popularPages()} />
    </div>
  );
}
