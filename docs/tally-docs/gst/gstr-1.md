---
title: GSTR-1
description: The sales return: every table the app fills, which vouchers feed it, the Uncertain Transactions list and the drill-downs.
order: 120
keywords: [gstr-1, gstr1, sales return, outward, b2b, b2cl, b2cs, cdnr, cdnur, exports, nil rated, hsn summary, document summary, uncertain, not relevant, alt+j, exception]
goto: [GSTR-1]
screens: [report.gstr1]
keys: [F2, Alt+F2, Ctrl+H, Ctrl+J, Alt+J, Ctrl+F, Ctrl+E, Ctrl+P]
---

GSTR-1 is the return of **outward supplies**: every sales invoice, credit note and debit note of the period,
sorted into the portal's tables. The app builds it from your vouchers; you only fix what it flags.

> **Good to know:** Your customers' ITC depends on your GSTR-1. A missing invoice here is a phone call from
> them next month.

## Open it

Press `Alt+G`, type `GSTR-1`, `Enter` (or Gateway → `D` → `G` → `1`). Set the month with `F2` or `Alt+F2`.

![GSTR-1 summary with Returns Summary counts and the Return View tables](/tally-doc/shots/gst-gstr1.webp)

## Returns Summary (top block)

| Row                                         | Meaning                                                                                                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Total number of vouchers for the period     | Every voucher of the period, GST or not.                                                                                                                                   |
| Included in Return                          | Outward GST documents that are complete. `Enter` lists them.                                                                                                               |
| Not relevant for this Return                | Receipts, payments, purchases, stock journals… `Enter` lists them.                                                                                                         |
| Uncertain Transactions (Corrections needed) | Outward documents with a problem. They stay **out of every table** until fixed. `Enter` lists them with a "Correction needed" column; `Enter` on a line opens the voucher. |

## Return View: the tables

| Row on screen                          | Portal table | What the app puts there                                                                                                                         |
| -------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| B2B Invoices - 4A, 4B, 4C, 6B, 6C      | 4 / 6B, 6C   | Sales to parties with a GSTIN (Regular, Composition, SEZ), one line per invoice.                                                                |
| B2C(Large) Invoices - 5A, 5B           | 5            | Inter-state sales to unregistered parties above ₹1,00,000 (₹2,50,000 before 1-Aug-2024).                                                        |
| B2C(Small) Invoices - 7                | 7            | All other sales to unregistered parties, totalled by state and rate in the JSON.                                                                |
| Credit/Debit Notes (Registered) - 9B   | 9B           | Notes to registered parties.                                                                                                                    |
| Credit/Debit Notes (Unregistered) - 9B | 9B           | Notes to unregistered parties. In the JSON only those on B2C Large or export invoices stay here; the rest net into Table 7.                     |
| Exports Invoices - 6A                  | 6A           | Sales to overseas parties, with LUT (`WOPAY`) or IGST (`WPAY`).                                                                                 |
| Nil Rated Invoices - 8A, 8B, 8C, 8D    | 8            | Nil-rated, exempt and non-GST values, split inter/intra-state and registered/unregistered. `Enter` shows the 4-row matrix and the vouchers.     |
| Total                                  |              | Taxable value, IGST, CGST, SGST/UTGST, Cess, Tax and Invoice Amount of the tables above.                                                        |
| HSN/SAC Summary - 12                   | 12           | Outward values by HSN; `Enter` opens [HSN/SAC Summary](/tally/doc/gst/hsn-summary).                                                             |
| Document Summary - 13                  | 13           | Serial numbers issued per voucher type. `Enter` shows Nature of Document, Voucher Type, Sr. No. From / To, Total Number, Cancelled, Net Issued. |

Columns: Voucher Count, Taxable Amount, IGST, CGST, SGST/UTGST, Cess, Tax Amount, Invoice Amount. Credit
notes show negative: (-)36,113.40.

`Enter` on any table lists its vouchers (Date, Particulars, GSTIN/UIN, Vch Type, Vch No., amounts); `Enter` on
a voucher opens it for alteration. `Esc` comes back.

## What makes a voucher "Uncertain"

The app checks each outward document and flags: **Invalid GSTIN/UIN of the party**, **HSN/SAC is not
specified**, **GST is not charged (tax ledgers not selected)**, **Tax amount differs from the rate (expected
…)**, **Type of tax does not match the place of supply** (IGST on a local sale or CGST/SGST on an inter-state
one), **No taxable value**. Fix the ledger, item or voucher and the document moves into its table. See
[Common GST errors](/tally/doc/gst/common-errors).

Cancelled and optional vouchers are not GST documents (cancelled invoices still count in Document Summary).

## Keys on this screen

| Key                | Action                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `F2` / `Alt+F2`    | Change the period (a month for filing).                                                       |
| `Alt+J`            | Export the GSTR-1 JSON for the portal (see [Export return JSON](/tally/doc/gst/export-json)). |
| `Ctrl+H`           | Change View: GSTR-1, GSTR-3B, HSN/SAC Summary (Outward / Inward).                             |
| `Ctrl+J`           | Exception Reports: Uncertain Transactions (GSTR-1), Not Relevant for GSTR-1.                  |
| `Ctrl+F`           | Filter the voucher lists (party, amount, text). `Alt+F` shows the active filter.              |
| `Ctrl+E`, `Ctrl+P` | Export the table to a file / print it.                                                        |
| `F3`               | Change company.                                                                               |

The "Basis of Values" and "Save View" buttons are not used on GST returns.

## If something goes wrong

- **Included in Return is 0 but you have sales**: the period is wrong (`F2`), or every sale is Uncertain.
- **An invoice is in B2C though the customer is registered**: the ledger has no GSTIN, or the Registration type
  is Unregistered/Consumer.
- **Totals differ from GSTR-3B 3.1(a)**: 3.1(a) excludes exports and SEZ (they are 3.1(b)); GSTR-1's Total
  includes Table 6A.

## Next steps

- [Export return JSON and filing status](/tally/doc/gst/export-json) — Make the file and record the ARN.
- [GSTR-3B](/tally/doc/gst/gstr-3b) — The summary return built from the same vouchers.
- [HSN/SAC Summary](/tally/doc/gst/hsn-summary) — Table 12 in detail.
- [Common GST errors](/tally/doc/gst/common-errors) — Fix the Uncertain Transactions.
