<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Owner's rules (these override the block above)

## 1. Files you must not read without asking

Never read, grep, glob, cat or list these on your own. They are vendor or generated code and only burn tokens:

`node_modules/`, `.next/`, `out/`, `build/`, `coverage/`, `playwright-report/`, `.lighthouseci/`,
`tests/e2e/tally/harness/dist/`, `package-lock.json`, `*.tsbuildinfo`.

- This includes `node_modules/next/dist/docs/` from the block above. Open it only after the owner says yes, and
  only when the change touches a Next.js API you are unsure of (routing, `proxy.ts`, layouts, route handlers,
  caching, `next.config`). Code in `components/tally/`, `lib/tally/` and `tests/` is plain React/TypeScript and
  never needs those docs.
- Subagents and workflow agents cannot ask. Skip the read and say in the report what you needed and why.
- Running tools that use these folders (tsc, vitest, playwright, eslint, prettier, npx) is fine. Reading their
  source is not.
- In `test-results/`, read only a failing test's `error-context.md`. Never open traces, videos or zips.
- `.claude/settings.json` enforces this with "ask" rules and a hook. Do not edit or remove them.

## 2. Saving tokens

- Search first, then read only the lines you need (Grep, then Read with offset/limit). Never read a file over
  about 400 lines in full. Big files: `lib/tally/types.ts`, `lib/tally/sample.ts`, `lib/tally/engine/*` (gst-returns,
  gst-filing, tds, payroll-statutory, inventory-reports), `lib/tally/tallyxml/{masters,vouchers}.ts`,
  `components/tally/screens/vouchers/accounting/{Editor.tsx,logic.ts}`, `screens/utilities/io.ts`,
  `screens/inventory-masters/forms.tsx`, `screens/payroll/masters.tsx`, `types/database.ts` (generated).
- Do not read a file again after editing it, or twice in one task.
- Run the narrowest check that proves the change: one vitest file, one spec with `--grep`, `--reporter=line`.
  Cut long output with `tail -40` or `grep -E "error|fail|✘"`. Never paste whole logs into a reply.
- Take screenshots only of what you changed and look at each one once.
- Final reports: at most 25 lines. List files changed, checks run with pass counts, and what is left. No code dumps.
- For Tally work, do not explore the rest of the repo (shop, checkout, admin, page builder).

## 3. General

- No new npm dependencies. Do not edit `package.json`, lockfiles or `.env*`.
- Do not commit, push, stash or reset unless the owner asks.
- Port 3000 is the owner's live `next dev`. Do not start, stop or load-test it.
- The machine has 8 GB RAM: at most 3 Playwright workers and about 10 agents at once.

# Tally accounts app — `/admin/tally`

A TallyPrime-style accounting app inside the site: the same screens, keyboard shortcuts and reports. Full docs are
in `docs/TALLY.md`. Read only the section you need; §7 lists the known gaps.

**Access.** Private since 2026-12-19: the owner said "/admin* pages only admin". `TALLY_PUBLIC = false` in
`lib/tally/access.ts`, and `proxy.ts` lets only role admin into `/admin/*` (`canEnterAdmin` in `lib/auth/permissions.ts`).
Do not reopen either without the owner. Admins always get cloud mode; local mode is only for demo mode (no Supabase). The page shows the site's brand, never Tally's logo.

**Map**

