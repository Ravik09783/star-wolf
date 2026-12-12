# Module: Owner insights (`/admin/insights`) — what the owner sees, history, red flags

> For AI agents: read this, then open only the files you need (Grep, then Read with offset/limit). Big files:
> `lib/insights/views/{home,record,activity,sales,money}.ts`, `lib/insights/demo.ts`. The Tally engine
> (`lib/tally/**`) and `components/tally/**` are read-only libraries here; never edit them for insights work.
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does.** These pages show a non-accountant owner what is happening in the books: money, bills, dues,
profit, tax, stock, who entered or changed what and when, and red flags with plain explanations of why they matter.
**One source of truth:** the pages read the same cloud copy Tally saves (`tally_records`) and build every number
with the Tally engine (`Books`, `profitAndLoss`, `pendingBills`…). Migration 13 adds a server-written history of every
saved version, an event log, flag reviews and settings.

**Who sees it.** Only the `insights` permission (`lib/auth/permissions.ts`); admins have it implicitly. Accountants
(`accounts` only) never see it, and nothing in Tally links to it. The admin nav entry is "Business insights" (group
Insights). Pages: `requirePermission('insights')` in `lib/insights/server/page.ts`.

## Routes (`app/[locale]/(admin)/admin/insights/`, all `force-dynamic`)

Every page takes `company`, `period` (`today week month quarter fy lastfy custom`, custom: `from`/`to`), `demo=1`.

| Path                    | Page (section)         | Default period | Page params                                                                                                                                                                                         |
| ----------------------- | ---------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin/insights`       | Dashboard (A)          | month          | —                                                                                                                                                                                                   |
| `/money`                | Money (B)              | month          | `tab=summary book forecast bank cheques owner large modes`, `dir=in out`, `cat`, `party`, `account`, `mode`, `min`                                                                                  |
| `/sales`                | Sales and bills (C)    | month          | `tab=invoices customers late products categories months states returns discounts below-cost orders delivery-notes credit-limit`, `status`, `party`, `q`                                             |
| `/sales/statement/[id]` | Customer statement     | month          | printable; WhatsApp / e-mail share                                                                                                                                                                  |
| `/purchases`            | Bills to pay (D basic) | month          | `tab=due bills suppliers returns orders`, `when`, `status`, `party`                                                                                                                                 |
| `/profit`               | Profit (K basic)       | fy             | anchors `#steps`, `#expenses`                                                                                                                                                                       |
| `/taxes`                | Taxes (G basic)        | month          | `tab=due gst tds`, `month=YYYY-MM-01`                                                                                                                                                               |
| `/stock`                | Stock (E basic)        | month          | `filter=all low negative none`, `q`, `sort`                                                                                                                                                         |
| `/record/[id]`          | Universal detail       | month          | `tab=summary items payments history related events print`, `v=n` (version n). Vouchers, ledgers, items, employees, deleted records                                                                  |
| `/activity`             | Activity & audit (H)   | week           | `tab=timeline people deleted events sessions devices` + checks `dates closed masters numbering exports security`; `action`, `kind`, `person` (also narrows the figures and sentences), `event`, `q` |
| `/flags`                | Red flags inbox (I)    | fy             | `severity`, `status` (default open), `rule`, `category`, `person`, `q`                                                                                                                              |
| `/search`               | Search (L basic)       | (all dates)    | `q` (groups Bills · Payments · Stock · Parties · Items · Changes · Events)                                                                                                                          |
| `/help`                 | Words explained        | —              | `#rule-<id>`                                                                                                                                                                                        |

**Period rule** (`lib/insights/query.ts`): a period the owner picked (`periodExplicit`) travels with every link;
otherwise each page opens on its own default.

## Question tiles (home) → where they lead

Questions and descriptions come from `lib/insights/pages.ts` (also the side rail). Answers: `views/home.ts` `tileAnswer`.

