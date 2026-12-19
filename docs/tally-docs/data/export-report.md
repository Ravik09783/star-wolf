---
title: Export a report
description: Save the report on screen as Excel, PDF, CSV, JSON, XML or HTML with Ctrl+E, and what each format gives you.
order: 70
keywords: [export, ctrl+e, excel, xlsx, pdf, csv, json, xml, html, download, report to excel, save report, orientation, landscape, detailed, narration]
screens: [report.daybook, report.trial-balance]
keys: [Ctrl+E, Alt+E, Ctrl+A, Esc, Alt+F1, Alt+F2]
---

Any report you can see — Day Book, Trial Balance, Stock Summary, GSTR-1, a ledger statement — can be saved as a
file. Press `Ctrl+E` on the report. The file is exactly what is on screen: same period, same lines.

> **Why:** Your accountant wants the Trial Balance in Excel; the bank wants a PDF; a program wants CSV. One key does all of them.

## Steps

1. Open the report, for example `Alt+G` → **Trial Balance**. Set the period you want with `Alt+F2` and the view
   you want (`Alt+F1` detailed, `F5` ledger-wise…): the export follows the screen.
2. Press `Ctrl+E` (or `Alt+E` → `C` Current). The **Export** box opens with:
   - **Report** and **Lines** — what will be exported.
   - **File Format** — `Enter` opens the list, see the table below. Excel is selected first.
   - **File Name** — ready-made from the report and the date, for example `Trial-Balance-2026-12-18`. Type to
     change it.
   - **Orientation** (PDF only) — **Automatic (Landscape when wide)**, Portrait or Landscape.
   - On some reports, Yes/No lines such as **Show detailed (Alt+F1)**, **Show narrations** and **Show opening
     balances** — set them to Yes to export more than the screen shows.
3. Press `Ctrl+A` (or `Enter` through the fields). **Export?** → `Y`.
4. The message says _Exported "Trial-Balance-2026-12-18.xlsx" to your Downloads folder._

![Export box over the Day Book: Report, Lines, File Format, File Name and the file that will be saved](/tally-doc/shots/data-export-dialog.webp)

## Formats

| Field                   | What to enter                                                                                                                                                                                                                                                                                                                                       | Example                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Excel (Spreadsheet)     | A real `.xlsx` workbook. Row 1 company, row 2 report title, row 3 period, row 4 column captions (frozen, repeated on each printed page). Amounts are numbers in the Indian format `#,##,##0.00`; "1,234.00 Dr/Cr" becomes a number shown with Dr/Cr; Tally dates become real dates; totals are bold. Opens in Excel, LibreOffice and Google Sheets. | `Trial-Balance-2026-12-18.xlsx`  |
| PDF                     | A4, portrait or landscape when wide. Company, address, GSTIN and the report title on the first page, captions repeated on every page, "Page n of m". Amounts show **"Rs."** instead of ₹ (the PDF uses the standard fonts, which have no rupee sign).                                                                                               | `Day-Book-2026-12-18.pdf`        |
| CSV (Comma Delimited)   | Plain text, one line per row, UTF-8 with a BOM so Excel shows Indian names. Cells that look like a formula (`=1+1`) are made harmless.                                                                                                                                                                                                              | `Stock-Summary-2026-12-18.csv`   |
| JSON (Data Interchange) | `{ title, subtitle, columns, rows }` for programs and scripts.                                                                                                                                                                                                                                                                                      | `GSTR-1-2026-12-18.json`         |
| XML (Data Interchange)  | The same table as XML, one element per row and cell.                                                                                                                                                                                                                                                                                                | `Ledger-Vouchers-2026-12-18.xml` |
| HTML (Web Publishing)   | A web page of the table with the company header; opens in any browser.                                                                                                                                                                                                                                                                              | `Balance-Sheet-2026-12-18.html`  |

> **Good to know:** The XML here is a plain table of the report, not Tally's data format. To give TallyPrime your vouchers use [Export to Tally XML](/tally/doc/data/tally-xml-export).

## A voucher instead of a report

Press `Ctrl+E` while a voucher is open and the voucher itself is saved as a PDF (the same document as the print
preview), named like `Sales-12-2026-04-07.pdf`. See [Print a voucher or invoice](/tally/doc/data/print-voucher).

## If something goes wrong

- _"This screen has nothing to export. Open a report (e.g. Trial Balance, Day Book) and try again, or use Alt+E → Masters / Transactions."_ — you pressed `Ctrl+E` on a menu, a form or the Gateway. Open a report first.
- The file is in Downloads but Excel shows "repair" — this should not happen with `.xlsx`; the writer follows the Office standard. Export again and, if it repeats, note the report name and tell the owner.
- ₹ shows as "Rs." in the PDF — this is by design; the Excel export keeps the numbers as numbers and the symbol is not needed.
- Nothing downloads — the browser may be blocking automatic downloads for this site. Allow downloads in the browser's site settings.

## Next steps

- [Export several reports together](/tally/doc/data/export-others) — Balance Sheet, P&L, Day Book and more in one workbook or PDF.
- [Print a report](/tally/doc/data/print-report) — Printer or Save as PDF with Ctrl+P.
- [Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp) — Send the same PDF without saving it first.
- [How reports work](/tally/doc/reports/how-reports-work) — Period, views and drill-down that the export follows.
