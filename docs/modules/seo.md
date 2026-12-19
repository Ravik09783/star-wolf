# Module: SEO / GEO (metadata, structured data, sitemaps, feeds, OG images)

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Checklist and targets: [SEO-CHECKLIST.md](../SEO-CHECKLIST.md). Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** per-route metadata (title, description, canonical, hreflang en/hi/x-default, OG/Twitter), JSON-LD,
robots, sitemaps, Google Merchant feed, `llms.txt`, programmatic landing pages, dynamic OG images.

## Files

| Path                                                                                                            | Role                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/seo/metadata.ts`                                                                                           | `buildMetadata()` for every route (image fallback: page image → `settings.seo.default_og_image` → `/api/og?title=`), `noindexMetadata()` |
| `lib/seo/jsonld.ts`                                                                                             | Organization, WebSite, Breadcrumb, FAQ, HowTo, Product… builders; `components/seo/JsonLd.tsx` renders                                    |
| `lib/seo/programmatic.tsx` (722L)                                                                               | `/manufacturer/<type>-manufacturer-in-<city>` style landing pages from catalog facts                                                     |
| `lib/seo/catalog-facts.ts`                                                                                      | Indexable catalog, category facts, configured city                                                                                       |
| `lib/seo/{llms,merchant-feed,xml}.ts`                                                                           | `llms.txt` builder, Merchant feed, XML helpers                                                                                           |
| `app/robots.ts`, `app/sitemap.ts`                                                                               | robots (disallows admin, account, api, checkout, auth pages…), sitemap with hreflang                                                     |
| `app/image-sitemap.xml/route.ts`, `app/feeds/google-merchant.xml/route.ts`, `app/llms.txt`, `app/llms-full.txt` | Extra crawler files                                                                                                                      |
| `app/api/og/route.tsx`                                                                                          | 1200×630 OG image (ink background, Star Wolf emblem from `public/brand/`, brand name, title)                                             |
| `app/icon.png`, `app/apple-icon.png`                                                                            | Favicon / iOS icon (emblem on ink tile); `lib/brand.ts` holds the emblem constant                                                        |
| `components/seo/*`                                                                                              | `Breadcrumbs`, `JsonLd`, `ProgrammaticLanding`                                                                                           |

## Rules

- Every public page exports metadata through `buildMetadata()`; private pages use `noindexMetadata()`
  (`/admin/tally` is noindex and disallowed in robots).
- All absolute URLs come from `SITE_URL` (`NEXT_PUBLIC_SITE_URL`). In production it must be the real domain,
  otherwise sitemap, canonical and OG links point to the wrong host.
- Titles and descriptions use the brand/city from Settings; the defaults are the real "Star Wolf" /
  "Bhankharpur, Punjab"; city-based SEO facts stay hidden until Brand is saved in Admin. Keep titles about 60 characters.
- One `<h1>` per page, alt text on every image, no invented reviews or stats ("Never fabricate" in ARCHITECTURE).

## Quick checks (dev server must already be running)

`curl -s localhost:3000/sitemap.xml | grep -c "<loc>"` · `curl -s localhost:3000/robots.txt` ·
`curl -s "localhost:3000/api/og?title=Test" -o og.png`. e2e: `tests/e2e/demo/seo-files.spec.ts`.

Related: [cms-pagebuilder.md](cms-pagebuilder.md), [catalog.md](catalog.md), [PERFORMANCE.md](../PERFORMANCE.md).
