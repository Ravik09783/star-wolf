/**
 * `next/link` for the esbuild harness (no Next router): a plain <a>, so a click is a full page load
 * of the harness route. Accepts a string or a { pathname, query } href like the real Link.
 */
import type { AnchorHTMLAttributes, Ref } from 'react';

type UrlObject = { pathname?: string; query?: Record<string, string | number | undefined>; hash?: string };

function toHref(href: string | UrlObject): string {
  if (typeof href === 'string') return href;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(href.query ?? {})) if (v !== undefined) q.set(k, String(v));
  const qs = q.toString();
  return `${href.pathname ?? ''}${qs ? `?${qs}` : ''}${href.hash ? `#${href.hash}` : ''}`;
}

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string | UrlObject;
  prefetch?: boolean | null;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  ref?: Ref<HTMLAnchorElement>;
};

export default function Link({ href, prefetch: _p, replace: _r, scroll: _s, shallow: _sh, ...rest }: Props) {
  return <a href={toHref(href)} {...rest} />;
}