| Tile                                    | Leads to                    |
| --------------------------------------- | --------------------------- |
| How much money do I have?               | `/money`                    |
| What did I sell, and who owes me money? | `/sales` (late tab via KPI) |
| Whom do I have to pay?                  | `/purchases` (`tab=due`)    |
| Am I making a profit?                   | `/profit`                   |
| What did my accountant do?              | `/activity` (today)         |
| Anything suspicious? (badge = open)     | `/flags`                    |
| What tax do I have to pay, and by when? | `/taxes`                    |
| What's in stock?                        | `/stock`                    |
| Find anything                           | `/search`                   |
| What do these words mean?               | `/help`                     |

## Dashboard widgets (`views/home.ts` → `components/insights/views/HomeView.tsx` + `views/home/*`)

`WidgetBoard` with presets Overview / Money / Sales / Audit, hide / show / reorder, "Reset layout"; layout saved per
user in `insights_settings` key `layout.<userId>` (`server/layout.ts`, `saveDashboardLayoutAction`), localStorage
fallback. A pinned "serious red flags" panel sits above the board when critical flags are open.

| Widget id                                                                                                       | Data (HomeVM)                  | Shows                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kpis`                                                                                                          | `kpis`                         | cash+bank, receivables, payables, sales, profit, GST/TDS due: sparkline, vs before, vs last year                                                                       |
| `tiles`                                                                                                         | `tiles`                        | the question tiles                                                                                                                                                     |
| `sentences`                                                                                                     | `sentences`                    | 5–8 auto-written sentences                                                                                                                                             |
| `periods`, `margins`, `runway`                                                                                  | same names                     | today/week/month/FY table; gross/net margin; days of spending cash covers                                                                                              |
| `accounts`                                                                                                      | `accounts`                     | each cash/bank account with a 30-day trend                                                                                                                             |
| `top-customers`, `top-products`                                                                                 | `topCustomers` / `topProducts` | ranked bars                                                                                                                                                            |
| `tax-due`                                                                                                       | `taxDue`                       | GSTR-1 / GSTR-3B / TDS amounts and due dates                                                                                                                           |
| `flags`, `feed`                                                                                                 | `flags`, `feed`                | open serious flags; latest changes ("n new" badge, localStorage)                                                                                                       |
| `targets`                                                                                                       | `targets`                      | sales / collection target progress + days left (`saveInsightsTargetsAction`)                                                                                           |
| `heatmap`, `people`                                                                                             | `activity`                     | saves by weekday × hour (IST); changes per person                                                                                                                      |
| `chart:monthly cash collections ageing customers suppliers expenses expenseTrend products categories gst stock` | `charts.*`                     | 12-month sales/purchases/expenses; cash trend + 30/60/90-day forecast; collections vs billing; ageing; top 10s; expense heads + trend; mix; GST liability; stock value |

**Add a widget:** compute its data in `buildHomeVM` (`lib/insights/views/home.ts`), add `{ id, title, info }` to the
widget list and to the presets there, render it in the `switch` of `HomeView.tsx` (charts: add to `charts` and they
render through `views/home/charts.tsx` automatically).

## Design system (`components/insights/ui`, one import: `@/components/insights/ui`)

Rules: question-first words; every number / name / bill number is a link (number → list → record → history); all
state in the URL; ₹ via `Money` (short "₹4.2 lakh", exact on hover and tap); money in green with "+", out red with
"−", never colour alone; every metric has an `InfoTip`; lists are `DataList` (table on desktop, cards at 390 px);
empty states say why and what to do; views are `'use client'` and take plain-JSON view models.

| Component                                                                                | Purpose — props                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Shell`                                                                                  | page frame: side rail ≥1280 px / Sections menu, sticky toolbar (search Ctrl+K or "/", company, period, Export Excel/PDF, Print), last saved, notices, 60 s auto-refresh — `frame, children, actions?, autoRefresh?, freshness?` |
| `Card`                                                                                   | panel — `title?, description?, info?, actions?, padded?, id?, children`                                                                                                                                                         |
| `StatTile` / `KpiTile`                                                                   | question tile — `question, answer, exact?, sentence?, href, badge?`; KPI — `label, value, format, points?, vsPrevious?, vsLastYear?, goodWhenUp?, href?, info?`                                                                 |
| `ProgressBar`, `Sentence`                                                                | target — `label, done, target, format?, daysLeft?`; sentence — `text, href?, linkText?`                                                                                                                                         |
| `Money`, `When`, `InfoTip`                                                               | `value, short?, sign?, tone?, toggle?`; `value, now?, showRelative?, showTime?, compact?`; `text, label?`                                                                                                                       |
| `SeverityChip`, `ActionChip`, `Avatar`                                                   | `severity, count?`; `action, label?`; `name, initials?, size?, hideName?`                                                                                                                                                       |
| `Breadcrumbs`, `Tabs`, `FilterChips`                                                     | link-based — `items`; `tabs, active, ariaLabel, wrap?`; `chips, label`                                                                                                                                                          |
| `EmptyState`, `Skeleton*`, `Notice`                                                      | `title, description, action?`; placeholders; `tone, title?, children`                                                                                                                                                           |
| `DataList`                                                                               | sortable, chips, text filter, 50/page, sticky header, phone cards, Excel export — `rows, columns, rowKey, rowHref?, pageSize?, defaultSort?, chips?, exportName?, urlKey?`                                                      |
| `Timeline`, `DiffView`                                                                   | person + action chip + record link + time + inline diff — `items, now?, empty?`; side-by-side before/after — `diff, beforeLabel?, afterLabel?`                                                                                  |
| `FlagItem`, `FlagReviewForm`, `FlagList`                                                 | inbox row — `flag, now?, onReview?, defaultOpen?`; "Checked – OK" / "Needs action" + note (optimistic)                                                                                                                          |
| `RecordDetail`                                                                           | universal detail — `kicker?, title, subtitle?, badges?, facts?, tabs, activeTab, actions?, children`                                                                                                                            |
| `WidgetBoard`                                                                            | customisable dashboard — `widgets, presets, storageKey, defaultPreset?, initialLayout?, onSave?`                                                                                                                                |
| `SearchBar`, `CompanyPicker`, `PeriodPicker`, `ExportMenu`, `PrintButton`, `AutoRefresh` | toolbar parts (GET forms; `frame`)                                                                                                                                                                                              |

