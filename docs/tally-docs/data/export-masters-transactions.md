---
title: Export masters and transactions
description: Save all ledgers, stock items or vouchers of the company as Tally XML, JSON, CSV or Excel.
order: 80
keywords: [export masters, export transactions, ledgers list, item list, vouchers csv, json, excel, xml, alt+e, party list download]
goto: [Export Masters, Export Transactions]
screens: [data.export]
keys: [Alt+E, Alt+F2, Ctrl+A, F3]
---

**Export Masters** writes the company's lists (ledgers, stock items…) to a file; **Export Transactions** writes its
vouchers. Use them for a party list in Excel, a copy of the vouchers of a month, or a JSON you can import into
another company.

## Steps

1. Press `Alt+E` (Export) → `M` (Masters) or `T` (Transactions). (`Alt+G` → **Export Masters** / **Export
   Transactions** also works.)
2. The screen shows **Company**. On **Format** press `Enter` and pick one (table below).
3. For Transactions in CSV or Excel the **Period** is the current one (`1-Apr-26 to 31-Mar-27`). Press `Alt+F2`
   first to change it; the **Vouchers** count updates.
4. Check **Ledgers**, **Stock Items**, **Vouchers** and **File name**, then `Ctrl+A`, `Y`. The message says
   _Exported "…"_.

## Formats

| Field                                              | What to enter                                                                                                                                                                                 | Example                                                             |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Tally XML (Data Interchange) — opens in TallyPrime | Masters only (Export Masters) or all vouchers (Export Transactions) in Tally's format. Encoding as on [Export to Tally XML](/tally/doc/data/tally-xml-export).                                | `Sample-Garments-Pvt-Ltd-Masters.xml`                               |
| JSON (this software)                               | This app's own format, readable by Import Masters / Transactions and by Restore.                                                                                                              | `Sample-Garments-Pvt-Ltd-Masters-2026-12-18.json`                   |
| CSV — Ledgers (Masters)                            | One row per ledger, the template columns (Name, Under, Opening Balance, Dr/Cr, …). Import it back with Import Masters → CSV.                                                                  | `Sample-Garments-Pvt-Ltd-Ledgers-2026-12-18.csv`                    |
| CSV — Stock Items (Masters)                        | One row per item, the template columns.                                                                                                                                                       | `Sample-Garments-Pvt-Ltd-Stock-Items-2026-12-18.csv`                |
| Excel — Ledgers / Excel — Stock Items (Masters)    | The same rows as a spreadsheet (`.xls`, opens in Excel with a format notice).                                                                                                                 | `Sample-Garments-Pvt-Ltd-Ledgers-2026-12-18.xls`                    |
| CSV (Comma Separated) (Transactions)               | One row per ledger line and item line of every voucher in the period: Date, Voucher Type, Voucher No., Reference, Party, Ledger, Debit, Credit, Stock Item, Quantity, Rate, Value, Narration. | `Sample-Garments-Pvt-Ltd-Transactions-2026-04-01-to-2027-03-31.csv` |
| Excel (.xls) (Transactions)                        | The same rows as a spreadsheet.                                                                                                                                                               | `…-Transactions-2026-04-01-to-2027-03-31.xls`                       |

> **Good to know:** The vouchers CSV has the same columns as the Vouchers import sheet, so a file exported here can be fixed in Excel and imported again with Import Transactions → Excel (save it as `.xlsx` first).

## If something goes wrong

- _"Open a company first (F3)."_ — no company is open.
- _"Nothing was exported."_ — the XML export found nothing for the chosen scope.
- The **Vouchers** count is 0 for CSV — the current period has no vouchers; change it with `Alt+F2`.

## Next steps

- [Export to Tally XML](/tally/doc/data/tally-xml-export) — Masters and vouchers together for TallyPrime.
- [Export a report](/tally/doc/data/export-report) — A single report as Excel or PDF.
- [CSV and JSON import](/tally/doc/data/csv-json-import) — Read these files back in.
- [Backups and exports](/tally/doc/data/backups-vs-exports) — Why a backup is still needed.
