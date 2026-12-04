import Image from 'next/image';
import { BRAND_EMBLEM } from '@/lib/brand';
import type { BrandSettings } from '@/lib/data/settings-schema';
import { Link } from '@/lib/i18n/navigation';
import { cn } from '@/lib/utils';

/** Emblem badge + wordmark (or the uploaded logo) linking home. */
export function Logo({
  brand,
  className,
  tagline,
}: {
  brand: BrandSettings;
  className?: string;
  tagline?: string;
}) {
  return (
    <Link href="/" className={cn('group inline-flex items-center gap-2.5', className)}>
      {brand.logo_url ? (
        <Image
          src={brand.logo_url}
          alt={brand.name}
          width={160}
          height={40}
          className="h-9 w-auto"
          unoptimized={brand.logo_url.endsWith('.svg')}
        />
      ) : (
        <>
          {/* orange + white emblem needs a dark backing on the light header */}
          <span
            className="grid h-10 shrink-0 place-items-center rounded-md bg-ink px-1.5 sm:h-11"
            aria-hidden="true"
          >
            <Image
              src={BRAND_EMBLEM.src}
              alt=""
              width={BRAND_EMBLEM.width}
              height={BRAND_EMBLEM.height}
              sizes="80px"
              loading="eager"
              className="h-8 w-auto sm:h-9"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-medium tracking-tight">{brand.name}</span>
            {tagline ? (
              <span className="mt-1 hidden text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:block">
                {tagline}
              </span>
            ) : null}
          </span>
        </>
      )}
    </Link>
  );
}
