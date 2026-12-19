---
title: GSTR-3B
description: The monthly summary return: tables 3.1, 3.2, 4 and 5 as the app computes them, the set-off in 6.1 and the netting of credit notes.
order: 130
keywords: [gstr-3b, gstr3b, summary return, 3.1, 3.2, eligible itc, table 4, 4a, 4b, net itc, table 5, 6.1 payment of tax, set off, cash, reverse charge, netting, credit note]
goto: [GSTR-3B]
screens: [report.gstr3b]
keys: [F2, Alt+F2, Ctrl+H, Ctrl+J, Alt+J]
---

GSTR-3B is the monthly **summary** return: your output tax, your input credit and the cash you must pay.
Unlike GSTR-1 it covers purchases too. The app computes every row from the same classified vouchers as
GSTR-1, so the two always agree.

> **Good to know:** The last line, "Net Tax Payable in Cash", is the amount you pay through the portal challan
> every month.

## Open it

Press `Alt+G`, type `GSTR-3B`, `Enter` (or Gateway → `D` → `G` → `3`). Press `Alt+F2` and set one month.

![GSTR-3B with tables 3.1, 3.2, 4, 5 and the 6.1 Payment of Tax block](/tally-doc/shots/gst-gstr3b.webp)

## The rows and where they come from

| Row                                                                                  | Source in your books                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **3.1 (a)** Outward taxable supplies (other than zero rated, nil rated and exempted) | Taxable sales and debit notes minus credit notes, except exports and SEZ.                                                                                                                                                                                     |
| **3.1 (b)** Outward taxable supplies (zero rated)                                    | Exports and SEZ supplies (with or without IGST).                                                                                                                                                                                                              |
| **3.1 (c)** Other outward supplies (Nil rated, exempted)                             | Nil-rated and exempt lines of sales.                                                                                                                                                                                                                          |
| **3.1 (d)** Inward supplies (liable to reverse charge)                               | Purchases marked reverse charge and imports of services: tax **you** owe.                                                                                                                                                                                     |
| **3.1 (e)** Non-GST outward supplies                                                 | Non-GST lines of sales.                                                                                                                                                                                                                                       |
| **3.2** Inter-state supplies to unregistered persons                                 | The part of 3.1(a) sold to unregistered parties in other states (the JSON also separates composition dealers).                                                                                                                                                |
| **4 (A) ITC Available - (5) All other ITC**                                          | Input GST on purchases. Supplier credit notes (your purchase Debit Notes) are **netted here** from the January 2023 period, so the row can be negative. The JSON also splits imports of goods 4(A)(1), import of services 4(A)(2) and reverse charge 4(A)(3). |
| **4 (B) ITC Reversed - (2) Others**                                                  | Purchase Debit Notes for periods before January 2023 only.                                                                                                                                                                                                    |
| **4 (C) Net ITC Available (A) - (B)**                                                | The credit you may use.                                                                                                                                                                                                                                       |
| **5** Values of exempt, nil-rated and non-GST inward supplies                        | Such purchase lines, inter-state and intra-state.                                                                                                                                                                                                             |
| **6.1 Payment of Tax**                                                               | Tax payable, Paid through ITC, Tax payable in cash, ITC balance carried forward, and the bold **Net Tax Payable in Cash**.                                                                                                                                    |

Columns: Taxable Amount, IGST, CGST, SGST/UTGST, Cess, Tax Amount. `Enter` on a row lists its vouchers
("GSTR-3B — Vouchers"); `Enter` on a voucher opens it. `Enter` on any 6.1 line opens **GSTR-3B — Payment of
Tax**, a table per head with Tax Payable, Paid through ITC (Integrated / Central / State / Cess) and Tax paid in
Cash.

![GSTR-3B Payment of Tax table per head](/tally-doc/shots/gst-gstr3b-payment.webp)

## How the set-off works (6.1)

1. Liability per head = 3.1(a) + 3.1(b) + 3.1(d). Credit = 4(C).
2. IGST credit is used first: on IGST, then CGST, then SGST (Rule 88A, without leaving CGST or SGST credit
   idle). CGST credit pays CGST, SGST credit pays SGST; neither crosses over.
3. What is left is **Tax payable in cash**. Reverse-charge tax (3.1(d)) is always paid in cash; credit cannot
   pay it (section 49(4)).
4. Credit not used is **ITC balance carried forward**.

The same figures fill the Stat Payment (`Ctrl+F`) and Stat Adjustment (`Alt+J`) dialogs; see
[GST payment, set-off and challans](/tally/doc/gst/gst-payment).

## Uncertain vouchers

A voucher with a problem (invalid GSTIN, no HSN, wrong tax type…) is left out of GSTR-3B as well as GSTR-1.
Check the **Uncertain Transactions** count on [GSTR-1](/tally/doc/gst/gstr-1); for purchases, open the Export
JSON screen for GSTR-3B and press `Ctrl+J`.

## Keys

| Key                | Action                                                            |
| ------------------ | ----------------------------------------------------------------- |
| `F2` / `Alt+F2`    | Period (one month to file).                                       |
| `Alt+J`            | Export the GSTR-3B JSON for the portal.                           |
| `Ctrl+H`           | Change View: GSTR-1, GSTR-3B, HSN/SAC Summary (Outward / Inward). |
| `Ctrl+J`           | Exception Reports (Uncertain / Not Relevant, as in GSTR-1).       |
| `Ctrl+E`, `Ctrl+P` | Export or print the table.                                        |

## If something goes wrong

- **4(A) is negative**: a purchase return in a month without purchases. Correct, and accepted by the portal.
- **Cash to pay looks high**: credit is in IGST but liability is in CGST/SGST, or the period includes
  reverse-charge purchases. Open Payment of Tax to see the split.
- **A purchase is missing from 4(A)**: it has no Input GST ledger line, or it is Uncertain.

## Next steps

- [GST payment, set-off and challans](/tally/doc/gst/gst-payment) — Post the set-off and pay the cash.
- [Purchases and input credit](/tally/doc/gst/purchases-itc) — Where Table 4 comes from.
- [Export return JSON and filing status](/tally/doc/gst/export-json) — Export the GSTR-3B JSON.
- [GSTR-9](/tally/doc/gst/gstr-9) — The year's GSTR-3Bs added up.