**Charts** (`components/insights/charts`, lazy via `LazyChart` + skeleton): `TrendChart` (lines/areas, dashed forecast,
compare switch), `BarsChart` (grouped/stacked, legend toggles), `RankedBars`, `AgeingBars`, `Heatmap`, `Sparkline`.
Each takes a one-line `summary`, has "Show as table", and every datum may carry an `href`. Colours, ₹ ticks and
axes: `ui/chart-theme.ts` only. `PALETTES.light` / `.dark` (charts read the mode from `ChartModeContext` via
`useChartPalette()`, default light): slot 1 is the page accent `#e8522a` (`--brand`), then `#2a78d6 #00b894 #f2a600
#6a4ce2 #ee7fac #008a17`; ordinal (ageing) and sequential (heatmap) ramps are the same orange hue. Both modes pass the
dataviz validator (light against `#fffdf8`, dark against `#1e2126`); slots 3, 4, 6 are below 3:1 in light, hence the
legend + table rule. Series keep their slot (`color: n`) everywhere: 1 sales / balance / collected, 2 purchases / claim
back, 3 expenses.

**Layout rules.** Multi-column card grids use `items-start` (card tops align, content sets the height; no stretched
cards with blank space; KPI / question tiles stay equal-height on purpose). `Tabs` wrap from md up and scroll only
on phones. `Shell freshness={false}` (Help) hides the demo badge, the "last saved" line, data notices and auto-refresh.

## Code map (`lib/insights`)

