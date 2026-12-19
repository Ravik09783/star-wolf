---
title: Import a Tally XML file
description: Open a file exported from TallyPrime or Tally.ERP 9 as a new company, or merge it into the open company.
order: 10
keywords: [tally xml, import, open tally file, tallyprime, tally erp 9, migrate, xml, data interchange, merge, new company, purana data, tally se data lana]
goto: [Open Tally File (Import XML)]
screens: [data.import]
keys: [Alt+O, Alt+Y, Ctrl+A, Enter, Esc]
---

TallyPrime and Tally.ERP 9 can save their data as an **XML (Data Interchange)** file. This app reads that file:
every group, ledger, stock item, unit, godown, voucher type, cost centre, employee and voucher comes across.

> **Why:** This is how you move your existing books into the app without typing them again, and how you take your accountant's TallyPrime changes back in.

## Before you start

1. In **TallyPrime**: press `Alt+E` (Export) → **Masters** or **Transactions** → set **File Format** to
   **XML (Data Interchange)** → **Export**. Do this twice if you want both masters and transactions (or once with
   both if your TallyPrime offers it).
2. In **Tally.ERP 9**: Gateway → **Display** → **List of Accounts** (masters) or **Day Book** (vouchers) → `Alt+E`
   → **Format: XML**.
3. Note where TallyPrime saved the file (usually the TallyPrime folder, named `Master.xml` or `Daybook.xml`).

> **Warning:** The company's data folder and backup files (`.900`, `.1800`, `.001`, `.tbk`, `.tsf`) cannot be opened. They are Tally's private format. Only an XML export works.

## Steps

1. Press `Alt+O` (Import) then `O` (Open Tally File), or `Alt+G`, type **Open Tally File** and press `Enter`.
   The screen **Open Tally File (XML)** opens. **File format** is already _Tally XML (exported from TallyPrime /
   Tally.ERP 9)_.
2. On **File to import** press `Enter` (or `Space`) and pick the `.xml` file. You can also drag the file onto the
   dotted box. The screen reads the file and shows a preview:
   - **Company in the file** — the company name written in the file.
   - **Encoding** — UTF-8 or UTF-16, read from the file itself.
   - **Import as** — what to do with the data (next step).
   - **Records in the file** — how many Units, Godowns, Stock Groups, Ledgers, Stock Items, Vouchers and so on.
   - Warnings, if any (for example vouchers dated before the books begin).
3. On **Import as** press `Enter` and choose:
   - **New company** — a brand-new company is made with everything in the file. A field **Name of new company**
     appears; keep the name from the file or type another.
   - **Merge into current company — Sample Garments Pvt. Ltd.** — shown only when a company is open. Masters
     with the same name are matched; new masters and vouchers are added.
   - **Replace "…"** — shown only for a file that was made by this app for the same company; the company is put
     back exactly as in the file.
4. Press `Ctrl+A` (or `Enter` on the last field). The box asks **Import?**: press `Y`.
5. A message confirms, for example _Merged into "Sample Garments Pvt. Ltd.": 48 ledger(s), 27 stock item(s),
   300 voucher(s) (386 record(s) in all)._ In cloud mode, press `Ctrl+S` to upload the imported records.

![Open Tally File (XML) screen with the File format and File to import fields and the drop area](/tally-doc/shots/data-import-tally-xml.webp)

## What is matched when you merge

- Masters (ledgers, items, groups…) are matched **by name**. The same name means the same master.
- Vouchers are matched by Tally's **GUID**. A voucher without a GUID (a hand-made file, or one this app exported)
  is matched by its type, date, number, party and amount.
- Because of this, importing the same file twice should add nothing twice. Check the **Vouchers** count on
  the [Export in Tally Format](/tally/doc/data/tally-xml-export) screen or the Day Book if you are not sure.

## What the app keeps from the file

The app remembers the file's shape (envelope, encoding, element order) and every Tally tag it does not use.
When you export the company again, untouched records are written back **byte for byte**, so TallyPrime gets a
file it recognises. See [Export to Tally XML](/tally/doc/data/tally-xml-export).

## What comes across

| From Tally                                                                                                | In this app                                                                             |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Groups, ledgers (GST, bank, bill-wise details), voucher types, currencies                                 | Accounts masters                                                                        |
| Units, godowns, stock groups, stock categories, stock items                                               | Inventory masters                                                                       |
| Cost categories, cost centres                                                                             | Cost centres                                                                            |
| Employees, employee groups, pay heads, attendance types                                                   | Payroll masters                                                                         |
| All vouchers, with ledger, item, bill, batch and cost-centre lines, GST, e-Invoice and e-Way Bill details | Vouchers (a Payroll voucher from Tally opens read-only, without the per-employee split) |

## If something goes wrong

- _"Tally's company data and backup files (.900, .1800, .001, .tbk) use a proprietary binary format and cannot be opened here."_ — you chose the data folder or a backup. Export XML from Tally instead (see above).
- _"This is not an XML file."_ or _"No Tally masters or vouchers were found in this file."_ — the file is not a Tally export. In TallyPrime check that **File Format** says **XML (Data Interchange)**, not JSON, Excel or HTML.
- _"n voucher(s) dated before the books beginning date (1-Apr-26) were not imported."_ — the open company's books start later than those vouchers. Either import as a **New company** or change the company's **Books beginning from** date in Alter Company (`Alt+K` → `A`) before merging.
- A big file (tens of thousands of vouchers) takes a few seconds to read. The screen says _Reading file…_ while it works.
- More messages: [Import problems and their fixes](/tally/doc/data/troubleshooting-import).

## Next steps

- [Export to Tally XML](/tally/doc/data/tally-xml-export) — Send the company back to TallyPrime in the same format.
- [Moving between TallyPrime and this app](/tally/doc/data/move-from-tallyprime) — The full route, with TallyPrime's menu names.
- [Import problems and their fixes](/tally/doc/data/troubleshooting-import) — Every import message and what to do.
- [Backups and exports](/tally/doc/data/backups-vs-exports) — Which file to keep safe and which to send.
