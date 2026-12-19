---
title: Year-end GST tasks
description: The GST checklist for March and the new financial year: reconcile, GSTR-9, LUT renewal, HSN digits, e-invoicing applicability and rate changes.
order: 210
keywords: [year end, annual, march, new financial year, gstr-9, lut renewal, hsn 6 digits, turnover, e-invoicing applicable, rate change, applicable from, backup, filed status]
---

GST does not stop at 31 March, but a few things are decided once a year. Do these before you close the books
and again when the new year opens.

> **Good to know:** Turnover of the year that just ended decides your HSN digits, e-invoicing and QRMP
> eligibility for the next one, and the LUT expires on 31 March.

## Before closing the year

1. **Every month filed and marked.** Open [Return Filing Status](/tally/doc/gst/export-json) and check that all
   twelve months show an ARN for GSTR-1 and GSTR-3B (composition: four CMP-08 quarters paid).
2. **Reconcile GSTR-2B for every month** ([GSTR-2A and GSTR-2B](/tally/doc/gst/gstr-2a-2b)). Credit for invoices
   still "Available only in Books" must be reversed or chased before the September return of the next year.
3. **Uncertain count is 0** in [GSTR-1](/tally/doc/gst/gstr-1) for the whole year (`Alt+F2`, 1-Apr to 31-Mar).
4. **Set-off and payment journals** exist for every month ([GST payment](/tally/doc/gst/gst-payment)); the Output
   and Input GST ledgers should show only the last month's balance.
5. **Pending e-way bills and IRNs**: the registers should show no Pending documents for the year.
6. **Export your data** (Tally XML or a backup) so the year is kept as filed. See [Import, export & printing](/tally/doc/data).

## Annual return

- Regular dealer: prepare [GSTR-9](/tally/doc/gst/gstr-9) in the app, compare it with the portal's pre-filled
  form, and file by 31 December. Import every month's 2B first so Table 8A is complete.
- Composition dealer: [GSTR-4](/tally/doc/gst/composition) by 30 June; the app shows the due date.

## When the new year opens

1. **LUT**: a Letter of Undertaking runs to 31 March. Apply for the new one on the portal (RFD-11) and enter its
   number and dates in Company Alteration before the first export invoice; otherwise the Export Type field
   stays empty and the invoice is taxed. See [Exports and SEZ](/tally/doc/gst/exports-lut).
2. **HSN digits**: if last year's aggregate turnover crossed ₹5 crore, every item needs a 6-digit HSN from the
   first invoice of April. The Export JSON screen flags the 4-digit ones; fix them in
   [GST Rate Setup](/tally/doc/gst/gst-rate-setup).
3. **e-Invoicing**: with "e-Invoicing applicable" on **Auto**, the app looks at the turnover of every earlier year
   in these books. If the books do not hold the year that crossed ₹5 crore, set it to **Yes** yourself.
4. **QRMP**: the portal lets a dealer under ₹5 crore file GSTR-1 quarterly. If you opt in, set a quarter as the
   period before exporting GSTR-1; GSTR-3B stays monthly.
5. **Composition**: a dealer who crossed ₹1.5 crore must switch to Regular on the portal and in Company
   Alteration; the CMP-08 screens then show the "not registered under the composition scheme" message.
6. **Rate changes** announced by the GST Council: enter them with an **Applicable from** date (item form or
   `F2` in GST Rate Setup) so old invoices keep their rate and credit notes on them stay right.
7. **Voucher numbering** restarts for the new year in each voucher type; invoice numbers must be unique within
   a financial year.

## Next steps

- [GSTR-9 annual return](/tally/doc/gst/gstr-9) — Prepare and check the annual return.
- [GST in 5 minutes](/tally/doc/gst/gst-basics) — The words and the monthly routine.
- [What's new](/tally/doc/whats-new) — Law and app changes by month.