| Path                                                 | What it holds                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/[locale]/(tally)/admin/tally/`                  | The route. Its own route group, so no admin shell.                                                                                                                                                                                                                                                                                                                                                        |
| `lib/tally/types.ts`                                 | Every record kind (`Kind`, `KINDS`, `KindData`). A new kind must also be added to the migration's kind check, `screens/company/SyncConflicts.tsx` (KIND_LABEL), `screens/utilities/io.ts` (MASTER_ORDER, KIND_LABELS) and `screens/utilities/DataScreens.tsx` (countCompany).                                                                                                                             |
| `lib/tally/store/`                                   | IndexedDB store (`idb.ts`, `store.ts`), Supabase sync (`sync.ts`, `remote-supabase.ts`), auto-save (`autosync.ts`), `edit-log.ts`. Offline app: `public/tally-sw.js` + `components/tally/pwa/`.                                                                                                                                                                                                           |
| `lib/tally/engine/`                                  | Pure accounting logic: `books.ts` (posting and cache), statements, GST, TDS, payroll, bills, interest, forex, job work, consolidation. `stat-payment.ts` is a shared registry: each tax area registers its provider and never edits another area's code.                                                                                                                                                  |
| `lib/tally/tallyxml/`                                | Tally XML import and export. A round trip keeps the same format.                                                                                                                                                                                                                                                                                                                                          |
| `lib/tally/export/`                                  | PDF (pdf-lib standard fonts, so "Rs." instead of ₹), xlsx, zip, table.                                                                                                                                                                                                                                                                                                                                    |
| `lib/tally/security/`                                | Users, roles, TallyVault (WebCrypto).                                                                                                                                                                                                                                                                                                                                                                     |
| `components/tally/core/`                             | `app.tsx` (state, Save, notify, `confirm`, `openDialog`), `keys.tsx` (useKeys dispatcher), `screens.ts`.                                                                                                                                                                                                                                                                                                  |
| `components/tally/ui/`                               | Dialog, Dialogs, ListPopup, Form, MenuPanel, Report: the only popup and list primitives.                                                                                                                                                                                                                                                                                                                  |
| `components/tally/screens/<area>/index.ts`           | Each area exports `screens` and `gotoEntries`, registered in `screens/registry.ts`.                                                                                                                                                                                                                                                                                                                       |
| `docs/tally-docs/` → `/tally/doc`                    | The user manual (Markdown + `_shots.json` per section). `scripts/tally-docs.mjs build` writes `lib/tally-doc/content.generated.json` + `public/tally-doc/search-index.json`; `scripts/tally-docs-shots.mjs` takes the screenshots on the harness; route `app/[locale]/(docs)/tally/doc/`, UI `components/tally-doc/`, guard `tests/unit/tally-doc.test.ts`. Authoring rules: `docs/tally-docs/README.md`. |
| `supabase/migrations/20260101000012_tally_books.sql` | `tally_records` table and the `tally_push` RPC. Migrations 1–13 are applied on live Supabase (2026-12-12). Apply new ones with `node scripts/db-migrate.mjs push` (needs `SUPABASE_DB_PASSWORD` in `.env`); never edit an applied file.                                                                                                                                                                   |

**UI rules**

- Build popups only with `ui/Dialog`, `ui/Dialogs`, `ui/ListPopup`, `app.confirm` and `app.openDialog`. No ad-hoc
  fixed or absolute boxes.
- No popup may end up off-screen, clipped or overlapping. After a UI change, check it at 1366×768, 1920×1080 and
  390×844. Keep `tests/e2e/tally/layout.spec.ts` green once it exists.
- Prettier trap: prettier-plugin-tailwindcss trims spaces inside className template strings, as in
  `` `t-row${on ? ' is-on' : ''}` ``. Keep the space. `tests/unit/tally-classnames.test.ts` guards it.

**Docs stay true (every Tally change)**

- A change to a Tally screen, key, field or report must update its page under `docs/tally-docs/` in the same task, then
  `node scripts/tally-docs.mjs build`; if the screen looks different, `node scripts/tally-docs-shots.mjs <shot-name>`;
  `npx vitest run tests/unit/tally-doc.test.ts` must stay green (it checks the generated files are current and that
  every Go To label and shortcut is documented). A new Go To entry needs a page or a `goto:` line on an existing page.

**Testing**

- E2E harness (esbuild, port 4517, rebuilds on change): check `curl -s localhost:4517/__status` first. Start it
  with `node tests/e2e/tally/harness/serve.mjs` only if that fails.
- One spec:
  `TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts tests/e2e/tally/<name>.spec.ts --reporter=line --workers=2 --output=test-results/tally-<you>`
- Typecheck: `node tests/e2e/tally/harness/tsc-serial.mjs`. It runs one at a time and prints only error lines.
  Do not run a bare `tsc`.
- Unit tests: `npx vitest run tests/unit/tally-<area>.test.ts`.

# Rest of the project: the store site

A garment manufacturer's site: retail (D2C) shop, wholesale (B2B) RFQ and quotes, CMS page builder and an admin
panel. Next.js 16 App Router (`proxy.ts`, async params), React 19, TypeScript strict, Tailwind 3, Zod 3, Supabase,
next-intl (English at `/`, Hindi at `/hi`). Brand: Star Wolf.

## How to work without reading the whole repo

1. Find the module for the task in the table below and read only its doc (about 50 to 70 lines). It lists the
   routes, files, tables, statuses, rules and tests for that module.
2. Need a file that the doc does not name? Run `grep -n "<word>" docs/ai/FILE-INDEX.md`. Every source file has one
   line there with its size, summary and exports. Never read FILE-INDEX whole (about 130 KB).
3. Open only the files you need, using Grep and then Read with offset/limit.
4. Open [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) only for a cross-cutting rule: data access, server actions,
   motion, performance or "never fabricate".
5. After a change that adds, moves or renames files, routes, tables or env vars, update that module's doc in the
   same task and run `node scripts/gen-file-index.mjs`. Stale docs cost more tokens than no docs.

## Module index

| Task is about…                                                                               | Read                                                               |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Login, Google/OTP, roles, permissions, `/account`                                            | [docs/modules/auth-account.md](docs/modules/auth-account.md)       |
| Products, categories, collections, size charts, inventory, reviews, search, CSV              | [docs/modules/catalog.md](docs/modules/catalog.md)                 |
| Cart, coupons, checkout, Razorpay / bank transfer / COD, order tracking                      | [docs/modules/cart-checkout.md](docs/modules/cart-checkout.md)     |
| Order statuses, payment ledger, refunds, invoice/PDF documents, returns, production board    | [docs/modules/orders-payments.md](docs/modules/orders-payments.md) |
| RFQ quotes, samples, enquiries, B2B accounts                                                 | [docs/modules/b2b-quotes.md](docs/modules/b2b-quotes.md)           |
| Shipping charges, PIN codes, couriers, dispatch, tracking                                    | [docs/modules/shipping.md](docs/modules/shipping.md)               |
| E-mail, WhatsApp, in-app notifications, cron jobs                                            | [docs/modules/notifications.md](docs/modules/notifications.md)     |
| Admin shell, dashboard, reports, site settings, team, audit                                  | [docs/modules/admin.md](docs/modules/admin.md)                     |
| Pages, blocks, page builder, blog, FAQs, media, menus, redirects, translations               | [docs/modules/cms-pagebuilder.md](docs/modules/cms-pagebuilder.md) |
| Metadata, JSON-LD, sitemap, robots, feeds, OG image, favicon                                 | [docs/modules/seo.md](docs/modules/seo.md)                         |
| Supabase clients, env, `proxy.ts`, security, cache tags, i18n, motion, UI, brand, deployment | [docs/modules/platform.md](docs/modules/platform.md)               |
| Migrations, tables, enums, RLS, storage buckets, SQL functions, db scripts                   | [docs/modules/database.md](docs/modules/database.md)               |
| Tally accounts app                                                                           | The Tally section above, then [docs/TALLY.md](docs/TALLY.md)       |
| Tally user manual at `/tally/doc` (content, renderer, search, screenshots)                   | [docs/tally-docs/README.md](docs/tally-docs/README.md)             |
| Owner insights: what the owner sees, history, red flags                                      | [docs/modules/insights.md](docs/modules/insights.md)               |

Other docs (open only when the task needs them): `docs/DEPLOYMENT.md`, `docs/SECURITY.md`, `docs/PERFORMANCE.md`,
`docs/SEO-CHECKLIST.md`, `docs/CONTENT-CHECKLIST.md`, `docs/PAYMENTS-TEST-CHECKLIST.md`.

## Rules that apply everywhere

- Reads: public pages use `lib/data/*` (anon, cached, no `cookies()`); signed-in pages use `lib/supabase/server`
  (RLS); `lib/supabase/admin` (service role) is used only after the code has done its own authorisation.
- Mutations: `staffAction('<permission>', …)` / `userAction` / `publicAction` from `lib/actions.ts`, then `audit()`
  for admin changes and `invalidate(CACHE_TAGS.x)`. Public forms add `rateLimit()` and `checkBot()`.
- Money: totals only from `lib/pricing/gst.ts` (`computeTotals`) and `lib/quotes/totals.ts`. D2C prices include GST;
  B2B prices exclude it. Order status changes only through `transitionOrder()`.
- Side effects: `notify(event)` for every customer-facing change. It never throws.
- UI text: `messages/{en,hi}/*.json` for the public site. Admin is English only.
- Without Supabase keys the site runs in demo mode. Never crash on missing env; guard with `isSupabaseConfigured`.

## Checks

Unit `npx vitest run tests/unit/<file>.test.ts` · RLS `npx vitest run tests/rls/<file>.test.ts` · schema
`npm run db:check` · lint `npx eslint <files>` · typecheck `node tests/e2e/tally/harness/tsc-serial.mjs`.
Site e2e specs (`tests/e2e/backend`, `tests/e2e/demo`) need a running server; never start or load-test port 3000.

## Current state (update when it changes)

- `/admin/*`, `/admin/tally` included, is for role admin only (since 2026-12-19). Staff accounts no longer open it.
- Deployed on Vercel Hobby from GitHub `Ravik09783/star-wolf` (`main`). The old remote is `vermavishu457-sketch/garments`.
- One cron only: `/api/cron/run-all` daily at 03:30 UTC (`vercel.json`), which runs all five jobs.
- Brand emblem: `lib/brand.ts` → `public/brand/star-wolf-emblem.png` (orange and white, needs a dark backing).
  Header, footer, favicon, OG image and e-mails use it unless an uploaded `brand.logo_url` is set.
- Settings defaults (`lib/data/settings-schema.ts`) hold the real company: brand "Star Wolf", legal name "Star Wolf
  Apparels Pvt Ltd", 771 Vishwakarma Colony, On Issapur Road, Bhankharpur, Punjab 140201 (seller state Punjab drives
  CGST/SGST vs IGST). Phone/WhatsApp +91 88474 89268, e-mail ravik09783@gmail.com. GSTIN and stats are still placeholders until the owner saves them in Admin.
- Migration 13 (insights history, events, flag reviews, settings) is applied on live Supabase (2026-12-12). New schema
  changes go in `20260101000014_*.sql`. `/admin/insights` (owner view of the Tally books) needs the `insights`
  permission; admins have it.
- Pending, needs the owner's OK: React Email 6 migration (`@react-email/components` is deprecated), Node `22.x` pin, ESLint 10.
