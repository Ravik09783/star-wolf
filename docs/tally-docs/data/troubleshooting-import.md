---
title: Import problems and their fixes
description: Every message the import screens can show — file errors, warnings and row errors — and what to do about each.
order: 170
keywords: [import error, not found, skipped, row error, not balanced, invalid date, binary file, xls, warning, fix import, troubleshooting]
screens: [data.import]
keys: [Alt+O, Alt+T, Alt+L, Ctrl+A]
---

Import messages come in three kinds. A **file error** (red, under the file field) stops everything; a **warning**
(in the preview) lets you continue; a **row error** (Excel and CSV) skips that row or voucher while the rest is
imported. The text below is what the screen shows.

## File errors

| Field                                                                                                                      | What to enter                                                                                                                                                       | Example                    |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Tally's company data and backup files (.900, .1800, .001, .tbk) use a proprietary binary format and cannot be opened here. | You picked Tally's data folder or a `.tbk` backup. In TallyPrime use `Alt+E` → Masters / Transactions → File Format: XML (Data Interchange). Then open that `.xml`. | `Company.900`              |
| This is not an XML file. In TallyPrime use Export → Masters / Transactions with Format: XML (Data Interchange).            | The file is JSON, Excel, HTML or text. Export again as XML.                                                                                                         | `Daybook.json`             |
| No Tally masters or vouchers were found in this file. Choose an XML file exported from TallyPrime / Tally.ERP 9 …          | It is XML but not Tally's. Check the export menu in Tally.                                                                                                          | A web page saved as `.xml` |
| This is an old Excel 97–2003 (.xls) file. Open it in Excel, save it as "Excel Workbook (.xlsx)" and import that file.      | Do exactly that.                                                                                                                                                    | `parties.xls`              |
| This is not an Excel workbook (.xlsx). Save the sheet as .xlsx and try again.                                              | A CSV, PDF or renamed file. Save as `.xlsx`, or choose the CSV format on **File format**.                                                                           |                            |
| The Excel file is damaged: … / No workbook was found in this file. / The workbook has no worksheets.                       | Open in Excel, Save As a new `.xlsx`, import that one.                                                                                                              |                            |
| The workbook has no rows to import. Press Alt+T for a template, fill it in and import it here.                             | Only headers. Add rows.                                                                                                                                             | Empty template             |
| This is not a valid backup file (it is not JSON). / This file is not a backup made by this software.                       | Not this app's JSON. For Tally use XML.                                                                                                                             | Tally's JSON export        |
| The backup file is damaged (no companies). / Company #1 in the file is damaged. / … appears twice in the file.             | The file was edited or cut. Use another copy (Automatic Backups has daily snapshots).                                                                               |                            |
| Open a company first (F3), then import into it.                                                                            | Masters, Transactions, CSV and bank statements go into the open company. Press `F3`.                                                                                |                            |
| Select the bank ledger first.                                                                                              | On Import Bank Statement, fill **Bank** before the file.                                                                                                            |                            |
| No transactions were found in the statement.                                                                               | The CSV has no Date / Withdrawal / Deposit columns the import knows. Keep one header row with those names.                                                          |                            |
| Could not read the file: …                                                                                                 | The browser could not read it (locked, removed, too large for memory). Copy it to the Desktop and try again.                                                        |                            |

## Warnings (Tally XML and JSON)

| Field                                                                                                | What to enter                                                                                                                            | Example |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| n voucher(s) dated before the books beginning date (1-Apr-26) were not imported.                     | The open company's books start later. Import as **New company**, or move **Books beginning from** back in Alter Company and merge again. |         |
| A Ledgers without a name was skipped. / Voucher 17 has no date and was skipped.                      | A broken record in the file; the rest is imported.                                                                                       |         |
| The Ledgers "Cash" appears more than once; the last one is used.                                     | Duplicate master in the file.                                                                                                            |         |
| Group "Export Debtors" was used in the file but not defined; it was created.                         | A voucher or ledger refers to a master that is not in the file. The app makes it so nothing is lost; check its details afterwards.       |         |
| n delete instruction(s) in the file were ignored (nothing to delete in a new company).               | The file asks to delete records; meaningless for a new company.                                                                          |         |
| "Cash" is predefined and cannot be deleted. / Nothing matched the delete instruction for ledger "…". | Deletions the app refused or could not find.                                                                                             |         |
| The file ends inside a <VOUCHER> element (truncated file?); it was read up to the end.               | The file was cut short while copying. Export it again.                                                                                   |         |
| The file has more than one data section; they are combined into one on export.                       | Harmless.                                                                                                                                |         |
| n voucher(s) refer to ledgers or voucher types that are not in the file.                             | JSON merge: those vouchers point at masters already in the company, or missing. Check the Day Book.                                      |         |
| n damaged record(s) in "…" were skipped.                                                             | JSON: unreadable records left out.                                                                                                       |         |

