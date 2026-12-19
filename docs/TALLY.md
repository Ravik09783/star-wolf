# Accounts books (`/admin/tally`)

`/admin/tally` is a TallyPrime-style accounting app built into the site: the same Gateway, menus, screens,
labels, colours and keyboard behaviour as TallyPrime 4.x–6.x, with the site's own brand in the top bar: the logo
(Settings → Brand, else the Star Wolf emblem in `lib/brand.ts`) on a tile in a deeper header blue, the brand name
(`brandName()`: "Star Wolf" while Settings still holds the "Your Brand" placeholder) and LOCAL / CLOUD under it.
It keeps the books of one or more companies: masters, accounting and inventory vouchers, GST, the usual reports,
payroll, and Tally XML import/export so books can move between TallyPrime and this app.

**Sample books** (Select Company, or the Gateway with no company open): _Load Sample Company_ (`Alt+S`) adds one
year up to today (300 vouchers); _Load 2-Year Sample_ (`Alt+T`) adds books from two financial years back up to
today (`createMultiYearSample` in `lib/tally/sample.ts`, about 500 vouchers a year, every year balanced). Open an
earlier year with `Alt+F2` (Period).

**Several companies at once** (as in TallyPrime): every company selected, created or loaded joins the _loaded_
companies (`app.loadedCompanies`, kept in this browser's preferences across reloads); one of them is current. The
Gateway lists the loaded ones (current first, a click makes another current). `F3` Change Company lists the loaded
ones (Select Company when only one is loaded), `Alt+F3` Select Company loads another from all companies, `Ctrl+F3`
Shut Company picks which loaded one to close (at once when only one is loaded; shutting the current one makes the
last other loaded company current). Code: `components/tally/screens/company/loaded.ts` and `CompanyList` in
`CompanyScreens.tsx`; `selectCompany(null)` still closes only the current company without opening another.

It is a full-screen client app. It lives in its own route group, `app/[locale]/(tally)/`, so it does not get the
admin shell layout.

| Where                                       | What                                                                                                                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/[locale]/(tally)/admin/tally/`         | The page (decides cloud or local mode), layout (CSS) and `ForgetCloudCopy`                                                                                            |
| `components/tally/`                         | The UI. `core/` (key dispatcher, app context, navigation, export contract), `ui/` (forms, list popups, dialogs, reports), `shell/` (window chrome), `screens/<area>/` |
| `lib/tally/types.ts`, `defaults.ts`         | Data model (one record per company, master or voucher), 28 predefined groups, voucher types, states, UQCs                                                             |
| `lib/tally/engine/`                         | Accounting engine: balances, statements, GST, bills, stock, cost centres, interest, payroll, GST returns                                                              |
| `lib/tally/store/`                          | Local store (memory + IndexedDB), cloud sync engine, Supabase remote                                                                                                  |
| `lib/tally/tallyxml/`                       | Tally XML reader/writer                                                                                                                                               |
| `supabase/migrations/…0012_tally_books.sql` | Cloud table `tally_records`, sequence `tally_seq`, RLS policy and `tally_push()`                                                                                      |
| `lib/tally/access.ts`                       | `TALLY_PUBLIC` switch and the IndexedDB namespace rule                                                                                                                |

---

## 1. Access

`lib/tally/access.ts` holds one switch:

```ts
export const TALLY_PUBLIC = false; // private since 2026-12-19 (admins only)
```

**Current setting: private.** On 2026-12-19 the owner asked that only admins open `/admin/*`. `proxy.ts` sends
signed-out visitors to `/login?next=/admin/tally` and every role except admin to `/account?denied=admin`
(`canEnterAdmin`). Admins always work in cloud mode. Local mode remains for demo mode (no Supabase) and the harness.

**If `TALLY_PUBLIC` were set back to `true`** (the earlier setting), the page would open without signing in:

- Anyone who is **not** signed in with the `accounts` permission works in **local mode**. Their books stay in their
  own browser, and nothing is read from or sent to the server.
- **Admins, and staff who have the `accounts` permission** (_Admin → Team & roles → Accounts books (Tally)_), work
  in **cloud mode**.
- The cloud copy is always protected. The database itself (RLS on `tally_records`, and the permission check inside
  `tally_push()`) refuses everyone who lacks `accounts`, whatever the page does.
- `proxy.ts` still refreshes the Supabase session on `/admin/tally`; only the login and role gate is skipped.

**With `TALLY_PUBLIC = false`** (now):

- `proxy.ts` sends signed-out visitors to `/login?next=/admin/tally`.
- The page calls `requirePermission('accounts')`, and the admin-only gate (`requireStaff` → `canEnterAdmin`) lets only admins in, always in cloud mode.
- Nothing else needs to change.

**Demo mode** (no Supabase keys configured) always works in local mode.

### Local books on shared computers

Each browser keeps its books in IndexedDB under `tally-books:<key>`:

| Who                                              | Key                                     |
| ------------------------------------------------ | --------------------------------------- |
| Cloud user                                       | `<user id>` (a cache of the cloud copy) |
| Signed in, but without the `accounts` permission | `local:<user id>`                       |
| Anonymous visitor                                | `local`                                 |

Because of this, one person's local books are never listed for another person.

- **Sign-out** (`POST /auth/signout`) deletes this browser's cached cloud copy (`lib/tally/signout.ts`). If the copy
  still has unsaved rows, the user is asked first.
- **Permission removed:** if a signed-in user loses `accounts`, the page deletes their cached cloud copy the next
  time they open it (`ForgetCloudCopy.tsx`).
- **Anonymous `local` books** are never deleted automatically. They are the only copy of those books.

### Setting up the cloud copy

1. Apply the migration: `supabase db push` (or run `supabase/migrations/20260101000012_tally_books.sql`).
2. Give the `accounts` permission to the staff who keep the books. Admins have it implicitly.

## 2. Local mode and cloud mode

Both modes run the same app on the same local store, so every keystroke and report works against memory or
IndexedDB and feels instant, even with tens of thousands of vouchers.

- **Local mode:**
  - The books live only in this browser's IndexedDB. Other tabs of the same browser see changes live (through
    BroadcastChannel).
  - **Save** (`Ctrl+S`, or the _S: Save_ slot in the bottom bar) marks the changes as saved locally. The counter on
    the slot shows how many records have changed since the last Save.
  - Back up with _Alt+Y → Backup_, which writes a JSON file.
  - _Alt+Y → Synchronisation Status → F8 Import Local Books_ copies local companies into the cloud once you sign in
    with `accounts`. Afterwards it offers to remove them from the local store.
- **Cloud mode:**
  - The same local copy, plus sync with `public.tally_records`. Changes are saved to the cloud **automatically**
    (§3); `Ctrl+S` still saves at once.
  - The status bar shows the sync state (_Synced 2 min ago_, _Downloading… n / total_, _Saving… n_, _Saving soon · n_,
    _Offline · n to save_, _Sync error · retrying_), and the counter on the _S: Save_ slot shows how many records are
    not yet in the cloud.
  - **Signed out without meaning to** (the session expired): the page opens in local mode, which holds other books.
    A browser that has held cloud books remembers it (`localStorage` `tally-cloud-user`, removed on sign-out) and
    asks once per session whether to sign in (`shell/CloudSync.tsx` → `SignedOutNotice`).

## 3. How sync works (cloud mode)

The cloud copy is stored in `public.tally_records`:

- Every company, master and voucher is one row: `(id, company_id, kind, data, deleted, seq)`.
- Every write takes the next value of the global sequence `tally_seq`. Writes are serialised by an advisory lock, so
  `seq` order is commit order.

**Download (pull).** A device remembers the highest `seq` it has seen and asks only for `seq > lastSeq`, 1,000 rows
per page.

- A **new device** shows _Downloading your books… X of Y records_ (Y from `TallyRemote.count`) and opens the books
  only when the full copy is here. The store keeps a `complete` flag (IndexedDB meta), so a download cut off by a
  closed tab or a lost network resumes from the last saved page on the next visit, and the books never open
  half-downloaded by accident.
- Offline on the first visit: the screen waits and starts by itself when the network is back. An error retries
  with back-off (2 s, 5 s, 15 s … 2 min); _Try again now_ and _Continue without them_ are offered.
- After that, every pull is a **delta**. A device that was away for a month downloads only that month's changes.
  **Back after more than 12 hours** (`STALE_MS` in `TallyApp.tsx`) and online, the missing changes are downloaded
  before the books show (_Bringing your books up to date…_, with _Open now_). If that fails, the books open and
  the download keeps retrying in the background.
- Pulls run when the app opens, on window focus, on reconnect, and every minute while the page is visible, so
  other people's work appears without a reload.

**Upload (auto-save).** `lib/tally/store/autosync.ts` (`AutoSync`, run by `shell/CloudSync.tsx` → `AutoSave`)
uploads every change by itself: 1.5 s after the last edit, and at most 10 s after the first unsaved one, so a burst
of entries is one upload. `Ctrl+S` (or _Alt+Z → Send_) saves at once.

- Offline, nothing is tried. Unsaved rows are already in IndexedDB, so they survive a reload, a crash or a closed
  browser, and go up on the first attempt that reaches the cloud (the `online` event retries at once). Hiding or
  closing the tab uploads what is waiting without the pause.
- A failed upload or download retries with the same back-off; the status bar says _Sync error · retrying_.
- Rows waiting in the _Sync Conflicts_ screen, and rows the cloud refused (too large), are left out of auto-saves
  until the user picks a side or edits them again; they never hold up the other rows.
- Save pushes every dirty row through `tally_push()`, in chunks of at most 500 rows and about 4 MB.
- Each row carries the `seq` it was based on (`base_seq`).
- After the push, Save pulls, so the device also gets what others saved in the meantime.
- **Deletes** are tombstones (`deleted = true`, data `{}`), so they sync too, and no personal data stays behind.
- A Save whose answer is lost (network drop) is safe to repeat. The rows are marked "sent" before the push, and on
  the next Save an echo of our own earlier upload is recognised.

**Conflicts.** If someone else saved a row after this device last saw it, the server does not overwrite it. It
returns the row as a **conflict**, and the _Sync Conflicts_ screen opens:

- `M` / `Enter` keeps mine, `T` keeps theirs.
- `Alt+M` / `Alt+T` apply that choice to every conflict.

A push that tries to move a row to another company, or to change its kind, is also answered as a conflict, and
_Keep Theirs_ repairs it.

**Limits.**

- One row may hold at most 512,000 bytes of JSON. Larger rows are reported by name and stay unsaved; the rest of
  the Save still goes through.
- One call may hold at most 1,000 rows and 16 MB.
- `tally_push` has `lock_timeout = 10s`.

**Repair** (_Alt+Y → Repair_) rebuilds the local copy from the cloud. It stops if there are unsaved conflicts.

**Offline app (PWA).** After one online visit, `/admin/tally` (and `/hi/admin/tally`) opens with no network: reload,
new tab, or after a browser restart. The books come from IndexedDB as always; the page itself comes from a service
worker.

- `components/tally/pwa/TallyPwa.tsx` (production only; harness `?pwa`) registers `public/tally-sw.js`, scoped to
  that path. Pages: network first, the last good copy when offline, after 8 s or on a 5xx; nothing cached → a short
  "open it online once" page. `/_next/static` (only responses marked immutable): cache first. Images, icons, the
  manifest: from cache, refreshed in the background. Never touched: non-GET, other origins (Supabase), `/api/`,
  `/auth/`, RSC and Range requests.
- The first visit hands its files to the worker (`tally-warm`), and the lazily loaded chunks (pdf-lib, xlsx, zip,
  voucher extras) are imported once in idle time, so printing and exports work offline too.
  `navigator.storage.persist()` asks the browser not to evict the books.
- Caches are named `tally-<kind>-v1`; bump `VERSION` in the worker when its rules change. Constants and the
  cache-delete helper: `lib/tally/pwa.ts`. Manifest: `public/tally.webmanifest`.
- Sign-out (`lib/tally/signout.ts`) deletes every `tally-*` cache (cached pages hold the user's name), unregisters
  the worker and removes `tally-cloud-user` (kept if _Cancel_ keeps unsaved books). `ForgetCloudCopy` does the same
  once when the `accounts` permission is lost.

**Activity events.** Besides record changes, cloud mode logs what the accountant did to `tally_events` through the
`tally_log_event` RPC (migration 0013; `lib/insights/events.ts`), for the owner's `/admin/insights` → Activity. The
screens call `components/tally/core/events.ts` (`useTallyEvents()` in a component, `tallyEvent(app, …)` elsewhere):
fire-and-forget, nothing in local mode, a failed log is swallowed. Events and where they fire: `open` (TallyApp
mount, once per page load: screen size class, offline app), `signout` (Gateway → Quit: unsynced count),
`company.load` / `company.select` / `company.shut` (core/app.tsx `openCompany` / `shutCompany`, so every path
counts: company name), `print` / `pdf` / `export` / `share.email` / `share.whatsapp` (utilities/GlobalUtilityKeys.tsx
and the voucher Print Preview: report title or voucher kind, number and date, format, row count — never party names
or amounts), `import.xml` / `import.excel` (utilities/ImportExport.tsx: file name, counts), `backup` / `restore` /
`repair` (utilities/DataScreens.tsx; a JSON data import logs `restore`), `sync.conflict` (company/SyncConflicts.tsx:
kind, Keep Mine / Keep Theirs), `security.change` (security/Users, Roles, Vault, CompanySecurity: what changed, user
and role names only), `heartbeat` (shell/CloudSync.tsx AutoSave, every 10 min while the tab is visible: unsynced
count, online). Dev and test builds keep the last 50 on `window.__tally.events`; the harness stores them at
`/__cloud/<ns>/events` (`tests/e2e/tally/events.spec.ts`). Split Company (company-tools) does not log yet.

## 4. Tally XML import and export

TallyPrime exchanges data as **XML (Data Interchange)**, and that is what this app reads and writes
(`lib/tally/tallyxml/`).

- **Import:** _Alt+O → Open Tally File (XML)_, or _Alt+Y → Open Tally File_. Choose the file, check the preview
  (company, counts, warnings), then import it.
  - Import it as a **new company**, or **merge** it into the open company.
  - A merge matches masters by name, and vouchers by `GUID`, or, when a voucher has no GUID, by a fingerprint of
    its date, type, number and amounts. Importing the same file twice adds nothing twice.
  - Vouchers dated before the company's books-beginning date are skipped, with a warning.
- **Export:** _Alt+E → Tally Format (XML)_. Choose masters, transactions or both, all vouchers or only the current
  period, and the encoding (Unicode/UTF-16 or UTF-8). `Ctrl+A` downloads the file, which TallyPrime imports with
  _Import → Masters / Transactions_.
- **Round trip:** a company that came from a Tally file is exported **in the same format** as that file:
  - The same envelope, encoding, BOM and element order.
  - Elements that were not changed are written back byte for byte, including the Tally tags this app does not
    model, which are kept verbatim.
  - Altered records are rewritten. Deleted vouchers are exported with `ACTION="Delete"`.

  `tests/e2e/tally/tally-xml.spec.ts` checks this end to end: import → reports → alter → new invoice → export →
  re-import gives the same Trial Balance, and a UTF-16 file with Unicode names exports back byte for byte.

**Supported.** TallyPrime and Tally.ERP 9 XML exports, and the XML of Tally's HTTP/ODBC integration (an `ENVELOPE`
with `TALLYMESSAGE`s or a `COLLECTION`), in UTF-8 or UTF-16 LE/BE (with BOM sniffing). Covered:

- **Masters:** groups, ledgers (with GST, bank and bill-wise details), voucher types, units, godowns, stock groups,
  categories and items, cost categories and centres, currencies, and payroll masters (employees, employee groups,
  pay heads, attendance types).
- **Vouchers:** all voucher types, with ledger, inventory, bill, batch and cost-centre allocations, GST and
  e-Invoice/e-Way Bill details.

**Not supported.**

- **Tally's binary data and backup files** (`.900`, `.1800`, `.001`, `.tbk`, `.tsf`, the company data folder).
  They use a proprietary format. The app recognises them and explains how to export XML from Tally instead
  (_Export → Masters / Transactions → Format: XML (Data Interchange)_).
- **JSON or Excel exports from Tally** are not read as Tally data. They are separate from this app's own JSON
  backup and its CSV ledger/stock-item import.

**Other formats.**

- `Ctrl+E` on any report exports it as Excel, CSV, JSON or PDF (through print). Text cells are protected against
  spreadsheet formula injection.
- _Alt+Y → Backup/Restore_ uses this app's own JSON format.
- _Alt+O → Bank Statement_ imports a CSV and auto-matches it for bank reconciliation.

## 5. Keyboard

Everything works from the keyboard as in TallyPrime, and everything also works with the mouse: rows and buttons
can be clicked, and dialogs have ✕. All keys go through one dispatcher (`components/tally/core/keys.tsx`).

| Keys                                                         | Action                                                                             |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `Enter` / `Esc`                                              | Accept the field and move on / go back (asks _Quit ?_ when there is unsaved input) |
| `Ctrl+A` / `Ctrl+Q`                                          | Accept the form or voucher / quit the screen                                       |
| `Alt+K` `Alt+Y` `Alt+Z` `Alt+O` `Alt+E` `Alt+M` `Alt+P` `F1` | Company, Data, Exchange, Import, Export, Share, Print, Help menus                  |
| `Alt+G` / `Ctrl+G`                                           | Go To / Switch To                                                                  |
| `F2` / `Alt+F2`                                              | Change date / change period                                                        |
| `F3` / `Alt+F3` / `Ctrl+F3`                                  | Change among loaded companies / load another (select) / shut one of them           |
| `F11` / `F12`                                                | Company features / configure                                                       |
| `Ctrl+S`                                                     | Save (sync to the cloud in cloud mode)                                             |
| `F4` `F5` `F6` `F7` `F8` `F9`                                | Contra, Payment, Receipt, Journal, Sales, Purchase                                 |
| `Alt+F5` / `Alt+F6`                                          | Debit Note / Credit Note                                                           |
| `Alt+F7` `Alt+F8` `Alt+F9`                                   | Stock Journal, Delivery Note, Receipt Note                                         |
| `Ctrl+F4` `Ctrl+F5` `Ctrl+F6` `Ctrl+F7` `Ctrl+F8` `Ctrl+F9`  | Payroll, Rejection Out, Rejection In, Physical Stock, Sales Order, Purchase Order  |
| `F10`                                                        | Other vouchers / other masters                                                     |
| `Ctrl+H`                                                     | Change mode (item invoice, accounting invoice, as voucher; single or double entry) |
| `Alt+C` / `Ctrl+Enter`                                       | Create a master from a list / alter the master in the field                        |
| `Ctrl+D` / `Ctrl+R` / `Alt+R`                                | Remove a voucher line / repeat the narration (same type / same party)              |
| `Ctrl+I` / `Ctrl+T` / `Ctrl+L`                               | More details / post-dated / optional                                               |
| `Alt+S` / `Alt+A`                                            | Stock Query / GST tax analysis (in a voucher)                                      |
| `Alt+2` / `Alt+I` / `Alt+D` / `Alt+X`                        | Duplicate / insert / delete / cancel voucher                                       |
| `PgUp` / `PgDn`                                              | Previous / next voucher or master                                                  |
| `Alt+F1` / `Alt+F5`                                          | Detailed / condensed report                                                        |
| `Ctrl+B`, `Ctrl+J`, `Ctrl+F` / `Alt+F12`                     | Basis of values, exception reports, filter                                         |
| `Ctrl+E` / `Ctrl+M` / `Ctrl+Alt+W` / `Ctrl+P`                | Export / e-mail / WhatsApp / print the current report or voucher                   |

A right-bar button's key works like a click (`useButtons` runs `ButtonDef.action` on its Alt/Ctrl/F-key when nothing else
on the screen took the key).

**Help inside the app** (`components/tally/screens/utilities/help/`):

- `Ctrl+F1` or _F1 → Keyboard Shortcuts_: "Keys on this screen" for the screen you came from, then every shortcut
  (`keys-*.ts`, each checked against the code). Typing filters; Enter or a click opens "How it works" (where the key
  works, step by step); `Alt+F1` detailed / condensed.
- _F1 → Feature Guide_ (also Go To): every feature by area: what it is for, how to open it, how to use it. Entries
  come from the real screen registry (`features.ts`, unit-tested); Enter opens the screen.
- When you add a key or a screen, add it to `help/keys-*.ts` / `help/features.ts`; `tests/unit/tally-help.test.ts`
  checks that every listed key is a valid combo, every guide screen exists, and every Go To screen has its own
  Feature Guide entry (none may fall back to "More screens").
- "What is this screen?" heads the `Ctrl+F1` list (`help/about.ts`: the screen's Feature Guide entry, else a line
  for its kind of screen).

**Beginner mode** (`components/tally/screens/learn/`, for people new to accounting):

- _Welcome_ (`Welcome.tsx`): shown once on the first visit. It explains Company → Ledgers → Vouchers → Reports and
  offers the tour, a sample company or a new company. Playwright runs skip it unless the test sets
  `localStorage['tally-learn-welcome-test'] = '1'`.
- _Learn Tally_ (`F1 → L`, screen `help.learn`, `lessons.ts`): 11 lessons with garment-business examples. A dock
  (`LearnDock.tsx`) stays at the bottom while you work. `progress.ts` ticks a lesson when its task is done in the
  books (for example a Sundry Debtors ledger exists). Progress lives in `localStorage['tally-learn']` (`state.ts`).
- _Glossary_ (`F1 → G`, screen `help.glossary`, `terms.ts`): about 60 accounting and GST terms in plain words, with
  search.
- Gateway hint line: the highlighted Gateway item gets one plain sentence under the menu
  (`screens/gateway/hints.ts`).
- Tests: `tests/unit/tally-learn.test.ts`, `tests/e2e/tally/learn.spec.ts`.

### Tax law the engine follows (checked 12-Dec-2026)

The rules and their sources (notification, section or advisory) are listed in the header comments of
`tests/unit/tally-gst-law-2026.test.ts` and `tests/unit/tally-tds-payroll-law-2026.test.ts`. Each rule has a
test there. When the law changes, update that header and its test first. The main points:

- **GST rate by date and by value per piece.**
  - Rate source: stock items and groups carry `gstSlabs` (Slab-wise: 5% up to ₹2,500 a piece, 18% above) and
    `gstHistory` (earlier rates with `upTo`). GST Rate Setup (`Alt+W` slabs, `F2` Applicable From) and the
    item / group form edit both.
  - Use `gstRateOf` / `taxSummary` with `gstRateDate(base, date, referenceDate)` from `engine/gst.ts`. A credit or
    debit note uses its original invoice's date. Vouchers, print, Tax Analysis and the returns all do this, so an
    old bill reprints as issued.
  - Tally XML writes one `GSTDETAILS.LIST` per dated rate (`APPLICABLEFROM`) and slabs as "On Item Rate"
    `GSTSLABRATES.LIST`.
- **GSTR-3B and GSTR-9.**
  - Supplier credit notes are netted in 4(A) from the Jan-2023 period, and the net may be negative. Earlier notes
    go to 4(B)(2).
  - GSTR-9 6B is the same net figure.
- **e-Invoice.** Company field `eInvoicing`: Auto, Yes or No. Auto applies the turnover limit in force on the
  document date, looking back over every year from 2017-18. The e-Invoice screen says why a document is not
  applicable.
- **TDS / TCS and payroll.**
  - Income-tax Act 2025 sections and the new forms (138 / 140 / 144 / 143 for 24Q / 26Q / 27Q / 27EQ), each
    applied from 1-Apr-2026 by voucher date.
  - Finance Act 2026 TCS rates.
  - EPF wage ceiling ₹25,000 from 17-Sep-2026.
  - The Labour Codes' 50% wage rule from 21-Nov-2025.

## 6. Tests

| Layer                              | Command                                                                                                                                               |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit (engine, XML, sync, UI logic) | `npx vitest run tests/unit/tally-*.test.ts` (25 files, including 20,000-voucher performance checks)                                                   |
| RLS / database functions           | `npx vitest run tests/rls/tally.test.ts tests/rls/tally-security.test.ts` (PGlite, no Docker)                                                         |
| Browser, fast harness              | `TALLY_HARNESS=1 npx playwright test -c playwright.tally.config.ts --workers=3 --output=test-results/tally-<name>`                                    |
| Browser, the real Next page        | `npx playwright test -c playwright.tally.config.ts chrome company --workers=1` (against `next dev`/`next start` on :3000; `TALLY_BASE_URL` overrides) |

**The harness** (`tests/e2e/tally/harness/serve.mjs`) bundles the same `TallyApp` and CSS with esbuild, in local
mode, on `http://localhost:4517/admin/tally`.

- It rebuilds within a second of a file change, and `GET /__status` reports build errors.
- The Playwright config starts it automatically when `TALLY_HARNESS=1` is set.
- It skips `page.tsx`, `proxy.ts` and the Next CSS pipeline, so run the real page once before shipping.
- It listens on loopback only.

**The specs** use Microsoft Edge (`channel: 'msedge'`, nothing to download) and a fresh browser context per test,
so IndexedDB starts empty.

- `tests/e2e/tally/support.ts` has the helpers.
- Pages expose `window.__tally` (store, sync, auto-save, sample data, engine, navigation) in non-production builds.
- Cloud mode in the harness: `?cloud=<namespace>` runs against a fake cloud kept by `serve.mjs`
  (`harness/fake-cloud.mjs`, same rules as `tally_push`; browser side `harness/fake-remote.ts`). Two browser
  contexts are two computers: `cloud-sync.spec.ts` (new device, auto-save both ways, offline, retry, long absence,
  signed-out notice). `pwa.spec.ts` proves the offline open; auto-save logic: `tests/unit/tally-autosync.test.ts`.
- Pass your own `--output` folder when several runs share a machine.
- `smoke.spec.ts` is the quickest end-to-end check. It covers company → ledgers → GST invoice → receipt → reports
  → Save → reload, and opens every Go To entry (basic and advanced) with every feature on, checking for crashes.
- `phone-layout.spec.ts` checks 390×844: the print preview toolbar stays on screen, and wide reports keep a readable
  text column and scroll sideways. Phone-only CSS sits inside `@media screen and (max-width: 760px)`. Report columns
  use `FLEX_COLUMN` from `ui/Report.tsx`, which gets a minimum width only on a phone.

**Accounting checks** (`tests/unit/tally-invariants.test.ts`) build random books and prove that the reports agree:

- Trial Balance totals match.
- The Balance Sheet balances.
- The P&L agrees with the Balance Sheet.
- Stock Summary = Godown Summary = Balance Sheet stock.
- Bills agree with ledger balances.
- The XML round trip keeps every value.

Godowns are valued at the item's company-wide rate (inwards and outwards keep the actual voucher values).
"Third party stock with us" is kept out of our stock's quantity and value.

`tests/unit/file-index.test.ts` fails when `docs/ai/FILE-INDEX.md` is out of date. Fix it with
`node scripts/gen-file-index.mjs`.

**Type-check and lint:** `npx tsc --noEmit -p tsconfig.json` and
`npx eslint components/tally lib/tally "app/[locale]/(tally)" tests/e2e/tally`.

> **Prettier note.** The repo's Prettier config uses `prettier-plugin-tailwindcss`. That plugin trims the spaces
> at the ends of string literals inside ``className={`…`}`` expressions. Always put the space between class names in
> the template text (`` `t-row ${on ? 'is-on' : ''}` ``), never inside the string (`` `t-row${on ? ' is-on' : ''}` ``).
> Otherwise a `prettier --write` (also run by lint-staged on commit) glues the classes together.

## 7. Known gaps compared with TallyPrime

**Not built**

- **Tally's binary data and backup files:** use XML (see §4).
- **Connected services:** no live link to banks (Connected Banking) or the GST portal (Connected GST). Bank
  statements are imported from CSV; GST returns are exported as JSON and uploaded on the portal.
- **Composition GST:** the CMP-08 and GSTR-4 JSON layouts are a best reconstruction (marked ASSUMED in
  `lib/tally/engine/gst-composition.ts`); check them against the GST offline tool before uploading. Reverse charge
  on a purchase is set from those reports (`Alt+R`), not yet in the voucher editor, ledger form or XML import.
- **Excel import:** no `.xls` (save as `.xlsx`), formulas use the value Excel last saved, no cost-centre allocations
  on voucher lines, and `mm/dd` dates are read as `dd/mm` unless the day is over 12.
- **Credit limits:** checked on Sales and other debtor-increasing accounting vouchers, not on Delivery Notes or
  Sales Orders. Tally XML does not carry the credit limit or cheque-printing settings.

**Behaves differently**

- **Reports:**
  - `Ctrl+B` and Space line selection work only in the Day Book and Stock Summary, not in the Trial Balance,
    Balance Sheet or P&L.
  - The Day Book's detailed view has no blank line between vouchers.
- **Entry:** Nature of Group and Type of Unit open in the side list rather than a small popup.
- **Vouchers:**
  - An accounting invoice works out GST from the sales or purchase ledger's GST rate. If that ledger has none, the
    tax is 0.
  - In the Stock Journal, the Source and Destination panes are stacked rather than side by side.
  - The Journal shows By/To unless _Use Dr/Cr_ is switched on in F12.
  - A Payroll voucher imported from Tally XML has no per-employee breakdown and opens read-only.
  - An export or SEZ invoice is treated as under LUT when the company's LUT is valid on its date, unless the invoice
    says "With payment of IGST". Export invoices get no UPI QR.
- **Bottom bar:** the Gateway and master forms keep this app's bottom bar (Save and sync status).
- **Post-dated vouchers** stay out of the books until their date, which is worked out when the books are built.
  They are not converted to regular vouchers in the store.
- **Phone width (390 px):** wide reports, lists and the invoice preview scroll sideways rather than shrinking to fit,
  as a spreadsheet does. Long labels end in "…" (the full text shows on the wider screens).
