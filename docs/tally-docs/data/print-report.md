---
title: Print a report
description: Print the report on screen through the browser, or save it as a PDF, with Ctrl+P.
order: 110
keywords: [print, report, ctrl+p, save as pdf, printer, a4, landscape, portrait, trial balance print, day book print, alt+p]
screens: [report.trial-balance, report.daybook]
keys: [Ctrl+P, Alt+P, Enter, Esc, Ctrl+A]
---

`Ctrl+P` on any report opens a small **Print** box, in the style of TallyPrime's print screen: **P** prints through
the browser, **S** saves a PDF.

## Steps

1. Open the report and set the period (`Alt+F2`) and view (`Alt+F1`…) you want. What you see is what prints.
2. Press `Ctrl+P` (or `Alt+P` → `C` Current). The **Print** box shows **Report**, **Period**, **Lines**, **Paper**
   (_A4 Landscape (automatic)_ for wide reports, Portrait otherwise) and **Printer** (_Chosen in the print
   preview_).
3. Press:
   - `P` (or `Enter`, `Ctrl+A`, `Ctrl+P`) — a print view of the table opens in a new window with the browser's print
     dialog. Pick the printer, or "Save as PDF", and print.
   - `S` — a PDF is made and downloaded at once: _Saved "Trial-Balance-2026-12-18.pdf" to your Downloads folder._
   - `Esc` — cancel.

![Print box over the Trial Balance with Report, Period, Lines, Paper and the P, S and Esc buttons](/tally-doc/shots/data-print-dialog.webp)

## Browser print (P) or PDF (S)?

| Field          | What to enter                                                                                                                                                | Example                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| P: Print       | Uses the browser's own printing: your printer, page size and margins as you set them there. Shows ₹.                                                         | Office printer, A4        |
| S: Save as PDF | The app writes the PDF itself: A4, company header with address and GSTIN, captions repeated on each page, totals bold, "Page n of m". Shows **"Rs."** for ₹. | `Day-Book-2026-12-18.pdf` |

> **Good to know:** `Ctrl+E` → **PDF** gives the same file as `S`, with a choice of orientation and the option to include details, narrations or opening balances.

## If something goes wrong

- Nothing happens on `P` — the browser blocked the pop-up window. Allow pop-ups for this site and try again.
- The printed table is cut on the right — in the browser's print dialog choose **Landscape**, or use `S` (the PDF chooses landscape by itself when the report is wide).
- `Ctrl+P` on the Gateway or a menu prints the whole page — only reports and vouchers have a print document.

## Next steps

- [Export a report](/tally/doc/data/export-report) — Excel, CSV, JSON and PDF with options.
- [Print a voucher or invoice](/tally/doc/data/print-voucher) — The invoice preview.
- [Multi Voucher Printing](/tally/doc/data/multi-voucher-printing) — Many vouchers in one PDF.