## Row errors (Excel and CSV)

Each row error names the sheet and row: _Ledgers, row 4: group "No Such Group" not found — "Ghost Party" skipped._
Fix the cell in Excel and import again; rows already imported are **altered**, not duplicated.

| Field                                                                                                 | What to enter                                                                                                   | Example          |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------- |
| map a column to Name, Under — the sheet is not imported.                                              | A required field has no column. Map it (`Alt+L`), or set the sheet to **Do not import**.                        |                  |
| no ledger name — skipped. / no item name — skipped. / no unit symbol — skipped.                       | An empty Name cell.                                                                                             | Blank row        |
| "Rahul Garments" appears twice in the sheet — skipped.                                                | Keep one row per name.                                                                                          |                  |
| group "Nowhere" (Under) not found — "Bad Party" skipped.                                              | Type the exact group name (Sundry Debtors, Sales Accounts…) or add a Groups sheet that creates it.              | `Sundry Debtors` |
| "Shirts" cannot be under itself — skipped.                                                            | Under points at the row's own name.                                                                             |                  |
| decimal places "7" must be 0 to 4 — skipped.                                                          | Units: use 0–4.                                                                                                 |                  |
| no Voucher Type, Date or Voucher No. above this row — skipped.                                        | A continuation row with no voucher row before it.                                                               |                  |
| voucher type "Sale" not found                                                                         | Use the exact name: Sales, Purchase, Receipt, Payment, Journal, Contra…                                         | `Sales`          |
| date "2026-04-01" is not a valid date (use dd-mm-yyyy)                                                | Type `01-04-2026`, or format the column as a date in Excel.                                                     | `01-04-2026`     |
| ledger "Kurta Sale" not found / party "…" not found / stock item "…" not found / godown "…" not found | Spelling differs from the master. Copy the name from Chart of Accounts, or add a Ledgers / Stock Items sheet.   |                  |
| no amount for "Cash"                                                                                  | The Amount (or Debit / Credit) cell is empty.                                                                   | `5000`           |
| quantity "ten" is not a number / rate "…" is not a number / value "…" is not a number                 | Numbers only; Indian grouping `1,18,000.00` is fine.                                                            | `10`             |
| item "Cotton Kurta" needs a quantity and a rate or value                                              | Fill Quantity and Rate (or Value).                                                                              |                  |
| no sales / purchase ledger for item "…" — fill Ledger on the row                                      | Item rows of an invoice need the sales or purchase ledger in **Ledger**.                                        | `Kurta Sales`    |
| bill type "Ref" is not New Ref / Agst Ref / Advance / On Account                                      | Use one of the four.                                                                                            | `New Ref`        |
| voucher Journal XL-J1 dated 1-Apr-26 (rows 6–7) is not balanced: Dr 100.00, Cr 90.00 — skipped.       | The Dr and Cr totals of the voucher differ. Correct an amount.                                                  |                  |
| voucher … has no ledger or item lines — skipped. / … has no amounts — skipped.                        | The voucher's rows are empty.                                                                                   |                  |
| voucher Sales No. 12 dated 7-Apr-26 is already in the books — skipped.                                | Same type, number and date exist: the import never duplicates. Change the number if it is really a new voucher. |                  |
| Sales No. 12 is already used (duplicates not allowed) — skipped.                                      | The voucher type does not allow duplicate numbers. Use the next free number.                                    |                  |

## Still stuck?

- Press `Alt+T` and compare your headers with the template's.
- Import a copy with only two rows; when they go through, the problem is in the other rows.
- Note the exact message and the row number; the Build Information screen (`Ctrl+Alt+B`) gives the version to quote.

## Next steps

- [Import from Excel](/tally/doc/data/excel-import) — The import screen and Map Columns.
- [Excel and CSV templates](/tally/doc/data/excel-templates) — What each column expects.
- [Import a Tally XML file](/tally/doc/data/tally-xml-import) — The Tally side.
- [Troubleshooting](/tally/doc/reference/troubleshooting) — Problems outside imports.
