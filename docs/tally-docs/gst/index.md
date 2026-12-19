---
title: GST
description: Rates, invoices, e-invoice, e-way bill, GSTR-1, GSTR-3B, GSTR-9, composition returns and GST payments in the accounts app.
order: 0
keywords: [gst, tax, return, gstr, itc, hsn, invoice, portal, json, composition, e-invoice, e-way bill]
---

GST (Goods and Services Tax) is the tax you add to every sale and pay to the government after taking back
the tax you paid on purchases. This section shows how the app handles it: from switching GST on in the
company to the returns you upload on the GST portal.

> **Good to know:** Every GST figure in the app comes from the vouchers you enter. Get the masters right
> (rates, HSN, GSTIN) and the returns fill themselves.

## Where the GST screens are

- Press `Alt+G` and type the name of a report (for example `GSTR-1`).
- Or from the Gateway press `D` (Display More Reports), then `G` (GST Reports). The menu lists GSTR-1 (`1`),
  GSTR-3B (`3`), GSTR-2A (`A`), GSTR-2B (`B`), GSTR-9 (`9`), CMP-08 (`8`), GSTR-4 (`G`), HSN/SAC Summary (`H`),
  GST Returns – Export JSON (`J`), Return Filing Status (`S`), Challan Reconciliation (`C`), e-Way Bill (`W`),
  e-Invoice (`E`) and GST Rate Setup (`R`). With Job Work on, it also lists ITC-04 (`4`), explained in
  [Job work reports](/tally/doc/inventory/job-work-reports).
- The menu appears only after GST is enabled in `F11` (Features).

## Which page to open

| I want to…                                                  | Open                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------ |
| Understand GST words (CGST, IGST, ITC, B2B) in five minutes | [GST in 5 minutes](/tally/doc/gst/gst-basics)                      |
| Switch GST on, enter my GSTIN, LUT and e-invoicing setting  | [Enable GST in the company](/tally/doc/gst/enable-gst)             |
| Put HSN codes and rates on items, groups and ledgers        | [GST rates and HSN on masters](/tally/doc/gst/gst-rates)           |
| Change rates for many items at once                         | [GST Rate Setup](/tally/doc/gst/gst-rate-setup)                    |
| Make a sales invoice with GST and check the tax             | [GST on a sales invoice](/tally/doc/gst/sales-invoice)             |
| Bill an export or SEZ customer without IGST                 | [Exports and SEZ under LUT](/tally/doc/gst/exports-lut)            |
| Record purchases and claim input credit                     | [Purchases and input credit](/tally/doc/gst/purchases-itc)         |
| Issue a credit or debit note                                | [Credit and debit notes](/tally/doc/gst/credit-debit-notes)        |
| Take an advance with GST                                    | [Advances received](/tally/doc/gst/advances)                       |
| Get an IRN for B2B invoices                                 | [e-Invoice](/tally/doc/gst/e-invoice)                              |
| Move goods above ₹50,000                                    | [e-Way Bill](/tally/doc/gst/e-way-bill)                            |
| See the monthly sales return                                | [GSTR-1](/tally/doc/gst/gstr-1)                                    |
| See the monthly summary return and tax to pay               | [GSTR-3B](/tally/doc/gst/gstr-3b)                                  |
| See sales and purchases by HSN code                         | [HSN/SAC Summary](/tally/doc/gst/hsn-summary)                      |
| Make the JSON file for the portal and record the ARN        | [Export return JSON and filing status](/tally/doc/gst/export-json) |
| Pay GST and match the challan                               | [GST payment, set-off and challans](/tally/doc/gst/gst-payment)    |
| Match my purchases with what suppliers filed                | [GSTR-2A and GSTR-2B](/tally/doc/gst/gstr-2a-2b)                   |
| Prepare the annual return                                   | [GSTR-9](/tally/doc/gst/gstr-9)                                    |
| I am a composition dealer                                   | [CMP-08 and GSTR-4](/tally/doc/gst/composition)                    |
| Fix a GST error message                                     | [Common GST errors](/tally/doc/gst/common-errors)                  |
| Close the year                                              | [Year-end GST tasks](/tally/doc/gst/year-end)                      |

## What the app does and does not do

- It works out the tax on every invoice, builds every return from your vouchers, and writes the JSON files
  the GST portal and its offline tools accept.
- It does **not** connect to the GST portal, the e-invoice portal (IRP) or the e-way bill portal. You download
  a JSON from the app and upload it on the portal, then type the ARN, IRN or e-way bill number back into the
  app. The same is true for GSTR-2A/2B: download the JSON from the portal and import it here.
- GST payments are made on the portal (challan PMT-06). The app records the payment and its challan details.

## Next steps

- [GST in 5 minutes](/tally/doc/gst/gst-basics) — The words you need before the first invoice.
- [Enable GST in the company](/tally/doc/gst/enable-gst) — Switch GST on and enter your GSTIN.
- [Reports: how every report works](/tally/doc/reports/how-reports-work) — Period, drill-down, export and print keys shared by every report.
- [Learn: the course](/tally/doc/learn) — Step-by-step lessons for a new user.