| File                                  | Role                                                                                                                                                                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `types.ts`                            | `Dataset`, `HistoryRow`, `EventRow`, `Person`, `FlagReview`, `InsightsSettings`, `Period`, `InsightsQuery`                                                                                                              |
| `dataset.ts`                          | `buildDataset(rows, companies?, history, events, people, reviews, settings)` → Books via `TallyStore.applyRemote` + `getBooks`; `companies` = the other companies’ voucher counts (cloud mode loads one company’s rows) |
| `format.ts`, `periods.ts`, `query.ts` | ₹ / dates (IST) / relative time; period ranges + comparisons; URL state (`parseQuery`, `hrefWith`, `selfHref`)                                                                                                          |
| `pages.ts`, `frame.ts`                | page registry (rail, tiles, breadcrumbs, `recordHref`); `buildFrame` → `FrameVM` (nav, pickers, notices, flag counts)                                                                                                   |
| `ledgers.ts`                          | ledger classes (cash, bank, customers…), voucher words, money categories, payment mode                                                                                                                                  |
| `history.ts`                          | `deriveOp`, `displayOp` (cancel), `versionsOf`, `createdInfo`, `diffRecord`, `describeChange`                                                                                                                           |
| `sentences.ts`                        | shared sentence builder: `voucherSentence`, `enteredBy`, `fullSentence`                                                                                                                                                 |
| `bills.ts`                            | bill index: status (paid / part paid / unpaid / overdue / cancelled / deleted…), who made / changed it                                                                                                                  |
| `analytics/*`                         | `core` (figures, receivables, payables, ageing), `money` (movements, forecast, bank recon, cheques), `tax`, `activity`, `trends` (comparisons, cached FY flags)                                                         |
| `flags/*`                             | rule contract, runner (`runFlags`, cached per Dataset + period), registry, helpers, `rules/<id>.ts`                                                                                                                     |
| `views/*`                             | `build<Name>VM(ds, q)` per page (+ `buildRecordVM(ds, q, id)`, `buildStatementVM`, `buildGlanceVM`), `parts.ts` shared VM pieces                                                                                        |
| `demo.ts`                             | demo company (2-year Tally sample + planted cases + synthetic history, people, events)                                                                                                                                  |
| `events.ts`                           | `logTallyEvent({ mode, companyId, event, detail })` — no-op in local mode / without Supabase; never throws                                                                                                              |
| `server/load.ts`                      | `loadInsights` (React `cache`; RLS client; rows by seq, history, events, people, reviews, settings)                                                                                                                     |
| `server/page.ts`                      | `insightsPage(searchParams, opts)` → `{ ds, q, user }` or `{ error, demoHref }`                                                                                                                                         |
| `server/actions.ts`                   | `saveFlagReviewAction`, `clearFlagReviewAction`, `saveInsightsSettingsAction`, `saveInsightsTargetsAction`, `saveDashboardLayoutAction` (`staffAction('insights')`)                                                     |

**View-model contract:** pure `build<Name>VM(ds, q)` returning plain JSON (numbers, ISO strings, hrefs from
`hrefWith` / `selfHref` / `recordHref`; no Maps, functions or `Books`) with `frame: buildFrame(ds, q, '<pageId>')`;
every figure carries its drill-down `href` and an `info` sentence. Page = `insightsPage` → builder → client view.

## Red flags (`lib/insights/flags`)

**Add a rule:** `flags/rules/<id>.ts` exporting a `FlagRule` (`id, title, severity, category, why, law?, thresholds,
needsHistory?, run(ctx)` → hits `{ key, sentence, amount?, date?, at?, personId?, recordIds }`), import it in
`registry.ts`, add positive + negative tests in `tests/unit/insights-flags-<area>.test.ts`, add a row below.
Thresholds: owner overrides in `insights_settings` key `flags` (`"<ruleId>.<key>"`), `disabled` rule ids. A review
("Checked – OK" / "Needs action") holds only while the flag's fingerprint (seq of its records) matches.

