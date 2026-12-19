---
title: Multi Voucher Printing
description: Print every voucher of one type in a period — for example all sales invoices of a month — into one PDF.
order: 120
keywords: [multi voucher, print all invoices, bulk print, month bills, one pdf, alt+p m, sales invoices pdf, batch print]
goto: [Multi Voucher Printing]
screens: [export.multi-voucher]
keys: [Alt+P, Ctrl+A, Enter]
---

**Multi Voucher Printing** takes a voucher type and a period and saves every voucher in it to one PDF, each voucher
on its own page. Sales, Purchase, Credit and Debit Notes come out as tax invoices; other types as voucher slips.

> **Why:** At month end you want all 64 sales bills in one file for the accountant or for printing, not 64 clicks.

## Steps

1. Press `Alt+P` (Print) → `M` (Multi Voucher), or `Alt+G` → **Multi Voucher Printing**.
2. On **Voucher Type** press `Enter` and pick the type, for example **Sales**.
3. **From** and **To** start as the current period. Type other dates (dd-mm-yyyy) if you want one month.
4. **Vouchers to print** shows the count, for example 64. **Output** is always _One PDF (each voucher on its own
   page), saved to Downloads_.
5. Press `Ctrl+A`. The message _Preparing 64 voucher(s)…_ appears, then _Saved 64 voucher(s) to
   "Sales-2026-04-01-to-2027-03-31.pdf" in your Downloads folder._

![Multi Voucher Printing screen with Voucher Type, From, To, the voucher count and Output](/tally-doc/shots/data-multi-voucher-printing.webp)

## If something goes wrong

- _"There are no vouchers of this type in the period."_ — change the dates or the type.
- The PDF is large — each invoice is a page; 500 invoices make a file of several MB. Print a month at a time.
- A voucher is missing — cancelled and optional vouchers are not printed; check them in Exception Reports.

## Next steps

- [Print a voucher or invoice](/tally/doc/data/print-voucher) — One voucher, with the preview.
- [Export several reports together](/tally/doc/data/export-others) — The reports side of the month-end pack.
- [Reports](/tally/doc/reports) — Registers that list the same vouchers.
