---
title: GST in 5 minutes
description: What GST is, CGST/SGST versus IGST, input credit, who files which return and the due dates the app shows.
order: 10
keywords: [gst basics, cgst, sgst, igst, itc, input credit, b2b, b2c, return, due date, composition, qrmp, slab, 22-Sep-2025]
---

GST is one tax on goods and services across India. You add it to your bills, your suppliers add it to theirs,
and every month you pay the government the difference. This page gives you the words you will meet in the
rest of this section.

> **Good to know:** The returns are only sums of your vouchers. If you know what each word means, the GSTR-1
> and GSTR-3B screens stop looking like a puzzle.

## The four words you need

| Word                       | Meaning                                                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Output tax**             | GST you charge on a sale. Example: kurtas worth ₹1,00,000 at 5% → ₹5,000 output tax.                                                   |
| **Input tax credit (ITC)** | GST you paid on purchases (fabric, thread, job work). You get it back by subtracting it from your output tax.                          |
| **Net tax payable**        | Output tax minus ITC. If you charged ₹5,000 and paid ₹3,000 on purchases, you pay ₹2,000 in cash.                                      |
| **GSTIN**                  | The 15-character GST number of a business (for example `27AABCS1429B1Z5`). The first two digits are the state code: 27 is Maharashtra. |

## CGST + SGST or IGST?

It depends on the **place of supply** (normally the buyer's state) compared with your own state:

- Same state (intra-state): the rate is split in two. A 5% sale inside Maharashtra is **CGST 2.5% + SGST 2.5%**
  (SGST is called UTGST in a union territory).
- Another state (inter-state), exports and SEZ: the whole rate is **IGST**. The same 5% sale to Gujarat is IGST 5%.

The app does this itself from the party's state and the place of supply on the invoice. See
[GST on a sales invoice](/tally/doc/gst/sales-invoice).

## B2B and B2C

- **B2B**: the buyer has a GSTIN (registration type Regular, Composition or SEZ). Each invoice is reported one
  by one in GSTR-1 with the buyer's GSTIN, so the buyer can claim ITC.
- **B2C**: the buyer has no GSTIN (Unregistered or Consumer). Sales are reported as totals per state and rate
  (B2C Small). A single inter-state B2C invoice above ₹1,00,000 is reported separately as B2C Large.

## Rates for a garment business

The app follows the rate structure in force from **22-Sep-2025** (Notification 9/2025-CT(Rate)) and keeps the
old rates for vouchers before that date:

- Apparel and made-ups are **slab-wise**, on the value of each piece: up to ₹2,500 a piece 5%, above it 18%
  (before 22-Sep-2025: up to ₹1,000 5%, above 12%).
- Fabric, thread, zips, labels, tapes and cartons 5%; buttons, hang tags and poly bags 18% (sample company).

A credit or debit note uses the rate of the invoice it corrects, not the rate of its own date. See
[GST rates and HSN on masters](/tally/doc/gst/gst-rates).

## Who files what

| You are                 | Return                            | What it holds                                                   | Period                                                       |
| ----------------------- | --------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------ |
| Regular dealer          | GSTR-1                            | Every sale, credit and debit note                               | Monthly, or quarterly under QRMP (the app accepts a quarter) |
| Regular dealer          | GSTR-3B                           | Summary: output tax, ITC, tax to pay                            | Monthly                                                      |
| Regular dealer          | GSTR-9                            | Annual return built from the year's books                       | Yearly                                                       |
| Composition dealer      | CMP-08                            | Quarterly tax statement-cum-challan                             | Quarterly                                                    |
| Composition dealer      | GSTR-4                            | Annual return                                                   | Yearly                                                       |
| Everyone with purchases | GSTR-2A / GSTR-2B (download only) | What your suppliers filed about you; you match it to your books | Monthly                                                      |

A **composition dealer** pays a small flat rate (1% for a manufacturer or trader) on turnover instead of charging
GST on bills, and cannot take ITC. Set this in the company's GST details; see [CMP-08 and GSTR-4](/tally/doc/gst/composition).

## Due dates as the app shows them

- **CMP-08**: the app shows "Due Date" as the 18th of the month after the quarter (for Apr–Jun: 18-Jul).
- **GSTR-4**: the app shows 30 June after the financial year (30 April for years before 2024-25).
- **GSTR-1 and GSTR-3B**: the app shows no due date. In practice GSTR-1 is due on the 11th and GSTR-3B on the
  20th of the next month (13th and 22nd/24th under QRMP); confirm on the GST portal.
- **Interest** on late composition tax is shown at 18% a year from the day after the due date.

## The monthly routine in this app

1. Enter sales (`F8`), purchases (`F9`) and notes as they happen.
2. Open [GSTR-1](/tally/doc/gst/gstr-1): the "Uncertain Transactions" count must be 0.
3. Open [GST Returns – Export JSON](/tally/doc/gst/export-json): fix the "Not ready" list, press `Alt+J`, upload
   the file on the portal, then press `F8` and type the ARN.
4. Open [GSTR-3B](/tally/doc/gst/gstr-3b): read "Net Tax Payable in Cash", pay it on the portal, and record the
   payment with `Ctrl+F` in a Payment voucher ([GST payment](/tally/doc/gst/gst-payment)).
5. Import GSTR-2B and check the mismatches ([GSTR-2A and GSTR-2B](/tally/doc/gst/gstr-2a-2b)).

## Next steps

- [Enable GST in the company](/tally/doc/gst/enable-gst) — Switch GST on and enter your GSTIN.
- [GST on a sales invoice](/tally/doc/gst/sales-invoice) — See CGST/SGST appear on your first bill.
- [Common GST errors](/tally/doc/gst/common-errors) — What the messages mean.