| id                                 | severity                                      | thresholds                   | meaning                                                                                      |
| ---------------------------------- | --------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------- |
| deleted-bills                      | critical (other entries warning)              | –                            | bill or entry deleted, with its last amount and who                                          |
| cancelled-bills                    | warning                                       | –                            | bill cancelled                                                                               |
| altered-after-creation             | warning; critical if amount/party/GST changed | –                            | bill changed after it was made                                                               |
| altered-after-payment              | critical                                      | –                            | bill changed after a payment against it                                                      |
| altered-after-gst-filed            | critical                                      | –                            | entry made / changed / deleted after that month's GSTR-1/3B was filed (`company.gstFilings`) |
| back-dated-entry                   | warning                                       | days=15                      | typed in long after its date                                                                 |
| future-dated-entry                 | info; warning > 30 days                       | days=1                       | dated ahead of entry                                                                         |
| opening-balance-changed            | critical                                      | –                            | ledger / stock opening, books start or FY start changed                                      |
| closed-period-change               | critical                                      | days=30                      | entry of a closed financial year changed                                                     |
| edit-log-tampering                 | critical                                      | –                            | Tally edit-log record changed or deleted                                                     |
| edit-burst                         | warning                                       | count=20, minutes=30         | many changes by one person quickly                                                           |
| many-cancellations                 | warning                                       | count=5 (7 days)             | one person cancelled / deleted many entries                                                  |
| unusual-hours                      | info                                          | nightFrom=22, nightTo=6      | saves at night or on Sunday                                                                  |
| cash-payment-limit                 | warning                                       | amount=10000                 | s.40A(3): cash to one person in a day                                                        |
| cash-receipt-limit                 | critical                                      | amount=200000                | s.269ST: cash received in a day / for one bill                                               |
| cash-loan-limit                    | critical                                      | amount=20000                 | s.269SS / 269T: loan taken or repaid in cash                                                 |
| split-under-limit                  | warning                                       | cashLimit=10000              | cash split under the limit, or bills split under the e-way bill limit                        |
| duplicate-payment                  | warning                                       | days=7                       | same amount paid to the same party twice                                                     |
| round-amount-payments              | info                                          | amount=25000, multiple=10000 | round-figure payments per party per month                                                    |
| journal-moves-cash                 | warning                                       | –                            | journal touching cash or bank                                                                |
| negative-cash                      | critical                                      | –                            | cash below zero on some day                                                                  |
| cash-sales-not-deposited           | warning                                       | days=3, amount=1000          | cash not banked or spent in time                                                             |
| supplier-bank-changed              | critical                                      | days=30                      | supplier bank details changed shortly before a payment                                       |
| new-party-paid-same-day            | warning                                       | days=1                       | party created and paid at once                                                               |
| new-party-large-first-payment      | warning                                       | amount=100000, days=30       | big first payment to a new party                                                             |
| deleted-masters                    | warning                                       | –                            | party, item or employee deleted                                                              |
| journal-write-off                  | warning                                       | amount=1000                  | party balance written off by journal                                                         |
| unadjusted-on-account              | info                                          | days=30                      | money not matched to any bill                                                                |
| supplier-advance-unadjusted        | warning                                       | days=60                      | supplier advance not used by a bill                                                          |
| duplicate-bill-number              | warning                                       | –                            | supplier bill entered twice / sales number reused in a FY                                    |
| large-discount                     | warning                                       | percent=15                   | big item or bill discount                                                                    |
| sale-below-cost                    | warning                                       | percent=5                    | sold below average cost                                                                      |
| credit-note-after-sale             | warning                                       | days=15                      | credit note soon after a sale to the same party                                              |
| suspense-usage                     | warning                                       | –                            | amount parked in Suspense                                                                    |
| expense-spike                      | info; warning > 2×                            | factor=1.5, amount=10000     | expense head above its 3-month average                                                       |
| negative-stock                     | warning                                       | –                            | item quantity below zero                                                                     |
| stock-written-off                  | warning                                       | amount=5000                  | stock count short, stock-out journal, shortage journal                                       |
| salary-outside-payroll             | warning                                       | –                            | salary / staff advance paid outside payroll                                                  |
| employee-added-and-paid-same-month | critical                                      | –                            | ghost-employee check                                                                         |
| bank-unreconciled                  | warning                                       | days=30                      | bank lines without a bank date                                                               |

## Data (migration `20260101000013_tally_history.sql`, applied 2026-12-12)

- `tally_record_history` — every saved version: `record_id, company_id, kind, op, seq, data, old_data, changed_by,
changed_at`. Written only by trigger `tally_records_history` (`tally_record_history_capture`, security definer):
  insert → `create` (or `delete` for a tombstone), live→deleted `delete` (old_data keeps the last content although the
  tombstone in `tally_records` is `{}`), deleted→live `restore`, live→live `alter`, a re-sent tombstone writes
  nothing, a physical delete → `purge`. `changed_by = coalesce(auth.uid(), updated_by)`. No retention limit.
