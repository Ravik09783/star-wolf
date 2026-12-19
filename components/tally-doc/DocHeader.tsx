import Image from 'next/image';
import Link from 'next/link';
import { BRAND_EMBLEM } from '@/lib/brand';
import { DOC_BASE } from '@/lib/tally-doc/paths';
import { SearchButton } from './SearchButton';

/** Slim top bar of the docs: brand, "Tally Docs", search, "Open Tally". Server component. */
export function DocHeader({ brand, logo }: { brand: string; logo: string | null }) {
  return (
    <header className="doc-header">
      <div className="doc-header-inner">
        <Link href="/" className="doc-brand" aria-label={`${brand} home`}>
          {logo ? (
            <Image
              src={logo}
              alt=""
              width={160}
              height={40}
              className="doc-logo"
              unoptimized={logo.endsWith('.svg')}
            />
          ) : (
            <span className="doc-emblem" aria-hidden="true">
              <Image
                src={BRAND_EMBLEM.src}
                alt=""
                width={BRAND_EMBLEM.width}
                height={BRAND_EMBLEM.height}
                sizes="48px"
              />
            </span>
          )}
          <span className="doc-brand-name">{brand}</span>
        </Link>
        <span className="doc-header-sep" aria-hidden="true">
          /
        </span>
        <Link href={DOC_BASE} className="doc-header-title">
          Tally Docs
        </Link>
        <span className="doc-header-spacer" />
        <SearchButton />
        <Link href="/admin/tally" className="doc-open-tally">
          Open Tally
        </Link>
      </div>
    </header>
  );
}
