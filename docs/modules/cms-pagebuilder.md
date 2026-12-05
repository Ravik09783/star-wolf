# Module: CMS & page builder (pages, blocks, blog, media, navigation, translations)

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md)
> (its "Page builder" section is the contract). Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** block-based pages edited in `/admin/pages/[id]` with drafts, preview, versions and scheduled
publish; built-in pages; blog; FAQs; testimonials and client logos; menus; redirects; UI-string overrides; media library;
"Translate with AI, then review" for Hindi.

## Routes

| Route                                                                                                               | File                                                     |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| CMS pages `/<slug>` (+ `/hi/<slug>`)                                                                                | `app/[locale]/(public)/[...slug]/page.tsx`               |
| Home                                                                                                                | `app/[locale]/(public)/page.tsx`                         |
| `/blog`, `/blog/[slug]`                                                                                             | `app/[locale]/(public)/blog/**`                          |
| Draft preview `/preview/[pageId]`; `/api/preview` (+`exit`, `publish-scheduled`)                                    | `app/[locale]/(public)/preview/**`, `app/api/preview/**` |
| `/api/revalidate` (secret)                                                                                          | `app/api/revalidate/route.ts`                            |
| Admin: `pages` (+`[id]` editor), `blog`, `faqs`, `testimonials`, `media`, `navigation`, `redirects`, `translations` | `app/[locale]/(admin)/admin/**`                          |

## Code map

| Path                                         | Role                                                                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `lib/pagebuilder/types.ts`                   | Block/page data model, animations, styles                                                             |
| `lib/pagebuilder/define.ts`, `registry.ts`   | `defineBlock`; `BLOCK_DEFINITIONS` (isomorphic)                                                       |
| `components/blocks/<type>/`                  | `schema.ts` (+ component, optional `editor.tsx`); render map: `components/blocks/registry.server.tsx` |
| `lib/pagebuilder/validation.ts`              | Slugs, SEO limits, reserved slugs, prop walkers (pure)                                                |
| `lib/pagebuilder/drafts.ts` (526L)           | Persistence: drafts, base doc, preview cookie/token                                                   |
| `lib/pagebuilder/actions.ts` (809L)          | Open/create/duplicate/delete, save draft, publish, versions, schedule, language versions              |
| `lib/pagebuilder/{templates,history}.ts`     | New-page templates; undo/redo history (pure)                                                          |
| `components/pagebuilder/*`                   | `Editor`, `Canvas`, `PropertiesPanel`, `BlockPicker`, `BlockTree`, `HistoryPanel`, `PreviewBridge`    |
| `content/pages/*.ts`                         | Built-in pages (en + hi) used until first publish                                                     |
| `lib/data/{pages,content,blocks-library}.ts` | Public cached reads: published page, blog, testimonials, navigation, saved sections                   |
| `lib/admin/content/*`                        | Blog, FAQ, navigation, redirects, testimonials, translations actions                                  |
| `lib/media/*`, `lib/storage/uploads.ts`      | Media library (`media` bucket, sharp processing, blurhash), validated uploads                         |
| `lib/ai/translate.ts`                        | AI Hindi drafts (`ANTHROPIC_API_KEY`, `AI_TRANSLATE_MODEL`); drafts are never auto-published          |
| `lib/sanitize.ts`                            | Rich text / custom HTML sanitising                                                                    |

Block types: announcement-bar blog-list category-grid contact-form cta-banner custom-html faq feature-grid gallery
hero image-text logo-marquee map pricing-table process-timeline product-grid quote-form rich-text saved-section
spacer stats steps tabs testimonials video (+ `shared`, `extra`).

## Data

`pages`, `page_versions`, `page_drafts`, `blocks_library`, `media`, `navigation`, `faqs`, `blog_posts`
(draft | published), `testimonials`, `client_logos`, `redirects` (read by `proxy.ts`, cached 60 s), `translations`.

## Rules

- No `<Suspense>` around blocks; content visible without JS; first block never animated (see ARCHITECTURE).
- Tokens `{brand} {city} {state} {phone} {email} {year}` are replaced at render.
- Publish → `page_versions` → `invalidate(CACHE_TAGS.pages, CACHE_TAGS.page(slug))`.
- New block: `schema.ts` with `defineBlock` → add to `lib/pagebuilder/registry.ts` and `components/blocks/registry.server.tsx`.

## Tests

`npx vitest run tests/unit/pagebuilder-core.test.ts tests/unit/pagebuilder-validation.test.ts tests/unit/pagebuilder-history.test.ts tests/unit/sanitize.test.ts tests/unit/uploads.test.ts` ·
e2e: `tests/e2e/backend/page-builder.spec.ts`.

Related: [seo.md](seo.md), [platform.md](platform.md) (motion, i18n), [CONTENT-CHECKLIST.md](../CONTENT-CHECKLIST.md).
