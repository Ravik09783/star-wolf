# File index (generated)

One line per source file: name, line count (L), header-comment summary, exported names.
**Do not read this file whole. Grep it**, e.g. `grep -n "quote" docs/ai/FILE-INDEX.md`, then open only the
files you need (with offset/limit for files over ~400 lines).

Regenerate after adding, moving or deleting files: `node scripts/gen-file-index.mjs`.
1305 files. Skipped: public/, tests/fixtures/, generated types/database.ts.

## .claude/hooks/

- `guard-vendor-reads.mjs` 32L — PreToolUse hook (Bash / PowerShell): ask the user before a shell command reads vendor or generated files (node_modules, .next, build outp…

## app/[locale]/(account)/account/addresses/

- `page.tsx` 101L — /account/addresses — saved delivery / billing addresses (own rows only, via RLS). — exports: generateMetadata, AddressesPage

## app/[locale]/(account)/account/business/

- `page.tsx` 161L — /account/business — "Register as Business / Retailer". — exports: generateMetadata, BusinessPage

## app/[locale]/(account)/account/invoices/

- `page.tsx` 126L — /account/invoices — every proforma and GST tax invoice across the customer's orders, as PDF downloads. — exports: generateMetadata, InvoicesPage

## app/[locale]/(account)/account/notifications/

- `page.tsx` 91L — /account/notifications — how the customer wants to be contacted. — exports: generateMetadata, NotificationPreferencesPage

## app/[locale]/(account)/account/orders/[id]/

- `page.tsx` 385L — /account/orders/[id] — everything about one order: timeline, production, shipments, items, totals, payments, addresses, documents, and wh… — exports: generateMetadata, OrderDetailPage

## app/[locale]/(account)/account/orders/

- `page.tsx` 80L — /account/orders — retail and bulk orders, newest first, 10 per page. — exports: generateMetadata, OrdersPage

## app/[locale]/(account)/account/

- `page.tsx` 166L — /account — greeting, recent orders, open quotes, business-account status, quick links. — exports: generateMetadata, AccountOverviewPage

## app/[locale]/(account)/account/profile/

- `page.tsx` 87L — /account/profile — personal details, language (en / hi), WhatsApp + marketing consent, password, sign out. — exports: generateMetadata, ProfilePage

## app/[locale]/(account)/account/quotes/[id]/

- `page.tsx` 60L — /account/quotes/[id] — quotation, accept / negotiate / reject, samples and the original request. — exports: generateMetadata, QuotePage

## app/[locale]/(account)/account/quotes/

- `page.tsx` 115L — /account/quotes — the buyer's quote requests: number, date, status, amount, validity. — exports: generateMetadata, QuotesPage

## app/[locale]/(account)/account/samples/

- `page.tsx` 79L — /account/samples — paid samples requested from quotations: status, payment, approve / reject. — exports: generateMetadata, SamplesPage

## app/[locale]/(account)/

- `layout.tsx` 158L — Customer account shell. — exports: metadata, dynamic, AccountLayout

## app/[locale]/(admin)/admin/audit/

- `page.tsx` 278L — Suggestions only: any prefix can be typed. — exports: metadata, AuditLogPage

## app/[locale]/(admin)/admin/blog/[id]/

- `page.tsx` 34L — exports: metadata, EditBlogPostPage

## app/[locale]/(admin)/admin/blog/

- `_post.ts` 66L — ISO timestamp → "yyyy-MM-ddTHH:mm" in IST, the format <input type="datetime-local"> expects. — exports: toIstLocal, EMPTY_POST, toFormPost, blogFormContext
- `page.tsx` 141L — exports: metadata, BlogListPage

## app/[locale]/(admin)/admin/blog/new/

- `page.tsx` 17L — exports: metadata, NewBlogPostPage

## app/[locale]/(admin)/admin/categories/[id]/

- `page.tsx` 49L — exports: metadata, EditCategoryPage

## app/[locale]/(admin)/admin/categories/new/

- `page.tsx` 27L — exports: metadata, NewCategoryPage

## app/[locale]/(admin)/admin/categories/

- `page.tsx` 50L — exports: metadata, CategoriesPage

## app/[locale]/(admin)/admin/collections/[id]/

- `page.tsx` 21L — exports: metadata, EditCollectionPage

## app/[locale]/(admin)/admin/collections/new/

- `page.tsx` 19L — exports: metadata, NewCollectionPage

## app/[locale]/(admin)/admin/collections/

- `page.tsx` 113L — exports: metadata, CollectionsPage

## app/[locale]/(admin)/admin/coupons/[id]/

- `page.tsx` 93L — exports: metadata, EditCouponPage

## app/[locale]/(admin)/admin/coupons/new/

- `page.tsx` 19L — exports: metadata, NewCouponPage

## app/[locale]/(admin)/admin/coupons/

- `page.tsx` 186L — exports: metadata, CouponsPage

## app/[locale]/(admin)/admin/customers/

- `CreditFields.tsx` 43L — Credit limit + payment terms inputs, shared by the approval form and the credit editor. — exports: CreditFields
- `GstCheck.tsx` 83L — GSTIN review for approvals: what we can verify offline (format, checksum, state, PAN) plus a link to the GST portal, where staff confirm… — exports: GstCheck
- `page.tsx` 254L — Segments are saved filter combinations: one click instead of three selects. — exports: metadata, CustomersPage

## app/[locale]/(admin)/admin/customers/[id]/

- `page.tsx` 441L — exports: metadata, CustomerDetailPage

## app/[locale]/(admin)/admin/customers/b2b/

- `page.tsx` 233L — exports: metadata, B2bApprovalsPage

## app/[locale]/(admin)/admin/dispatch/

- `page.tsx` 477L — One-click manual tracking update (with an optional reason dialog for failures). — exports: metadata, DispatchPage

## app/[locale]/(admin)/admin/enquiries/[id]/

- `AssignSelect.tsx` 55L — Assign on change. — exports: AssignSelect
- `ReplyComposer.tsx` 150L — E-mail reply box with canned templates (English / Hindi). — exports: ReplyComposer
- `page.tsx` 342L — exports: metadata, EnquiryDetailPage

## app/[locale]/(admin)/admin/enquiries/

- `page.tsx` 242L — exports: metadata, EnquiriesPage

## app/[locale]/(admin)/admin/faqs/

- `page.tsx` 113L — exports: metadata, FaqsPage

## app/[locale]/(admin)/admin/insights/activity/

- `page.tsx` 19L — What the accountant did in Tally: every change, person, deletion, session and device (section H). — exports: metadata, ActivityPage

## app/[locale]/(admin)/admin/insights/flags/

- `page.tsx` 22L — The red-flags inbox with the owner's "Checked – OK" / "Needs action" reviews (section I). — exports: metadata, FlagsPage

## app/[locale]/(admin)/admin/insights/help/

- `page.tsx` 15L — Plain-language glossary, entry types and every rule the review flags use, with their thresholds. — exports: metadata, HelpPage

## app/[locale]/(admin)/admin/insights/

- `layout.tsx` 16L — Owner view of the Tally books (/admin/insights). — exports: metadata, dynamic, InsightsLayout
- `page.tsx` 26L — Insights home: the owner's questions, KPI strip, red flags, live feed, charts and targets on a customisable board. — exports: metadata, InsightsHomePage

## app/[locale]/(admin)/admin/insights/money/

- `page.tsx` 15L — Where money came from and went, each account's book, the cash forecast, bank, cheques, owner's drawings. — exports: metadata, InsightsMoneyPage

## app/[locale]/(admin)/admin/insights/profit/

- `page.tsx` 15L — Tally's Profit & Loss in plain steps, margins, month by month and where the money is spent. — exports: metadata, InsightsProfitPage

## app/[locale]/(admin)/admin/insights/purchases/

- `page.tsx` 15L — Purchases: bills to pay, supplier bills, suppliers, returns and orders (section D). — exports: metadata, PurchasesPage

## app/[locale]/(admin)/admin/insights/record/[id]/

- `page.tsx` 22L — Any bill, payment, party, item or employee: summary, items, payments, history, related, events, as printed. — exports: metadata, RecordPage

## app/[locale]/(admin)/admin/insights/sales/

- `page.tsx` 15L — Sales: bills, customers, late payers, products, months, returns, discounts and orders (section C). — exports: metadata, SalesPage

## app/[locale]/(admin)/admin/insights/sales/statement/[id]/

- `page.tsx` 28L — A printable, shareable account statement for one customer or supplier. — exports: metadata, StatementPage

## app/[locale]/(admin)/admin/insights/search/

- `page.tsx` 15L — One search over bills, parties, items, people, employees, changes and flags (?q=). — exports: metadata, SearchPage

## app/[locale]/(admin)/admin/insights/stock/

- `page.tsx` 15L — Stock on hand: value by group, items running low or below zero, every item with its last movement. — exports: metadata, InsightsStockPage

## app/[locale]/(admin)/admin/insights/taxes/

- `page.tsx` 15L — GST and TDS: what is due next, GST month by month with filing status, TDS deducted vs deposited. — exports: metadata, InsightsTaxesPage

## app/[locale]/(admin)/admin/inventory/

- `page.tsx` 124L — exports: metadata, InventoryPage

## app/[locale]/(admin)/admin/

- `layout.tsx` 89L — Admin shell. — exports: metadata, dynamic, AdminLayout
- `page.tsx` 398L — exports: metadata, AdminDashboardPage

## app/[locale]/(admin)/admin/media/

- `page.tsx` 34L — exports: metadata, MediaLibraryPage

## app/[locale]/(admin)/admin/messages/

- `page.tsx` 293L — exports: metadata, MessageLogPage

## app/[locale]/(admin)/admin/navigation/

- `page.tsx` 81L — exports: metadata, NavigationPage

## app/[locale]/(admin)/admin/orders/[id]/

- `page.tsx` 980L — exports: metadata, OrderDetailPage

## app/[locale]/(admin)/admin/orders/export/

- `route.ts` 113L — CSV of the orders matching the current list filters (same query as the table). — exports: dynamic, GET

## app/[locale]/(admin)/admin/orders/file/

- `route.ts` 83L — A stored file reference is either a bare path or `{ path, name, … }`. — exports: dynamic, GET

## app/[locale]/(admin)/admin/orders/

- `page.tsx` 225L — exports: metadata, OrdersPage

## app/[locale]/(admin)/admin/pages/[id]/

- `page.tsx` 72L — Server actions called from this route (autosave, publish, AI translation) run under this limit. — exports: metadata, maxDuration, PageEditorRoute

## app/[locale]/(admin)/admin/pages/

- `page.tsx` 153L — Admin → Pages: every page of the site (built-in + created here), per language. — exports: metadata, AdminPagesPage

## app/[locale]/(admin)/admin/payments/

- `page.tsx` 182L — Bank-transfer / UPI proofs submitted by buyers, oldest first, for fast verification against the bank statement. — exports: metadata, PaymentsQueuePage

## app/[locale]/(admin)/admin/production/

- `page.tsx` 97L — exports: metadata, ProductionPage

## app/[locale]/(admin)/admin/products/[id]/

- `page.tsx` 37L — exports: metadata, EditProductPage

## app/[locale]/(admin)/admin/products/import/

- `page.tsx` 23L — exports: metadata, ImportProductsPage

## app/[locale]/(admin)/admin/products/new/

- `page.tsx` 44L — exports: metadata, NewProductPage

## app/[locale]/(admin)/admin/products/

- `page.tsx` 186L — exports: metadata, ProductsPage

## app/[locale]/(admin)/admin/quotes/[id]/

- `page.tsx` 545L — Size × colour grid exactly as the buyer filled it in. — exports: metadata, QuoteDetailPage

## app/[locale]/(admin)/admin/quotes/

- `page.tsx` 202L — exports: metadata, QuotesPage

## app/[locale]/(admin)/admin/redirects/

- `page.tsx` 69L — exports: metadata, RedirectsPage

## app/[locale]/(admin)/admin/reports/

- `PrintButton.tsx` 15L — Opens the browser print dialog; the page ships a print stylesheet, so "Save as PDF" gives a clean report. — exports: PrintButton
- `page.tsx` 389L — Print view ("Save as PDF"): the admin shell lives in a layout this page does not own, so its sidebar / top bar are hidden here with print… — exports: metadata, ReportsPage

## app/[locale]/(admin)/admin/returns/[id]/

- `page.tsx` 213L — exports: metadata, ReturnDetailPage

## app/[locale]/(admin)/admin/returns/

- `page.tsx` 128L — exports: metadata, ReturnsPage

## app/[locale]/(admin)/admin/reviews/

- `page.tsx` 176L — exports: metadata, ReviewsPage

## app/[locale]/(admin)/admin/samples/[id]/

- `page.tsx` 380L — exports: metadata, SampleDetailPage

## app/[locale]/(admin)/admin/samples/

- `page.tsx` 130L — exports: metadata, SamplesPage

## app/[locale]/(admin)/admin/settings/

- `page.tsx` 39L — exports: metadata, SiteSettingsPage

## app/[locale]/(admin)/admin/settings/shipping/

- `page.tsx` 69L — exports: metadata, ShippingSettingsPage

## app/[locale]/(admin)/admin/settings/tax/

- `page.tsx` 189L — exports: metadata, TaxSettingsPage

## app/[locale]/(admin)/admin/size-charts/[id]/

- `page.tsx` 47L — exports: metadata, EditSizeChartPage

## app/[locale]/(admin)/admin/size-charts/new/

- `page.tsx` 19L — exports: metadata, NewSizeChartPage

## app/[locale]/(admin)/admin/size-charts/

- `page.tsx` 113L — exports: metadata, SizeChartsPage

## app/[locale]/(admin)/admin/team/

- `PermissionChecklist.tsx` 62L — Per-area permission checkboxes (`permissions[]`) for a staff member. — exports: PermissionChecklist
- `page.tsx` 254L — exports: metadata, TeamPage

## app/[locale]/(admin)/admin/testimonials/

- `page.tsx` 40L — exports: metadata, TestimonialsPage

## app/[locale]/(admin)/admin/translations/

- `page.tsx` 123L — exports: metadata, TranslationsPage

## app/[locale]/(auth)/forgot-password/

- `page.tsx` 31L — /forgot-password — e-mails a reset link (never says whether the address is registered). — exports: generateMetadata, ForgotPasswordPage

## app/[locale]/(auth)/

- `layout.tsx` 100L — Lean chrome for login / signup / OTP / password reset: logo, language switcher and a way back to the site. — exports: metadata, AuthLayout

## app/[locale]/(auth)/login/

- `page.tsx` 55L — /login — e-mail + password, phone OTP, Google. — exports: generateMetadata, LoginPage

## app/[locale]/(auth)/otp/

- `page.tsx` 37L — /otp — enter the 6-digit code sent by SMS (signs in, or creates the account on first use). — exports: generateMetadata, OtpPage

## app/[locale]/(auth)/reset-password/

- `page.tsx` 53L — /reset-password — reached from the recovery e-mail via /auth/callback or /auth/confirm, which sign the visitor in. — exports: dynamic, generateMetadata, ResetPasswordPage

## app/[locale]/(auth)/signup/

- `page.tsx` 40L — /signup — name, e-mail, password, optional phone. — exports: generateMetadata, SignupPage

## app/[locale]/(docs)/

- `layout.tsx` 40L — Tally user docs (/tally/doc): own shell, like nextjs.org/docs. — exports: DocsLayout

## app/[locale]/(docs)/tally/doc/[[...slug]]/

- `page.tsx` 241L — /tally/doc home: search, section cards, "Start here" /tally/doc/<section> the section's index.md, or a list of its pages /tally/doc/<s>/<… — exports: generateStaticParams, generateMetadata, TallyDocPage

## app/[locale]/(public)/[...slug]/

- `page.tsx` 49L — Catch-all for: 1. — exports: dynamicParams, generateStaticParams, generateMetadata, CatchAllRoute

## app/[locale]/(public)/blog/[slug]/

- `page.tsx` 215L — BLOG ARTICLE — statically generated for every published post (both locales) and revalidated by the `blog` cache tag when the admin publis… — exports: revalidate, dynamicParams, generateStaticParams, generateMetadata, BlogArticlePage

## app/[locale]/(public)/blog/

- `page.tsx` 128L — BLOG INDEX — statically rendered per locale. — exports: revalidate, generateMetadata, BlogIndexPage

## app/[locale]/(public)/cart/

- `page.tsx` 350L — /cart — per-visitor, never cached, never indexed. — exports: dynamic, generateMetadata, CartPage

## app/[locale]/(public)/checkout/

- `page.tsx` 160L — /checkout (retail cart) and /checkout?cart=bulk (approved B2B buyers only). — exports: dynamic, generateMetadata, CheckoutPage

## app/[locale]/(public)/checkout/pay/[orderId]/

- `page.tsx` 289L — /checkout/pay/[orderId] — pay for an existing order: retry a failed online payment, pay a B2B advance or balance, or pay by bank transfer… — exports: dynamic, generateMetadata, PayPage

## app/[locale]/(public)/

- `layout.tsx` 45L — exports: PublicLayout
- `page.tsx` 24L — exports: generateMetadata, HomePage

## app/[locale]/(public)/order/[orderNumber]/

- `page.tsx` 349L — /order/[orderNumber] — order confirmation ("thank you") page. — exports: dynamic, generateMetadata, OrderConfirmationPage

## app/[locale]/(public)/preview/[pageId]/

- `page.tsx` 111L — Draft preview: renders the page's DRAFT with the same server components as the live site, inside the public layout (header / footer), so… — exports: dynamic, metadata, DraftPreviewPage

## app/[locale]/(public)/products/[category]/[slug]/

- `page.tsx` 408L — Product page — statically generated per locale and revalidated by tag when the admin publishes (plus hourly as a safety net). — exports: revalidate, dynamicParams, generateStaticParams, generateMetadata, ProductPage

## app/[locale]/(public)/products/[category]/

- `page.tsx` 42L — /products/[category] — answer-first summary, filterable grid, spec / MOQ table and category FAQs. — exports: dynamicParams, generateStaticParams, generateMetadata, CategoryPage

## app/[locale]/(public)/products/

- `page.tsx` 25L — /products — the whole catalog. — exports: generateMetadata, ProductsPage

## app/[locale]/(public)/quote/[token]/

- `page.tsx` 87L — /quote/[token] — a guest's private link to their quote (quotes.access_token). — exports: dynamic, generateMetadata, GuestQuotePage

## app/[locale]/(public)/track/

- `TrackForm.tsx` 121L — Order number + phone → the order's timeline, rendered on the server and streamed back by the action. — exports: TrackForm
- `page.tsx` 98L — /track — public order tracking with order number + phone, no login. — exports: generateMetadata, TrackPage

## app/[locale]/(public)/unsubscribe/

- `page.tsx` 147L — a***@example.com — enough for the owner to recognise it, useless to anyone else who sees the page. — exports: generateMetadata, UnsubscribePage

## app/[locale]/(tally)/admin/tally/

- `ForgetCloudCopy.tsx` 44L — Rendered when a signed-in user does NOT get cloud mode (the Accounts permission was removed): delete this browser's cached copy of the cl… — exports: ForgetCloudCopy
- `layout.tsx` 11L — Full-screen Tally window: no site header/footer and no admin sidebar. — exports: TallyLayout
- `page.tsx` 64L — The Tally top bar colour (--t-hdr-bg in components/tally/styles/base.css). — exports: metadata, viewport, dynamic, TallyPage

## app/[locale]/dev/motion/

- `page.tsx` 467L — /dev/motion — a Storybook-style reference for every motion primitive. — exports: metadata, MotionDevPage

## app/[locale]/

- `error.tsx` 31L — exports: ErrorPage
- `layout.tsx` 91L — exports: generateStaticParams, generateMetadata, viewport, RootLayout
- `not-found.tsx` 23L — exports: NotFound

## app/api/admin/export/[report]/

- `route.ts` 62L — GET /api/admin/export/<sales|gst|payments|balances|products>?from=&to=&group=&sort=&limit= CSV download of an admin report. — exports: dynamic, GET

## app/api/admin/export/customers/

- `route.ts` 59L — GET /api/admin/export/customers?<the customer list filters> CSV of customers / B2B accounts (personal data: the export is audited). — exports: dynamic, GET

## app/api/admin/export/enquiries/

- `route.ts` 64L — GET /api/admin/export/enquiries?<the inbox filters> CSV of the enquiries inbox. — exports: dynamic, GET

## app/api/admin/print/

- `route.ts` 101L — Batch printing for the dispatch desk: one PDF with the tax invoice and / or packing slip of every selected order, in the order they were… — exports: dynamic, GET

## app/api/admin/products/export/

- `route.ts` 147L — GET /api/admin/products/export – products + variants as CSV, one row per variant (a product without variants gets one row with blank vari… — exports: dynamic, GET

## app/api/admin/products/import/

- `route.ts` 62L — POST /api/admin/products/import?mode=dry|apply (body: the CSV text) A route handler instead of a server action because CSV files can exce… — exports: dynamic, maxDuration, POST

## app/api/admin/products/template/

- `route.ts` 67L — GET /api/admin/products/template – the import header row plus two EXAMPLE rows (one product, two variants) that show the format. — exports: dynamic, GET

## app/api/cron/abandoned-carts/

- `route.ts` 56L — Abandoned-cart reminders (run hourly). — exports: runtime, dynamic, maxDuration, GET

## app/api/cron/daily-summary/

- `route.ts` 159L — Plain HTML table with inline styles: renders the same in Gmail, Outlook and on a phone. — exports: dynamic, GET

## app/api/cron/overdue-reminders/

- `route.ts` 86L — per run; the oldest debts go first and the rest are picked up by the next run — exports: dynamic, GET

## app/api/cron/reconcile-payments/

- `route.ts` 88L — Safety net behind the Razorpay webhook (run every 15–30 min): 1. — exports: runtime, dynamic, maxDuration, GET

## app/api/cron/run-all/

- `route.ts` 49L — GET /api/cron/run-all — the ONE cron registered in vercel.json (Vercel Hobby plan: one job, at most once a day). — exports: runtime, dynamic, maxDuration, GET

## app/api/documents/credit-note/[refundId]/

- `route.ts` 40L — GET /api/documents/credit-note/<refundId>[?t=<signed token>] — staff or the customer who owns the order. — exports: runtime, dynamic, GET

## app/api/documents/invoice/[orderId]/

- `route.ts` 50L — GET /api/documents/invoice/<orderId>?type=proforma|tax[&t=<signed token>][&issue=1] · proforma: its number is issued lazily the first tim… — exports: runtime, dynamic, GET

## app/api/documents/packing-slip/[orderId]/

- `route.ts` 25L — GET /api/documents/packing-slip/<orderId> — staff only (warehouse document, no prices). — exports: runtime, dynamic, GET

## app/api/documents/quote/[quoteId]/

- `route.ts` 42L — GET /api/documents/quote/<quoteId>[?t=<signed token>] · buyers get the quotation exactly as it was sent (stored in the private `documents… — exports: runtime, dynamic, GET

## app/api/me/

- `route.ts` 17L — Per-visitor header state for the static public pages (cart count, signed-in?). — exports: dynamic, GET

## app/api/og/

- `route.tsx` 174L — Dynamic Open Graph image (1200×630): /api/og?title=…&subtitle=…&kind=product|category|page The metadata builder points here whenever a pa… — exports: GET

## app/api/preview/exit/

- `route.ts` 16L — Leave draft preview: turn Draft Mode off, forget the preview token, go to the live page. — exports: dynamic, GET

## app/api/preview/publish-scheduled/

- `route.ts` 19L — Scheduled publishing. — exports: dynamic, GET

## app/api/preview/

- `route.ts` 49L — Shareable draft-preview link: /api/preview?token=<signed token> Verifies the HMAC-signed, expiring token (created by the editor's "Previe… — exports: dynamic, GET

## app/api/revalidate/

- `route.ts` 93L — On-demand revalidation for external tools and database webhooks. — exports: dynamic, POST

## app/api/search/

- `route.ts` 34L — Instant search suggestions for the catalog search box. — exports: dynamic, GET

## app/api/unsubscribe/

- `route.ts` 83L — Marketing unsubscribe endpoint. — exports: dynamic, GET, POST

## app/api/webhooks/razorpay/

- `route.ts` 164L — Razorpay webhook — THE source of truth for online payments. — exports: runtime, dynamic, maxDuration, POST

## app/api/webhooks/shipping/

- `route.ts` 69L — Courier tracking webhook (Shiprocket / Delhivery scan push). — exports: runtime, dynamic, maxDuration, POST

## app/auth/callback/

- `route.ts` 43L — GET /auth/callback?code=…&next=… Landing URL for Google sign-in and for the links in Supabase's default e-mails (confirm sign-up, reset p… — exports: dynamic, GET

## app/auth/confirm/

- `route.ts` 42L — GET /auth/confirm?token_hash=…&type=signup|recovery|email|…&next=… For e-mail templates that link straight to this site (recommended, wor… — exports: dynamic, GET

## app/auth/signout/

- `route.ts` 60L — POST /auth/signout (plain <form method="post">, works without JavaScript) Ends the session and goes home. — exports: dynamic, POST, GET

## app/feeds/google-merchant.xml/

- `route.ts` 22L — Google Merchant Center product feed → submit this URL as a "Scheduled fetch" (see docs/SEO-CHECKLIST.md). — exports: revalidate, GET

## app/image-sitemap.xml/

- `route.ts` 42L — Image sitemap (Google image extension): every product photo and category image, attached to the page it appears on. — exports: revalidate, GET

## app/llms-full.txt/

- `route.ts` 9L — /llms-full.txt – the complete version: every product with specs, MOQ and public prices, FAQs, all pages. — exports: revalidate, GET

## app/llms.txt/

- `route.ts` 9L — /llms.txt – concise, factual company + catalog summary for AI assistants (generated from live data). — exports: revalidate, GET

## app/

- `robots.ts` 62L — robots.txt · private / transactional areas are blocked for everyone (with and without /hi) · AI search crawlers are explicitly welcome on… — exports: robots
- `sitemap.ts` 179L — Dynamic sitemap: home, CMS pages, catalog, categories, products (with images), blog and the programmatic landing pages. — exports: revalidate, sitemap

## components/account/

- `AccountNav.tsx` 62L — Account navigation. — exports: AccountNav
- `AddressForm.tsx` 193L — Stored as English text (shared with checkout / admin); shown translated. — exports: AddressForm, AddressCardActions
- `BusinessForm.tsx` 165L — "Register as Business / Retailer". — exports: BusinessForm
- `OrderActions.tsx` 268L — Cancel before production / dispatch. — exports: CancelOrderForm, ReturnRequestForm, FeedbackForm
- `OrderList.tsx` 44L — Orders as tappable rows: number + date, channel, status, total and balance due. — exports: OrderList
- `ProfileForms.tsx` 130L — Name, phone, language and messaging consent. — exports: ProfileForm, ChangePasswordForm
- `ui.tsx` 114L — Page title row for account pages (the page's single <h1>). — exports: AccountPageHeader, Section, Pager

## components/admin/

- `AdminMobileNav.tsx` 35L — exports: AdminMobileNav
- `AdminNav.tsx` 77L — Sidebar navigation (already filtered by the user's permissions on the server). — exports: AdminNav
- `NotificationBell.tsx` 344L — Staff notification bell: unread badge, dropdown feed, toast + short chime on new enquiries / quotes / orders (Supabase Realtime on `notif… — exports: NotificationBell
- `RichTextEditor.tsx` 257L — Accept what the server-side sanitiser accepts: http(s), mailto, tel and site-relative links. — exports: RichTextEditor
- `nav-icons.tsx` 81L — exports: NAV_ICONS
- `ui.tsx` 273L — GET form: filters live in the URL, so lists are shareable and server-rendered. — exports: PageHeader, Panel, StatCard, ToneBadge, OrderStatusBadge, QuoteStatusBadge, FilterBar, Pagination, +1

## components/admin/catalog/

- `CategoryForm.tsx` 261L — exports: CategoryForm
- `CategoryTree.tsx` 189L — Category tree. — exports: CategoryTree
- `CollectionForm.tsx` 329L — exports: CollectionForm
- `CouponForm.tsx` 216L — Coupon create / edit. — exports: CouponForm
- `FaqEditor.tsx` 157L — FAQ rows for one product or category (faqs.scope + ref_id). — exports: FaqEditor, faqPayload
- `ImportWizard.tsx` 264L — Three steps: choose a CSV → dry run (nothing is written, row-level errors listed) → apply. — exports: ImportWizard
- `InventoryTable.tsx` 222L — Inline stock / price editing. — exports: InventoryTable
- `ProductEditor.tsx` 969L — site-wide default for who sees B2B tier prices (Site settings → Catalog) — exports: ProductEditor
- `ProductsTable.tsx` 196L — Products list with row selection and bulk publish / archive (server-validated). — exports: ProductsTable
- `SetupNotice.tsx` 12L — Shown instead of data when the service-role key is missing (demo / half-configured project). — exports: SetupNotice
- `SizeChartForm.tsx` 227L — Size chart grid: editable column headings and rows. — exports: SizeChartForm
- `SnippetPreview.tsx` 45L — Approximation of a Google result. — exports: SnippetPreview
- `Thumb.tsx` 34L — Small admin thumbnail. — exports: Thumb
- `TierEditor.tsx` 191L — Complete, numeric rows only (half-typed rows are ignored by the live checks). — exports: TierEditor
- `VariantMatrix.tsx` 621L — "classic-cotton-tee" → "CCT", "hoodie" → "HOOD". — exports: autoSkuPrefix, VariantMatrix
- `fields.tsx` 239L — Run a server action that takes the editor's JSON payload: pending state, toast, field errors from Zod, and a refresh so server-rendered d… — exports: useSave, TextField, TextAreaField, SelectField, ToggleField, CharCount, ErrorList

## components/admin/charts/

- `RankedBars.tsx` 105L — Ranked horizontal bars, largest first, one hue (the bars are one measure, so colour carries nothing extra). — exports: RankedBars
- `SalesChart.tsx` 118L — The rounded data-end belongs to whichever segment ends the stack: B2B gets it on days without D2C sales. — exports: SalesChart
- `theme.ts` 39L — Chart tokens. — exports: CHART, CHANNEL_LABELS, compactINR

## components/admin/content/

- `BlogForm.tsx` 308L — yyyy-MM-ddTHH:mm in IST (for <input type="datetime-local">) — exports: BlogForm
- `FaqManager.tsx` 269L — exports: FaqManager
- `NavigationEditor.tsx` 439L — How each menu is used on the site, so the editor's wording matches what people see. — exports: NavigationEditor
- `RedirectsManager.tsx` 274L — exports: RedirectsManager
- `SnippetPreview.tsx` 58L — Approximation of a Google result. — exports: SnippetPreview
- `SortableList.tsx` 116L — Drag-to-reorder list (pointer + keyboard: focus the grip, Space, arrow keys, Space). — exports: SortableList
- `TestimonialsManager.tsx` 486L — exports: TestimonialsTabs
- `TranslationsTable.tsx` 171L — Hindi shipped in the message files; null = not translated there — exports: TranslationsTable, OrphanOverrides
- `hooks.ts` 53L — Local copy of server data that can be changed optimistically (drag to reorder, toggles) and snaps back to the server's version whenever t… — exports: useSyncedState, useRun

## components/admin/dashboard/

- `ChannelSplit.tsx` 57L — B2B vs D2C: one whole split in two. — exports: ChannelSplit
- `PeriodSwitcher.tsx` 70L — Period filter for the dashboard. — exports: PeriodSwitcher

## components/admin/dispatch/

- `DispatchQueue.tsx` 397L — Editable starting point: a folded garment is roughly 2 cm thick in a 30 × 25 cm carton. — exports: DispatchQueue
- `ManualShipmentDialog.tsx` 177L — Shipment entered by hand for one order: a courier parcel (courier + AWB + tracking link) or a transport consignment for bulk orders (tran… — exports: ManualShipmentDialog

## components/admin/media/

- `MediaBrowser.tsx` 451L — Square thumbnail. — exports: MediaThumb, MediaBrowser
- `MediaDetail.tsx` 273L — Details of one library file: preview, alt text, focal point (click the image), folder, technical info, copy URL, delete. — exports: MediaDetail
- `MediaLibrary.tsx` 53L — Admin → Media library: grid + upload on the left, sticky detail panel on the right. — exports: MediaLibrary
- `MediaPicker.tsx` 352L — CONTRACT (implemented by the admin content module; used by the product editor and the page builder). — exports: MediaPicker, MediaUrlPicker, MediaGalleryPicker
- `upload.ts` 75L — 0–100 while bytes are being sent; null while the server is processing — exports: uploadFile

## components/admin/orders/

- `DialogForm.tsx` 84L — Button → dialog → server-action form. — exports: DialogForm, IdempotencyKey
- `InternalNotes.tsx` 49L — Staff-only notes (table `internal_notes`, never visible to the customer). — exports: InternalNotes
- `fields.tsx` 200L — Indian delivery address fields (names match the Zod schemas in the admin actions). — exports: TextField, TextareaField, SelectField, CheckField, AddressFields

## components/admin/production/

- `Kanban.tsx` 250L — Generic kanban board used by the quote pipeline and the production board. — exports: Kanban
- `ProductionBoard.tsx` 203L — Production kanban (stage columns) + the card detail drawer. — exports: ProductionBoard

## components/admin/quotes/

- `QuotationEditor.tsx` 634L — Quotation editor: price from tiers → adjust lines / charges / terms → save → preview the PDF → send. — exports: QuotationEditor
- `QuoteBoard.tsx` 86L — RFQ pipeline: new → in review → quoted → negotiating → accepted / rejected → converted. — exports: QuoteBoard

## components/admin/settings/

- `RowsEditor.tsx` 133L — Tailwind grid column span on desktop (the row is a 12-column grid) — exports: RowsEditor
- `SettingsSection.tsx` 385L — One input of a settings section. — exports: getPath, setPath, SettingsSection
- `ShippingSettings.tsx` 765L — exports: ShippingRulesSection, ShippingZones, PincodeRules, ShippingCalculator
- `SiteSettingsForms.tsx` 594L — exports: SiteSettingsForms
- `TaxSettingsForm.tsx` 164L — exports: TaxSettingsForm

## components/analytics/

- `Analytics.tsx` 40L — Consent-aware analytics, mounted once in the public layout. — exports: Analytics
- `AnalyticsClient.tsx` 111L — Analytics bootstrap — the only analytics code in the initial bundle (≈1 KB). — exports: AnalyticsClient
- `ConsentBanner.tsx` 65L — Consent banner. — exports: ConsentBanner
- `CookieSettingsButton.tsx` 19L — "Cookie settings" control that re-opens the consent banner (e.g. — exports: CookieSettingsButton
- `consent.ts` 59L — Cookie-consent state (client only, a few hundred bytes). — exports: GA_ID, PIXEL_ID, ANALYTICS_CONFIGURED, CONSENT_KEY, CONSENT_OPEN_EVENT, CONSENT_CHANGE_EVENT, readConsent, writeConsent, +2
- `runtime.ts` 110L — Analytics runtime — a separate chunk that is only downloaded after the page is idle AND (the visitor has already consented OR has just an… — exports: startAnalytics, stopAnalytics, pageView
- `track.ts` 222L — Analytics helpers for the rest of the app (client components only). — exports: initQueues, trackEvent, trackPixel, trackPageView, trackViewItem, trackAddToCart, trackRemoveFromCart, trackViewCart, +8

## components/auth/

- `AuthParts.tsx` 45L — Page heading used by every auth screen (one <h1> per page). — exports: AuthHeading, DemoNotice, AuthSwitch, withNext
- `GoogleButton.tsx` 66L — "Continue with Google": the server action returns Google's consent URL, then we leave the page. — exports: GoogleButton
- `LoginForm.tsx` 133L — Sign-in: "Email" (password) and "Phone OTP" tabs + Google. — exports: LoginForm
- `OtpForm.tsx` 122L — Phone OTP, step 2. — exports: OtpForm
- `PasswordForms.tsx` 96L — Ask for a reset link. — exports: ForgotPasswordForm, ResetPasswordForm
- `SignupForm.tsx` 123L — Create an account with e-mail + password. — exports: SignupForm
- `Turnstile.tsx` 77L — The Turnstile script's global, read through a local type. — exports: Turnstile
- `fields.tsx` 181L — Labelled inputs for <ActionForm>: the server's translated field error is shown under the control and wired with aria-invalid / aria-descr… — exports: TextField, PasswordField, PhoneField, SelectField, TextareaField, CheckboxField
- `otp-storage.ts` 23L — The phone number travels from the login form to /otp in sessionStorage, not in the URL (keeps it out of browser history, referrers and se… — exports: OTP_PHONE_KEY, rememberOtpPhone, readOtpPhone

## components/b2b/

- `AddressFields.tsx` 204L — Address inputs for <ActionForm> (accept quotation, sample request). — exports: AddressFields
- `QuoteActions.tsx` 244L — How the server finds the quote: the owner's quote id (account) or the guest's private token. — exports: RefFields, AcceptQuoteDialog, RejectQuoteDialog, QuoteMessageForm
- `QuoteDetail.tsx` 625L — Size-colour quantities of one requested product as a small table. — exports: QuoteDetail
- `SampleCard.tsx` 161L — One sample: status, charges, how to pay (bank / UPI details from Site settings + UTR form) and approve / reject once it has been dispatched. — exports: SampleCard
- `SampleForms.tsx` 213L — "Request a sample" on a quotation: product, colour / size, pieces and where to send it. — exports: SampleRequestDialog, SamplePaymentForm, SampleResponseForm
- `TurnstileBox.tsx` 97L — Cloudflare Turnstile for forms that submit through a callback instead of <ActionForm> (the RFQ wizard). — exports: TurnstileBox
- `status.ts` 35L — Status to show: an open quotation past its validity date reads as expired even before the row is updated. — exports: QUOTE_STATUS_VARIANT, SAMPLE_STATUS_VARIANT, effectiveQuoteStatus

## components/blocks/

- `BlockErrorBoundary.tsx` 34L — One boundary per block: a block that throws while rendering (bad data, a bug in one component) is dropped and the rest of the page still… — exports: BlockErrorBoundary
- `BlockRenderer.tsx` 137L — Renders a page's blocks on the server. — exports: PageBlocks
- `registry.server.tsx` 49L — type → server render component. — exports: BLOCK_COMPONENTS
- `types.ts` 24L — first block on the page → contains the LCP element: priority images, no entry animation

## components/blocks/announcement-bar/

- `AnnouncementBar.tsx` 42L — Fixed colour pairs (not the section tokens) so the strip reads the same on any background. — exports: AnnouncementBar
- `schema.ts` 39L — ink / brand / soft are promotional; `notice` is the amber strip used for draft / legal notices — exports: announcementBarSchema, definition

## components/blocks/blog-list/

- `BlogList.tsx` 50L — exports: BlogList
- `PostCard.tsx` 61L — Article teaser used by the blog-list block and the /blog index. — exports: PostCard
- `schema.ts` 37L — exports: blogListSchema, definition

## components/blocks/category-grid/

- `CategoryGrid.tsx` 71L — exports: CategoryGrid
- `schema.ts` 40L — exports: categoryGridSchema, definition

## components/blocks/contact-form/

- `ContactDetails.tsx` 123L — One-line postal address from Site settings. — exports: fullAddress, mapsSearchUrl, ContactDetails
- `ContactForm.tsx` 68L — CONTACT / ENQUIRY FORM — heading and contact details are server HTML; only the form itself is a client island (it needs submit state). — exports: ContactForm
- `EnquiryForm.tsx` 332L — Other scripts (e.g. — exports: EnquiryForm
- `EnquiryFormLazy.tsx` 7L — Own chunk: only pages that contain an enquiry form download it (still server-rendered there). — exports: EnquiryFormLazy
- `Turnstile.tsx` 80L — Read through a local cast (not a global `Window` augmentation) so this file stands alone. — exports: Turnstile
- `schema.ts` 69L — stored on the enquiry so the inbox can filter: general | bulk | custom | complaint | dealership | catalog — exports: contactFormSchema, definition

## components/blocks/cta-banner/

- `CtaBanner.tsx` 73L — exports: CtaBanner
- `schema.ts` 45L — exports: ctaBannerSchema, definition

## components/blocks/custom-html/

- `CustomHtml.tsx` 24L — CUSTOM HTML (admin-only in the editor). — exports: CustomHtml
- `schema.ts` 31L — keep the markup inside the page container (off = full width) — exports: customHtmlSchema, definition

## components/blocks/extra/certifications/

- `Certifications.tsx` 75L — CERTIFICATIONS — the only source is `settings.legal.certifications` (Admin → Settings → Legal). — exports: Certifications
- `schema.ts` 33L — exports: certificationsSchema, definition

## components/blocks/extra/

- `components.server.tsx` 27L — Render components for the block types defined in ./definitions.ts — exports: EXTRA_BLOCK_COMPONENTS
- `definitions.ts` 30L — Additional block definitions (gallery, video, tabs, blog list, map, certifications, announcement bar, custom HTML, spacer, saved section). — exports: EXTRA_BLOCK_DEFINITIONS

## components/blocks/faq/

- `Faq.tsx` 53L — FAQ — native <details>/<summary>: accessible, keyboard friendly, zero JavaScript, and the answers are in the HTML for crawlers and AI ass… — exports: Faq
- `schema.ts` 90L — scope in the FAQ library (Admin → Content → FAQs): global, home, bulk-order, how-to-order, shipping … — exports: faqSchema, definition

## components/blocks/feature-grid/

- `FeatureGrid.tsx` 76L — exports: FeatureGrid
- `schema.ts` 86L — exports: featureGridSchema, definition

## components/blocks/gallery/

- `Gallery.tsx` 172L — GALLERY / FACTORY TOUR — one responsive tree (no separate Mobile component). — exports: Gallery
- `schema.ts` 82L — tap / click an image to see it large (zero JavaScript – native popover) — exports: gallerySchema, definition

## components/blocks/hero/

- `Hero.tsx` 116L — HERO — one responsive tree (not separate Desktop/Mobile trees). — exports: Hero
- `HeroVideo.tsx` 38L — Desktop-only background video. — exports: HeroVideo
- `schema.ts` 96L — short, muted, looping MP4/WebM – desktop only; the image is the poster and the LCP element — exports: heroSchema, definition

## components/blocks/image-text/

- `ImageText.tsx` 67L — exports: ImageText
- `schema.ts` 76L — exports: imageTextSchema, definition

## components/blocks/logo-marquee/

- `LogoMarquee.tsx` 61L — exports: LogoMarquee
- `schema.ts` 50L — exports: logoMarqueeSchema, definition

## components/blocks/map/

- `Map.tsx` 108L — Accepts either the embed URL or the whole <iframe …> snippet Google gives you, and returns a URL only when it really is a Google Maps emb… — exports: googleMapsEmbedSrc, MapBlock
- `MapEmbed.tsx` 75L — Google Maps facade. — exports: MapEmbed
- `schema.ts` 35L — phone, WhatsApp, e-mail, address and hours beside the map (off = address + hours only come from the map column) — exports: mapSchema, definition

## components/blocks/pricing-table/

- `PricingTable.tsx` 93L — exports: PricingTable
- `schema.ts` 77L — exports: pricingTableSchema, definition

## components/blocks/process-timeline/

- `ProcessTimeline.tsx` 92L — PROCESS TIMELINE — one tree, two behaviours. — exports: ProcessTimeline
- `schema.ts` 74L — exports: processTimelineSchema, definition

## components/blocks/product-grid/

- `ProductGrid.tsx` 85L — PRODUCT CAROUSEL — default markup is a CSS scroll-snap rail (swipe on phones, zero JS). — exports: ProductGrid, ProductCarousel
- `schema.ts` 88L — exports: productGridSchema, definition, carouselDefinition

## components/blocks/quote-form/

- `QuoteForm.tsx` 90L — QUOTE FORM (RFQ) — heading and "what you get" list are server HTML; the multi-step form is one client island. — exports: QuoteForm
- `QuoteWizard.tsx` 1332L — Multi-step request-for-quotation form (client island of the `quote-form` block). — exports: QuoteWizard
- `QuoteWizardLazy.tsx` 66L — The multi-step RFQ wizard is the largest client component on the public site (≈30 kB gzip with its validation). — exports: QuoteWizardLazy
- `schema.ts` 32L — exports: quoteFormSchema, definition

## components/blocks/rich-text/

- `RichText.tsx` 50L — exports: RichText, Heading
- `schema.ts` 72L — "Last updated" line – good for policies and for AI-search freshness signals — exports: richTextSchema, definition, headingSchema, headingDefinition

## components/blocks/saved-section/

- `SavedSection.tsx` 90L — SAVED SECTION — renders a block stored in `blocks_library` through the normal registry, with the same Zod validation as any other block. — exports: SavedSection
- `schema.ts` 32L — id of a row in `blocks_library` — exports: savedSectionSchema, SAVED_SECTION_TYPE, definition

## components/blocks/shared/

- `SiteImage.tsx` 64L — next/image wrapper used by every block. — exports: SiteImage
- `icons.tsx` 132L — exports: BlockIcon, WhatsAppIcon, InstagramIcon, FacebookIcon, LinkedinIcon, YoutubeIcon
- `parts.tsx` 169L — True for absolute / protocol links that must not go through the locale-aware <Link>. — exports: isExternalHref, SmartLink, ButtonLink, TextLink, SectionHeading, BlockMotion, motionOff

## components/blocks/spacer/

- `Spacer.tsx` 24L — Fluid heights: a spacer should shrink on phones just like the section spacing does. — exports: Spacer
- `schema.ts` 44L — exports: spacerSchema, definition

## components/blocks/stats/

- `Stats.tsx` 97L — Illustrative numbers shown ONLY while the site still has placeholder settings, clearly labelled. — exports: Stats
- `schema.ts` 61L — exports: statsSchema, definition

## components/blocks/steps/

- `Steps.tsx` 70L — exports: Steps
- `schema.ts` 75L — emit HowTo structured data (use on "how to place a bulk order") — exports: stepsSchema, definition

## components/blocks/tabs/

- `Tabs.tsx` 166L — Per-tab class sets, written out in full because Tailwind only generates classes it can read as literals. — exports: Tabs
- `schema.ts` 93L — The zero-JS implementation needs one static CSS class set per tab (see Tabs.tsx). — exports: MAX_TABS, tabsSchema, definition

## components/blocks/testimonials/

- `Testimonials.tsx` 56L — exports: Testimonials
- `schema.ts` 32L — exports: testimonialsSchema, definition

## components/blocks/video/

- `Video.tsx` 177L — Optimised (AVIF/WebP, 1280px) poster URL for the <video poster> attribute, which cannot take a srcset. — exports: Video
- `VideoFacade.tsx` 91L — Click-to-load player. — exports: VideoFacade
- `schema.ts` 92L — MP4 / WebM file URL (media library) or a YouTube link / video id — exports: videoSchema, definition
- `youtube.ts` 30L — Extract the 11-character video id from any common YouTube URL (or a bare id). — exports: youtubeId, youtubeEmbedUrl, youtubeWatchUrl, youtubeThumbUrl

## components/catalog/

- `CatalogView.tsx` 599L — Facts the answer-first summary and the spec table are generated from (all real catalog data). — exports: catalogMetadata, CatalogView
- `FaqList.tsx` 37L — Q&A list — native <details>, zero JavaScript, answers are in the HTML for crawlers and AI assistants. — exports: FaqList
- `FilterForm.tsx` 243L — Checkbox / radio rendered as a pill; the real input stays in the DOM (sr-only) for forms + a11y. — exports: FilterForm
- `ProductCard.tsx` 98L — Product card used by the catalog grid, product blocks and "related products". — exports: ProductCard
- `SearchBox.tsx` 235L — contains the literal token {q} — exports: SearchBox
- `actions.ts` 70L — Per-visitor data for the (static, cached) product page. — exports: getWholesaleAccessAction, getRecentlyViewedAction
- `filters.ts` 198L — Catalog filters live in the URL (GET form + plain links), so every filtered view is server-rendered, shareable, works without JavaScript… — exports: SORTS, PAGE_SIZE, parseCatalogQuery, toProductFilters, activeFacetCount, catalogHref, CLEAN_QUERY, filterChips

## components/catalog/cart/

- `CartLines.tsx` 254L — null → no visible price (bulk line that needs a quote) — exports: CartLines
- `CouponForm.tsx` 111L — Apply / remove a coupon. — exports: CouponForm

## components/catalog/product/

- `BulkPanel.tsx` 563L — "Buy in bulk": MOQ, tier prices (as far as this visitor may see them), a size × colour quantity matrix with live totals, customization an… — exports: BulkPanel
- `BuyPanel.tsx` 153L — The buy box: a clear toggle between "Buy for myself (retail)" and "Buy in bulk (B2B)", showing only the channels the product enables. — exports: BuyPanel
- `PincodeCheck.tsx` 126L — PIN code delivery check: estimated delivery window, shipping charge and COD availability. — exports: PincodeCheck
- `ProductGallery.tsx` 88L — Product gallery — ONE set of images, two behaviours, decided by CSS: · Phones / tablets: a CSS scroll-snap rail you swipe (the next photo… — exports: ProductGallery
- `RecentlyViewed.tsx` 101L — "Recently viewed" — a convenience, not primary content: the ids live in the visitor's localStorage and the cards are fetched after the pa… — exports: RecentlyViewed
- `RetailPanel.tsx` 287L — "Buy for myself": colour + size → one variant, its price / stock, quantity, add to cart / buy now. — exports: RetailPanel
- `ReviewForm.tsx` 141L — "Write a review" island. — exports: ReviewForm
- `Reviews.tsx` 115L — Reviews: only approved reviews from verified buyers are listed (server-rendered), and nothing is shown as a rating when there are none —… — exports: Stars, Reviews
- `SizeChartDialog.tsx` 62L — Size chart in a native <dialog>: focus trapping, Escape and the backdrop come from the browser, and the chart itself (`children`, rendere… — exports: SizeChartDialog
- `types.ts` 39L — The slice of ProductDetailView the buy panel needs (keeps the client payload small). — exports: BUY_BAR_SLOT_ID, uniqueColors, uniqueSizes

## components/checkout/

- `BankTransferForm.tsx` 157L — Copy an account number / IFSC / UPI ID without retyping it into the banking app. — exports: CopyButton, BankTransferForm
- `CheckoutForm.tsx` 1019L — which online / manual methods are configured (COD comes from the live summary) — exports: CheckoutForm
- `CodConfirm.tsx` 85L — Cash-on-delivery confirmation: the 6-digit code we sent proves the phone / e-mail is real. — exports: CodConfirm
- `OrderDetails.tsx` 82L — Timeline, shipments, production progress, items and totals of one order, built from the shared order components. — exports: OrderDetails
- `PayOnline.tsx` 79L — "Pay online" on the pay page: asks the server for a fresh Razorpay order for the amount due now (the server decides the amount), then ope… — exports: PayOnline
- `PaymentWatcher.tsx` 54L — Shown on the confirmation page while an online payment has not been matched yet ("money deducted but order pending"). — exports: PaymentWatcher
- `PurchaseTracker.tsx` 34L — Fires the GA4 / Meta "purchase" event once per order per browser (consent-aware: the analytics helpers are no-ops until the visitor accep… — exports: PurchaseTracker
- `SummaryParts.tsx` 216L — Customer-facing totals: what the items cost, what is added / taken off, what is payable. — exports: SummaryItems, SummaryTotals, TaxBreakup, ShippingMethod
- `Turnstile.tsx` 63L — Cloudflare Turnstile widget (only rendered when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set). — exports: Turnstile
- `useRazorpay.ts` 162L — Razorpay Standard Checkout, loaded on demand (nothing from Razorpay is on the page until the customer presses Pay). — exports: useRazorpay

## components/cms/

- `CmsPage.tsx` 57L — Renders a block-based CMS page with its structured data. — exports: CmsPage, cmsPageMetadata

## components/forms/

- `ActionForm.tsx` 194L — <ActionForm action={serverAction}> … <SubmitButton>Save</SubmitButton></ActionForm> Runs a Server Action that returns `ActionResult`, sho… — exports: useActionFormState, ActionForm, SubmitButton, FieldError, FormError, ActionButton, BotFields

## components/insights/charts/

- `AgeingBars.tsx` 136L — AgeingBars — how late the money is: one stacked bar per party (and a total bar), split 0–30 / 31–60 / 61–90 / 90+ days in one ramp of the… — exports: AGEING_LABELS, AgeingBars
- `BarsPlot.tsx` 225L — The part of recharts' tooltip props the custom tooltip reads (any value / name types). — exports: BarsPlot
- `ChartFrame.tsx` 241L — LazyChart — Suspense boundary with a skeleton the size of the plot (charts load after the page). — exports: LazyChart, ChartFrame
- `Heatmap.tsx` 134L — Default rows: weeks start on Monday. — exports: HEAT_ROWS_MON, HEAT_ROWS_SUN, Heatmap
- `RankedBars.tsx` 101L — RankedBars — "top 10" as horizontal bars, largest first, one hue (one measure). — exports: RankedBars
- `Sparkline.tsx` 65L — Sparkline — a tiny trend line (pure SVG, no library) for KPI tiles: the line in a quiet grey, the latest point in the accent. — exports: Sparkline
- `TrendChart.tsx` 134L — TrendChart — values over time as lines (or soft areas): hover for exact ₹ of every series, click a point to open its list, legend toggles… — exports: TrendChart, BarsChart
- `TrendPlot.tsx` 229L — The part of recharts' tooltip props the custom tooltip reads (any value / name types). — exports: TrendPlot
- `index.ts` 12L — Insights charts. — exports: TrendChart, BarsChart, RankedBars, AgeingBars, AGEING_LABELS, Heatmap, HEAT_ROWS_MON, HEAT_ROWS_SUN, +3
- `types.ts` 67L — Data contracts of the insights charts (plain JSON: built on the server, drawn in the browser).

## components/insights/ui/

- `Card.tsx` 58L — Card — the white panel every insights block sits in. — exports: Card
- `DataList.tsx` 458L — Rendered cell. — exports: DataList
- `DiffView.tsx` 181L — A changed field; a missing / null / empty value shows as "—". — exports: DiffView
- `FlagItem.tsx` 349L — Why it matters (one or two sentences). — exports: FlagReviewForm, FlagItem, FlagList
- `InfoTip.tsx` 92L — InfoTip — the ⓘ "What does this mean?" tip: one simple sentence on hover, focus or tap. — exports: InfoTip
- `Money.tsx` 72L — Money — ₹ in Indian style. — exports: Money
- `RecordDetail.tsx` 119L — The universal record tabs, in this order. — exports: RECORD_TABS, RECORD_TAB_LABELS, RecordDetail
- `Shell.tsx` 134L — Shell — the frame of every insights page: the side rail of the owner's questions (≥1280px; a "Sections" menu below that), a sticky toolba… — exports: Shell
- `Timeline.tsx` 163L — History op or event name (create, alter, delete, cancel, print, export …). — exports: Timeline
- `When.tsx` 43L — When — a date ("3 Dec 2026 (Thu)") or a timestamp ("3 Dec 2026 (Thu), 6:42 pm"), India time, with the relative time ("2 hours ago", "yest… — exports: When
- `WidgetBoard.tsx` 267L — Columns it spans on wide screens: 1, 2 or 3 (full width). — exports: WidgetBoard
- `chart-mode.tsx` 19L — Light / dark chart mode for the Insights charts. — exports: ChartModeContext, useChartPalette
- `chart-theme.ts` 163L — Chart theme for /admin/insights — the ONE place chart colours, number formats and axis rules live. — exports: PALETTES, SERIES_COLORS, seriesColor, CHART, tickINR, formatTick, niceScale, formatValue, +1
- `chips.tsx` 228L — SeverityChip — Critical / Warning / Info with its icon (never colour alone). — exports: SeverityChip, actionOf, ActionChip, Avatar
- `cx.ts` 5L — Join class names (Tailwind-merge aware). — exports: cx
- `export-registry.ts` 25L — Lists on the page register here (DataList with `exportName`), so the header's Export menu can write every list on the page to one Excel f… — exports: registerExport, exportTables, hasExports
- `feedback.tsx` 114L — EmptyState — says WHY a list is empty and WHAT to do. — exports: EmptyState, Skeleton, SkeletonCard, SkeletonRows, Notice
- `icons.tsx` 47L — Icons of the insights sections (lib/insights/pages.ts → InsightsIcon). — exports: INSIGHTS_ICONS, SectionIcon
- `index.ts` 65L — Insights design system — one import for every page view: import { Shell, Card, StatTile, DataList, TrendChart } from '@/components/insigh… — exports: cx, useNavigate, registerExport, exportTables, hasExports, INSIGHTS_ICONS, SectionIcon, Card, +39
- `nav.tsx` 230L — Breadcrumbs — "Insights › Sales and bills › Sales bill 45". — exports: Breadcrumbs, Tabs, FilterChips
- `navigate.ts` 22L — Go to an insights URL: Next router in the app, a full page load in the harness. — exports: useNavigate
- `tiles.tsx` 294L — StatTile — a question tile on the Insights home: the owner's question, ONE big answer, one sentence and "See details →". — exports: StatTile, KpiTile, ProgressBar, Sentence
- `toolbar.tsx` 509L — Popover — a button that opens a panel under it; closes on outside click and Escape. — exports: Popover, SearchBar, CompanyPicker, PeriodPicker, NavEntry, SectionsMenu, ExportMenu, PrintButton, +1

## components/insights/views/

- `ActivityView.tsx` 158L — Activity & audit (section H): who did what in Tally, when, and what changed — timeline with inline before→after, people, recycle bin, oth… — exports: ActivityView
- `FlagsView.tsx` 266L — The server action (or the harness stand-in) that stores a review in `insights_flag_reviews`. — exports: FlagsView
- `GlanceWidget.tsx` 134L — "Accounts at a glance" — the owner's four numbers and the serious problems in the books, shown on the admin dashboard (/admin) for staff… — exports: GlanceWidget, GlanceSkeleton
- `HelpView.tsx` 186L — Help (/admin/insights/help): "What do these words mean?" — accounting words in one line each, every type of entry, every red-flag rule wi… — exports: HelpView
- `HomeView.tsx` 159L — /admin/insights — the owner's home: serious red flags pinned on top, then a customisable dashboard (WidgetBoard) of the KPI strip, the te… — exports: HomeView
- `MoneyView.tsx` 756L — /admin/insights/money — "How much money do I have?": cash and bank now, money in and out by kind and party, the cash / bank book in sente… — exports: MoneyView
- `ProfitView.tsx` 274L — /admin/insights/profit — "Am I making a profit?": the Profit & Loss in plain steps (what you sold, what it cost, what you spent, what is… — exports: ProfitView
- `PurchasesView.tsx` 202L — Purchases and bills to pay (/admin/insights/purchases): "Whom do I have to pay?" — supplier bills still to pay (overdue, this week, later… — exports: PurchasesView
- `RecordView.tsx` 192L — RecordView — the universal record page (/admin/insights/record/<id>): any bill, payment, party, item or employee in one layout. — exports: RecordView
- `SalesView.tsx` 927L — Sales and bills (/admin/insights/sales): every sales bill with who has paid, customers and late payers, products, categories, months, sta… — exports: SalesView, partyColumns, orderColumns
- `SearchView.tsx` 224L — Find anything (/admin/insights/search?q=): a bill number, party, amount, item, note or change. — exports: SearchView
- `StatementView.tsx` 247L — Customer / supplier statement in plain words (/admin/insights/sales/statement/<id>): opening balance, every bill and payment with the run… — exports: StatementView
- `StockView.tsx` 188L — /admin/insights/stock — "What stock do I have, and what is running out?": stock value by group, items below their reorder level or below… — exports: StockView
- `TaxesView.tsx` 437L — /admin/insights/taxes — "What tax do I owe, and when?": what is due next, GST month by month (collected, claimable, payable, filed or not… — exports: TaxesView
- `Unavailable.tsx` 15L — Shown instead of a page when the books cannot be loaded (no cloud company yet, database down…). — exports: Unavailable

## components/insights/views/activity/

- `panels.tsx` 848L — weekday 0 = Sunday (builder) → the kit's 0 = Monday rows. — exports: PeoplePanel, DeletedPanel, SessionsPanel, DatesPanel, ClosedPanel, MastersPanel, NumberingPanel, SecurityPanel, +2
- `shared.tsx` 236L — DiffVM (nulls) → the kit's DiffData (optional strings). — exports: toDiffData, changeItem, eventItem, PagedTimeline, Figures, Sentences, TextFilter, ChipRow

## components/insights/views/b/

- `parts.tsx` 276L — Pieces shared by the sales, purchases, record, search and help views (VIEWS-B): figure tiles, tab and chip bars from view-model parts, th… — exports: BADGE_TONE, StatusPill, Figures, SentenceList, TabsBar, ChipsBar, diffData, PersonLine, +2

## components/insights/views/home/

- `charts.tsx` 182L — Draws a builder ChartVM (lib/insights/analytics/trends) with the kit charts: lines / areas → TrendChart, columns → BarsChart, ranked bars… — exports: formatOf, toKit, ChartCard
- `common.tsx` 185L — Small pieces shared by the money / profit / taxes / stock views: figures row, tabs, chips, links. — exports: linkCls, A, Figures, PageTabs, Chips, Truncated, Sentences, Pill
- `widgets.tsx` 788L — The widgets of the insights dashboard (components/insights/views/HomeView.tsx). — exports: KpiStrip, QuestionTiles, PinnedFlags, FlagsCard, SentencesCard, PeriodsCard, MarginsCard, RunwayCard, +7

## components/insights/views/record/

- `PrintInvoice.tsx` 301L — PrintInvoice — a bill laid out the way it is printed (tax invoice): company, party, consignee, items with HSN, the CGST / SGST / IGST spl… — exports: PrintInvoice
- `tabs.tsx` 553L — The record detail's tab bodies (VIEWS-B): items, payments, history (versions + snapshot), related, events. — exports: itemColumns, ItemsTab, PaymentsTab, HistoryTab, RelatedTab, EventsTab

## components/layout/

- `Footer.tsx` 195L — Footer with consistent NAP (name, address, phone), GSTIN, hours and every key link. — exports: Footer
- `Header.tsx` 225L — Site header — a Server Component. — exports: Header
- `HeaderActions.tsx` 76L — Per-visitor header state (cart count, account link). — exports: HeaderActions
- `LanguageSwitcher.tsx` 61L — English | हिन्दी — keeps the visitor on the equivalent page. — exports: LanguageSwitcher
- `Logo.tsx` 58L — Emblem badge + wordmark (or the uploaded logo) linking home. — exports: Logo
- `MobileMenu.tsx` 64L — Mobile drawer built on the native <dialog> element: focus trapping, Escape and the backdrop come from the browser, so this island is a fe… — exports: MobileMenu
- `SiteChrome.tsx` 91L — Sticky bottom action bar on phones: Call · WhatsApp · Get Quote (server-rendered links, no JS). — exports: MobileActionBar, WhatsAppFloat, AnnouncementBar, DemoRibbon
- `nav-defaults.ts` 66L — Built-in menus, used until the admin customises them in Admin → Content → Navigation. — exports: defaultHeaderNav, defaultFooterNav

## components/motion/

- `DesktopOnly.tsx` 53L — desktopOnly(() => import('./Heavy')) Returns a component that downloads and renders `Heavy` ONLY when the device qualifies for desktop mo… — exports: desktopOnly, DesktopOnly
- `HeroFabric.tsx` 10L — Lazy, desktop-only 3D fabric for the hero. — exports: HeroFabric
- `MotionRuntime.tsx` 55L — Mounted once in the public layout. — exports: MotionRuntime
- `engine.ts` 462L — Desktop motion engine. — exports: startEngine
- `index.ts` 15L — exports: CountUp, HorizontalScroll, ImageMask, Magnetic, Marquee, Parallax, PinnedStory, Reveal, +3
- `primitives.tsx` 276L — Motion primitives. — exports: Reveal, Stagger, SplitText, CountUp, Marquee, Parallax, ImageMask, Tilt, +3
- `use-desktop-motion.ts` 55L — THE single definition of "desktop motion": viewport ≥ 1024px AND fine pointer (mouse/trackpad) AND no reduced-motion preference. — exports: DESKTOP_MOTION_QUERY, useIsDesktopMotion, whenIdle

## components/motion/three/

- `FabricCanvas.tsx` 120L — Optional desktop hero effect: a softly waving piece of fabric (custom shader). — exports: FabricCanvas

## components/notifications/

- `CustomerNotificationBell.tsx` 232L — "5 min ago" / "3 hr ago" / "2 days ago", then a plain date. — exports: CustomerNotificationBell
- `PreferencesForm.tsx` 162L — address transactional mail goes to (null → none on file) — exports: PreferencesForm
- `copy.ts` 136L — UI strings of the notifications module (bell, preferences page, unsubscribe page), English + Hindi. — exports: notificationCopy

## components/orders/

- `OrderParts.tsx` 374L — CONTRACT (implemented by the account module; also used by /track, order confirmation and e-mails' web views). — exports: OrderItems, OrderTotals, ShipmentCard, ProductionProgress
- `OrderTimeline.tsx` 135L — CONTRACT (implemented by the account module; also used by /track and the order confirmation page). — exports: OrderTimeline
- `StatusBadge.tsx` 26L — Customer-facing order status pill (bilingual labels from the order state machine). — exports: ToneBadge, OrderStatusBadge

## components/pagebuilder/

- `BlockPicker.tsx` 234L — "Add section" dialog: every registered block with a wireframe thumbnail, searchable and grouped by category, plus the saved reusable sect… — exports: BlockPicker
- `BlockThumb.tsx` 246L — Generated wireframe thumbnails for the block picker (no image files to maintain). — exports: BlockThumb
- `BlockTree.tsx` 316L — Short text that tells two blocks of the same type apart in the list. — exports: blockSummary, BlockTree
- `Canvas.tsx` 73L — Logical viewport widths. — exports: Canvas
- `Editor.tsx` 1002L — Autosave: 600 ms after the last edit, and at least every 3 s while edits keep coming. — exports: PageEditor
- `HistoryPanel.tsx` 226L — the draft being edited – what "compare with current" compares against — exports: HistoryPanel
- `PageSettingsDrawer.tsx` 373L — e.g. — exports: PageSettingsDrawer
- `PagesListActions.tsx` 331L — Runs an action that returns a page id and opens that page in the editor. — exports: EditPageButton, CreateVersionButton, PageRowMenu, NewPageDialog
- `PreviewBridge.tsx` 130L — Tiny client bridge rendered on the draft-preview page. — exports: PreviewBridge
- `PromptDialog.tsx` 85L — allow submitting an empty value (e.g. — exports: PromptDialog
- `PropertiesPanel.tsx` 353L — Right-hand panel: the selected block's content form (generated from its definition, or its custom editor) and the shared per-block design… — exports: PropertiesPanel
- `custom-editors.tsx` 44L — Registry hook for hand-written block editors. — exports: hasCustomBlockEditor, CustomBlockEditor
- `protocol.ts` 34L — postMessage protocol between the editor (parent window) and the live preview (iframe showing /preview/<pageId>). — exports: readEditorMessage, readPreviewMessage

## components/pagebuilder/fields/

- `FieldRenderer.tsx` 804L — Editor form generated from a block definition's `fields`. — exports: FieldEnvProvider, FieldList, IconButton

## components/seo/

- `Breadcrumbs.tsx` 56L — Visible breadcrumb trail + BreadcrumbList JSON-LD (same items, so the markup always matches what the visitor sees). — exports: Breadcrumbs
- `JsonLd.tsx` 15L — Server-rendered JSON-LD. — exports: JsonLd

## components/seo/programmatic/

- `ProgrammaticLanding.tsx` 372L — View for the programmatic SEO landing pages (lib/seo/programmatic.tsx builds the model from the catalog). — exports: ProgrammaticLanding

## components/tally-doc/

- `DocHeader.tsx` 50L — Slim top bar of the docs: brand, "Tally Docs", search, "Open Tally". — exports: DocHeader
- `Embed.tsx` 73L — Reference tables rendered from the app's data (frontmatter `embed:`), below the page body. — exports: Embed
- `NavDrawer.tsx` 56L — The sidebar container: a sticky column on desktop, a drawer with a "Menu" button under 900 px. — exports: NavDrawer
- `SearchButton.tsx` 30L — Opens the SearchDialog (mounted once in the docs layout) by dispatching a window event. — exports: SearchButton
- `SearchDialog.tsx` 298L — Docs search (Ctrl+K / Cmd+K, "/", or the SearchButton). — exports: SearchDialog
- `Sidebar.tsx` 34L — Left navigation: every section open (native <details>, so it collapses without JS). — exports: SidebarNav
- `Toc.tsx` 20L — "On this page": h2 and h3 of the page. — exports: Toc
- `TocSpy.tsx` 52L — Highlights the "On this page" link of the heading in view and scrolls the sidebar to the current page. — exports: TocSpy

## components/tally/

- `TallyApp.tsx` 283L — Root of /admin/tally. — exports: TallyApp
- `menus.tsx` 274L — Top menu bar: K: Company, Y: Data, Z: Exchange, G: Go To, O: Import, E: Export, M: Share, P: Print, F1: Help. — exports: TOP_MENUS

## components/tally/core/

- `app.tsx` 722L — App-wide context for the Tally UI: the store, sync engine, selected company, current date / period, dialogs and the screen stack (navigat… — exports: useTally, useStoreVersion, useBooks, useMaybeBooks, useList, useNav, ScreenInstanceContext, useScreen, +16
- `events.ts` 112L — Activity events for the owner's Insights pages (/admin/insights → Activity): what the accountant did beyond record changes — opened Tally… — exports: RECENT_EVENTS_MAX, recentTallyEvents, configureTallyEvents, tallyEvent, useTallyEvents, screenSizeClass, isOfflineApp, voucherDetail
- `export.tsx` 103L — CONTRACT: report screens register the table they show, so the utilities area can export it (Ctrl+E / Alt+E → Current), print it (Ctrl+P /… — exports: useReportExport, getExportFor, useVoucherExport, getVoucherFor
- `keys.tsx` 238L — Keyboard core for the Tally UI. — exports: PRIORITY, comboOf, keyDispatcher, ScreenActiveContext, useKeys, KeyLayer
- `screens.ts` 75L — Screen registry types.

## components/tally/pwa/

- `TallyPwa.tsx` 115L — Offline app for /admin/tally: registers the service worker (public/tally-sw.js) so the page itself opens without a network once it has be… — exports: TallyPwa

## components/tally/screens/adv-accounts/

- `Ageing.tsx` 316L — report.outstanding-ageing { kind: 'receivables' | 'payables' | 'ledger', ledgerId?, asOf?, config? — exports: ageingTitle, Ageing
- `BillsPending.tsx` 199L — report.bills-pending { kind: 'sales' | 'purchase', asOf? — exports: BillsPending
- `Budgets.tsx` 179L — report.budgets { budgetId?, from?, to? — exports: Budgets
- `CostCentres.tsx` 610L — report.cost-centres { view?, centreId?, ledgerId?, groupId?, categoryId?, from?, to? — exports: costTitle, CostCentres
- `Interest.tsx` 529L — Interest Calculations (feature "Enable Interest Calculation"). — exports: interestTitle, paramsText, InterestReport, InterestParamsScreen
- `common.tsx` 257L — Shared pieces of the adv-accounts screens: the feature gate (F11), the report period (F2 / Alt+F2 / + / −), the company / period caption,… — exports: FEATURE_LABELS, useFeatureOn, FeatureOff, useAdvPeriod, Caption, ContextBar, amt, dc, +3
- `index.ts` 148L — Advanced accounts reports (area "adv-accounts"): report.cost-centres { view?: category | centre | vouchers | ledger | group, centreId?, l… — exports: screens, gotoEntries
- `logic.ts` 379L — Pure logic of the adv-accounts reports (unit tested in tests/unit/tally-adv-accounts.test.ts): · budgetVariance — Budget vs Actuals for a… — exports: budgetVariance, billsPendingTitle, billsPending, DEFAULT_AGEING, bucketLabels, bucketOf, ageingRows, ageingTotals

## components/tally/screens/adv-gst/

- `CompositionCmp08.tsx` 352L — FORM GST CMP-08, the composition dealer's quarterly statement-cum-challan: report.cmp08 {section?, from?, to?} (no section) Table 3: 1 ou… — exports: titleOfCmp08, Cmp08Screen, issueGroups
- `CompositionGstr4.tsx` 247L — FORM GSTR-4, the composition dealer's annual return, for the financial year of the period: report.gstr4 {section?, from?, to?} (no sectio… — exports: titleOfGstr4, Gstr4Screen
- `CompositionShared.tsx` 388L — Shared pieces of the composition-scheme returns (CMP-08, GSTR-4): columns, the "not a composition dealer" notice, F12 composition categor… — exports: CMP_COLS, amountCells, compositionViews, configureCategory, useCmpChrome, NotComposition, DocsView, IssuesView, +1
- `EInvoice.tsx` 419L — e-Invoice register: report.einvoice {view?, from?, to?} view: 'pending' | 'generated' | 'cancelled' (default all) B2B / SEZ / export Sale… — exports: einvoiceTitle, EInvoiceScreen, openIrnDetails
- `EwayBill.tsx` 506L — e-Way Bill register: report.eway-bill {view?, from?, to?} view: 'pending' | 'generated' | 'not-applicable' (default all) Sales / Purchase… — exports: ewayTitle, EwayBillScreen, openEwayDetails
- `Gstr2.tsx` 555L — GSTR-2A / GSTR-2B reconciliation: report.gstr2a {section?, from?, to?} report.gstr2b {section?, from?, to?} Alt+O imports the JSON downlo… — exports: Gstr2aScreen, Gstr2bScreen
- `Gstr9.tsx` 430L — GSTR-9 (annual return) for the financial year of the report period: report.gstr9 {section?, from?, to?} (no section) Pt II tables 4 / 5,… — exports: titleOfGstr9, Gstr9Screen
- `RateSetup.tsx` 642L — GST Rate Setup: report.gst-rate-setup Stock groups → stock items (tree) and the sales / purchase ledgers, with HSN/SAC, taxability, GST r… — exports: GstRateSetupScreen
- `index.ts` 81L — Advanced area "adv-gst": GST returns beyond GSTR-1 / GSTR-3B. — exports: screens, gotoEntries
- `shared.tsx` 234L — Shared pieces of the advanced GST screens (GSTR-2A/2B, GSTR-9, e-Way Bill, e-Invoice, GST Rate Setup). — exports: AMT, GST_REPORT_VIEWS, taxColumns, useFyPeriod, saveJson, rupees, Stat, confirmIssues, +16

## components/tally/screens/adv-inventory/

- `Ageing.tsx` 385L — Stock Ageing Analysis (Statements of Inventory → Ageing Analysis): report.ageing-analysis {stockGroupId?, stockItemId?, date?, bounds?} C… — exports: AgeingScreen
- `BatchCell.tsx` 288L — Batch entry for one item line of a voucher (item invoice grid / inventory voucher grid). — exports: BatchCell
- `BatchReports.tsx` 354L — Batch reports (Display More Reports → Inventory Books → Batch): report.batch-summary {stockItemId?, from?, to?} items → batches: Inwards… — exports: BatchSummaryScreen, BatchVouchersScreen
- `BomForm.tsx` 340L — Bill of Materials of a stock item (Go To → Bill of Materials → item): stockItem.bom {id | stockItemId} Stock Item : Men's Formal Shirt Na… — exports: BomScreen, componentsOf
- `OpeningBatchDates.tsx` 64L — Stock Item form: dates of the opening batch (batch-wise items that track the date of manufacture / use expiry dates), under the Opening B… — exports: OpeningBatchDates
- `PriceList.tsx` 509L — Price Levels and Price Lists (F11 "Enable multiple Price Levels"): priceLevels.edit Price Levels: names of the levels (renames follow thr… — exports: PriceLevelsScreen, PriceListScreen, PartyPriceLevelsScreen
- `StockQuery.tsx` 401L — Stock Query (Alt+S from vouchers, Go To → Stock Query, Statements of Inventory): report.stock-query {itemId? — exports: StockQueryScreen
- `bom.ts` 66L — Bill of Materials in Stock Journal / Manufacturing Journal vouchers: entering the produced quantity of an item that has a BoM fills the S… — exports: fillFromBom
- `chrome.ts` 33L — Right / bottom button bars of the adv-inventory reports: only the keys these reports really handle (TallyPrime slot order: F2–F4, F5–F10,… — exports: advReportButtons
- `index.ts` 105L — Advanced area "adv-inventory": stock query, batches, stock ageing, price levels / price lists and bills of materials. — exports: screens, gotoEntries
- `logic.ts` 40L — Pure helpers of the adv-inventory screens (no React), shared with the unit tests. — exports: draftToSlabs, withPriceList

## components/tally/screens/company-tools/

- `GroupCompany.tsx` 261L — Group Company (company-tools): company.group { id? — exports: GroupCompanyScreen, GroupVoucherRefused, groupGatewayItems
- `GroupReports.tsx` 610L — Consolidated reports of a Group Company (company-tools), one column per member + Total: group.balance-sheet { groupId?, member?, from?, to? — exports: groupReportTitle, GroupBalanceSheet, GroupProfitLoss, GroupTrialBalance, GroupGroupSummary, MemberLedger
- `PosInvoice.tsx` 655L — POS invoice (company-tools): the entry screen of a Sales voucher type with "Use for POS invoicing" (vouchers/VoucherRouter sends it here;… — exports: PosInvoice, PosShortcut
- `PosReceipt.tsx` 325L — 80 mm thermal-style POS receipt: a print preview in the shared voucher print layer (t-print-layer / t-print-doc, printed alone by its pri… — exports: receiptLines, receiptUpi, openPosReceipt, receiptPdf
- `PosRegister.tsx` 125L — report.pos-register { from?, to? — exports: PosRegister
- `Split.tsx` 350L — data.split Split Company Data (Alt+Y → Split) company.from-masters Create Company from existing masters (Alt+K → Create → Alt+X, or the K… — exports: SplitCompany, CompanyFromMasters
- `index.ts` 116L — Area "company-tools" (completion wave): company.group { id? — exports: screens, gotoEntries
- `pos.ts` 322L — POS invoicing (pure logic, unit tested in tests/unit/tally-company-tools.test.ts). — exports: POS_MODES, modeLabel, lineAmount, posTotals, posCashPart, posOtherTotal, posPaymentProblem, buildPosVoucher, +6

## components/tally/screens/company/

- `CompanyScreens.tsx` 746L — Company screens (UI spec §3.2–3.4): company.select Select Company (F3 / Alt+K → Select): "List of Companies" with type-to-filter, Create… — exports: companyNumber, CompanyCreate, CompanyAlter, CompanySelect, CompanyChange, CompanyShut
- `SyncConflicts.tsx` 230L — "Changed on another computer" — shown automatically when a save (auto-save or Ctrl+S → sync.save) reports conflicts: rows this computer e… — exports: SyncConflicts
- `index.ts` 37L — exports: screens, gotoEntries
- `loadSample.ts` 57L — "Load Sample Company": adds the sample garment manufacturer (masters and ~300 vouchers up to today, see lib/tally/sample.ts) as a new com… — exports: sampleCompanyName, loadSampleCompany
- `loaded.ts` 42L — Several companies loaded at once, as in TallyPrime: F3 Change Company: pick among the loaded companies (Select Company when only one is l… — exports: changeCompany, shutCompanyKey, shutLoadedCompany

## components/tally/screens/edit-log/

- `EditLogButton.tsx` 40L — "Q: Edit Log" (Alt+Q, SPEC §3.7 / §4.5) for alteration screens of vouchers and masters: const editLog = useEditLogButton(alter ? — exports: useEditLogButton
- `EditLogFeature.tsx` 70L — F11 Company Features → "Edit Log" block (rendered by utilities/Settings.tsx): Enable Edit Log : Yes Company under the Companies Act, 2013… — exports: EDIT_LOG_LOCKED_MESSAGE, EditLogFeatures
- `EditLogReports.tsx` 378L — Edit Log reports (Display More Reports → Edit Log, Go To): report.edit-log-vouchers Voucher Edit Log — vouchers of the period with their… — exports: VoucherEditLog, MasterEditLog, recordCaption, RecordEditLog
- `VersionView.tsx` 617L — report.edit-log-version { recordId, version, compare? — exports: EditLogVersion, bannerText, ReadOnlyVoucher, ReadOnlyMaster
- `index.ts` 55L — Area "edit-log" (completion wave): TallyPrime Edit Log — the audit trail of masters and vouchers. — exports: screens, gotoEntries
- `logic.ts` 322L — Edit Log screens — pure helpers (no React): labels, the rows of the Voucher / Master Edit Log lists, and the read-only field list of a ma… — exports: KIND_ONE, MASTER_SECTIONS, actionLabel, stamp, masterName, voucherInfo, voucherLogRows, masterLogSections, +4

## components/tally/screens/export-tools/

- `autoBackup.ts` 294L — Automatic backups: the first Save (Ctrl+S) of a day takes a snapshot of every company — the same backup JSON as Alt+Y → Backup, compresse… — exports: DEFAULT_SETTINGS, backupDbName, readSettings, writeSettings, subscribeBackups, backupsVersion, listSnapshots, readSnapshotBytes, +5
- `index.ts` 42L — Area "export-tools" (completion wave): TallyPrime-grade downloads. — exports: screens, gotoEntries
- `render.ts` 170L — export-tools: turning report tables into files (Excel .xlsx, PDF, CSV, JSON, XML, HTML) and saving / sharing them. — exports: FORMAT_CHOICES, MIME, ORIENTATION_CHOICES, companyHeader, printedOn, xlsxBytes, pdfBytes, tableToXml, +3
- `screens.tsx` 854L — export-tools screens: export.others Alt+E → Others: tick several reports → one .xlsx (a sheet each), one combined PDF, or a .zip of separ… — exports: ExportOthers, MultiVoucherPrint, configureAutoBackups, AutoBackups
- `voucherPdf.ts` 340L — Voucher / invoice PDFs: the content of the print preview (vouchers/extras/PrintVoucher.tsx) mapped onto the PDF writer's documents — tax… — exports: companyBank, voucherPrintDoc, vouchersPdf, voucherPdfName, shareVoucherPdf

## components/tally/screens/forex/

- `ForexBills.tsx` 438L — "Bill-wise Details for : <forex ledger>" — the bill-wise sub-screen of a ledger kept in a foreign currency (TallyPrime shows the bills in… — exports: openForexBillAllocation, ForexBillDialog
- `Screens.tsx` 438L — Multi-currency screens (area "forex"): forex.rates { date? — exports: RatesOfExchange, ForexGainLoss
- `entry.tsx` 273L — Forex in voucher entry (vouchers/accounting/Editor.tsx calls these; everything is a no-op unless F11 "Enable multiple currencies" is on a… — exports: forexParseContext, lineForexProps, forexDetailLine, itemForexParse, partyForexRate, settleForexLine, ForexRateField
- `index.ts` 37L — Area "forex" (completion wave): TallyPrime multi-currency. — exports: screens, gotoEntries
- `ledger.tsx` 112L — Ledger master additions for multi-currency (used by masters/LedgerForm.tsx): CurrencyOfLedgerField "Currency of ledger" (base currency or… — exports: CurrencyOfLedgerField, useForexOpening

## components/tally/screens/gateway/

- `Gateway.tsx` 209L — Gateway of Tally: left information panel (current period, current date, the companies with their date of last entry) and the main menu bo… — exports: Gateway
- `MastersMenu.tsx` 579L — "List of Masters" behind Gateway → Create / Alter / Chart of Accounts (the searchable selection list of §3.5), and the generic master pic… — exports: MASTER_KINDS, kindInfo, masterName, MastersCreate, MastersAlter, MastersChart, MasterPick
- `hints.ts` 32L — One plain line per Gateway menu item, shown at the foot of the Gateway's left panel while the item is highlighted ("Vouchers — record sal… — exports: GATEWAY_HINTS, gatewayHint
- `index.ts` 25L — exports: screens, gotoEntries

## components/tally/screens/gst-filing/

- `Challan.tsx` 214L — Challan Reconciliation: gst.challan-recon {taxType?, view?: 'pending' | 'reconciled', from?, to?} Stat payments (Payment vouchers made wi… — exports: challanTitle, ChallanReconScreen
- `Filing.tsx` 539L — GST return filing: gst.filing {ret?: 'R1' | 'R3B', view?: 'issues', from?, to?} Return (F4) + period (F2 / Alt+F2), the sections that go… — exports: filingTitle, GstFilingScreen, ReturnStatusScreen
- `Stat.tsx` 427L — Statutory payment / adjustment sub-screens (SPEC §4.5 Ctrl+F Autofill, Alt+J Stat Adjustment): openStat(app, books, 'payment', draft) Pay… — exports: openStat, applyStat, openChallanDetails
- `actions.tsx` 312L — GST return actions shared by the filing screens and the GSTR-1 / GSTR-3B reports: exportReturnJson(app, books, 'R1' | 'R3B', from, to) "N… — exports: RETURN_CHOICES, openFix, exportReturnJson, openShippingBill, openFilingStatus
- `index.ts` 50L — Area "gst-filing" (completion wave). — exports: screens, gotoEntries

## components/tally/screens/inventory-masters/

- `forms.tsx` 1573L — Inventory master forms — Stock Group, Stock Category, Stock Item, Unit, Godown. — exports: deleteInventoryMaster, StockGroupForm, StockCategoryForm, UnitForm, GodownForm, StockItemForm, FORMS, InventoryMasterForm, +2
- `index.ts` 79L — Screens of the "inventory-masters" area: Stock Group, Stock Category, Stock Item, Unit and Godown — `<kind>.create`, `<kind>.alter {id}`,… — exports: screens, gotoEntries
- `logic.ts` 524L — Inventory masters — pure helpers (no React): names, defaults, validation, deletion rules and the tree rows of the "<kind>.list" screens. — exports: INV_KINDS, INV_KIND_INFO, isInvKind, invName, normName, cleanName, duplicateMessage, descendantIds, +24
- `quick-create.tsx` 13L — Public entry for creating an inventory master on the fly (Alt+C in a "List of Stock Items / Units / Godowns …" field, e.g. — exports: openInventoryMasterCreateDialog
- `screens.tsx` 430L — Screens of the inventory masters area: <kind>.create Creation form (clears for the next master after Accept) <kind>.alter {id} Alteration… — exports: SCREEN_COMPONENTS

## components/tally/screens/job-work/

- `JobWorkVoucher.tsx` 873L — Job work voucher entry (F11 "Enable Job Order Processing" on): Job Work Out / In Order, Material Out, Material In. — exports: usesJobWorkEntry, JobWorkVoucher
- `index.ts` 130L — Area "job-work" (completion wave): TallyPrime Job Order Processing. — exports: screens, gotoEntries
- `logic.ts` 507L — Job work vouchers — the pure part of the entry screen (no React): draft ⇄ voucher, the BoM / consumption auto-fill and validation. — exports: isOrderBase, emptyJobDraft, draftKind, hasSecondGrid, regenComponents, regenConsumption, applyOrder, jobDraftFromVoucher, +3
- `reports.tsx` 1067L — Job Work Reports (Display More Reports → Statements of Inventory → Job Work Reports, Go To): report.jw-order-book {kind} Job Work Out / I… — exports: JOB_WORK_VIEWS, JwOrderBookScreen, JwMaterialRegisterScreen, JwOutstandingScreen, JwStockScreen, JwAnalysisScreen, Itc04Screen
- `xlsx.ts` 193L — A minimal .xlsx writer (no dependencies): one workbook of plain sheets with inline strings and numbers, packed in a stored (uncompressed)… — exports: crc32, zipStore, columnName, xlsxWorkbook

## components/tally/screens/learn/

- `Glossary.tsx` 84L — Glossary (F1 → Glossary, Alt+G → Glossary): accounting and Tally words in plain English. — exports: Glossary
- `LearnDock.tsx` 219L — The Learn Tally lesson panel: a row of the window between the work area and the bottom bar (like the calculator pane), so it shrinks the… — exports: LearnDock
- `LearnScreen.tsx` 151L — Learn Tally (F1 → Learn Tally, Alt+G → Learn Tally): the lessons in order with a ✓ for the finished ones. — exports: LearnScreen
- `Welcome.tsx` 89L — First-visit welcome (Gateway, no company yet, once per browser — see shouldWelcome in ./state): what the app is, the four ideas a beginne… — exports: openWelcome
- `lessons.ts` 321L — Learn Tally: the guided lessons (F1 → Learn Tally). — exports: LESSONS, lessonById, lessonIndex
- `progress.ts` 95L — Learn Tally: ticks a lesson's checks by themselves. — exports: takeBaseline, isUnderGroup, checkPassed
- `state.ts` 150L — Learn Tally progress, kept in this browser (localStorage "tally-learn"): whether the welcome was shown, the lesson panel (open, minimised… — exports: LEARN_KEY, WELCOME_TEST_KEY, getLearn, setLearn, subscribeLearn, useLearn, nextUnfinished, startLesson, +7
- `terms.ts` 386L — Glossary data (F1 → Glossary; the screen is ./Glossary.tsx): accounting and Tally words in plain English, with everyday examples from a g… — exports: GLOSSARY, findTerms, matchesTerm

## components/tally/screens/masters/

- `ChartList.tsx` 676L — Chart of Accounts lists (`<kind>.list`): Groups as an indented tree under "♦ Primary", Ledgers grouped under their group, Voucher Types u… — exports: ChartList, GroupList, LedgerList, VoucherTypeList, CurrencyList, CostCategoryList, CostCentreList, BudgetList, +1
- `ChequeConfig.tsx` 315L — Bank ledger cheque fields (TallyPrime bank ledger master): Set cheque books : Yes Cheque range from / to : 000101 – 000150 (50 cheques) E… — exports: chequeCount, ChequeFields, ChequeConfigDialog
- `GroupForm.tsx` 201L — Group Creation / Alteration / Display (SPEC §3.6). — exports: GroupForm
- `LedgerForm.tsx` 958L — Ledger Creation / Alteration / Display (SPEC §3.7). — exports: LedgerForm
- `MasterScreens.tsx` 94L — Screen wrappers: `<kind>.create`, `<kind>.alter` {id}, `<kind>.display` {id} for every accounting master form. — exports: makeKindScreens
- `OtherForms.tsx` 727L — Currency, Cost Category, Cost Centre, Budget and Scenario creation / alteration / display. — exports: CurrencyForm, CostCategoryForm, CostCentreForm, BudgetForm, ScenarioForm
- `VoucherTypeForm.tsx` 363L — Voucher Type Creation / Alteration / Display. — exports: VoucherTypeForm
- `common.tsx` 414L — Shared pieces of the accounting master screens: · MasterHost — where a form lives: a full screen (create / alter / display) or a "(Second… — exports: masterTitle, useMasterState, deleteMaster, MasterShell, registerMasterDialog, hasMasterDialog, openMasterCreateDialog, useQuickCreate, +10
- `index.ts` 109L — Screens of the "masters" area (accounting masters). — exports: screens, gotoEntries
- `logic.ts` 521L — Accounting masters — pure helpers (no React): names, duplicate checks, "can this master be deleted?", ledger field profiles by group, def… — exports: ACCOUNTING_MASTER_KINDS, isAccountingMasterKind, KIND_LABEL, nameOf, aliasOf, findDuplicate, duplicateMessage, deleteBlocker, +20
- `quick-create.tsx` 55L — Quick creation of masters from anywhere (Alt+C in a "List of …" field): const id = await openMasterCreateDialog(app, 'ledger', typedText,… — exports: openMasterCreateDialog, hasMasterDialog, registerMasterDialog

## components/tally/screens/payroll/

- `common.tsx` 321L — Shared pieces of the payroll area: master kinds, the form shell (screen chrome or "(Secondary)" dialog), form state, option lists and del… — exports: PAYROLL_KINDS, PAYROLL_KIND_INFO, PRIMARY_LABEL, NOT_APPLICABLE, END_OF_LIST, usePayroll, payrollTitle, usePayrollMaster, +5
- `index.ts` 266L — Payroll area (TallyPrime "Maintain Payroll", F11). — exports: screens, gotoEntries
- `lists.tsx` 300L — Screen wrappers of the payroll masters: <kind>.create {name?, defaults?} <kind>.alter {id} <kind>.display {id} <kind>.list kind ∈ employe… — exports: makePayrollScreens
- `masters.tsx` 1252L — Payroll masters: Employee Group, Employee, Pay Head and Attendance/Production Type creation / alteration / display (same keyboard as the… — exports: EmployeeGroupForm, EmployeeForm, AttendanceTypeForm, payHeadLedger, PayHeadForm
- `reports.tsx` 959L — Payroll Reports (Display More Reports → Payroll Reports, shown when payroll is on): report.pay-slip {employeeId?, from?, to?} printable P… — exports: payPeriodText, usePeriod, Head, WIDE_NAME, amt, periodButtons, PayrollPick, pickOther, +8
- `salary.tsx` 460L — Salary Details (screen 'payroll.salary' { employeeId } | { groupId }): the pay heads and rates of an employee or employee group, effectiv… — exports: SalaryDetails, computedText, SalaryPick
- `statutory-reports.tsx` 981L — Payroll statutory reports (Display More Reports → Payroll Reports → Statutory Reports, shown when F11 "Enable Payroll Statutory" is on):… — exports: PfMonthlyScreen, EsiMonthlyScreen, PtComputationScreen, Form24QScreen, Form16Screen, PayrollStatComputationScreen
- `statutory.tsx` 405L — Payroll statutory details of the company ('payroll.statutory-details', from F11 "Enable Payroll Statutory" → "Set/alter payroll statutory… — exports: PayrollStatutoryDetailsScreen
- `vouchers.tsx` 1203L — Payroll vouchers (routed from voucher.entry by VoucherRouter for the bases 'Attendance' and 'Payroll'). — exports: PayrollVoucher, AttendanceVoucher

## components/tally/screens/

- `registry.ts` 57L — All screens, merged from the per-area registries. — exports: SCREENS, GOTO_ENTRIES

## components/tally/screens/reports-books/

- `Accounts.tsx` 237L — List of Accounts (groups with their ledgers, indented, with opening balances) and Statistics (number of vouchers of each type in the peri… — exports: ListOfAccounts, Statistics
- `CashBank.tsx` 171L — Cash/Bank Book(s): Cash-in-Hand, Bank Accounts and Bank OD A/c with their ledgers — Opening, Debit, Credit and Closing for the period. — exports: CashBank
- `CreditLimits.tsx` 183L — report.credit-limits — Credit Limit of Sundry Debtors (Display More Reports → Statements of Accounts → Outstandings → Credit Limits; Go T… — exports: CreditLimits
- `DayBook.tsx` 533L — Day Book (SPEC §3.14) and the voucher lists built on it: a register's month drill-down (report.register-vouchers) and the exception regis… — exports: DayBook, RegisterVouchers, ExceptionVouchers
- `Exceptions.tsx` 310L — Exception reports: the Ctrl+J "Exception Reports" popup (SPEC §3.24) and the Negative Ledgers / Negative Stock reports it leads to. — exports: resolveScreen, openExceptionReports, NegativeLedgers, NegativeStockItems
- `MoreReports.tsx` 92L — Display More Reports (Gateway > D) and its sub-menus (Account Books, Statements of Accounts, Outstandings, Inventory Books, …) — SPEC §3.22. — exports: moreTitle, MoreReports, AccountBooks, ExceptionReportsMenu
- `Outstanding.tsx` 339L — Outstandings: Bills Receivable / Bills Payable / Ledger / Group outstandings. — exports: outstandingTitle, Outstandings, Outstanding
- `Pickers.tsx` 199L — Report pickers: "Name of Ledger" + List of Ledger Accounts (and Groups, Stock Items, Stock Groups, Godowns). — exports: PICK_KINDS, pickerTitle, ReportPicker, LedgerPicker, GroupPicker, StockItemPicker, StockGroupPicker, GodownPicker
- `Register.tsx` 251L — Voucher registers (Sales / Purchase / Payment / Receipt / Contra / Journal / Credit Note / Debit Note / Memorandum / Reversing Journal /… — exports: Register, VoucherClearing
- `ReminderLetters.tsx` 296L — Reminder letters (TallyPrime: Outstandings → Receivables → Print → Reminder Letter). — exports: openReminderLetters
- `VirtualTable.tsx` 360L — Windowed report table for long reports (Day Book with 20k+ vouchers, registers, outstandings). — exports: VirtualTable, exportRows
- `common.tsx` 447L — Shared pieces of the books reports: the report header block, the bottom-bar keys, a "List of …" pick dialog (F4 / Ctrl+J / Ctrl+H popups)… — exports: ReportHead, periodText, voucherButtons, summaryButtons, PickListDialog, pickFromList, usePeriodKeys, useReportQuit, +7
- `dialogs.tsx` 119L — Small report popups: F12 Configuration / Ctrl+B Basis of Values (Yes/No options) and Ctrl+F Apply Filter (text + amount range). — exports: openYesNo, isFilterActive, describeFilter, openFilter
- `index.ts` 253L — Screens of the "reports-books" area: Day Book, Display More Reports (and its sub-menus), Account Books, Cash/Bank Book(s), registers, out… — exports: screens, gotoEntries
- `logic.ts` 771L — Pure report logic for the "books" reports (Day Book, registers, Cash/Bank, outstandings, exception reports, statistics, list of accounts). — exports: isCashBankLedger, particularsEntry, dayBookLine, voucherDetailLines, VALUED_BASES, registerTitle, registerFilter, registerIsValued, +13
- `menuTree.ts` 451L — Display More Reports (Gateway > D) — the menu tree of SPEC §3.22. — exports: MORE_MENUS, leafScreens

## components/tally/screens/reports-financial/

- `Analysis.tsx` 472L — Ratio Analysis (Principal Groups | Principal Ratios) and Cash Flow / Funds Flow (month-wise Inflow / Outflow / Nett Flow → month summary… — exports: RatioAnalysisScreen, CashFlowScreen, FundsFlowScreen
- `Balances.tsx` 448L — Trial Balance and Group Summary: Particulars | (Opening Balance) | (Transactions Debit / Credit) | Closing Balance Debit / Credit, Grand… — exports: TrialBalanceScreen, GroupSummaryScreen
- `Dashboard.tsx` 325L — Dashboard (TallyPrime 4.0+): tiles for Sales / Purchase trend (line charts), Cash In/Out Flow, Trading Details, Assets / Liabilities, Cas… — exports: DashboardScreen
- `Statements.tsx` 745L — Balance Sheet (horizontal Liabilities | Assets, or vertical Sources / Application of Funds) and Profit & Loss A/c (Trading part with Gros… — exports: TwoSided, BalanceSheetScreen, ProfitLossScreen
- `Vouchers.tsx` 660L — Ledger Vouchers, Group Vouchers and the Monthly Summary of a ledger / group. — exports: LedgerVouchersScreen, GroupVouchersScreen, LedgerMonthlyScreen
- `index.ts` 84L — Screens of the "reports-financial" area: Balance Sheet, Profit & Loss A/c, Trial Balance, Group Summary / Vouchers, Ledger Vouchers / Mon… — exports: screens, gotoEntries
- `model.ts` 847L — Pure report models for the financial reports area (Trial Balance, Group Summary, Ledger / Group Vouchers, Monthly Summary, Ratio Analysis… — exports: memoBooks, cachedBalanceSheet, cachedProfitAndLoss, fyStartOf, voucherOrder, ZERO_BAL, balanceIndex, childRows, +13
- `shared.tsx` 684L — Building blocks shared by the financial reports: report period (F2 / Alt+F2), the keyboard cursor (yellow bar), the Tally header block, p… — exports: ROW_H, amt, absAmt, drcr, split, useReportPeriod, useCursor, useKeySet, +13

## components/tally/screens/reports-inventory/

- `Gst.tsx` 1047L — Statutory reports: report.gstr1 {section?} GSTR-1 return summary → section (invoice list / nil matrix / document summary / uncertain / no… — exports: Gstr1Screen, Gstr3bScreen, GstHsnScreen
- `OtherInventory.tsx` 576L — Statements of Inventory: report.movement-analysis {stockItemId?} item-wise inwards / outwards; an item shows its parties report.reorder-s… — exports: MovementAnalysisScreen, ReorderStatusScreen, NegativeStockScreen, OrderOutstandingScreen
- `StockItem.tsx` 620L — Stock Item Monthly Summary (report.stock-item {stockItemId | stockGroupId | all, godownId?, from?, to?}) and Stock Item Vouchers (report.… — exports: StockItemPicker, StockItemMonthlyScreen, StockItemVouchersScreen
- `StockSummary.tsx` 662L — Stock Summary (report.stock-summary {stockGroupId?}), Godown Summary (report.godown-summary {godownId?}) and Stock Category Summary (repo… — exports: StockTreeScreen, StockSummaryScreen, GodownSummaryScreen, CategorySummaryScreen
- `common.tsx` 989L — Shared pieces of the inventory and GST report screens: VTable windowed report table (only visible rows are rendered, so reports with thou… — exports: fq, fa, fr, SPACED, Spaced, useTableState, VTable, tableExport, +14
- `index.ts` 166L — Screens of the "reports-inventory" area: inventory reports and GST returns. — exports: screens, gotoEntries
- `views.ts` 64L — Related views offered by Ctrl+H (Change View) and Ctrl+J (Exception Reports) on the inventory and GST report screens. — exports: INVENTORY_VIEWS, INVENTORY_EXCEPTIONS, GST_VIEWS, GST_EXCEPTIONS

## components/tally/screens/security/

- `CompanySecurity.tsx` 196L — The "Security" block of Company Creation / Alteration (SPEC §3.3, right column): Security Set TallyVault Password to encrypt Company Data… — exports: initialSecurityDraft, securityDraftError, applySecurityDraft, CompanySecurityFields
- `Roles.tsx` 521L — Alt+K → User Roles (TallyPrime "Security Levels"): security.roles Name of User Role + "List of User Roles" (Create, Owner, Data Entry, cu… — exports: UserRolePick, UserRoleForm
- `Users.tsx` 436L — Alt+K → Users and Passwords (security.users): one editable table, like TallyPrime — User Role Name of User Password Repeat Password Owner… — exports: UsersAndPasswords
- `Vault.tsx` 211L — Alt+K → TallyVault (security.vault): turn on, change or remove the TallyVault password of the open company. — exports: TallyVaultScreen
- `backup.ts` 125L — TallyVault and Data → Backup / Restore (utilities/DataScreens calls these): sealBackup a vault company's records go into the backup encry… — exports: openVaultBackup, vaultRestored, openVaultBackupBytes, sealBackup
- `index.ts` 66L — Area "security" (completion wave): Security Control and TallyVault. — exports: screens, gotoEntries, SecurityRuntime, changeUser, securityMenuItems, CompanySecurityFields, applySecurityDraft, initialSecurityDraft, +5
- `ops.ts` 177L — Security Control / TallyVault operations on the open books (no React). — exports: MIN_PASSWORD, companyNo, lockedCompanyRows, companyLabel, passwordProblem, ensureRoles, administratorOf, roleOf, +6
- `runtime.tsx` 245L — Wiring of Security Control and TallyVault into the app: securityGate core/app company gate: an encrypted company asks for its TallyVault… — exports: securityGate, changeUser, securityMenuItems, outputAction, SecurityRuntime
- `ui.tsx` 248L — Security Control / TallyVault dialogs and the UI side of the ONE permission check: allowed(app, action) true, or shows "Access Denied" an… — exports: showAccessDenied, allowed, canWrite, canRemove, useSessionsVersion, useAllowed, CurrentUserLine, LoginDialog, +3
- `vault-backup.ts` 61L — Backups of TallyVault companies stay encrypted (no React here: Data → Backup and the automatic daily snapshots of export-tools both use it). — exports: encryptedName, backupCompanyName, sealBackup

## components/tally/screens/tds/

- `Features.tsx` 167L — F11 Company Features → Taxation: "Set/alter TDS details" / "Set/alter TCS details" (shown under Enable TDS / TCS). — exports: StatDetailsField, openStatDetails
- `LedgerFields.tsx` 301L — TDS / TCS fields of Ledger Creation / Alteration (shown only when F11 TDS or TCS is on): Party (Sundry Creditors / Debtors): Is TDS Deduc… — exports: LedgerStatFields
- `Natures.tsx` 523L — TDS Nature of Payment / TCS Nature of Goods masters: tdsNature.create {name?} | tdsNature.alter {id} | tdsNature.display {id} | tdsNature… — exports: TdsNatureForm, TcsNatureForm, makeStatScreens
- `common.tsx` 292L — Shared pieces of the TDS / TCS area: master kinds, predefined-master seeding (F11), option lists, the master form shell (screen chrome or… — exports: STAT_KINDS, STAT_KIND_INFO, NOT_APPLICABLE, ANY, NONE_ID, seedStatRecords, natureOptions, statTitle, +7
- `index.ts` 203L — Area "tds" (completion wave): TallyPrime TDS and TCS for business payments. — exports: screens, gotoEntries
- `reports.tsx` 1133L — TDS / TCS reports (Display More Reports → Statutory Reports → TDS Reports / TCS Reports): report.tds-outstanding {tax, natureId?} Outstan… — exports: StatOutstandingScreen, StatComputationScreen, StatReturnScreen, editChallan, StatChallansScreen, StatCertificateScreen
- `voucher.tsx` 255L — TDS / TCS inside accounting vouchers (called from vouchers/accounting/Editor.tsx): · statLineDefault — Journal / Payment (double entry):… — exports: statLineDefault, statCalcForLine, openStatDetails

## components/tally/screens/tools/

- `Calculator.tsx` 164L — TallyPrime's calculator pane (Ctrl+N, or Alt+C in an amount field): a strip at the bottom of the work area, above the bottom bar. — exports: formatCalc, CalculatorPane
- `ToolsLayer.tsx` 262L — App-wide keys of the "tools" area, mounted once in the Shell (just above the Shell's own global keys, so screens that use a combo themsel… — exports: insertAtCaret, setInputValue, rewriteData, ToolsLayer
- `dialogs.tsx` 409L — Small sub-screens of the "tools" area, all built on the shared primitives (DialogFrame, GotoDialog, ListPopup inline, TForm fields, Repor… — exports: openLanguage, openRelatedReports, validateGstinDialog, GstinDialog, openVoucherNumberDetails, VoucherNumberDialog, openManufacturingDetails, ManufacturingDialog
- `index.ts` 33L — Area "tools" (completion wave). — exports: screens, gotoEntries
- `logic.ts` 320L — Pure helpers of the "tools" area: Related Reports (Ctrl+O), Voucher No. — exports: LANGUAGES, LANGUAGE_AVAILABLE, LANGUAGE_UNAVAILABLE, languageEntries, contextOf, relatedReports, voucherNumberDetails, integrityIssues
- `marks.ts` 61L — Line selection in reports (SPEC §4.6 / §6.5) for the Trial Balance, Group Summary, Balance Sheet and Profit & Loss — the same keys as the… — exports: handleMarkKey
- `screens.tsx` 300L — Screens of the "tools" area (report frame, Esc goes back, Ctrl+E / Ctrl+P export & print): tools.notifications Ctrl+Alt+N Notifications (… — exports: BUILD_INFO, NotificationsScreen, RewriteScreen, BuildInfoScreen, TdlScreen

## components/tally/screens/utilities/

- `Banking.tsx` 1009L — Banking (Gateway → Banking): Bank Reconciliation, Cheque Printing (ChequePrint.tsx), Cheque Register, Post-Dated Summary, Deposit Slip, a… — exports: BankingMenu, BankSelect, BankReconciliation, ChequeRegister, PostDatedSummary, DepositSlip
- `ChequePrint.tsx` 463L — Cheque printing (TallyPrime: Banking → Cheque Printing, and Print → Cheque on a Payment voucher). — exports: openChequePreview, ChequeFaceView, ChequePrinting
- `DataScreens.tsx` 877L — Data (Alt+Y): Backup, Restore, Synchronisation status, Repair. — exports: DataBackup, DataRestore, DataSync, DataRepair
- `ExcelImportFields.tsx` 201L — The Excel (.xlsx) part of Alt+O Import (ImportExport.tsx): per sheet "Import as" (what the sheet holds) and TallyPrime's "Map Columns" st… — exports: loadSavedMaps, rememberMaps, ExcelSheets, ExcelSummary
- `GlobalUtilityKeys.tsx` 400L — App-wide utility keys, mounted once in the Shell: Ctrl+E Export the current report (Export screen: Excel .xlsx, PDF, CSV, JSON, XML, HTML… — exports: GlobalUtilityKeys, exportCurrent, printCurrent, shareCurrent
- `Help.tsx` 241L — Help (F1): Keyboard Shortcuts and About. — exports: HelpShortcuts, HelpAbout, SHORTCUTS
- `ImportExport.tsx` 1105L — Import (Alt+O) and Export (Alt+E) of masters and transactions: · Tally XML (files exported from TallyPrime / Tally.ERP 9 — "Open Tally Fi… — exports: importTitle, DataImport, exportTitle, DataExport
- `Settings.tsx` 251L — F11 Company Features and F12 Configuration (company-wide options). — exports: CompanyFeaturesScreen, ConfigureScreen
- `VirtualTable.tsx` 212L — Windowed report table for long lists (bank lines, registers, pending changes): only the visible rows are rendered, so 20k+ lines scroll a… — exports: ROW_H, VirtualTable, gridTemplate, FootRow
- `cloud.ts` 188L — Cloud-mode data utilities (no React, no DOM), used by DataScreens.tsx: · the Data Synchronisation list (conflicts + unsaved changes) · "I… — exports: recordName, timeText, syncRows, localBooksSummary, readLocalBooks, localBooksRecords, forgetLocalCompanies, RepairBlockedError, +1
- `excel-import.ts` 1607L — Import from Excel (TallyPrime 5: Alt+O Import → Masters / Transactions → Excel (.xlsx)). — exports: EXCEL_TYPES, MASTER_TYPES, normHeader, parseExcelAmount, parseExcelDate, autoMap, typeFromSheetName, planSheet, +7
- `fields.tsx` 185L — Small building blocks for the Data screens: a keyboard-driven file field for TForm (Enter opens the file chooser, Space chooses again), i… — exports: FileField, InfoRows, KindCounts, Warnings, DropZone
- `files.ts` 147L — Browser helpers for the data utilities: save a file, choose a file, print an HTML document (Print / Save as PDF) and share a file (Web Sh… — exports: downloadFile, CSV_BOM, pickFile, readBytes, decodeText, printHtml, shareFile, downloadCsv
- `index.ts` 173L — Screens of the "utilities" area: Banking, Data (backup / restore / import / export / sync / repair), Help (with Learn Tally and the Gloss… — exports: screens, gotoEntries
- `io.ts` 1653L — Data utilities (pure — no React, no DOM): backup files, JSON / CSV import and export of masters and transactions, id remapping, bank reco… — exports: BACKUP_FORMAT, BACKUP_VERSION, MASTER_ORDER, cleanRecord, companyRecords, buildBackup, serializeBackup, safeFileName, +42

## components/tally/screens/utilities/help/

- `FeatureGuide.tsx` 143L — Feature Guide (F1 → Feature Guide, Alt+G → Feature Guide): every feature of the app, grouped, with what it is for, how to open it and a s… — exports: FeatureGuide
- `about.ts` 125L — "What is this screen?" at the top of Keyboard Shortcuts (Ctrl+F1): what the screen is for and what to do on it. — exports: KIND_ABOUT, findFeature, aboutScreen
- `features.ts` 1172L — Feature Guide data (F1 → Feature Guide). — exports: FEATURE_GROUPS
- `guide.ts` 97L — Feature Guide resolver: FEATURE_GROUPS checked against the real screen registry and Go To entries (passed in, so this stays pure). — exports: MORE_SCREENS, coverKey, guideGroups, matchesFeature
- `keys-entry.ts` 545L — Keyboard Shortcuts data: forms, masters, voucher types, voucher entry and alteration, other entry screens and the voucher print preview. — exports: ENTRY_GROUPS
- `keys-general.ts` 659L — Keyboard Shortcuts data: keys that work everywhere (Shell, GlobalUtilityKeys, ToolsLayer), the top menu, lists and menus, Yes/No boxes, t… — exports: GENERAL_GROUPS
- `keys-other.ts` 288L — Keyboard Shortcuts data: banking, company screens, data / sync / backup, security, multi-currency and the Edit Log. — exports: OTHER_GROUPS
- `keys-reports.ts` 514L — Keyboard Shortcuts data: reports (moving, views, F-keys, selecting lines, voucher lists, columns), GST / TDS / payroll screens and the Da… — exports: REPORT_GROUPS
- `open.ts` 53L — Open Keyboard Shortcuts (Ctrl+F1, F1 → Keyboard Shortcuts) remembering the screen that was on top: its title and right button bar become… — exports: screenTitle, helpFrom, openShortcuts
- `shortcuts.ts` 222L — Keyboard Shortcuts: the full list (SHORTCUTS), key names, search, and "Keys on this screen" (the right button bar of the screen Help was… — exports: SHORTCUTS, isCombo, keyName, keyText, isKeyQuery, matchesShortcut, filterShortcuts, screenKind, +4
- `types.ts` 75L — Help data types (F1 → Keyboard Shortcuts / Feature Guide).
- `ui.tsx` 144L — Shared parts of the Help screens (Keyboard Shortcuts, Feature Guide): the Find line and the keys of a searchable list (type to filter, Up… — exports: useHelpList, HelpFind, HowItWorks

## components/tally/screens/vouchers/

- `AccountingVoucher.tsx` 161L — Accounting Voucher Creation / Alteration for Contra, Payment, Receipt, Journal, Sales, Purchase, Credit Note, Debit Note, Memorandum and… — exports: AccountingVoucher
- `InventoryVoucher.tsx` 58L — Inventory voucher entry (rendered by VoucherRouter for every non-accounting base): Stock Journal, Manufacturing Journal, Physical Stock,… — exports: InventoryVoucher
- `OtherVouchers.tsx` 304L — F10 Other Vouchers — "List of Voucher Types" (SPEC §3.23), grouped by base: Accounting / Inventory / Order / Payroll / Other Vouchers. — exports: VOUCHER_SECTIONS, VOUCHER_SHORTCUTS, OtherVouchers
- `VoucherRouter.tsx` 83L — Picks the entry screen for voucher.entry: - accounting & invoice types (Contra, Payment, Receipt, Journal, Sales, Purchase, Credit Note,… — exports: ACCOUNTING_ENTRY_BASES, resolveVoucherType, VoucherRouter
- `extras.tsx` 97L — CONTRACT between the voucher entry screen and its sub-screens. — exports: openBillAllocation, openCostAllocation, openBankAllocation, openPartyDetails, printVoucher, buildInvoice, isInvoiceBase, defaultParty
- `index.ts` 154L — Vouchers area. — exports: screens, gotoEntries
- `lastType.ts` 44L — The last used voucher type (SPEC §6.6: Gateway > Vouchers opens "the last used voucher type (default Sales or Payment)"). — exports: rememberVoucherType, lastVoucherTypeId, voucherEntryParams

## components/tally/screens/vouchers/accounting/

- `Editor.tsx` 1957L — Accounting Voucher Creation / Alteration (SPEC §3.11–3.13, §4.4–4.5, §6.1, §6.4). — exports: rememberedMode, VoucherEditor
- `create.ts` 49L — Alt+C from the voucher's lists: create a master on the fly ("<Master> Creation (Secondary)" over the dimmed voucher) and return its id so… — exports: createLedger, createStockItem, createGodown
- `credit-limit.tsx` 112L — "Credit Limit Exceeded" on Accept (TallyPrime): the party, its credit limit, the balance before this voucher, this voucher and the new ba… — exports: checkCreditLimit
- `dialogs.tsx` 217L — Small modal lists used by voucher entry: "List of Voucher Types" (when several types share a base), "Change Mode" (Ctrl+H) and the GST ta… — exports: PickListDialog, pickFromList, showTaxAnalysis
- `logic.ts` 1330L — Accounting voucher entry — pure logic (no React). — exports: INVOICE_BASES, SINGLE_ENTRY_BASES, isInvoiceMode, isDoubleMode, modesFor, MODE_LABELS, defaultMode, partySign, +38

## components/tally/screens/vouchers/extras/

- `BankAllocation.tsx` 185L — "Bank Allocations for : <bank ledger>" sub-screen (TallyPrime payment-cheque): Transaction Type Amount Cheque/DD 10,000.00 Inst No. — exports: TRANSACTION_TYPE_LABEL, BankAllocationDialog
- `BillAllocation.tsx` 449L — "Bill-wise Details for : <ledger>" sub-screen (TallyPrime payment-billwise). — exports: BILL_TYPE_LABEL, parseDue, BillAllocationDialog
- `CostAllocation.tsx` 290L — "Cost Allocations for : <ledger>" sub-screen. — exports: CostAllocationDialog
- `PartyDetails.tsx` 415L — "Party Details" sub-screen of an invoice (TallyPrime: shown after the party is selected; Ctrl+I "More Details" brings it back): Dispatch… — exports: REGISTRATION_LABEL, defaultParty, PartyDetailsDialog
- `PrintVoucher.tsx` 993L — Voucher printing: a print preview (modal) of · a GST Tax Invoice for Sales / Purchase / Credit Note / Debit Note, or · a voucher slip for… — exports: isInvoiceBase, stateCodeOf, PrintPreview, buildInvoice
- `UpiQr.tsx` 58L — UPI payment QR of a printed sales invoice / POS receipt (lib/tally/upi.ts): the QR as an SVG (one path, 4-module quiet zone, crisp edges)… — exports: UpiQr
- `cells.tsx` 510L — Field cells for the voucher sub-screens (bill-wise, cost, bank, party details). — exports: PopupSelect, DrCrInput, OptionalDateInput, SubBar, SubScreen

## components/tally/screens/vouchers/inventory/

- `InventoryForm.tsx` 788L — Inventory Voucher Creation / Alteration (TallyPrime look): [ Stock Journal ] No. — exports: InventoryForm
- `ItemGrid.tsx` 314L — Item grid of an inventory voucher: one row per stock item Name of Item | [Godown] | [Due on] | Quantity | Rate | per | Amount plus a tota… — exports: ItemGrid
- `create.ts` 28L — Alt+C from the item / godown lists of an inventory voucher: opens the inventory-masters "Creation (Secondary)" dialog and resolves with t… — exports: createInventoryMaster
- `model.ts` 504L — Inventory vouchers — the pure part (no React): which layout each voucher base uses, the editable draft, draft ⇄ voucher conversion, valid… — exports: INVENTORY_BASES, inventoryInfo, VOUCHER_SWITCH_KEYS, emptyLine, filledLines, withTrailing, emptyDraft, perFactor, +10

## components/tally/shell/

- `CloudSync.tsx` 243L — Cloud-mode pieces around the books (see components/tally/TallyApp.tsx): BootScreen before the books show: "Downloading… X of Y", offline… — exports: CLOUD_USER_KEY, rememberCloudUser, BootScreen, AutoSave, SignedOutNotice
- `Shell.tsx` 1017L — The TallyPrime-style window (4.x–6.x chrome): ┌ header ─ brand ─ MANAGE: K:Company Y:Data Z:Exchange ─ [G:Go To] ─ O E M P F1 ─ ❐ ✕ ┐ ├ t… — exports: DEFAULT_BUTTONS, Shell, KeyCaption, layoutButtons

## components/tally/ui/

- `Dialog.tsx` 172L — Modal boxes: · DialogFrame — a TallyPrime sub-screen: white box with a bold underlined heading, drawn over the dimmed (#B6BCBF) main area… — exports: DialogFrame, CloseButton, ConfirmBox, AlertBox
- `Dialogs.tsx` 403L — Common small dialogs: Change Date (F2), Change Period (Alt+F2), and the "Go To / Switch To" search list (Alt+G / Ctrl+G, §3.21). — exports: ChangeDateDialog, ChangePeriodDialog, changeDate, changePeriod, GotoDialog, dateLabel
- `Form.tsx` 998L — Tally-style keyboard forms. — exports: useForm, TForm, FieldRow, FormSection, TextInput, MultiLineInput, YesNoInput, AmountInput, +5
- `ListPopup.tsx` 274L — The Tally selection list ("List of Ledger Accounts", "List of Groups" …, §3.10) shown on the right side of the work area while a select f… — exports: SIDE_SLOT_ID, filterOptions, useListView, ListPopup, PickBox, PickValue
- `MenuPanel.tsx` 208L — Tally menu box (Gateway of Tally, List of Masters, Display More Reports …). — exports: assignHotkeys, HotLabel, MenuPanel
- `Report.tsx` 300L — Report building blocks (Day Book, Trial Balance, Ledger Vouchers, Stock Summary …). — exports: ReportTable, FLEX_COLUMN, columnWidth, useRowPitch, ReportCaption

## components/ui/

- `LazyToaster.tsx` 25L — Mounts the toast container after the page is idle. — exports: LazyToaster
- `RouteProgress.tsx` 110L — Thin brand-coloured bar at the top of the window while the next page loads. — exports: RouteProgress
- `SonnerToaster.tsx` 20L — The toast container. — exports: SonnerToaster
- `accordion.tsx` 56L — exports: Accordion, AccordionContent, AccordionItem, AccordionTrigger
- `badge.tsx` 33L — exports: Badge, badgeVariants
- `button.tsx` 72L — exports: Button, buttonVariants
- `card.tsx` 55L — exports: Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle
- `controls.tsx` 131L — exports: Checkbox, Popover, PopoverAnchor, PopoverContent, PopoverTrigger, RadioGroup, RadioGroupItem, Switch, +4
- `dialog.tsx` 147L — exports: Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, +7
- `dropdown-menu.tsx` 81L — exports: DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
- `field.tsx` 57L — Accessible form field wrapper: label, hint, error (aria-describedby / aria-invalid wired by the caller via the returned ids). — exports: Field, fieldAria
- `input.tsx` 50L — Native <select>: best UX on phones, zero JS. — exports: fieldClasses, Input, NativeSelect, Textarea
- `label.tsx` 23L — exports: Label
- `misc.tsx` 74L — exports: Skeleton, Separator, Alert, EmptyState
- `select.tsx` 80L — exports: Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue
- `table.tsx` 63L — exports: Table, TableBody, TableCell, TableHead, TableHeader, TableRow
- `tabs.tsx` 48L — exports: Tabs, TabsContent, TabsList, TabsTrigger
- `toaster.tsx` 36L — toast.success('Saved') / toast.error('…') / toast.info('…') / toast('…', options) A thin proxy around `sonner`: the library is imported o… — exports: toast

## content/pages/

- `about.ts` 333L — ABOUT — default content. — exports: aboutPage
- `bulk-order.ts` 511L — BULK ORDER — default content for /bulk-order (en + hi). — exports: bulkOrderPage
- `catalog.ts` 173L — CATALOG DOWNLOAD (lead capture) — default content. — exports: catalogPage
- `contact.ts` 179L — CONTACT — default content. — exports: contactPage
- `dealership.ts` 275L — DEALERSHIP / BECOME A RESELLER — default content. — exports: dealershipPage
- `fabric-guide.ts` 447L — FABRIC GUIDE — default content. — exports: fabricGuidePage
- `factory.ts` 312L — OUR FACTORY — default content. — exports: factoryPage
- `helpers.ts` 53L — page-level structured-data toggles (FAQ schema is emitted by the FAQ block itself) — exports: b, withIds, img
- `home.ts` 626L — HOME — default content (manufacturer-first). — exports: home
- `how-to-order.ts` 589L — HOW TO ORDER AND PAY — default content, English + Hindi (both are real stored content, not a browser translation). — exports: howToOrderPage
- `index.ts` 48L — Default content for the built-in pages. — exports: DEFAULT_PAGES, getDefaultPage
- `payments.ts` 274L — PAYMENTS — default content, English + Hindi. — exports: paymentsPage
- `privacy.ts` 213L — PRIVACY POLICY — STARTER DRAFT written around India's Digital Personal Data Protection Act, 2023 (DPDP Act). — exports: privacyPage
- `private-label.ts` 481L — PRIVATE LABEL / OEM — default content. — exports: privateLabelPage
- `returns.ts` 272L — RETURNS, EXCHANGE AND REFUNDS — default content, English + Hindi. — exports: returnsPage
- `shipping.ts` 268L — SHIPPING AND DELIVERY — default content, English + Hindi. — exports: shippingPage
- `size-guide.ts` 281L — SIZE GUIDE — default content. — exports: sizeGuidePage
- `terms.ts` 261L — TERMS AND CONDITIONS — STARTER DRAFT. — exports: termsPage
- `uniforms.ts` 455L — UNIFORMS (school / corporate / teams) — default content. — exports: uniformsPage

## emails/

- `AbandonedCart.tsx` 64L — MARKETING mail: sent only with reminder consent, carries the one-click unsubscribe link. — exports: AbandonedCart
- `AdvanceReceived.tsx` 18L — "Advance received" (B2B): the same receipt as PaymentReceived with the advance wording — order confirmed for production, balance payable… — exports: AdvanceReceived
- `B2BApproval.tsx` 88L — approved → wholesale access; rejected → reason + how to re-apply — exports: B2BApproval
- `Delivered.tsx` 60L — return / exchange window from settings; 0 → the sentence is left out — exports: Delivered
- `Dispatched.tsx` 98L — courier parcel (AWB) or transport / lorry (LR number) — exports: Dispatched
- `EnquiryAutoReply.tsx` 63L — the visitor's own message, echoed back so they know what we received — exports: EnquiryAutoReply
- `Message.tsx` 110L — Small "someone wrote to you / something changed" mails that share one shape: - quote_message new message from the sales team in the quote… — exports: Message
- `OrderConfirmation.tsx` 117L — amount the customer still has to pay to confirm the order (0 when paid / COD) — exports: OrderConfirmation
- `Otp.tsx` 65L — One-time code (COD confirmation). — exports: Otp
- `OverduePayment.tsx` 92L — credit due date (yyyy-mm-dd) when the order is on credit terms — exports: OverduePayment
- `PaymentReceived.tsx` 116L — 'advance' = B2B part payment that starts production (see AdvanceReceived.tsx) — exports: PaymentReceived
- `PaymentRejected.tsx` 70L — order page where the customer can re-submit the UTR or pay another way — exports: PaymentRejected
- `ProductionUpdate.tsx` 117L — localised stage name, e.g. — exports: ProductionUpdate
- `QuoteAccepted.tsx` 80L — order page with the advance-payment options — exports: QuoteAccepted
- `QuoteReceived.tsx` 81L — what the buyer asked for: product + total quantity — exports: QuoteReceived
- `QuoteSent.tsx` 112L — quotation lines + extra charges (amounts before GST) — exports: QuoteSent
- `RefundProcessed.tsx` 68L — true when the refund went back through the payment gateway (card / UPI / netbanking) — exports: RefundProcessed
- `ReturnUpdate.tsx` 126L — staff's resolution notes (shown to the customer) — exports: RETURN_TYPE_LABELS, RETURN_STATUS_LABELS, ReturnUpdate
- `ReviewRequest.tsx` 65L — MARKETING mail: sent only to customers who opted in; carries the one-click unsubscribe link. — exports: ReviewRequest
- `StaffAlert.tsx` 37L — Internal alert to the team (English only, like the admin panel). — exports: StaffAlert
- `StatusUpdate.tsx` 149L — Statuses announced with this generic template (dispatched / delivered / refunded have their own). — exports: StatusUpdate
- `components.tsx` 580L — Shared, branded building blocks for every transactional e-mail (React Email). — exports: color, defineEmail, greeting, Layout, P, Cta, Panel, SectionTitle, +5

## ./

- `eslint.config.mjs` 67L — exports: default
- `instrumentation.ts` 38L — Next.js instrumentation hook (project root). — exports: register, onRequestError
- `next.config.ts` 103L — Content-Security-Policy. — exports: default
- `playwright.config.ts` 62L — End-to-end tests (see docs/TESTING.md). — exports: default
- `playwright.tally.config.ts` 49L — End-to-end tests for /admin/tally (tests/e2e/tally/*.spec.ts). — exports: default
- `postcss.config.mjs` 9L — exports: default
- `proxy.ts` 136L — proxy.ts (Next.js 16 name for middleware.ts) 1. — exports: proxy, config
- `tailwind.config.ts` 126L — Design tokens — "premium industrial-textile". — exports: default
- `vitest.config.ts` 19L — /_.test.ts', 'tests/rls/_ — exports: default

## lib/account/

- `actions.ts` 223L — Customer account actions: addresses, profile, password, business (B2B) application. — exports: saveAddressAction, deleteAddressAction, setDefaultAddressAction, updateProfileAction, changePasswordAction, applyForBusinessAction
- `data.ts` 186L — Reads for the customer account area. — exports: ORDERS_PAGE_SIZE, getAccountOverview, listOrders, getOrderDetail, listInvoiceOrders, listAddresses, getLoginMethods
- `i18n.ts` 56L — Translator for a server action. — exports: actionI18n, parseForm
- `order-rules.ts` 68L — What a customer may do with an order from the account page (pure, unit-tested). — exports: payCta, returnWindow, isOpenReturn
- `post-sign-in.ts` 57L — Runs once after every successful sign-in (password, phone OTP, Google, e-mail link). — exports: afterSignIn
- `redirect.ts` 21L — 303 redirect to a same-site path. — exports: seeOther, cookieLocale
- `schemas.ts` 104L — Account input schemas (pure → unit-tested). — exports: BUSINESS_TYPES, MONTHLY_VOLUMES, businessSchema, profileSchema, changePasswordSchema, addressFormSchema, MAX_ADDRESSES

## lib/

- `actions.ts` 123L — Standard wrappers for Server Actions. — exports: saveProduct, staffAction, userAction, publicAction, formDataToObject, parseInput
- `audit.ts` 46L — Write one row to `audit_log`. — exports: audit
- `brand.ts` 24L — Built-in brand mark: the Star Wolf emblem (star + wolf + swoosh) in orange and white on a transparent background. — exports: BRAND_EMBLEM, BRAND_NAME, brandName
- `cache.ts` 34L — Cache tags for on-demand revalidation (ISR). — exports: CACHE_TAGS, invalidate
- `csv.ts` 76L — RFC-4180 CSV helpers (exports for your CA, product import/export). — exports: toCsv, csvResponse, parseCsv, parseCsvObjects
- `env.ts` 97L — Central, typed access to environment variables. — exports: publicEnv, SITE_URL, isSupabaseConfigured, serverEnv, appSecret
- `sanitize.ts` 130L — Rich text from the admin editors (product descriptions, rich-text blocks, blog). — exports: sanitizeRichText, sanitizeCustomHtml, sanitizePlainText
- `utils.ts` 115L — ₹1,23,456 (Indian digit grouping). — exports: cn, formatINR, formatNumber, formatDate, round2, slugify, truncate, stripHtml, +8

## lib/admin/catalog/

- `csv-format.ts` 115L — Column contract for the product CSV (export, template and import all use it). — exports: PRODUCT_COLUMNS, VARIANT_COLUMNS, CSV_COLUMNS, CSV_COLUMN_HELP, LIST_SEPARATOR, splitList, formatTiers, parseTiers
- `import.ts` 515L — first non-empty value of a product column within the product's rows — exports: IMPORT_MAX_ROWS, IMPORT_MAX_BYTES, runProductImport
- `marketing-actions.ts` 137L — Approve / reject a pending review, or unpublish an approved one. — exports: saveCoupon, setCouponActive, deleteCoupon, moderateReview
- `product-actions.ts` 647L — Save the whole product editor in one go: product row → variants (update / insert / delete, or deactivate when a variant appears in past o… — exports: saveProduct, bulkSetProductStatus, duplicateProduct, deleteProduct, removeDemoData, translateProductToHindi, saveInventory
- `queries.ts` 751L — Categories flattened in tree order (children under their parent) for selects and filters. — exports: catalogDb, parseImages, getCategoryOptions, getSizeChartOptions, productFilters, listProducts, emptyProduct, getProductForEdit, +14
- `route-guard.ts` 44L — Guard for admin ROUTE HANDLERS (CSV export / import): verified session + permission, read from `profiles` on the server. — exports: guardAdminRoute
- `schemas.ts` 388L — Zod schemas for the admin catalog (products, variants, tiers, categories, collections, size charts, coupons). — exports: SLUG_PATTERN, HEX_PATTERN, GST_RATES, GENDERS, PRODUCT_STATUSES, PRICE_VISIBILITIES, COUPON_TYPES, text, +19
- `service.ts` 146L — Helpers shared by the catalog server actions (not actions themselves). — exports: chunk, parseEditorInput, dbMessage, slugTaken, freeSlug, syncFaqs, fetchAll
- `taxonomy-actions.ts` 266L — Persist a drag-and-drop order: `ids` are siblings in their new order. — exports: saveCategory, reorderCategories, deleteCategory, saveCollection, deleteCollection, searchPickerProducts, saveSizeChart, deleteSizeChart
- `types.ts` 183L — View types shared by the admin catalog pages (server) and editors (client).

## lib/admin/content/

- `blog-actions.ts` 125L — Create or update a post. — exports: saveBlogPost, deleteBlogPost
- `faq-actions.ts` 114L — Create / update a FAQ in one of the page-level groups (product & category FAQs are edited on those screens). — exports: saveFaq, setFaqActive, deleteFaq, reorderFaqs
- `faq-scopes.ts` 20L — FAQ groups editable in Admin → Content → FAQs. — exports: FAQ_SCOPES, FAQ_SCOPE_VALUES
- `messages-flat.ts` 75L — "namespace.path.to.key" — the same key the `translations` table uses — exports: loadMessageDefaults, messageArguments
- `nav-defaults.ts` 70L — Pair the English and Hindi versions of a built-in menu (same structure, same order). — exports: NAV_MENUS, builtInMenu
- `navigation-actions.ts` 215L — Deleting a parent also deletes its sub-items (FK cascade). — exports: saveNavItem, deleteNavItem, setNavItemActive, reorderNavItems, seedDefaultMenu, resetMenu
- `redirect-actions.ts` 192L — CSV import: columns `from,to,status` (header row optional, status defaults to 301). — exports: saveRedirect, setRedirectActive, deleteRedirect, importRedirects
- `redirect-rules.ts` 77L — Validation for the redirects manager (pure, isomorphic). — exports: cleanFromPath, cleanToPath, createsLoop
- `shared.ts` 54L — Small Zod helpers shared by the admin content actions (isomorphic). — exports: optionalText, optionalId, idList, hrefSchema, optionalUrl, persistOrder
- `testimonial-actions.ts` 193L — exports: saveTestimonial, deleteTestimonial, reorderTestimonials, saveClientLogo, deleteClientLogo, reorderClientLogos
- `translation-actions.ts` 66L — Save the override for one UI string. — exports: saveTranslation

## lib/admin/

- `counts.ts` 35L — Sidebar badge counters: things that are waiting for a human. — exports: getAdminCounts
- `customers-actions.ts` 193L — Customer & B2B account mutations. — exports: approveB2b, rejectB2b, updateCredit, addCustomerNote
- `customers.ts` 406L — Reads for Customers & B2B accounts. — exports: CREDIT_TERMS, creditTermsLabel, B2B_STATUS_LABELS, BUSINESS_TYPE_LABELS, GST_PORTAL_SEARCH_URL, reviewGstin, customerFilters, listCustomers, +5
- `dashboard-actions.ts` 96L — Server actions behind the staff notification bell (components/admin/NotificationBell.tsx). — exports: loadStaffNotifications, markNotificationsRead
- `dashboard.ts` 644L — Dashboard aggregations. — exports: PERIOD_KEYS, PERIOD_LABELS, istDay, addDays, makePeriod, todayPeriod, yesterdayPeriod, resolvePeriod, +7
- `dispatch-actions.ts` 407L — Dispatch actions. — exports: createShipmentsAction, manualShipmentAction, batchLabelsAction, markDispatchedAction, syncTrackingAction, syncAllTrackingAction, trackingUpdateAction
- `dispatch.ts` 280L — Read side of the dispatch screen: ready queue, in transit, delivery failures / RTO. — exports: OPEN_SHIPMENT, TRANSIT_SHIPMENT, EXCEPTION_SHIPMENT, getDispatchData
- `enquiries-actions.ts` 185L — Mutations for the enquiries inbox. — exports: replyToEnquiry, setEnquiryStatus, assignEnquiry, addEnquiryNote
- `enquiries.ts` 445L — Reads for the enquiries inbox. — exports: ENQUIRY_STATUSES, ENQUIRY_TYPES, ENQUIRY_STATUS_LABELS, ENQUIRY_STATUS_TONE, ENQUIRY_TYPE_LABELS, isUuid, listAssignableStaff, enquiryFilters, +6
- `list.ts` 54L — Helpers for server-side paginated admin lists driven by URL search params. — exports: param, listParams, withParams, ilikeTerm, istRange
- `nav.ts` 129L — badge counter key (see lib/admin/counts.ts) — exports: ADMIN_NAV
- `orders-actions.ts` 543L — Admin order mutations. — exports: updateOrderStatusAction, holdOrderAction, releaseOrderAction, cancelOrderAction, confirmCodAction, recordPaymentAction, verifyPaymentAction, issueRefundAction, +4
- `orders.ts` 358L — Read side of the admin order screens (+ a few helpers shared by the quotes, samples, returns, production and dispatch screens: staff list… — exports: profileMap, staffList, parseAddress, customerOf, customizationSummary, getNotes, privateFileHref, PAYMENT_STATES, +8
- `production-actions.ts` 224L — Forward path of an order through the factory; a card dragged several stages ahead walks it step by step. — exports: moveJobAction, updateJobAction, createJobAction
- `production.ts` 143L — Read side of the production board. — exports: BOARD_ORDER_STATUSES, getProductionBoard
- `quotes-actions.ts` 347L — Admin quote pipeline. — exports: moveQuoteAction, assignQuoteAction, priceFromTiersAction, saveQuotationAction, sendQuotationAction, convertQuoteAction, postStaffMessageAction
- `quotes.ts` 370L — Read side of the admin quote (RFQ) pipeline. — exports: QUOTE_STATUSES, parseRequestItems, parseFiles, parseLines, parseCharges, requestedPieces, isExpired, addDays, +5
- `reports.ts` 1089L — Admin → Reports. — exports: REPORT_KEYS, reportKeySchema, REPORT_TITLES, reportQuerySchema, lenientReportQuery, monthLabel, rangePresets, allocateGstByRate, +5
- `returns-actions.ts` 121L — Approve / reject / mark received / refunded / exchanged / close a return, exchange or defect claim. — exports: updateReturnAction
- `returns.ts` 178L — Read side of the admin returns / exchanges / defect-claims screens. — exports: RETURN_STATUSES, RETURN_TYPES, RETURN_STATUS_LABELS, RETURN_STATUS_TONE, RETURN_TYPE_LABELS, RETURN_NEXT, returnFilters, fetchReturns, +1
- `samples-actions.ts` 258L — Admin sample workflow: requested → (charges set) → paid → dispatched → approved / rejected. — exports: setSampleChargesAction, markSamplePaidAction, rejectSamplePaymentAction, dispatchSampleAction, sampleOutcomeAction
- `samples.ts` 114L — Read side of the admin sample screens (paid samples before a bulk order). — exports: SAMPLE_STATUSES, SAMPLE_STATUS_LABELS, SAMPLE_STATUS_TONE, sampleBuyer, sampleFilters, fetchSamples, getSampleDetail
- `team-actions.ts` 248L — What ends up stored: admins set exactly what they ticked; a non-admin can only add/remove areas they hold, so anything else the member al… — exports: inviteTeamMember, updateTeamPermissions, setTeamRole, removeTeamMember
- `team.ts` 57L — Everyone who can open /admin: admins first, then staff by name. — exports: listTeam, getTeamMember, countAdmins, isPermission, grantablePermissions

## lib/admin/settings/

- `actions.ts` 535L — Admin-side checks on top of the storage schemas in lib/data/settings-schema.ts. — exports: saveSettingsAction, saveTaxSettings, saveShippingZone, deleteShippingZone, savePincodeRules, deletePincodeRule, testShippingQuote
- `load.ts` 66L — sections that have been saved at least once (the others still show defaults) — exports: loadAdminSettings

## lib/ai/

- `translate.ts` 333L — "Translate with AI, then review" (page builder + product editor). — exports: isAiTranslateConfigured, splitLongText, chunkParts, translateToHindi

## lib/auth/

- `actions.ts` 266L — Authentication server actions (Supabase Auth: e-mail + password, phone OTP, Google). — exports: signInWithPasswordAction, signUpAction, requestPhoneOtpAction, verifyPhoneOtpAction, signInWithGoogleAction, requestPasswordResetAction, updatePasswordAction
- `permissions.ts` 61L — Admin areas. — exports: PERMISSIONS, PERMISSION_LABELS, can, isStaffRole
- `schemas.ts` 227L — Auth input schemas + pure helpers (no server imports → unit-tested in tests/unit/auth-schemas.test.ts). — exports: normalizeIndianMobile, toE164, mobileSchema, optionalMobileSchema, emailSchema, PASSWORD_MIN, PASSWORD_MAX, passwordSchema, +10
- `session.ts` 102L — The signed-in user + profile, verified with the Supabase Auth server (`getUser()`, never the unverified cookie). — exports: AuthError, getSessionUser, requireUser, requireStaff, requirePermission, assertUser, assertPermission, assertAdmin, +1

## lib/cart/

- `actions.ts` 391L — A cart row belongs to the visitor only if it matches their user id or their cookie token. — exports: addToCartAction, addBulkMatrixAction, uploadCartFileAction, updateQtyAction, removeLineAction, applyCouponAction, removeCouponAction
- `customization-defaults.ts` 12L — "No customization" — in its own dependency-free module so client components can import it cheaply. — exports: EMPTY_CUSTOMIZATION
- `customization.ts` 87L — Customization chosen for a bulk matrix (stored in cart_items.customization on every line of the product). — exports: cartFileSchema, cartCustomizationSchema, parseCustomization, hasPaidCustomization, hasCustomization, bulkCustomizationCharges, EMPTY_CUSTOMIZATION
- `events.ts` 12L — Tiny client-side event bus so the header badge updates when the cart changes, without a global store. — exports: CART_EVENT, emitCartUpdated
- `server.ts` 214L — carts.token for a guest cookie value: retail = the cookie itself, bulk = a UUID derived from it. — exports: CART_COOKIE, MAX_LINE_QTY, cartToken, resolveVisitor, findCart, ensureCart, countCarts, getCartCounts
- `service.ts` 215L — CONTRACT (implemented by the catalog/cart module; consumed by checkout). — exports: lineNeedsQuote, buildCartView, getCartView, markCartConverted
- `summary.ts` 127L — Check a coupon against a cart with what is known before checkout (items value, channel, this buyer's history when signed in). — exports: evaluateCartCoupon, getCartSummary

## lib/checkout/

- `access.ts` 82L — Who may open an order's pay / confirmation pages: · the signed-in owner (orders.user_id) or staff, or · anyone holding the signed link `?… — exports: orderAccessToken, verifyOrderAccess, getAccessibleOrder, orderPaths
- `actions.ts` 726L — city / state resolved from the PIN code (auto-fill) — exports: getCheckoutSummaryAction, applyCheckoutCouponAction, removeCheckoutCouponAction, saveCheckoutContactAction, placeOrderAction, startPaymentAction, confirmRazorpayPaymentAction, getPaymentStatusAction, +3
- `calc.ts` 197L — Checkout price calculation — PURE (no I/O), unit-tested in tests/unit/checkout-pricing.test.ts. — exports: calculateCheckout
- `coupons.ts` 111L — An order "counts" for first-order / per-buyer coupon rules unless it was cancelled or is an online-payment attempt that was never paid (t… — exports: loadCouponForBuyer, redeemCoupon, releaseCoupon
- `i18n.ts` 42L — Translator for a checkout / tracking server action. — exports: actionI18n, translateFieldErrors
- `methods.ts` 24L — "Pay to our account" needs real bank details or a UPI ID in Admin → Settings → Bank. — exports: bankTransferAvailable, paymentMethodsFor
- `order-view.ts` 85L — customer-visible events only, oldest first — exports: loadOrderView
- `orders.ts` 197L — What the customer should pay online right now: not yet confirmed → what is needed to confirm (B2B advance, otherwise the total) minus wha… — exports: amountDueNow, paymentStateOf, isAwaitingRecentOnlinePayment, isFreshPurchase, orderContact, startRazorpayPayment, OTP_MAX_ATTEMPTS, sendCodOtp, +1
- `pricing.ts` 196L — state typed / selected by the customer; a reliable PIN lookup overrides it — exports: priceCheckout, toCheckoutSummary
- `schema.ts` 123L — Checkout input schemas (isomorphic). — exports: paymentMethodSchema, cartKindSchema, checkoutSchema, summaryRequestSchema, orderRefSchema, razorpayCallbackSchema, bankTransferSchema, trackSchema
- `track-action.tsx` 119L — Public order tracking (/track): order number + the phone number used on the order. — exports: trackOrderAction
- `types.ts` 93L — Types shared by the checkout server actions and client components (no runtime code).

## lib/data/

- `blocks-library.ts` 82L — One saved section, or null when it does not exist, is malformed, or Supabase is not connected. — exports: getSavedBlock, listSavedBlocks
- `catalog.ts` 632L — What an anonymous visitor may see of the wholesale tiers, per the admin setting. — exports: productImageSchema, productSpecSchema, sizeChartRowsSchema, productHref, toCategoryView, toProductCard, getCategories, getCategory, +13
- `content.ts` 182L — Published posts in the requested language (falls back to English posts when no Hindi posts exist). — exports: getTestimonials, getClientLogos, getBlogPosts, getBlogPost, getNavigation
- `pages.ts` 170L — true when the requested locale has no real translation and English is shown instead — exports: defaultToView, getPublishedPage, listPublicPages, pathToSlug, slugToPath
- `settings-schema.ts` 239L — Site settings: one row per section in `site_settings` (key → jsonb), edited in Admin → Settings. — exports: brandSchema, contactSchema, legalSchema, socialSchema, bankSchema, statSchema, statsSchema, commerceSchema, +9
- `settings.ts` 54L — Public site settings (brand, contact, GSTIN, bank details, shipping rules …), cached + tag-revalidated. — exports: getSiteSettings, getPrivateSetting, brandLocation

## lib/demo/

- `catalog.ts` 722L — DEMO CATALOG — clearly labelled sample data (is_demo = true). — exports: DEMO_CATEGORIES, DEMO_SIZE_CHARTS, DEMO_PRODUCTS, DEMO_VARIANTS, DEMO_TIERS, DEMO_FAQS

## lib/documents/

- `numbers.ts` 103L — Document number series (gap-free per calendar year, generated in Postgres): Proforma PI-2026-00001 · issued when a B2B order is created f… — exports: ensureProformaNumber, ensureInvoiceNumber, ensureCreditNoteNumber
- `urls.ts` 23L — URLs of generated PDF documents (served by app/api/documents/*). — exports: invoiceUrl, quotePdfUrl, packingSlipUrl, creditNoteUrl

## lib/enquiries/

- `actions.ts` 90L — Public enquiry / dealership / catalog-download form (contact-form block). — exports: submitEnquiryAction
- `schema.ts` 82L — Plain text only, trimmed and capped. — exports: ENQUIRY_TYPES, enquirySchema, ENQUIRY_ERROR_KEYS

## lib/i18n/

- `actions.ts` 24L — Remember the visitor's language on their profile (the NEXT_LOCALE cookie is set by the locale proxy). — exports: savePreferredLanguage
- `messages.ts` 102L — UI strings. — exports: MESSAGE_NAMESPACES, loadMessages, pickMessages
- `navigation.tsx` 26L — Locale-aware Link: `<Link href="/products">` renders `/hi/products` on Hindi pages. — exports: Link
- `request.ts` 22L — exports: default
- `routing.ts` 47L — English lives at `/…`, Hindi at `/hi/…` (real, stored translations – not a browser script). — exports: locales, defaultLocale, localeNames, localeHtmlLang, routing, isLocale, splitLocale, localePath, +1

## lib/images/

- `blurhash.ts` 41L — blurhash → tiny BMP data URL for next/image `placeholder="blur"`. — exports: blurhashToDataURL

## lib/india/

- `states.ts` 173L — Indian states / UTs with GST state codes (first two digits of a GSTIN). — exports: INDIAN_STATES, STATE_NAMES, isIndianState, stateCodeOf, stateNameOfCode, sameState, guessStateFromPincode

## lib/insights/analytics/

- `activity.ts` 178L — Who did what in the books, from `tally_record_history`: the live feed, today's summary, the day × hour heatmap and changes per person. — exports: businessHistory, feedItem, latestFeed, daySummary, activityHeatmap, changesPerPerson
- `core.ts` 318L — Shared, pure computations over a Dataset (memoised per Dataset). — exports: cached, figures, expenseHeads, moneyAccounts, moneyTotal, AGE_BUCKETS, AGE_LABELS, ageBucket, +5
- `money.ts` 328L — Money in and out of cash and bank, from the books: every cash/bank line of every entry that counts, grouped the owner's way ("where money… — exports: CATEGORY_LABELS, movements, categoryKey, totalsOfMovements, forecast, bankRecon, cheques, voucherOf
- `tax.ts` 252L — GST and TDS in plain numbers, per month, from the books' tax ledger lines. — exports: nextMonthDay, gstr1Due, gstr3bDue, gstMonth, gstBalance, tdsMonths, tdsBalance, taxDue
- `trends.ts` 256L — Comparisons, sparklines, month series and per-party / per-item sales for the dashboard-style views (home, money, profit, taxes, stock, gl… — exports: fmt, comparison, months, monthsLastYear, monthFigures, fyFlags, partyAmounts, itemSales, +5

## lib/insights/

- `bills.ts` 411L — The bill index: every sales / purchase bill and credit / debit note of the company — live ones from the books and deleted ones from the h… — exports: BILL_STATUS_WORDS, BILL_STATUS_HELP, movementsByBill, billIndex, billById, billCounts
- `dataset.ts` 188L — Build a `Dataset` (one company's books + history + people) from plain rows. — exports: DEFAULT_SETTINGS, companiesOf, pickCompany, personFrom, rowsFromRecords, NoCompanyError, buildDataset, personName, +1
- `demo.ts` 1044L — Demo data for the owner pages (no Supabase keys, `?demo=1`, the e2e harness, unit tests): the Tally two-year sample company + realistic,… — exports: DEMO_RAMESH, DEMO_PRIYA, DEMO_OWNER, DEMO_PEOPLE, DEMO_LABEL, demoDataset, buildDemo
- `events.ts` 120L — Tally events that are not record changes (opened Tally, printed, exported, backup, sync conflict resolved, device heartbeat …), saved to… — exports: EVENT_NAME_RE, MAX_DETAIL_KEYS, MAX_DETAIL_STRING, trimEventDetail, logTallyEvent
- `format.ts` 190L — Plain-language formatting for the owner pages: ₹ in Indian style (₹4.2 lakh, ₹1.35 crore), dates as "3 Dec 2026 (Thu)", times in India ti… — exports: inr, inrShort, inrSigned, num, pct, change, weekdayOf, day, +13
- `frame.ts` 197L — The page frame every insights page shares (side rail, header with search / company / period pickers, breadcrumbs, "last updated", notices). — exports: STALE_HOURS, buildFrame
- `history.ts` 597L — Version history of Tally records, from `tally_record_history` (server-written on every save): · deriveOp — the op rule the database trigg… — exports: deriveOp, OP_LABELS, KIND_WORDS, NOISE_KINDS, displayOp, currentData, versionsOf, createdInfo, +7
- `ledgers.ts` 336L — What each Tally ledger and voucher IS, in the owner's words. — exports: classify, ledgerName, isParty, partyOf, BASE_WORDS, BASE_HELP, baseOf, voucherLabel, +9
- `pages.ts` 188L — Page / nav registry of /admin/insights. — exports: INSIGHTS_BASE, INSIGHTS_PAGES, pageById, recordHref
- `periods.ts` 228L — Periods of the shared period picker (Today / This week / This month / This FY / Last FY / Custom) and the comparison periods every number… — exports: PERIOD_KEYS, PERIOD_LABELS, monthStart, monthEnd, shiftMonths, shiftYears, fyStartOf, fyEndOf, +8
- `query.ts` 116L — The shared URL state of every insights page: company, period (+ custom from/to), tab, search text, page number, sort and page-specific fi… — exports: SHARED_KEYS, toSearchParams, parseQuery, sharedParams, hrefWith, selfHref
- `sentences.ts` 133L — The shared plain-language sentence builder. — exports: billRefText, voucherSentence, enteredBy, fullSentence
- `types.ts` 173L — Owner insights (/admin/insights) — shared data types.

## lib/insights/flags/

- `helpers.ts` 158L — Small helpers shared by the red-flag rules (lib/insights/flags/rules/*). — exports: fingerprintOf, entryOf, cashLines, counterpartyOf, groupBy, daysBetweenDates, istDate, historyIn, +9
- `index.ts` 129L — Red-flag runner: runs every enabled rule for a period, adds the rule's title / severity / why, applies the owner's reviews (kept only whi… — exports: thresholdOf, contextFor, runRule, runFlags, countFlags, FLAG_RULES, ruleById
- `registry.ts` 102L — Every red-flag rule, in the order the help page lists them (grouped by area). — exports: FLAG_RULES, ruleById
- `types.ts` 114L — Red-flag rule contract. — exports: SEVERITY_ORDER, SEVERITY_LABELS, CATEGORY_LABELS

## lib/insights/flags/rules/

- `altered-after-creation.ts` 49L — Bills changed after they were first saved (amount, party or GST changes are critical). — exports: alteredAfterCreation
- `altered-after-gst-filed.ts` 45L — Bills made, changed or deleted for a month whose GST return was already filed. — exports: alteredAfterGstFiled
- `altered-after-payment.ts` 61L — A bill changed after money was received or paid against it. — exports: alteredAfterPayment
- `back-dated-entry.ts` 46L — Entries made with a date well before the day they were typed in. — exports: backDatedEntry
- `bank-unreconciled.ts` 63L — Bank entries not matched with the bank statement (no bank date) for more than N days. — exports: bankUnreconciled
- `cancelled-bills.ts` 47L — Cancelled bills and entries: still listed in Tally but count as nothing. — exports: cancelledBills
- `cash-loan-limit.ts` 53L — Loans or deposits taken or repaid in cash, ₹20,000 or more. — exports: cashLoanLimit
- `cash-payment-limit.ts` 63L — Cash paid to one person above ₹10,000 in a day. — exports: cashPaymentLimit
- `cash-receipt-limit.ts` 86L — Cash of ₹2,00,000 or more received from one person in a day, in one transaction or for one bill. — exports: cashReceiptLimit
- `cash-sales-not-deposited.ts` 127L — Cash from sales / receipts that stayed in the cash box (not deposited in the bank or spent) for more than N days. — exports: cashSalesNotDeposited
- `closed-period-change.ts` 49L — Entries of a financial year that ended long ago were added, changed or deleted. — exports: closedPeriodChange
- `credit-note-after-sale.ts` 54L — A credit note (sales return / price cut) to a customer soon after a sale to them. — exports: creditNoteAfterSale
- `deleted-bills.ts` 41L — Deleted bills and entries (from the server history: the record's last content survives the delete). — exports: deletedBills
- `deleted-masters.ts` 32L — Customers, suppliers, accounts, items or employees deleted. — exports: deletedMasters
- `duplicate-bill-number.ts` 66L — Two purchase bills with the same supplier bill number, or two sales bills with the same number in a year. — exports: duplicateBillNumber
- `duplicate-payment.ts` 58L — The same amount paid to the same party twice within a few days. — exports: duplicatePayment
- `edit-burst.ts` 62L — Many changes or deletions by one person in a short time. — exports: editBurst
- `edit-log-tampering.ts` 31L — Tally's own edit log (audit trail) was changed or deleted. — exports: editLogTampering
- `employee-added-and-paid-same-month.ts` 64L — An employee created and paid in the same month (the "ghost employee" check). — exports: employeeAddedAndPaid
- `expense-spike.ts` 69L — An expense head that jumped well above its average of the three months before. — exports: expenseSpike
- `future-dated-entry.ts` 48L — Entries dated in the future when they were typed in. — exports: futureDatedEntry
- `journal-moves-cash.ts` 37L — Journal entries that move cash or bank balances (money should move only through payments, receipts, contras). — exports: journalMovesCash
- `journal-write-off.ts` 65L — A journal entry that writes off what a customer owes (or what you owe a supplier). — exports: journalWriteOff
- `large-discount.ts` 66L — Sales bills with a big discount on an item, or a discount line that is a big share of the bill. — exports: largeDiscount
- `many-cancellations.ts` 57L — One person cancelling or deleting many entries within a week. — exports: manyCancellations
- `negative-cash.ts` 40L — A cash ledger below zero at the end of a day — impossible in real life, so an entry is wrong or missing. — exports: negativeCash
- `negative-stock.ts` 31L — Items whose stock quantity is below zero at the end of the period. — exports: negativeStock
- `new-party-large-first-payment.ts` 61L — A party's very first payment is large and comes soon after the party was created. — exports: newPartyLargeFirstPayment
- `new-party-paid-same-day.ts` 48L — A payment to a party that was created the same day (or a day before). — exports: newPartyPaidSameDay
- `opening-balance-changed.ts` 69L — Opening balances (ledgers, stock) or the books' start date changed. — exports: openingBalanceChanged
- `round-amount-payments.ts` 57L — Payments in big round figures (₹50,000, ₹1,00,000…), grouped per party per month. — exports: roundAmountPayments
- `salary-outside-payroll.ts` 50L — Salary or staff-advance payments made outside payroll, when the company runs payroll in Tally. — exports: salaryOutsidePayroll
- `sale-below-cost.ts` 57L — Items sold below what they cost you (average cost on the day of the sale). — exports: saleBelowCost
- `split-under-limit.ts` 73L — Payments or bills split into smaller parts on one day, each under a legal limit, together above it: · cash payments each ≤ ₹10,000 to one… — exports: splitUnderLimit
- `stock-written-off.ts` 92L — Stock that disappeared from the books: stock counts that found less than the books said, stock transfers that only take stock out, and jo… — exports: stockWrittenOff
- `supplier-advance-unadjusted.ts` 50L — Advances paid to suppliers that no bill has used up after N days. — exports: supplierAdvanceUnadjusted
- `supplier-bank-changed.ts` 65L — A supplier's bank account details changed shortly before a payment to them. — exports: supplierBankChanged
- `suspense-usage.ts` 36L — Entries posted to a Suspense account (a parking place for amounts nobody could explain). — exports: suspenseUsage
- `unadjusted-on-account.ts` 54L — Money received or paid "on account" (not against a bill) that is still not matched to a bill. — exports: unadjustedOnAccount
- `unusual-hours.ts` 63L — Entries saved late at night or on a Sunday. — exports: unusualHours

## lib/insights/server/

- `actions.ts` 217L — Mark a red flag "Checked – OK" or "Needs action", with a note. — exports: saveFlagReviewAction, clearFlagReviewAction, saveInsightsSettingsAction, saveInsightsTargetsAction, saveDashboardLayoutAction
- `layout.ts` 44L — The owner's saved dashboard layout (insights_settings key `layout.<user id>`): widget order, hidden widgets and the chosen preset. — exports: parseLayout, loadDashboardLayout
- `load.ts` 450L — Server loader for the owner pages: reads the cloud copy of the books Tally saves (`tally_records`), its history (`tally_record_history`),… — exports: mapHistoryRow, mapEventRow, mapReviewRow, mapSettings, mapPeople, defaultHistorySince, loadInsights, loadErrorText
- `page.ts` 53L — Shared start of every /admin/insights page: permission check (`insights`), load the books (cloud, or demo when Supabase is not configured… — exports: insightsPage

## lib/insights/views/

- `activity.ts` 1371L — Activity and audit (section H), from the server-written history (`tally_record_history`) and the event log (`tally_events`). — exports: ACTIVITY_TABS, daySummaryLine, eventRowVM, timelineItemVM, filteredHistory, buildActivityVM, deletedRows, numberingRows, +2
- `flags.ts` 295L — The red-flag inbox (section I): every rule over the period (default: this financial year), newest and most serious first, with filters fo… — exports: STATUS_WORDS, flagItemVM, buildFlagsVM
- `glance.ts` 128L — "Business at a glance" widget for the /admin dashboard: four numbers and the serious red flags, each linking into /admin/insights. — exports: buildGlanceVM
- `help.ts` 237L — "Help — what these words mean": accounting words in one plain line each, what each kind of Tally entry is, and every red-flag rule with w… — exports: GLOSSARY, buildHelpVM
- `home.ts` 1405L — Dashboard ("How is my business doing?"): question tiles, KPI strip with sparklines and comparisons, period table, margins, cash runway, a… — exports: buildHomeVM, lowStockCount
- `money.ts` 783L — Money ("How much money do I have?"): where money came from and went, each cash / bank book, the 90-day forecast, bank reconciliation, che… — exports: MONEY_TABS, DEFAULT_LARGE, buildMoneyVM
- `parts.ts` 123L — Small view-model parts shared by the sales, purchases, record, activity, flags and search view models: figures, chips, tabs, people and d… — exports: personVM, diffVM, LIST_CAP, capped, matches
- `profit.ts` 378L — Profit ("Am I making a profit?"): Tally's Profit & Loss A/c told in plain words, step by step, with margins, the previous period and the… — exports: buildProfitVM
- `purchases.ts` 269L — Purchases and bills to pay (basic section D): supplier bills with what is due when (overdue / this week / later), suppliers with what you… — exports: PURCHASE_TABS, dueRows, buildPurchasesVM
- `record.ts` 1426L — The universal record detail (/admin/insights/record/<id>): ONE layout for a bill, payment, any entry, a party or other ledger, a stock it… — exports: RECORD_TABS, eventWord, deviceOf, detailText, buildRecordVM, printVM
- `sales.ts` 1209L — Sales and bills (section C): every sales bill with its payment status, customers and who is late, products / categories / months / states… — exports: SALES_TABS, billRowVM, partyAgeing, lastPayment, partyRowVM, receivedFromCustomers, invoiceStatusChips, statusFilter, +6
- `search.ts` 280L — Global search (basic section L): one box finds bills and entries (number, supplier bill no., note, party, amount — "45000", "45,000" or "… — exports: STOCK_BASES, SEARCH_LIMIT, highlight, buildSearchVM
- `stock.ts` 271L — Stock ("What's in stock?"): every item with quantity on hand, value, rate, low / negative badges and its last movement, as on the end of… — exports: buildStockVM
- `taxes.ts` 411L — Taxes ("What tax do I have to pay, and by when?"): what is due next, GST month by month (collected, claimable, to pay, returns filed and… — exports: TAX_TABS, buildTaxesVM

## lib/media/

- `actions.ts` 204L — The media library is shared by several admin areas (product photos, page builder, client logos, brand logo), so browsing / uploading / ed… — exports: uploadMediaAction, createMediaUploadUrlAction, finalizeMediaUploadAction, listMediaAction, updateMediaAction, deleteMediaAction
- `process.ts` 53L — Normalise an uploaded photo ONCE, at upload time: · auto-rotate from EXIF (phone photos), strip metadata (sharp drops it by default) · ca… — exports: processImage, computeBlurhash
- `store.ts` 142L — Store one validated file in the public `media` bucket under `<folder>/<yyyy>/<random>.<ext>` and create its `media` row. — exports: toMediaItem, listMedia, ingestMedia
- `types.ts` 67L — Media library types + constants shared by server actions and client components (isomorphic). — exports: MEDIA_FOLDERS, DIRECT_UPLOAD_THRESHOLD, MEDIA_MAX_BYTES, MEDIA_ACCEPT, cleanFolder, formatBytes

## lib/monitoring/

- `index.ts` 102L — Error reporting entry point for server code. — exports: isControlFlowError, buildLogLine, reportError, captureException, isSentryConfigured, parseDsn
- `sentry.ts` 249L — Minimal Sentry forwarder – no SDK. — exports: parseDsn, stripQuery, parseStack, buildEvent, buildEnvelope, isSentryConfigured, captureException

## lib/notifications/

- `actions.ts` 106L — Initial data for the customer bell: the signed-in user's latest notifications + unread count. — exports: getMyNotifications, saveNotificationPreferences
- `context.ts` 170L — Everything one dispatch needs, loaded once per event. — exports: loadBase, supportEmail, emailContext, loadProfile, loadOrder, loadQuote, suppressionFor, alreadyLogged
- `deliver.tsx` 287L — `mail(OrderConfirmation, props)` → subject + element, with the props checked against the template. — exports: mail, wa, deliverToCustomer, alertStaff
- `dispatch.ts` 123L — Event → handler. — exports: dispatch
- `email.ts` 75L — shown as the sender name when EMAIL_FROM is not set — exports: isEmailConfigured, fromAddress, sendEmail
- `events.ts` 42L — Notification contract.
- `handler-utils.ts` 120L — Short bilingual strings for WhatsApp variables and in-app notifications. — exports: say, money, PAYMENT_METHOD_LABELS, paymentMethodLabel, orderTotals, toEmailAddress, orderItems, invoiceAttachment, +3
- `handlers-b2b.ts` 654L — What the buyer asked for: product + total pieces. — exports: quoteReceived, quoteSent, quoteAccepted, quoteRejected, quoteMessage, sampleStatus, enquiryReceived, enquiryReply, +3
- `handlers-orders.ts` 731L — exports: orderPlaced, paymentReceived, paymentSubmitted, paymentRejected, paymentOverdue, refundProcessed, orderStatus, orderProduction, +6
- `index.ts` 19L — Fire a notification. — exports: notify
- `links.ts` 42L — Absolute, locale-prefixed URL for links inside e-mails and WhatsApp messages. — exports: absoluteUrl, unsubscribeToken, readUnsubscribeToken, unsubscribeUrl, preferencesUrl
- `log.ts` 50L — template key, e.g. — exports: logMessage
- `paths.ts` 30L — Every site path used in e-mails, WhatsApp messages and in-app notifications — in one place, so a route rename is a one-line change. — exports: customerPaths, adminPaths
- `routing.ts` 283L — Pure routing rules for notifications (unit-tested in tests/unit/notifications-routing.test.ts). — exports: pickLanguage, MARKETING_EVENTS, categoryFor, normalizeEmail, toWhatsAppNumber, staffRecipients, DEFAULT_PREFS, parsePrefs, +10
- `suppression.ts` 67L — Is the address unsubscribed from marketing mail? — exports: isMarketingSuppressed, setMarketingSubscription
- `whatsapp-links.ts` 103L — Click-to-chat links (wa.me) with a prefilled message. — exports: orderWhatsAppLink, paymentWhatsAppLink, quoteWhatsAppLink, productWhatsAppLink, enquiryWhatsAppLink, customerWhatsAppLink
- `whatsapp-templates.ts` 143L — WhatsApp Business (Cloud API) message templates — the single place that names them. — exports: WHATSAPP_TEMPLATES, WHATSAPP_LANGUAGE_CODES, isTemplateEnabled, cleanTemplateParam, buildTemplatePayload
- `whatsapp.ts` 63L — True when the Cloud API credentials exist. — exports: isWhatsAppApiConfigured, sendWhatsAppTemplate, customerWhatsAppLink, enquiryWhatsAppLink, orderWhatsAppLink, paymentWhatsAppLink, productWhatsAppLink, quoteWhatsAppLink, +2

## lib/orders/

- `customer-actions.ts` 289L — Customer-initiated order actions (used by the account order page and the public tracking page). — exports: cancelOrderAction, requestReturnAction, submitOrderFeedbackAction
- `service.ts` 197L — taxable unit price (GST-exclusive) — exports: createOrder, addOrderEvent, transitionOrder, amountRequiredToConfirm
- `state-machine.ts` 176L — Order status state machine (pure, unit-tested). — exports: ORDER_STATUSES, canTransition, nextStatuses, TERMINAL_STATUSES, ACTIVE_STATUSES, customerCanCancel, isPaidStatus, ORDER_STATUS_LABELS, +8

## lib/pagebuilder/

- `actions.ts` 809L — Page-builder server actions. — exports: openPageForEdit, createPage, duplicatePage, deletePage, createLanguageVersion, saveDraft, publishPage, saveVersion, +13
- `define.ts` 106L — Block definition contract (isomorphic – safe to import in the editor). — exports: BLOCK_CATEGORY_LABELS, defineBlock
- `drafts.ts` 526L — Page-builder persistence (trusted server code – callers authorise first). — exports: PREVIEW_COOKIE, PREVIEW_TOKEN_TTL_SECONDS, isBuiltInSlug, defaultBlocks, settingsFromPage, readDraftSettings, getPageRow, loadBaseDoc, +8
- `history.ts` 298L — Editor command history (pure, isomorphic). — exports: HISTORY_LIMIT, COALESCE_WINDOW_MS, MAX_ANIMATION_DELAY, applyCommand, createHistory, historyReducer, canUndo, canRedo, +2
- `registry.ts` 81L — Block registry (isomorphic): every block type's definition — Zod schema, defaults, editor fields, metadata. — exports: BLOCK_DEFINITIONS, getBlockDefinition, createBlock, parseBlockProps
- `templates.ts` 251L — Page templates for "New page" (isomorphic). — exports: PAGE_TEMPLATES, getPageTemplate, buildTemplateBlocks
- `types.ts` 154L — Page-builder data model (isomorphic). — exports: ANIMATION_PRESETS, ANIMATION_LABELS, HEAVY_ANIMATIONS, MAX_HEAVY_BLOCKS_PER_PAGE, BACKGROUNDS, SPACINGS, ALIGNMENTS, blockStyleSchema, +8
- `validation.ts` 368L — Page-builder validation + prop walkers (pure, isomorphic – used by the editor, the server actions and the unit tests). — exports: SEO_TITLE_MAX, SEO_DESCRIPTION_MAX, MAX_BLOCKS_PER_PAGE, RESERVED_SLUGS, slugSchema, isReservedSlug, draftSettingsSchema, pageSettingsSchema, +13

## lib/payments/

- `razorpay.ts` 150L — Minimal Razorpay REST client (no SDK → smaller serverless bundle). — exports: isRazorpayConfigured, toPaise, fromPaise, createRazorpayOrder, fetchRazorpayOrderPayments, fetchRazorpayPayment, createRazorpayRefund, verifyCheckoutSignature, +1
- `reconcile.ts` 232L — Turns verified Razorpay entities into ledger rows. — exports: resolveOrderForPayment, paymentKindFor, recordRazorpayCapture, recordRazorpayFailure, recordRazorpayRefund
- `service.ts` 363L — Payment ledger service. — exports: settleOrder, recordCapturedPayment, recordFailedPayment, submitBankTransfer, verifyManualPayment, recordManualPayment, recordRefund
- `upi.ts` 42L — UPI deep link + QR for "pay to our account" (bank transfer flow). — exports: upiPayLink, isValidVpa, upiQrDataUrl
- `webhook-events.ts` 56L — Webhook idempotency on (provider, event_id) in `webhook_events`. — exports: claimWebhookEvent, finishWebhookEvent

## lib/pdf/

- `access.ts` 75L — Who may download a generated document (app/api/documents/*): · staff with one of the permissions for that document · the customer who own… — exports: isUuid, documentToken, authorizeDocument, pdfResponse, documentError
- `documents.ts` 814L — Document builders: plain data in → PDF bytes out. — exports: buildQuotePdf, deriveInvoiceRows, buildInvoicePdf, buildPackingSlipPdf, splitCreditAmount, buildCreditNotePdf
- `generate.ts` 249L — CONTRACT (B2B/documents module). — exports: generateInvoicePdf, generateQuotePdf, generatePackingSlipPdf, generateCreditNotePdf, mergePdfs
- `layout.ts` 434L — Small layout engine on top of pdf-lib for business documents (quote, invoices, packing slip, credit note): A4, margins, wrapped text, tab… — exports: A4, MARGIN, INK, MUTED, RULE, TINT, pdfSafe, pdfMoney, +3

## lib/pricing/

- `coupons.ts` 79L — items value in customer-facing terms (GST-inclusive for D2C) — exports: evaluateCoupon, COUPON_ERROR_KEYS
- `gst.ts` 246L — GST engine (pure functions, unit-tested in tests/unit/gst.test.ts). — exports: isInterState, computeTotals, amountInWords
- `tiers.ts` 163L — B2B tier pricing + quote engine (pure, unit-tested). — exports: sortTiers, tierFor, tierLabel, priceRange, validateTiers, customizationCost, buildQuoteLines, quoteLineUnitTotal, +1

## lib/quotes/

- `access.ts` 144L — How the buyer proved the quote is theirs. — exports: isUuid, resolveBuyerQuote, signQuoteFiles, loadQuoteExtras, withPaymentStatus, loadSavedAddresses
- `actions.ts` 338L — Product picker: empty query → featured bulk products, otherwise a name / fabric search. — exports: searchRfqProductsAction, loadRfqProductAction, loadRfqContextAction, uploadQuoteFileAction, submitQuoteRequestAction
- `buyer-actions.ts` 249L — Accept the quotation → B2B order + proforma invoice → advance payment. — exports: acceptQuoteAction, rejectQuoteAction, sendQuoteMessageAction
- `schema.ts` 238L — Shapes of the jsonb columns on `quotes` + the RFQ form input (isomorphic: used by the client wizard for types and by the server for valid… — exports: BUSINESS_TYPES, MAX_RFQ_FILES, MAX_RFQ_PRODUCTS, MAX_RFQ_FILE_BYTES, RFQ_FILE_ACCEPT, todayIST, addDays, daysUntil, +16
- `service.ts` 512L — CONTRACT (implemented by the B2B module; used by the admin quote pipeline and the customer quote pages). — exports: priceQuoteRequest, saveQuotation, sendQuotation, expireQuoteIfDue, convertQuoteToOrder, setQuoteStatus, postQuoteMessage
- `totals.ts` 33L — The one place quotation totals are computed (save, PDF and conversion to an order all call it): B2B prices are GST-exclusive; a line's un… — exports: quotationTotals

## lib/reviews/

- `actions.ts` 112L — has a delivered order containing this product (database function `has_purchased`) — exports: getReviewStateAction, submitReviewAction
- `data.ts` 82L — display name the buyer chose, or null → the UI shows "Verified buyer" — exports: getProductReviews, toReviewSummary

## lib/samples/

- `actions.ts` 243L — The sample belongs to the caller: signed-in owner, or guest holding the quote's access token. — exports: requestSampleAction, submitSamplePaymentAction, respondSampleAction
- `service.ts` 86L — Staff-side sample operations for the admin quote / sample screens. — exports: verifySamplePayment, updateSample

## lib/security/

- `bot.ts` 60L — Bot protection for public forms (enquiry, RFQ, OTP, checkout): 1. — exports: HONEYPOT_FIELD, FORM_TIME_FIELD, TURNSTILE_FIELD, isTurnstileEnabled, checkBot, botFieldsFromFormData
- `cron.ts` 18L — Guard for /api/cron/* routes. — exports: rejectIfNotCron
- `rate-limit.ts` 75L — Fixed-window rate limiter backed by Postgres (`check_rate_limit` RPC), so limits hold across serverless instances. — exports: getClientIp, rateLimit, LIMITS
- `tokens.ts` 53L — HMAC-signed, expiring tokens: draft-preview links, unsubscribe links, guest order access. — exports: signToken, verifyToken, safeEqual, generateOtp, hashOtp, sha256

## lib/seo/

- `catalog-facts.ts` 195L — True when the site runs without Supabase and therefore shows the labelled sample catalog. — exports: DEMO_MODE, sortSizes, spanText, parseProductImages, getIndexableCatalog, buildCategoryFacts, getCategoryFacts, configuredCity, +4
- `jsonld.ts` 359L — JSON-LD builders. — exports: absoluteUrl, ORGANIZATION_ID, WEBSITE_ID, organizationJsonLd, websiteJsonLd, breadcrumbJsonLd, faqJsonLd, howToJsonLd, +4
- `llms.ts` 411L — Wholesale price of one product as far as the visibility setting allows — otherwise null. — exports: buildLlmsTxt, markdownResponse
- `merchant-feed.ts` 179L — Active variants (anon client + RLS → only variants of published products). — exports: loadFeedVariants, buildMerchantFeed
- `metadata.ts` 100L — One metadata builder for every route: unique title + description, canonical, hreflang (en / hi / x-default), Open Graph and Twitter cards. — exports: fillBrand, buildMetadata, noindexMetadata
- `programmatic.tsx` 722L — Programmatic SEO landing pages generated from the catalog (never thin duplicates): /manufacturer/<product-type>-manufacturer-in-<city> →… — exports: listProgrammaticPaths, listIndexableProgrammaticPaths, resolveProgrammaticPage
- `xml.ts` 44L — Minimal XML helpers for the feeds and the image sitemap. — exports: xmlEscape, xmlTag, xmlResponse

## lib/shipping/

- `actions.ts` 77L — CONTRACT (implemented by the checkout/shipping module; used by the product page pincode check). — exports: checkPincodeAction
- `config.ts` 60L — Shipping rules used everywhere a charge / ETA is quoted: the global rules from Admin → Settings → Shipping plus the active state-wise zones. — exports: getShippingConfig
- `delhivery.ts` 360L — Delhivery B2C ("Express") adapter (https://one.delhivery.com/developer-portal). — exports: normalizeDelhiveryStatus, delhiveryProvider
- `manual.ts` 45L — "Manual" provider: no courier API. — exports: manualProvider
- `pincode.ts` 174L — always a name from lib/india/states.ts (or null) so GST place-of-supply logic can rely on it — exports: normalizeStateName, getPincodeRule, lookupPincode
- `provider.ts` 146L — Courier integration contract. — exports: getShippingProvider, fallbackTrackingUrl
- `rules.ts` 126L — Shipping charge rules (pure, unit-tested). — exports: findZone, quoteShipping, estimateDeliveryDates
- `service.ts` 751L — CONTRACT (implemented by the checkout/shipping module; used by admin dispatch + shipping webhooks). — exports: resolveShipmentStatus, createShipmentForOrder, recordManualShipment, markDispatched, applyTrackingUpdate, syncTracking, batchLabels, correctShippingAddress
- `shiprocket.ts` 424L — Shiprocket adapter (https://apidocs.shiprocket.in). — exports: normalizeShiprocketStatus, shiprocketProvider

## lib/storage/

- `uploads.ts` 170L — Validated uploads. — exports: UPLOAD_RULES, sniffKind, validateUpload, storeFile, publicUrl, signedUrl, storeBytes

## lib/supabase/

- `admin.ts` 29L — SERVICE-ROLE client. — exports: isAdminClientConfigured, createAdminClient
- `client.ts` 23L — Browser Supabase client (anon key + the signed-in user's session; RLS applies). — exports: createClient
- `public.ts` 24L — Cookie-less anon client for PUBLIC, cacheable reads (published products, categories, pages, blog). — exports: createPublicClient
- `server.ts` 42L — Cookie-bound server client: acts AS THE SIGNED-IN USER, so RLS applies. — exports: createClient

## lib/tally-doc/

- `build.ts` 436L — Builds the Tally docs from docs/tally-docs: reads _sections.json and every <section>/*.md, renders the Markdown, checks frontmatter, link… — exports: CONTENT_FILE, SEARCH_FILE, DEFAULT_DOCS_DIR, resolveDocsDir, formatIssue, stableStringify, buildDocs, compareWithDisk
- `content.ts` 64L — Server-side reader of the generated docs content (content.generated.json, written by `node scripts/tally-docs.mjs build`). — exports: getSections, getSection, getPage, pageCount, allSlugs, startHere, popularPages, DOC_BASE
- `embed.ts` 132L — Reference tables built from the app's own data (the Help screen's shortcuts and feature guide, the Learn glossary), so the docs never dri… — exports: EMBED_KINDS, isEmbedKind, embedTables, embedHeadings, embedSearchEntries
- `markdown.ts` 588L — Markdown subset → HTML for the Tally user docs (docs/tally-docs/README.md §4): headings h2–h4 with anchor ids, paragraphs, bold, italic,… — exports: escapeHtml, slugId, isKeyCombo, keyComboHtml, parseFrontmatter, renderMarkdown
- `paths.ts` 23L — URL constants and helpers of the Tally docs, shared by the build, the route and the client search (pure, no imports). — exports: DOC_BASE, SHOTS_BASE, SEARCH_INDEX_URL, SEARCH_EVENT, sectionUrl, pageUrl, pageKey
- `search.ts` 271L — Fuzzy search over the Tally docs (client-safe, no dependencies). — exports: normalize, tokenize, prepareIndex, editDistance, matchQuality, search, pageSearchEntry, buildSearchIndex
- `types.ts` 101L — Types shared by the Tally user docs (/tally/doc): the generated content file (lib/tally-doc/content.generated.json), the search index (pu…

## lib/tally/

- `access.ts` 33L — Who may open /admin/tally. — exports: TALLY_PUBLIC, TALLY_PATH, tallyUserKey, localBooksKeyFor
- `calc.ts` 169L — TallyPrime calculator arithmetic (Ctrl+N calculator pane and in-field calculation). — exports: normaliseExpression, isExpression, evaluateExpression, parseAmountExpression, parseQtyExpression, formatCalcValue
- `defaults.ts` 368L — Predefined masters every new company starts with (same set as TallyPrime): 28 groups (15 primary + 13 sub-groups), "Cash" and "Profit & L… — exports: DEFAULT_FEATURES, DEFAULT_CONFIG, GROUP_SEEDS, BALANCE_SHEET_LIABILITY_ORDER, BALANCE_SHEET_ASSET_ORDER, VOUCHER_TYPE_SEEDS, defaultCompany, seedCompany, +4
- `format.ts` 376L — Tally-style formatting and parsing: dates ("1-Apr-26"), Indian digit grouping ("1,00,000.00"), Dr/Cr balances, and lenient input parsing… — exports: MONTHS, MONTHS_LONG, WEEKDAYS, round2, roundTo, formatAmount, formatDrCr, formatQty, +23
- `gstin.ts` 121L — Offline GSTIN / UIN validation (Alt+L "Validate GSTIN" in ledger and party masters). — exports: gstinCheckChar, PAN_HOLDER, validateGstin
- `ids.ts` 12L — Random v4 UUID (records are created offline, so ids are generated on the client). — exports: newId
- `pwa.ts` 38L — Offline app (PWA) of /admin/tally: names shared by the page side (components/tally/pwa/TallyPwa.tsx), sign-out (lib/tally/signout.ts) and… — exports: TALLY_SW_URL, TALLY_CACHE_PREFIX, TALLY_CLOUD_USER_KEY, tallyScope, forgetTallyCaches
- `sample.ts` 1707L — Sample books: a realistic Indian garment manufacturer (Maharashtra, GSTIN 27…) with a full year of entries — for demos ("Load Sample Comp… — exports: SAMPLE_COMPANY_NAME, SAMPLE_VOUCHER_COUNT, createSampleCompany, createLargeDataset, MULTI_YEAR_SAMPLE_NAME, MULTI_YEAR_VOUCHERS_PER_YEAR, createMultiYearSample
- `signout.ts` 133L — Sign-out clean-up for the accounts books (/admin/tally). — exports: forgetBooksScript, forgetBooksHtml, forgetBooksResponse
- `types.ts` 1560L — Accounts books (/admin/tally) — data model. — exports: KINDS
- `upi.ts` 74L — UPI payment request on sales invoices (TallyPrime 4+ "Payment QR code"): the company's UPI ID (VPA) and payee name (Company Alteration →… — exports: isValidVpa, vpaProblem, upiUri, upiPayee, upiPayment

## lib/tally/engine/

- `bills.ts` 191L — Bill-wise details (receivables / payables by invoice). — exports: billKey, dueDateOf, billMovements, pendingBills, billHistory, onAccountTotal
- `books.ts` 1338L — Books — a derived, read-only view of ONE company at one store version, with the indexes every screen needs (group tree, per-ledger postin… — exports: ACCOUNTING_BASES, STOCK_BASES, TRACKED_INVOICE_BASES, stockMovedByNote, defaultInward, Books, ItemCost, numericPartOf, +4
- `cheque.ts` 339L — Cheque printing (TallyPrime: bank ledger "Enable cheque printing" / "Set cheque books", Banking → Cheque Printing). — exports: CTS_2010, chequeLayout, chequeLayoutErrors, chequeDateDigits, chequeWords, chequeFigures, splitChequeWords, isChequeEntry, +7
- `consolidate.ts` 752L — Company tools (company-tools area): · Group Company consolidation — Balance Sheet, Profit & Loss, Trial Balance and Group Summary of the… — exports: isGroupCompany, memberCandidates, groupMembers, mergeLines, consolidatedBalanceSheet, consolidatedProfitAndLoss, consolidatedTrialBalance, consolidatedGroupSummary, +10
- `costing.ts` 339L — Cost centre reports (Display More Reports > Statements of Accounts > Cost Centres). — exports: centreChildren, centreSubtree, centrePostings, ledgerCostPostings, costBalance, centreBalance, categorySummary, centreLedgerBreakup, +3
- `credit-limit.ts` 130L — Credit limits of Sundry Debtors (TallyPrime: ledger "Credit Limit"). — exports: creditLimitOf, creditLimitBreaches, creditLimitRows
- `forex.ts` 835L — Multi-currency (forex) — TallyPrime "Enable multiple currencies". — exports: RATE_KIND_LABEL, rateKindFor, sortedRates, rateOn, rateRowOn, upsertRate, lastVoucherRate, defaultRate, +22
- `gst-composition.ts` 914L — GST composition scheme (s.10 CGST Act) — pure computations over `Books` (no React): cmp08 FORM GST CMP-08, the quarterly statement-cum-ch… — exports: COMPOSITION_CATEGORIES, categoryOf, isCompositionDealer, INTEREST_RATE, quarterOf, quartersOfYear, gstr4DueDate, cmpDocOf, +8
- `gst-filing.ts` 1941L — GST return filing — pure computations over `Books` (no React): gstinCheckChar / gstinValid GSTIN check character (mod-36 Luhn, CBIC GSTIN… — exports: gstinCheckChar, gstinProblem, gstinValid, RETURN_NAME, returnPeriod, portalDateOf, PORTAL_UQC, uqcOfLine, +20
- `gst-reports.ts` 1228L — GST returns — pure computations over `Books` (no React): gstDocs every Sales / Purchase / Credit Note / Debit Note of a period, classifie… — exports: GSTIN_PATTERN, b2clLimit, gstDocOf, AATO_5_CRORE, AATO_10_CRORE, aatoFromBooks, fyYearOf, fyTurnover, +10
- `gst-returns.ts` 2439L — Advanced GST — pure computations over `Books` (no React): parsePortalJson GSTR-2A / GSTR-2B JSON downloaded from the GST portal → normali… — exports: emptyHeads, stateCodeOf, uqcCode, nicDate, portalDate, periodOf, periodRange, periodLabel, +34
- `gst.ts` 283L — GST on invoices (Sales / Purchase / Credit Note / Debit Note). — exports: stateFromGstin, GST_RATE_CHANGE_2025, gstRateDate, slabRate, rateFromDetails, gstRateOf, ledgerGstRate, hsnOf, +4
- `interest.ts` 256L — Interest calculations (Display More Reports > Statements of Accounts > Interest Calculations). — exports: INTEREST_PER_LABELS, INTEREST_ON_LABELS, INTEREST_ROUNDING_LABELS, interestParamsOf, roundInterest, interestOnRanges, balanceRanges, ledgerInterest, +1
- `inventory-reports.ts` 1471L — Inventory reports — pure computations over `Books` (no React): itemPeriod opening / inwards / outwards / closing of one item for a period… — exports: VALUATIONS, valuationLabel, mainGodownId, godownSubtree, itemPeriod, categorySubtree, stockSummary, categorySummary, +11
- `job-work.ts` 1154L — Job Work — TallyPrime "Job Order Processing" (F11 → Enable Job Order Processing). — exports: JOB_ORDER_BASE, JOB_WORK_BASES, orderKindOf, isJobOrder, jobWorkVoucherTypesToActivate, roundQty, costRateOf, componentsFromBom, +19
- `lut.ts` 144L — Export under LUT / bond (zero-rated supply without payment of IGST, IGST Act s.16 and CGST Rule 96A). — exports: EXPORT_TYPE_LABEL, exportKindOf, lutValidTo, lutValidOn, lutProblem, lutWarning, exportTypeFor, exportSupplyOf, +2
- `opening-stock.ts` 50L — Opening stock split by godown / batch (StockItem.openingAllocations, written by Split Company Data). — exports: openingAllocationsOf, hasOpeningSplit, keepOpeningSplit
- `payroll-statutory.ts` 1748L — Payroll statutory for India (TallyPrime F11 "Enable Payroll Statutory"): pure calculations, no React. — exports: STATUTORY_PAY_TYPES, statutoryTypeInfo, statutoryTypesFor, STATUTORY_TYPE_TITLE, PF_DEFAULTS, ESI_DEFAULTS, PT_RULES, ptRule, +48
- `payroll.ts` 908L — Payroll engine (TallyPrime "Maintain Payroll"): pure calculations over the store records — no React. — exports: PAY_HEAD_TYPES, payHeadTypeInfo, CALCULATION_LABEL, ATTENDANCE_TYPE_LABEL, defaultAffectNet, payHeadEffect, roundPay, slabAmount, +19
- `reminders.ts` 162L — Reminder letters (TallyPrime: Outstandings → Receivables → Print → Reminder Letter): one letter per party with overdue bills — the compan… — exports: overdueBills, reminderParties, reminderLetter, reminderLetters, reminderText, reminderPlainText
- `stat-payment.ts` 88L — Statutory payments and adjustments — one shared registry. — exports: registerStatTax, statTaxes, statTax
- `statements.ts` 411L — Financial statements built on Books: Trial Balance, Balance Sheet, Profit & Loss. — exports: trialBalance, groupChildrenLines, balanceSheet, profitAndLoss
- `stock-adv.ts` 815L — Advanced inventory — pure computations over `Books` (no React): isBatchItem / itemBatches / batchSummary / batchVouchers batch-wise stock… — exports: PRIMARY_BATCH, batchLabel, itemEntries, isBatchItem, itemBatches, activeBatches, batchItems, batchVouchers, +14
- `tds.ts` 2325L — TDS / TCS engine (tds-tcs area) — TallyPrime "Enable Tax Deducted at Source" and "Enable Tax Collected at Source" for business payments (… — exports: DEDUCTEE_TYPES, deducteeTypeLabel, isIndividualType, isCompanyType, isNonResidentType, isValidPan, isValidTan, TDS_NATURE_SEEDS, +51

## lib/tally/export/

- `letters.ts` 200L — Cheques and reminder letters as PDF (pdf-lib, standard Helvetica — so "Rs." instead of ₹; pdfSafe() cleans every text). — exports: chequesPdf, reminderLettersPdf
- `pdf.ts` 1161L — Direct PDF downloads (pdf-lib, standard Helvetica faces — no font files): · tablesToPdf(): any report → A4, portrait or (automatically, w… — exports: PDF_MIME, ellipsize, wrapText, tablesToPdf, vouchersToPdf
- `qr.ts` 430L — QR Code encoder (ISO/IEC 18004) for short texts such as UPI payment links (lib/tally/upi.ts): byte mode (UTF-8), error correction level M… — exports: QR_MAX_VERSION, QR_BLOCKS_M, QrTooLongError, qrDataCodewords, qrCapacity, gfMul, rsGenerator, rsRemainder, +11
- `table.ts` 116L — The report table every download is made from (the same shape as components/tally/core/export.tsx ExportTable), and the cell rules shared… — exports: excelSerial, classify, cellText, boldRowSet, numericColumns, plainTitle
- `xlsx.ts` 487L — Real Excel workbooks (.xlsx, Office Open XML SpreadsheetML), no dependency. — exports: XLSX_MIME, xmlText, columnLetter, sheetNames, xlsxParts, tablesToXlsx, tablesToXlsxSync
- `zip.ts` 267L — Minimal ZIP writer / reader (no dependency) for the .xlsx writer, the compressed backup and the multi-report ".zip of separate files". — exports: crc32, utf8, canDeflate, deflateRaw, inflateRaw, zipStore, zip, isZip, +2

## lib/tally/import/

- `xlsx-read.ts` 363L — Read Excel workbooks (.xlsx, Office Open XML SpreadsheetML) without a dependency. — exports: XlsxReadError, decodeXmlText, formatKind, excelSerialToISO, numberText, cellRef, readXlsx

## lib/tally/security/

- `crypto.ts` 187L — WebCrypto helpers for Security Control and TallyVault (no dependencies). — exports: PASSWORD_ITERATIONS, VAULT_ITERATIONS, randomBytes, toBase64, fromBase64, constantTimeEqual, hashPassword, verifyPassword, +7
- `guard.ts` 222L — Security Control — who is logged in to which company, and the ONE check every protected action goes through (`deniedAction`, used by scre… — exports: sessions, AccessDeniedError, isSecured, usersOf, rolesOf, findUser, restrictions, login, +7
- `permissions.ts` 357L — Security Control — the permission model (pure; no React, no store writes). — exports: ACCESS_LABELS, ACCESS_CHOICES, MASTER_GROUP_OF, FACILITIES, accessesOf, DATA_ENTRY_DISALLOW, PRESET_ROLES, parseEntry, +8
- `vault.ts` 322L — TallyVault — encryption of one company's books at rest (IndexedDB) and in the cloud. — exports: TallyVault

## lib/tally/store/

- `autosync.ts` 208L — Auto-save and background sync (cloud mode). — exports: RETRY_MS, AutoSync
- `edit-log.ts` 521L — Edit Log — the audit trail of a company's books (TallyPrime "Enable Edit Log"; for companies under the Companies Act, 2013 it is the audi… — exports: EDIT_LOG_SKIP, EDIT_LOG_IGNORED_FIELDS, setEditLogUser, editLogUser, editLogEnabled, editLogLocked, withEditLogImport, importNote, +9
- `idb.ts` 282L — Minimal promise wrapper around IndexedDB (no dependency). — exports: CHUNK_PREFIX, dbName, openLocalDb, memoryDb
- `remote-supabase.ts` 46L — Supabase implementation of TallyRemote (browser, signed-in user's session; RLS applies). — exports: supabaseRemote
- `store.ts` 634L — TallyStore — the in-memory + IndexedDB copy of the books. — exports: TallyStore, sameJson, makeRecord, tallyStore
- `sync.ts` 441L — Cloud sync for the books. — exports: MAX_ROW_BYTES, RejectedRowsError, MAX_PUSH_CHARS, pushChunks, defaultSaveLock, SyncEngine

## lib/tally/tallyxml/

- `encoding.ts` 101L — Byte ⇄ text for Tally XML files. — exports: decodeTallyBytes, encodeTallyText
- `export.ts` 416L — buildTallyXml — books → a Tally XML file in the SAME format as the file the company was imported from: · same envelope (HEADER, REQUESTDE… — exports: buildNames, exportTallyXml
- `fields.ts` 370L — Field-level reading, patching and generation of Tally XML elements. — exports: F, readField, readFields, fieldEq, fmtField, patchFields, writeField, ensurePath, +6
- `import.ts` 762L — parseTallyXml — Tally XML → records (new company, or merged into an existing one). — exports: importTallyXml, COUNT_LABELS
- `index.ts` 79L — Tally XML (Data Interchange) import / export. — exports: decodeTallyBytes, parseTallyXml, buildTallyXml, TALLY_BINARY_EXTENSIONS, isTallyBinaryFile, TALLY_BINARY_NOTICE
- `masters.ts` 1526L — Tally master objects (GROUP, LEDGER, VOUCHERTYPE, UNIT, GODOWN, STOCKGROUP, STOCKCATEGORY, STOCKITEM, COSTCATEGORY, COSTCENTRE, CURRENCY)… — exports: taxabilityOf, taxabilityText, gstRegTypeOf, gstRegTypeText, VOUCHER_BASES, MASTER_SPECS, TAG_TO_KIND, MASTER_ORDER, +3
- `scan.ts` 277L — One streaming pass over a Tally XML document: finds every data object (children of TALLYMESSAGE, or known object tags in COLLECTION-style… — exports: OBJECT_TAGS, scanTallyDocument
- `values.ts` 235L — Tally's value formats (as written in its XML exports) ⇄ our values. — exports: clean, cleanParent, yes, yesNo, parseTallyAmount, fmtTallyAmount, parseTallyForex, fmtTallyForex, +13
- `vouchers.ts` 1273L — Tally VOUCHER elements ⇄ our Voucher. — exports: readVoucher, voucherToModel, voucherFromModel, patchVoucher, genVoucher, defaultLayout, layoutOf, at
- `xml.ts` 530L — A tolerant, fidelity-preserving XML scanner for Tally files. — exports: decodeEntities, escapeText, escapeAttr, tokenize, TreeBuilder, parseElement, children, child, +16

## lib/validation/

- `india.ts` 75L — Address snapshot stored on orders (shipping_address / billing_address jsonb). — exports: phoneSchema, pincodeSchema, stateSchema, gstinSchema, optionalGstinSchema, addressSchema, addressSnapshotSchema, formatAddress, +6
- `patterns.ts` 40L — Dependency-free Indian format checks (GSTIN, PAN, PIN code, mobile). — exports: GSTIN_REGEX, PAN_REGEX, PINCODE_REGEX, MOBILE_REGEX, gstinCheckDigit, validateGstin

## scripts/

- `check-bundle-budget.mjs` 186L — npm run perf:budget (run after `npm run build`) Performance budget enforced in CI: · initial JavaScript per prerendered public page, gzip… — exports: BUDGET, checkBudget
- `check-mobile-bundle.mjs` 379L — npm run perf:mobile-bundle (run after `npm run build`) Proves the "zero animation JavaScript on mobile" rule from the build output: 1. — exports: SIGNATURES, KEY_PAGES, extractAssets, analyseBuild, verifySignatures, kb, parseArgs, writeReport
- `db-check.ts` 53L — npm run db:check Applies every migration to an in-memory Postgres and verifies the invariants we promise in the README: RLS enabled on ev…
- `db-migrate.mjs` 77L — Applies supabase/migrations to the live database from this machine, so nobody has to paste SQL into the Supabase SQL editor.
- `gen-file-index.mjs` 127L — Generates docs/ai/FILE-INDEX.md: one line per source file with its size, the first sentence of its header comment and its exported names. — exports: listSourceFiles
- `gen-placeholders.mjs` 204L — node scripts/gen-placeholders.mjs Generates the SVG placeholder artwork in public/placeholders/.
- `gen-types.ts` 252L — npm run db:types Generates types/database.ts (same shape as `supabase gen types typescript`) by applying the migrations to an in-memory P… — exports: Constants
- `promote-admin.ts` 201L — npm run admin:promote -- you@example.com → admin npm run admin:promote -- helper@example.com staff --permissions=orders,dispatch npm run…
- `seed.ts` 605L — npm run db:seed insert clearly-labelled DEMO data + the built-in pages npm run db:seed -- --dry-run show what would be written, touch not… — exports: SAMPLE_ZONE_PREFIX, buildSeedPlan
- `tally-docs-shots.mjs` 595L — Takes the screenshots for the Tally user documentation (docs/tally-docs) from the e2e harness.
- `tally-docs.mjs` 84L — Builds the Tally user docs (docs/tally-docs → /tally/doc): node scripts/tally-docs.mjs build writes lib/tally-doc/content.generated.json…

## scripts/lib/

- `local-db.ts` 155L — In-memory Postgres (PGlite = real Postgres compiled to WASM) with just enough of Supabase's environment stubbed (auth schema, storage sch… — exports: MIGRATIONS_DIR, listMigrations, createLocalDb, asRole, createTestUser

## supabase/migrations/

- `20260101000001_extensions_enums.sql` 64L — 0001 · Extensions, enum types, shared trigger functions Supabase keeps extensions in the `extensions` schema (already on the search_path). — exports: set_updated_at
- `20260101000002_core.sql` 203L — 0002 · Core: profiles, addresses, role helpers — exports: profiles, is_admin, is_staff, has_permission, is_approved_b2b, protect_profile_columns, handle_new_user, addresses, +1
- `20260101000003_catalog.sql` 210L — 0003 · Catalog: categories, products, variants, B2B tiers, size charts, reviews — exports: categories, size_charts, products, product_variants, price_tiers, collections, collection_products, product_reviews, +1
- `20260101000004_orders.sql` 479L — 0004 · Carts, orders, payments, shipments, returns — exports: number_series, next_number, carts, cart_items, orders, order_items, order_events, payments, +9
- `20260101000005_b2b_enquiries.sql` 177L — 0005 · B2B: quotes (RFQ), negotiation thread, samples, production · Enquiries — exports: quotes, quote_messages, samples, production_jobs, order_feedback, enquiries, enquiry_replies
- `20260101000006_cms.sql` 236L — 0006 · CMS / page builder, media, navigation, settings, translations, content — exports: pages, page_versions, page_drafts, blocks_library, media, navigation, site_settings, redirects, +5
- `20260101000007_commerce_ops.sql` 259L — 0007 · Coupons, shipping rules, notifications, logs, rate limiting, webhooks — exports: coupons, coupon_redemptions, coupon_redemption_counter, shipping_zones, pincode_rules, notifications, notification_reads, message_log, +7
- `20260101000008_rls.sql` 344L — 0008 · Row Level Security on EVERY table + grants Model · anon / authenticated may read published catalog + CMS content.
- `20260101000009_storage.sql` 54L — 0009 · Storage buckets and policies media PUBLIC product photos/videos, page-builder media quote-files PRIVATE buyer uploads: logos, desi…
- `20260101000010_product_facets.sql` 72L — 0010 · Denormalised product facets (kept in sync by trigger) Lets the catalog filter/sort by price, colour and size with one indexed quer… — exports: refresh_product_facets, product_variants_facets_trigger
- `20260101000011_hardening.sql` 42L — 0011 · Hardening (found by the RLS / function test-suite) 1. — exports: next_number
- `20260101000012_tally_books.sql` 175L — exports: tally_records, tally_push
- `20260101000013_tally_history.sql` 358L — 0013 · Owner insights (/admin/insights) — history of the books, Tally events, flag reviews and insights settings The owner's read-only vi… — exports: insights_append_only, tally_record_history, tally_record_history_capture, tally_events, tally_log_event, insights_stamp_reviewer, insights_flag_reviews, insights_settings, +1

## supabase/

- `seed.sql` 136L — supabase/seed.sql · SQL-only demo data for LOCAL development Runs automatically after the migrations on `npx supabase db reset` (see [db.…

## tests/e2e/backend/

- `admin-product.spec.ts` 120L — Admin → Products → New (components/admin/catalog/ProductEditor): create a product with generated colour × size variants, publish it, and…
- `bank-transfer.spec.ts` 74L — Manual payment (NEFT / RTGS / UPI to the bank account) for a bulk order: buyer submits UTR + proof → order shows "Verifying payment" → st…
- `hindi-account.spec.ts` 85L — Hindi switch on the signed-in account pages (runs on desktop and phone).
- `page-builder.spec.ts` 245L — Page builder (Admin → Pages → editor): add block, undo, redo, preview, publish, restore a version.
- `retail-purchase.spec.ts` 112L — D2C purchase paid with Razorpay TEST MODE.
- `rfq-quote-order.spec.ts` 97L — B2B journey: buyer requests a quote (RFQ) → staff prices and sends the quotation → buyer accepts → it becomes an order waiting for the ad…

## tests/e2e/demo/

- `animation-bundle.spec.ts` 106L — The hard rule of this site: phones download ZERO animation JavaScript, and desktops get it only after the page is interactive.
- `bulk-order.spec.ts` 81L
- `catalog.spec.ts` 109L — Catalog pages render from the demo catalog (lib/demo/catalog.ts) when no database is connected, and from the seeded rows (`npm run db:see…
- `home.spec.ts` 68L
- `keyboard-a11y.spec.ts` 230L — Keyboard and screen-reader smoke tests.
- `language.spec.ts` 63L
- `no-javascript.spec.ts` 81L — Prompt 14: "Test with JavaScript disabled: all text content must remain visible." The whole file runs in a context with scripting off, on…
- `not-found.spec.ts` 44L
- `reduced-motion.spec.ts` 58L — prefers-reduced-motion: the page must be completely static and completely visible — no entry fades (not even the CSS-only mobile one), no…
- `seo-files.spec.ts` 85L — Machine-readable entry points for search engines and AI assistants.

## tests/e2e/support/

- `content.ts` 54L — Text the demo-mode specs look for. — exports: HOME, DEVANAGARI, escapeRegExp, textPattern
- `env.ts` 46L — Environment contract for the E2E suite (documented in docs/TESTING.md). — exports: adminCredentials, customerCredentials, PRODUCT_PATH, CATEGORY_PATH, PAYMENT_CONFIRM_TIMEOUT_MS, isMobileProject, isDesktopProject, runId, +1
- `flows.ts` 441L — Building blocks shared by the backend specs. — exports: ORDER_NUMBER, QUOTE_NUMBER, STATUS, TIMELINE, testBuyer, orderStatusLine, currentTimelineStep, openAccountOrder, +11
- `forms.ts` 103L — Small form drivers that find controls by ROLE + accessible name. — exports: textField, fillIfEmpty, chooseOption, mustChoose, choice, waitForBotTimer, acceptDialogs, TINY_PNG
- `navigation.ts` 62L — The site header (first `banner` landmark). — exports: LOCALE_LABEL, HTML_LANG, header, openMobileMenu, switchLanguage, currentPath, expectAfterReload
- `network.ts` 95L — Fingerprints of the animation libraries inside MINIFIED bundles (property names and string literals survive minification; variable names… — exports: ANIMATION_SIGNATURES, animationLibrariesIn, trackScripts, scrollThroughPage
- `razorpay.ts` 57L — Razorpay Standard Checkout in TEST MODE. — exports: RAZORPAY_FRAME, RAZORPAY_TEST_UPI_SUCCESS, completeRazorpayTestPayment
- `session.ts` 137L — Signed-in sessions for the backend specs. — exports: newSession, login, test, expect
- `visibility.ts` 126L — "Content is never hidden" checks (Prompt 14: JS disabled, reduced motion, SEO). — exports: expectPerceivable, expectHeadingsPerceivable, visibleEverywhere, expectNoInlineHiddenContent

## tests/e2e/tally/

- `adv-accounts.spec.ts` 383L — adv-accounts: Cost Centres, Budget Variance, Interest Calculations (+ Interest Parameters), Sales Bills Pending and Ageing Analysis — dri…
- `adv-gst.spec.ts` 720L — Advanced GST screens end-to-end on the sample company (keyboard first): GSTR-2B import (Alt+O, portal JSON) → reconciliation → mismatch d…
- `adv-inventory.spec.ts` 523L — Advanced inventory (adv-inventory): Stock Query, batches, price levels / price lists, Bill of Materials — driven from the keyboard like T…
- `chrome.spec.ts` 212L — Window chrome (header, title strip, right button bar, bottom bar, Go To, "Accept ?" box, list popups) — TallyPrime 4.x–6.x look and keys.
- `cloud-sync.spec.ts` 494L — Cloud sync between computers (/admin/tally, cloud mode), end to end.
- `company-tools.spec.ts` 287L — Company tools (components/tally/screens/company-tools) driven from the keyboard: · Group Company: Alt+K → Create → Alt+R, members from th…
- `company.spec.ts` 387L — Company screens: create / alter / select / shut / delete from the keyboard, persistence in IndexedDB, live updates between tabs, the samp…
- `credit-cheque.spec.ts` 377L — Credit limits, cheque printing and reminder letters (TallyPrime behaviour): · F12 "Use credit limits" shows "Credit limit" on a Sundry De…
- `edit-log.spec.ts` 238L — Edit Log (screens/edit-log + lib/tally/store/edit-log.ts), driven from the keyboard on the harness: F11 "Enable Edit Log" → alter a vouch…
- `events.spec.ts` 141L — Activity events for the owner's Insights pages (components/tally/core/events.ts).
- `excel-import.spec.ts` 238L — Import from Excel (.xlsx): Alt+O → Transactions → Excel.
- `export-tools.spec.ts` 466L — export-tools: Ctrl+E Export (Excel .xlsx / PDF … downloaded and parsed here), Ctrl+P Print screen (Save as PDF), Alt+E → Others (multi-re…
- `forex.spec.ts` 371L — forex: TallyPrime multi-currency — Rates of Exchange, a USD customer, an export invoice in dollars, a receipt at another rate (the Forex…
- `gst-composition.spec.ts` 264L — GST composition scheme end-to-end on the sample company (keyboard first): a regular company → CMP-08 / GSTR-4 say so; the GST Reports men…
- `gst-filing.spec.ts` 413L — GST return filing end-to-end on the sample company (keyboard first): Go To "GST Returns – Export JSON" → Alt+F2 April → sections → Ctrl+J…
- `help.spec.ts` 154L — Help (F1): Keyboard Shortcuts filter and explain each key (Enter / click / Alt+F1), start with "Keys on this screen" for the screen they…
- `insights-findability.spec.ts` 256L — Owner pages (/admin/insights) findability: every everyday owner question is answered from the start page in at most 3 clicks, or with ONE…
- `insights.spec.ts` 412L — Owner pages (/admin/insights) on the demo books: the numbers match the accounting engine, a bill's detail and history, the activity timel…
- `inventory-vouchers.spec.ts` 576L — Inventory vouchers (Stock Journal, Delivery Note, Physical Stock, orders) — entered with the keyboard only, like TallyPrime.
- `invoice-qr-lut.spec.ts` 301L — Invoice UPI payment QR and export under LUT / bond (lib/tally/upi.ts, lib/tally/engine/lut.ts): · Company Alteration: UPI ID (validated)…
- `job-work.spec.ts` 353L — Job Work (TallyPrime Job Order Processing) — the garment flow, keyboard only: F11 Enable Job Order Processing → Job Work Out Order to "St…
- `learn.spec.ts` 223L — Learn Tally for beginners: the first-visit welcome (once), the Gateway's hint line, a lesson that ticks itself when its task is done (cre…
- `masters-accounting.spec.ts` 556L — Accounting masters (Group, Ledger, Voucher Type, Currency, Cost Category / Centre, Budget, Scenario) — created, altered, displayed and de…
- `masters.spec.ts` 1103L — Masters end to end, driven from the keyboard like a TallyPrime user: create / alter / display / delete every accounting master (group, le…
- `navigation.spec.ts` 278L — Navigation coverage: every Gateway item, every Display More Reports leaf and every Go To (Alt+G) entry opens a real screen — never the "n…
- `payroll-statutory.spec.ts` 495L — Payroll statutory end to end (keyboard first): · F11 "Enable Payroll Statutory" → "Set/alter payroll statutory details" → the Payroll Sta…
- `payroll.spec.ts` 518L — Payroll end to end (keyboard first, like a TallyPrime user): · F11 "Maintain Payroll" activates the Attendance / Payroll voucher types an…
- `persistence.spec.ts` 504L — Offline-first persistence of the books (/admin/tally, local mode): · company, ledgers and vouchers entered from the keyboard live in Inde…
- `phone-layout.spec.ts` 163L — Phone layout (390×844): wide screens scroll sideways inside their own area instead of running past the window or squeezing their text col…
- `pwa.spec.ts` 157L — Offline app (PWA): after one online visit /admin/tally opens with no network at all.
- `reports-financial.spec.ts` 152L — Financial reports end-to-end: Balance Sheet, P&L, Trial Balance, drill-downs to Group Summary → Ledger Vouchers → voucher, Esc back keepi…
- `reports.spec.ts` 828L — Reports end-to-end on the sample company, checked against the engine (window.__tally.engine) computed in the page: Balance Sheet / Trial…
- `security-control.spec.ts` 199L — Security Control and TallyVault (components/tally/screens/security), from the keyboard: · Alt+K → Users and Passwords turns Security Cont…
- `security.spec.ts` 159L — Sign-out wipes this browser's copy of the cloud books (review-security).
- `shortcuts.spec.ts` 1130L — Keyboard audit: every TallyPrime shortcut of UI SPEC §4 (and the §6 behaviours) on the screen where it applies — Gateway hot keys, top me…
- `smoke.spec.ts` 396L — Smoke pass over the whole app, the way the owner would try it by hand: 1.
- `support.ts` 266L — Shared helpers for the /admin/tally end-to-end tests (tests/e2e/tally/*.spec.ts). — exports: TALLY_URL, openTally, waitReady, seedSample, selectCompany, createCompanyViaUI, press, pressAll, +12
- `tally-xml.spec.ts` 629L — Tally XML end to end, through the UI: Open Tally File (Alt+O) → preview → import as a new company → Gateway → Trial Balance / Balance She…
- `tds.spec.ts` 397L — TDS / TCS end to end (keyboard first, like a TallyPrime user): · F11 "Enable Tax Deducted at Source (TDS)" + "Set/alter TDS details" (TAN…
- `tools.spec.ts` 524L — "tools" area on the harness, from the keyboard: calculator pane (Ctrl+N) and in-field calculation, language (Ctrl+K / Ctrl+W), Notificati…
- `ui-review.spec.ts` 396L — Regressions from the UI review: leaving a screen with unsaved input (Ctrl+Q / Ctrl+G / Ctrl+F3 ask "Quit ?"), Enter on a moved list bar,…
- `utilities-data.spec.ts` 235L — Utilities & Data: Banking / BRS, Backup → Restore, Import (CSV, Tally XML), Export (Tally XML, Ctrl+E), Features (F11), Configure (F12),…
- `utilities.spec.ts` 976L — Utilities end-to-end (Data / Import / Export / Banking / F11 / F12 / Help / top menus / Save): · Backup → Restore in a FRESH browser (emp…
- `visual-masters.spec.ts` 149L — Visual-fidelity checks for the chrome and master screens (SPEC §2–§3.10): the searchable "List of Masters", Go To's Common Reports and bl…
- `vouchers.spec.ts` 1007L — Accounting vouchers end-to-end, keyboard only (TallyPrime behaviour, UI spec §3.11–3.13, §4.4–4.5, §6.1–6.4): Contra, Payment and Receipt…

## tests/e2e/tally/harness/

- `entry.tsx` 44L — Fast test harness for /admin/tally: the same TallyApp + CSS as app/[locale]/(tally)/admin/tally/{layout,page}.tsx, bundled by esbuild ins…
- `fake-cloud.mjs` 107L — A fake cloud for the e2e harness: the same rules as `tally_push` / `tally_records` (one global seq, base_seq conflict check, tombstones),… — exports: handleCloud
- `fake-remote.ts` 50L — Browser side of the harness's fake cloud (harness/fake-cloud.mjs): a TallyRemote that talks to serve.mjs over fetch, so two browser conte… — exports: fakeRemote, fakeEventRpc
- `insights-entry.tsx` 18L — Owner insights in the esbuild harness (/admin/insights*): renders renderInsightsRoute(url) the way the admin layout would (same <main> wi…
- `insights-kit.tsx` 992L — /admin/insights/__kit — every insights UI component with realistic sample data (harness only). — exports: InsightsKit
- `insights-routes-a.tsx` 43L — Harness routes for the home, money, profit, taxes and stock pages (VIEWS-A). — exports: routesA
- `insights-routes-b.tsx` 39L — Harness routes of insights page group B: sales (+ customer statement), purchases, the universal record detail, search and help (see insig… — exports: routesB
- `insights-routes-c.tsx` 27L — Harness routes of insights page group C: activity and red flags (see insights-routes.tsx). — exports: routesC
- `insights-routes-check.ts` 202L — Test hook for tests/e2e/tally/insights*.spec.ts: `window.__insightsCheck()` returns numbers computed straight from the Tally engine (not… — exports: insightsCheck
- `insights-routes.tsx` 54L — Harness router for /admin/insights*: the same view models and client views as the Next pages (app/[locale]/(admin)/admin/insights/**), co… — exports: fakeAction, renderInsightsRoute
- `next-link-stub.tsx` 29L — `next/link` for the esbuild harness (no Next router): a plain <a>, so a click is a full page load of the harness route. — exports: Link
- `next-navigation-stub.ts` 25L — `next/navigation` for the esbuild harness (no Next router). — exports: useRouter, usePathname, useSearchParams, redirect, notFound
- `serve.mjs` 232L — Fast e2e harness for /admin/tally (no `next dev` compile waits).
- `tsc-serial.mjs` 63L — `tsc --noEmit` for the whole project, but never two at once on this machine (each run takes ~1–1.5 GB): waits for a lock held by another…

## tests/rls/

- `customers.test.ts` 509L — RLS · customers: each signed-in customer sees and changes only their own data.
- `functions.test.ts` 785L — Database functions and triggers, called the way trusted server code calls them (service role): atomic order creation + stock, the payment…
- `helpers.ts` 797L — Shared fixture for the RLS suite. — exports: ANON, SERVICE, user, run, visible, count, affected, expectDenied, +5
- `profiles.test.ts` 410L — RLS · profiles: nobody can promote themselves.
- `public.test.ts` 507L — RLS · the public surface: what a signed-out visitor (anon key) can read, and the two "earned" permissions — wholesale tiers for approved…
- `seed.test.ts` 244L — The demo seed against the REAL schema.
- `service-only.test.ts` 289L — RLS · things only trusted server code (service role) may touch, plus schema-wide invariants read from the Postgres catalog so a future mi…
- `staff.test.ts` 570L — RLS · staff and admin.
- `tally-history.test.ts` 416L — RLS · owner insights (migration 0013) — `tally_record_history`, `tally_events` + `tally_log_event()`, `insights_flag_reviews`, `insights_…
- `tally-security.test.ts` 160L — tally_push hardening (review-security): · a push can never move a record to another company or turn it into another kind (it is answered…
- `tally.test.ts` 195L — RLS · accounts books (/admin/tally) — `tally_records` + `tally_push()`.

## tests/stubs/

- `server-only.ts` 2L

## tests/unit/

- `auth-order-rules.test.ts` 73L
- `auth-roles.test.ts` 39L — Role rules used by proxy.ts, the layout guards and the server-action wrappers.
- `auth-schemas.test.ts` 296L
- `brand.test.ts` 18L
- `checkout-pricing.test.ts` 300L — The pure part of priceCheckout(): what the customer is charged at checkout.
- `coupons.test.ts` 174L
- `csv.test.ts` 160L
- `file-index.test.ts` 32L — docs/ai/FILE-INDEX.md must list exactly the source files in the repo, so agents grepping it never miss a file or chase a deleted one.
- `gst.test.ts` 459L — The invariant every invoice, order row and payment link relies on.
- `india-validation.test.ts` 331L — Publicly listed GSTINs of large companies – used only to prove the checksum algorithm.
- `insights-activity.test.ts` 276L — Like f.build(), with audit events.
- `insights-bills.test.ts` 176L
- `insights-demo.test.ts` 39L
- `insights-events.test.ts` 89L
- `insights-fixture.ts` 214L — Test fixture for lib/insights: a tiny company built from plain records (no IndexedDB), with builders for ledgers, items, vouchers and his… — exports: RAMESH, PRIYA, makeFixture
- `insights-flags-bank.test.ts` 37L
- `insights-flags-bills.test.ts` 186L
- `insights-flags-cash.test.ts` 366L
- `insights-flags-edits.test.ts` 287L — A customer, a sales ledger and one sales bill of `amount` dated `date`.
- `insights-flags-parties.test.ts` 177L
- `insights-flags-payroll.test.ts` 61L
- `insights-flags-stock.test.ts` 81L
- `insights-flags-tax.test.ts` 41L
- `insights-flags-view.test.ts` 122L
- `insights-history.test.ts` 109L
- `insights-home.test.ts` 101L
- `insights-load.test.ts` 270L — One alternative of an `.or()` filter: `k.eq.v` or `k.is.null`.
- `insights-money.test.ts` 57L
- `insights-profit.test.ts` 42L
- `insights-record.test.ts` 176L
- `insights-sales.test.ts` 274L
- `insights-search.test.ts` 167L
- `insights-sentences.test.ts` 131L
- `insights-stock.test.ts` 36L
- `insights-taxes.test.ts` 52L
- `notifications-dispatch.test.ts` 379L — Dispatcher wiring, exercised against an in-memory stand-in for the Supabase admin client and a captured e-mail transport: who gets what,…
- `notifications-emails.test.ts` 341L — Every template once per language: [name, subject, element].
- `notifications-routing.test.ts` 391L
- `pagebuilder-core.test.ts` 345L
- `pagebuilder-history.test.ts` 241L
- `pagebuilder-validation.test.ts` 365L — A field set that exercises every field type the walker has to treat differently.
- `pdf.test.ts` 323L
- `sanitize.test.ts` 243L — Nothing executable may survive, whatever the sanitiser is.
- `settings.test.ts` 252L
- `shipping-rules.test.ts` 247L
- `state-machine.test.ts` 347L — The full matrix, written out by hand so a change to the machine must be a conscious one.
- `tally-adv-accounts.test.ts` 641L — adv-accounts: interest, cost centres, budget variance, bills pending and ageing.
- `tally-adv-gst.test.ts` 1238L — Advanced GST (lib/tally/engine/gst-returns.ts): GSTR-2A/2B import + reconciliation, GSTR-9, e-Way Bill, e-Invoice and GST Rate Setup — ev…
- `tally-adv-inventory.test.ts` 574L — Advanced inventory (adv-inventory): batches, stock ageing (FIFO), price levels / price lists, Bill of Materials consumption and Stock Que…
- `tally-audit-gst.test.ts` 455L — Audit of the GST rate-by-date / slab-wise rate change (gst-law): every place that works out a line's GST rate must pass the voucher date…
- `tally-audit-tds-payroll.test.ts` 215L — Audit (Dec 2026) of the TDS / TCS and payroll law-by-date change: pins the spots the audit found or checked by hand.
- `tally-autosync.test.ts` 323L — Accounts books (/admin/tally) — auto-save and background sync (lib/tally/store/autosync.ts).
- `tally-bills.test.ts` 225L
- `tally-books-reports.test.ts` 536L
- `tally-classnames.test.ts` 109L — Guard against glued class names in the Tally UI. — exports: A, B
- `tally-company-tools.test.ts` 516L — Company tools (lib/tally/engine/consolidate.ts): Group Company consolidation, Split Company Data carry-forward, Create Company from exist…
- `tally-credit-cheque.test.ts` 404L — Credit limits, cheque printing and reminder letters (pure logic + PDFs).
- `tally-doc-markdown.test.ts` 207L — The docs Markdown renderer (lib/tally-doc/markdown.ts): headings with ids, key caps, lists, tables, callouts, images, links, fenced code,…
- `tally-doc.test.ts` 256L — Tally user docs (/tally/doc): the committed build is current, every link and image resolves, every Go To label and shortcut is documented…
- `tally-edit-log.test.ts` 427L — Edit Log (lib/tally/store/edit-log.ts): the audit trail kept by the store write hook.
- `tally-engine.test.ts` 351L
- `tally-events.test.ts` 136L — components/tally/core/events.ts: the activity-event helper the Tally screens call.
- `tally-excel-import.test.ts` 426L — Import from Excel (.xlsx): the reader (lib/tally/import/xlsx-read.ts) round-trips workbooks written by tablesToXlsx; the planner finds ea…
- `tally-export-tools.test.ts` 533L — export-tools: ZIP (CRC-32, STORE / DEFLATE), the .xlsx writer (every part well-formed, content types + relationships consistent, numbers…
- `tally-forex.test.ts` 492L
- `tally-gst-composition.test.ts` 429L — Composition dealer in Maharashtra, FY 2026-27.
- `tally-gst-filing.test.ts` 824L — GST return filing (lib/tally/engine/gst-filing.ts): GSTR-1 / GSTR-3B portal JSON for a hand-built April 2026, number by number, against t…
- `tally-gst-law-2026.test.ts` 775L — GST law as in force in December 2026 (FY 2026-27), rule by rule — each test names its source: rates by value per piece apparel ≤ ₹2,500 5…
- `tally-gst-reports.test.ts` 309L
- `tally-help.test.ts` 156L — Help (F1): every key in the Keyboard Shortcuts list is a real combo name, every Feature Guide entry points at a screen / Go To entry that…
- `tally-import-export.test.ts` 593L
- `tally-invariants.test.ts` 1627L — Accounts books (/admin/tally) — accounting invariants over realistic data.
- `tally-inventory-masters-logic.test.ts` 209L
- `tally-inventory-reports.test.ts` 355L
- `tally-inventory-vouchers.test.ts` 410L — Save a draft through buildVoucher exactly like the screen does.
- `tally-job-work.test.ts` 753L — Job Work (job-work area): TallyPrime Job Order Processing — pending quantities, consumption by BoM, closing stock with third-party godown…
- `tally-learn.test.ts` 287L — Learn Tally (F1 → Learn Tally / Glossary, "What is this screen?"): every lesson points at real screens, Go To entries and keys; its check…
- `tally-masters-logic.test.ts` 285L
- `tally-multi-year-sample.test.ts` 92L — Accounts books (/admin/tally) — the multi-year sample company ("Load 2-Year Sample"): every financial year must be a consistent, balanced…
- `tally-payroll-statutory.test.ts` 705L — Payroll statutory (India, FY 2025-26 rules): PF, ESI, Professional Tax, income tax on salary (section 192), Payroll Auto Fill with statut…
- `tally-payroll.test.ts` 528L
- `tally-perf.test.ts` 226L — Big-books performance: the engine must stay fast with 20,000 vouchers, and the incremental Books rebuild (only the vouchers that changed…
- `tally-proxy.test.ts` 79L — proxy.ts and the public /admin/tally page (review-security): the page stays open without signing in (TALLY_PUBLIC), but a signed-in visit…
- `tally-qr.test.ts` 348L — QR Code encoder (lib/tally/export/qr.ts): GF(256) / Reed–Solomon against the published "HELLO WORLD" 1-M vector, format and version bits…
- `tally-remote-supabase.test.ts` 126L — The browser's cloud remote (lib/tally/store/remote-supabase.ts) with the real supabase-js client and only the network faked: the exact Po…
- `tally-security-control.test.ts` 289L — Security Control (lib/tally/security/permissions.ts + guard.ts): · the permission matrix of the predefined Owner and Data Entry user role…
- `tally-security.test.ts` 363L — Regressions for the review-security findings on /admin/tally: · CSV / Excel exports neutralise spreadsheet formulas (=, +, -, @, tab, CR)…
- `tally-statements.test.ts` 478L — Check every identity the financial reports rely on, for one period.
- `tally-sync.test.ts` 1233L — Accounts books (/admin/tally) — sample data and cloud sync.
- `tally-tds-payroll-law-2026.test.ts` 455L — TDS / TCS and payroll statutory law as in force in December 2026, by voucher / wage-month date.
- `tally-tds.test.ts` 588L — TDS / TCS engine (lib/tally/engine/tds.ts).
- `tally-tools.test.ts` 400L — "tools" area: calculator arithmetic (Ctrl+N and in-field calculation), offline GSTIN validation (Alt+L), GST rate resolution of accountin…
- `tally-ui-lists.test.ts` 97L — Selection-list filtering (SPEC §6.2) and the "last used voucher type" of Gateway > Vouchers (SPEC §6.6) — regressions from the UI review.
- `tally-upi-lut.test.ts` 396L — UPI payment QR (lib/tally/upi.ts) and export under LUT / bond (lib/tally/engine/lut.ts): UPI link building and UPI ID validation; LUT val…
- `tally-utilities-cloud.test.ts` 309L — Cloud-only data utilities (Alt+Y / Data Synchronisation / Repair), run against an in-process Postgres (PGlite) with every migration appli…
- `tally-vault.test.ts` 502L — TallyVault (lib/tally/security/vault.ts) and the password / encryption helpers (lib/tally/security/crypto.ts): · PBKDF2-SHA256 password h…
- `tally-voucher-logic.test.ts` 903L
- `tally-xml-import.test.ts` 307L
- `tally-xml-merge.test.ts` 104L — daybook.xml without GUID / REMOTEID / VCHKEY.
- `tally-xml-perf.test.ts` 43L
- `tally-xml-roundtrip.test.ts` 402L — Lines that differ between two texts with the same number of lines.
- `tiers.test.ts` 312L
- `uploads.test.ts` 205L — Real file signatures (first bytes), padded like the start of an actual file.
