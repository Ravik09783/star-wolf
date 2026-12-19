---
title: Export several reports together
description: Tick Balance Sheet, P&L, Trial Balance, Day Book and more, and get one Excel workbook, one PDF or a zip.
order: 90
keywords: [export others, multi report, several reports, workbook, one pdf, zip, year end, audit pack, ca, balance sheet and p&l together, alt+e o]
goto: [Export Others (Multi-report)]
screens: [export.others]
keys: [Alt+E, F2, Ctrl+A, Enter]
---

**Export Others (Multi-report)** makes the year-end pack in one go: choose the reports, choose one output file,
press `Ctrl+A`. Each report is made exactly as its own screen would show it for the period.

> **Why:** An auditor usually asks for Balance Sheet, P&L, Trial Balance, Day Book and the outstandings together. One file is easier to send and keeps the same period for all of them.

## Steps

1. Press `Alt+E` (Export) → `O` (Others), or `Alt+G` → **Export Others**.
2. **Period** shows the current one; press `F2` to change it (From – To).
3. Under **Reports**, answer `Y` or `N` on each line: Balance Sheet, Profit & Loss A/c, Trial Balance, Day Book,
   Ledger Vouchers (chosen ledgers), Stock Summary, GSTR-1, GSTR-3B, Outstandings (Receivables, Payables),
   Cash / Bank Books. `Enter` moves to the next line.
   - **Ledger Vouchers**: when Yes, a list opens to pick the ledgers; pick one or more.
4. Under **Output**, on **Export as** choose:
   - **Excel workbook (one sheet per report)** — one `.xlsx`, a sheet per report.
   - **PDF (all reports in one file)** — one PDF, each report starting on a new page.
   - **ZIP of separate files** — a zip with one file per report; **File format** then asks Excel, PDF or CSV
     for the files inside.
5. **File name** is `Reports-2026-12-18`; type another if you like.
6. `Ctrl+A`, `Y`. The screen says _Preparing 3 report(s)…_ and then _Exported 3 report(s) to
   "Reports-2026-12-18.xlsx" in your Downloads folder._

![Export Others screen with the list of reports, Period, Export as and File name](/tally-doc/shots/data-export-others.webp)

## If something goes wrong

- _"Choose at least one report to export."_ — every line is No.
- _"Choose at least one ledger for Ledger Vouchers (or set it to No)."_ — Ledger Vouchers is Yes but no ledger is picked.
- _"The chosen reports have nothing to export."_ — the period has no data.
- The export takes a while — each report is built in the background exactly like its screen; a year of Day Book with thousands of lines takes a few seconds.

## Next steps

- [Export a report](/tally/doc/data/export-report) — One report at a time with Ctrl+E.
- [Multi Voucher Printing](/tally/doc/data/multi-voucher-printing) — All invoices of a period in one PDF.
- [Reports](/tally/doc/reports) — What each of these reports shows.
