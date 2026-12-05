# Module: Catalog (products, categories, collections, reviews)

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** the product catalog for retail (D2C) and wholesale (B2B): categories, products with variants,
B2B price tiers, collections, size charts, inventory, reviews, search, CSV import/export.

## Routes

| Route                                                                                                                   | File                                              |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `/products`, `/products/[category]`, `/products/[category]/[slug]`                                                      | `app/[locale]/(public)/products/**`               |
| `/api/search` (search box)                                                                                              | `app/api/search/route.ts` → SQL `search_products` |
| Admin: `/admin/products` (+`new`, `[id]`, `import`), `inventory`, `categories`, `collections`, `size-charts`, `reviews` | `app/[locale]/(admin)/admin/**`                   |
| CSV: `/api/admin/products/{export,import,template}`                                                                     | `app/api/admin/products/*/route.ts`               |

## Code map

| Path                                          | Role                                                                                                                                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/data/catalog.ts` (632L)                  | Public cached reads: `getCategories`, `getCategory`, products, `productHref`, card views, tier visibility                                                                       |
| `lib/demo/catalog.ts`                         | Labelled demo catalog used when Supabase is not configured (`is_demo`)                                                                                                          |
| `lib/pricing/tiers.ts`                        | B2B tier pricing (`tierFor`, `priceRange`, `validateTiers`, `customizationCost`), pure                                                                                          |
| `lib/reviews/{actions,data}.ts`               | Submit a review (only buyers: SQL `has_purchased`), read approved reviews                                                                                                       |
| `lib/admin/catalog/queries.ts` (751L)         | Admin reads: product list + filters, product for edit, options                                                                                                                  |
| `lib/admin/catalog/product-actions.ts` (647L) | Save the whole product editor, bulk status, duplicate, delete, remove demo data                                                                                                 |
| `lib/admin/catalog/taxonomy-actions.ts`       | Categories (drag-drop order), collections, size charts                                                                                                                          |
| `lib/admin/catalog/{import,csv-format}.ts`    | Product CSV import (`runProductImport`) and the column contract                                                                                                                 |
| `lib/admin/catalog/schemas.ts`                | Zod for products, variants, tiers, categories, collections, size charts, coupons                                                                                                |
| `lib/admin/catalog/marketing-actions.ts`      | Coupons CRUD + review moderation                                                                                                                                                |
| `components/catalog/*`                        | `CatalogView`, `ProductCard`, `FilterForm` + `filters.ts`, `product/*` (`BuyPanel`, `RetailPanel`, `BulkPanel`, `PincodeCheck`, `ProductGallery`, `Reviews`, `SizeChartDialog`) |
| `components/admin/catalog/*`                  | `ProductEditor`, `VariantMatrix`, `TierEditor`, `ImportWizard`, `InventoryTable`, `CategoryTree`                                                                                |
| `lib/seo/catalog-facts.ts`                    | Facts used by SEO pages (indexable catalog, category facts)                                                                                                                     |

## Data

`categories`, `products` (`status`: draft | published | archived), `product_variants`, `price_tiers`, `size_charts`,
`collections`, `collection_products`, `product_reviews` (pending | approved | rejected), `faqs` (product / category scope).
Facets: migration 0010 (`refresh_product_facets`, trigger on variants). Images live in the `media` bucket.

## Rules

- D2C prices are GST-inclusive; B2B tier prices are GST-exclusive. Totals are computed only in `lib/pricing/gst.ts`.
- Anonymous visitors see wholesale tiers only as the catalog setting allows (Settings → catalog).
- A variant used in past orders is deactivated, never deleted.
- After a catalog mutation: `invalidate(CACHE_TAGS.products, CACHE_TAGS.product(slug), CACHE_TAGS.categories, …)`.
- Public pages read through `lib/data/*` (cookie-less, cached); never call `cookies()` there.

## Tests

`npx vitest run tests/unit/tiers.test.ts tests/unit/csv.test.ts` · e2e: `tests/e2e/demo/catalog.spec.ts`,
`tests/e2e/backend/admin-product.spec.ts`.

Related: [cart-checkout.md](cart-checkout.md), [b2b-quotes.md](b2b-quotes.md), [seo.md](seo.md), [cms-pagebuilder.md](cms-pagebuilder.md) (media library).
