---
title: Import from Excel
description: Load ledgers, items, groups, units, godowns, cost centres or vouchers from an .xlsx workbook, with a template and column mapping.
order: 40
keywords: [excel, xlsx, import, template, map columns, alt+t, alt+l, bulk entry, opening balances, party list, item list, vouchers from excel, spreadsheet]
goto: [Import Masters, Import Transactions]
screens: [data.import]
keys: [Alt+O, Alt+T, Alt+L, Ctrl+A, Enter, Esc]
---

If your party list, item list or opening balances are in Excel, you do not need to type them. Fill the app's
template (or use your own sheet and map its columns) and import the workbook.

> **Why:** A hundred ledgers take an hour by hand and a minute from Excel. Vouchers typed by a staff member in a sheet can be imported in one go.

## Before you start

- Save the file as **Excel Workbook (.xlsx)**. Old `.xls` files are refused (open them in Excel → Save As → .xlsx).
- Open the company the data belongs to (`F3`).
- The first row of each sheet must be the **header** (column names). One row per ledger, item or voucher line.
- Formulas are read as the value Excel last saved.

## Steps

1. Press `Alt+O` (Import) → `M` (Masters) for ledgers, items, groups, units, godowns, stock groups and cost
   centres, or `T` (Transactions) for vouchers. (`Alt+G` → **Import Masters** / **Import Transactions** also works.)
2. On **File format** type `excel` and press `Enter`. The field shows _Excel (.xlsx) — template or own layout
   (Map Columns)_.
3. Need a template? Press `Alt+T`. **Masters-Template.xlsx** (one sheet per master type) or
   **Vouchers-Template.xlsx** downloads. Fill it in Excel and save. Every column is explained in
   [Excel and CSV templates](/tally/doc/data/excel-templates).
4. On **File to import** press `Enter` and choose your `.xlsx` (or drop it on the dotted box). The screen reads it
   and shows, for **each sheet**:
   - **Import as** — what the sheet holds (Ledgers, Stock Items, Vouchers…). It is guessed from the sheet name
     and the headers. Change it with `Enter`, or choose **Do not import** to skip a sheet.
   - **Header row** and **Rows below it**.
   - **Columns: Same as the template** when your headers match, or **Map Columns — the headers differ from the
     template** with one line per field. Each line shows the column it was matched to (for example _A: Ledger
     Name_) or **Not mapped**. Fields marked `*` are required.
5. To map a column, go to the field (for example **Opening Balance**), press `Enter`, type part of your header
   (for example `op bal`) and press `Enter`. `Alt+L` hides or shows the mapping block. Mappings are remembered for
   the next file of the same type.
6. Below the sheets a summary table shows per sheet **New**, **Altered** and **Skipped**, then the **row errors**,
   for example _Ledgers, row 4: group "No Such Group" not found — "Ghost Party" skipped._
7. **Rows with errors**: **Import valid rows only** (default) imports the good rows and skips the bad ones;
   **Import nothing** refuses the whole file while any row has an error.
8. Press `Ctrl+A`, then `Y` at **Import?**. The message says, for example, _4 created, 0 altered, 2 skipped._ In
   cloud mode press `Ctrl+S` to upload.

![Import Transactions screen with the Excel format chosen, before a file is picked](/tally-doc/shots/data-excel-import.webp)

## How rows are treated

- Masters with the **same name** as an existing one are **altered** (the row's values replace the old ones);
  new names are **created**.
- Sheets are read in a safe order: Groups → Ledgers → Units → Godowns → Stock Groups → Stock Items → Cost Centres
  → Vouchers. So a ledger can sit under a group made in the same workbook, and a voucher can use a ledger from
  the Ledgers sheet.
- Missing stock groups, categories and units on the Stock Items sheet are created for you.
- A voucher is one or more rows with the same **Voucher Type + Date + Voucher No.**; a row with those three blank
  continues the voucher above. The Dr and Cr totals must match or the voucher is skipped.
- A voucher whose type, number and date already exist in the books is skipped (no duplicates).
- Amounts may be written Indian style (`1,18,000.00`). Dr/Cr can be a column, or a negative amount means Cr.
- Dates are read as **dd-mm-yyyy**. `03/04/2026` is 3 April, not 4 March, unless the "day" is over 12.

## If something goes wrong

- _"This is an old Excel 97–2003 (.xls) file…"_ — save as `.xlsx` and try again.
- _"The workbook has no rows to import."_ — only headers (or an empty sheet). Fill at least one row.
- _"map a column to Name, Under — the sheet is not imported."_ — a required field has no column. Map it (step 5) or
  set the sheet to **Do not import**.
- _"n row error(s) — fix the file, or choose "Import valid rows only"…"_ — you chose **Import nothing** and some
  rows are wrong. Fix them in Excel or allow the valid rows.
- _"date "…" is not a valid date (use dd-mm-yyyy)"_ — type dates as `01-04-2026` or format the column as a date
  in Excel.
- A whole list: [Import problems and their fixes](/tally/doc/data/troubleshooting-import).

## Not available yet

- `.xls` files; cost-centre allocations on voucher lines; batch details on voucher lines.

## Next steps

- [Excel and CSV templates](/tally/doc/data/excel-templates) — Every column, with a sample row.
- [CSV and JSON import](/tally/doc/data/csv-json-import) — The two simpler file formats.
- [Import problems and their fixes](/tally/doc/data/troubleshooting-import) — Every row error and what to do.
- [Accounts masters](/tally/doc/masters) — What the ledger fields mean.
- [Stock & inventory](/tally/doc/inventory) — What the stock item fields mean.