- `tally_events` — `company_id?, user_id, event, detail, user_agent, ip, at`; written only by RPC
  `tally_log_event(p_company, p_event, p_detail)` (`accounts` or `insights`; IP / user agent from request headers).
- Both are append-only: no write grants, guard triggers (`insights_append_only`) refuse update / delete / truncate
  for everyone. Read: `has_permission('insights')`.
- `insights_flag_reviews` (`company_id, flag_key` unique, `rule_id, status ok|action, note, fingerprint,
reviewed_by/at` stamped by trigger) and `insights_settings` (`key` → `value`: `flags`, `targets`,
  `layout.<userId>`; `updated_by/at` stamped): read / write only with `insights`.
- `insights_people(p_ids uuid[])` → `id, full_name, email, role` (insights only; profiles RLS may hide staff).
- Extra policy "tally_records: insights read"; `tally_push` still needs `accounts`.

## Demo, freshness, harness

- **Demo:** without Supabase, or with `?demo=1` (offered when the cloud has no books yet), pages use `demoDataset()`
  (2-year sample + planted cases so every rule fires, people Ramesh / Priya / Owner, events incl. device heartbeats),
  labelled "Demo data". In cloud mode the admin layout requires sign-in as usual.
- **Freshness:** dynamic rendering, no caching; `AutoRefresh` every 60 s while the tab is visible; "Last saved in
  Tally …" line; a notice when nothing was saved for 24 h (`STALE_HOURS`). Entries made in Tally's **local mode** never
  reach the database. TallyVault-locked rows are counted and skipped.
- **Harness:** `tests/e2e/tally/harness/serve.mjs` also builds `insights-entry.tsx` (routes in
  `insights-routes{,-a,-b,-c}.tsx`, same builders and views on the demo company; `next/link` → `next-link-stub.tsx`;
  Tailwind from `insights.css`). `/admin/insights/__kit` shows every component. Port 4518 for now
  (`TALLY_HARNESS_PORT=4518 node tests/e2e/tally/harness/serve.mjs`, outdir `dist-4518`); the shared 4517 instance
  serves insights after its next restart. Specs: `TALLY_HARNESS=1 TALLY_HARNESS_PORT=4518 npx playwright test -c
playwright.tally.config.ts tests/e2e/tally/insights<…>.spec.ts --reporter=line --workers=1`.

## Tests

Unit `npx vitest run tests/unit/insights-` (fixture `tests/unit/insights-fixture.ts`: `makeFixture()` → ledger / item /
voucher / hist / build) · RLS `npx vitest run tests/rls/tally-history.test.ts` · e2e `tests/e2e/tally/insights*.spec.ts`
(harness) · `npm run db:check`.

## Known limits

- History starts when migration 13 was applied; older records show their latest version only.
- `insights_people` names come from `profiles`; a user without a profile shows "Someone (no profile)".
- Search covers all dates; "clear review" exists as an action but the kit's FlagItem only saves reviews.
- Rules marked `needsHistory` find nothing until history has rows. `unadjusted-on-account` checks explicit on-account
  allocations only.

## Extension points for sections D–N

| Section                | Plug in at                                                                                                                            | Already covered                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| D Purchases & expenses | `views/purchases.ts` + `PurchasesView`, `analytics/core` (payables), `expenseHeads`                                                   | supplier bills, due / overdue, suppliers, debit notes, pending orders                                                 |
| E Stock & production   | `views/stock.ts`, record detail for items, flags `negative-stock`, `stock-written-off`                                                | on hand, value, low / negative, item movements                                                                        |
| F People & payroll     | new page in `pages.ts` + `views/payroll.ts`; `ds.store.list(companyId, 'employee')`                                                   | flags `salary-outside-payroll`, `employee-added-and-paid-same-month`                                                  |
| G Taxes & compliance   | `views/taxes.ts`, `analytics/tax.ts`                                                                                                  | GST payable per month, GSTR-1/3B due + filed status, TDS deducted vs deposited, cash-limit flags                      |
| J Owner notifications  | `insights_settings` key `notify`, `notify()` + `/api/cron/run-all` (docs/modules/notifications.md), `runFlags`                        | —                                                                                                                     |
| K Explained reports    | `views/profit.ts` (+ balance sheet view)                                                                                              | P&L in words, margins, vs previous / last year                                                                        |
| L Global search        | `views/search.ts`                                                                                                                     | bills, payments, stock entries (`STOCK_BASES`: transfers, production, counts, notes), parties, items, changes, events |
| M Settings & access    | `saveInsightsSettingsAction` (thresholds / disabled rules), new settings page, `logTallyEvent('insights_view')` from `server/page.ts` | company picker, thresholds storage, access via permission                                                             |
| N Data trust           | `frame.ts` notices, activity `devices` tab                                                                                            | last saved, stale notice, device heartbeats (unsynced first)                                                          |

