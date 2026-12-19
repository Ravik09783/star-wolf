# Module: Admin panel (shell, dashboard, reports, settings, team, audit)

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`. A specific admin screen belongs to its feature module
> (orders → orders-payments.md, products → catalog.md, pages → cms-pagebuilder.md, quotes → b2b-quotes.md).

**What it does:** the `/admin` shell (English only, desktop-first, usable on phones): sidebar by permission,
dashboard, reports and exports, site settings, team and roles, audit log, message log, notification bell.

## Routes

`app/[locale]/(admin)/admin/layout.tsx` (calls `requireStaff()`, filters `ADMIN_NAV` with `can()`).
Sections in `lib/admin/nav.ts`: Dashboard, Enquiries, Quotes (RFQ), Samples, Orders, Payments to verify, Returns,
Production board, Dispatch, Products, Inventory, Categories, Collections, Size charts, Customers, B2B approvals,
Coupons, Reviews, Testimonials & logos, Pages, Blog, FAQs, Media library, Navigation, Redirects, Translations,
Business insights (permission `insights`, owner view of the Tally books → [insights.md](insights.md)), Reports, Site settings,
Shipping rules, Tax & invoices, Team & roles, Message log, Audit log.
The dashboard (`app/[locale]/(admin)/admin/page.tsx`) shows an "Accounts at a glance" widget only to `insights` holders:
`components/insights/views/GlanceWidget.tsx` (async server component in `<Suspense>`, `loadInsights` + `buildGlanceVM`; 4 KPIs
and the top critical red flags, linking into /admin/insights).
`/admin/tally` is NOT in this shell (own route group, see AGENTS.md).

## Code map

| Path                                   | Role                                                                                         |
| -------------------------------------- | -------------------------------------------------------------------------------------------- |
| `lib/admin/nav.ts`                     | `ADMIN_NAV`: label, href, permission, badge counter key                                      |
| `lib/admin/counts.ts`                  | Sidebar badges (things waiting for a human)                                                  |
| `lib/admin/list.ts`                    | URL-param pagination / filters for server-side lists                                         |
| `lib/admin/dashboard.ts` (644L)        | Dashboard aggregations, IST periods                                                          |
| `lib/admin/reports.ts` (1089L)         | Reports (`REPORT_KEYS`), GST allocation; exports in `app/api/admin/export/**`                |
| `lib/admin/settings/{actions,load}.ts` | Save settings sections, tax settings, shipping zones / PIN rules                             |
| `lib/admin/team*.ts`                   | Invite, permissions, role, remove                                                            |
| `lib/admin/dashboard-actions.ts`       | Staff notification bell                                                                      |
| `lib/audit.ts`                         | `audit(user, 'entity.action', { … })` on every admin mutation                                |
| `lib/data/settings-schema.ts`          | Settings sections (Zod + defaults); `lib/data/settings.ts` cached reader                     |
| `components/admin/ui.tsx`              | Admin kit: `PageHeader`, `Panel`, `StatCard`, `FilterBar`, `Pagination`, `DefinitionList`…   |
| `components/admin/*`                   | `AdminNav`, `AdminMobileNav`, `NotificationBell`, `RichTextEditor`, `charts/*`, area folders |

## Settings (`site_settings`, one row per key)

`brand contact legal social bank stats commerce shipping customization catalog announcement seo notifications`.
Defaults: the company name and address are real (Star Wolf Apparels Pvt Ltd, 771 Vishwakarma Colony, On Issapur Road,
Bhankharpur, Punjab 140201); phone/WhatsApp +91 88474 89268 and e-mail ravik09783@gmail.com are real; GSTIN, stats etc. are placeholders. A yellow banner shows until Brand is saved. Private values via
`getPrivateSetting`. After saving: `invalidate(CACHE_TAGS.settings)`.

## Pattern for any admin feature

page: `await requirePermission('area')` → reads from `lib/admin/<area>.ts` → client form `<ActionForm action={…}>`
→ action: `staffAction('area', async (user) => { parseInput(schema) … createAdminClient() … audit(…) … invalidate(…) })`.

## Tests

`npx vitest run tests/unit/settings.test.ts` · RLS: `tests/rls/staff.test.ts` · e2e: `tests/e2e/backend/admin-product.spec.ts`.

Related: [auth-account.md](auth-account.md) (permissions), [platform.md](platform.md).