## Event wiring (not yet called; the lead wires `logTallyEvent` after the Tally agents finish)

Call `logTallyEvent({ mode: app.mode, companyId, event, detail })` (`lib/insights/events.ts`) at:

| Event                                              | Place in `components/tally`                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`                                             | `TallyApp.tsx` `TallyApp` mount effect (cloud mode)                                                                                                                                                                                                                                                                 |
| `company.select` / `company.load` / `company.shut` | `core/app.tsx` `selectCompany` / `openCompany` / `shutCompany`; `screens/company/loaded.ts` `shutLoadedCompany`                                                                                                                                                                                                     |
| `print`                                            | `screens/utilities/GlobalUtilityKeys.tsx` `printCurrent`; `screens/vouchers/extras.tsx` `printVoucher`; `extras/PrintVoucher.tsx` `doPrint`; `screens/utilities/files.ts` `printHtml`; `screens/export-tools/screens.tsx` `MultiVoucherPrint`; `ChequePrint.tsx`, `ReminderLetters.tsx`, `PosReceipt.tsx` `doPrint` |
| `pdf` / `export`                                   | `GlobalUtilityKeys.tsx` `exportCurrent`; `screens/utilities/ImportExport.tsx` `DataExport`; `export-tools/screens.tsx` `ExportOthers`; `export-tools/voucherPdf.ts` `vouchersPdf`; `gst-filing/actions.tsx` `exportReturnJson`                                                                                      |
| `share.email` / `share.whatsapp`                   | `GlobalUtilityKeys.tsx` `shareCurrent`; `screens/utilities/files.ts` `shareFile`; `export-tools/voucherPdf.ts` `shareVoucherPdf`                                                                                                                                                                                    |
| `import.excel` / `import.xml`                      | `ImportExport.tsx` `DataImport` (Excel via `buildExcelImport`; Tally XML in the `withEditLogImport('import', … 'Tally XML import' …)` branches)                                                                                                                                                                     |
| `backup` / `restore`                               | `screens/utilities/DataScreens.tsx` `DataBackup` / `DataRestore`; `export-tools/screens.tsx` `AutoBackups`; `security/backup.ts` `vaultRestored`                                                                                                                                                                    |
| `repair` / `split`                                 | `DataScreens.tsx` `DataRepair` (`repairLocalCopy`); `company-tools/Split.tsx` `SplitCompany`                                                                                                                                                                                                                        |
| `sync.conflict`                                    | `screens/company/SyncConflicts.tsx` `resolve` / `resolveAll` (`keep: 'mine' \| 'theirs'`)                                                                                                                                                                                                                           |
| `security.change`                                  | `security/Users.tsx` `UsersAndPasswords`, `security/Roles.tsx` `UserRoleForm`, `security/Vault.tsx` `TallyVaultScreen` (enable / change / remove vault)                                                                                                                                                             |
| `heartbeat`                                        | `shell/CloudSync.tsx` `AutoSave` (after each `AutoSync` run: `{ deviceId, deviceName, unsynced: store.dirtyCount(), lastSyncAt }`)                                                                                                                                                                                  |
| `signout`                                          | not in Tally: the site's `/auth/signout` route (server) — log before the session ends                                                                                                                                                                                                                               |

Related: [database.md](database.md), [auth-account.md](auth-account.md), [admin.md](admin.md), [docs/TALLY.md](../TALLY.md).
