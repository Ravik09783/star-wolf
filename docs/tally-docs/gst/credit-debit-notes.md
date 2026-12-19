---
title: Credit and debit notes
description: Issue a credit note for a sales return or a debit note for a purchase return, and see how the notes appear in GSTR-1, GSTR-3B and GSTR-9.
order: 80
keywords: [credit note, debit note, alt+f6, alt+f5, sales return, purchase return, cdnr, cdnur, 9b, section 34, reference, original invoice, netting, negative itc]
screens: [voucher.entry]
keys: [Alt+F6, Alt+F5]
---

A **credit note** reduces a sale you already billed (goods came back, a discount after billing). A **debit
note** increases it, or on the purchase side records goods you returned to a supplier. GST follows the
original invoice.

> **Good to know:** A note without a reference to the original invoice is taxed at today's rate and may land
> in the wrong GSTR-1 table.

## Steps: credit note for a sales return

1. Press `V`, then `Alt+F6` (Credit Note).
2. Type the **Original invoice no.** and **date** in the reference fields. The app uses that date to pick the
   GST rate (section 34), so a sale of thread at 12% in September 2025 returned in October is still 12%.
3. Pick the party, the sales ledger and the returned items with quantity and rate; press `Enter` on the empty
   line. The GST rows are added with the same split (CGST+SGST or IGST) as the original.
4. Press `Ctrl+A`.

A **debit note** (`Alt+F5`) is entered the same way: on the purchase side for goods you return to a supplier,
on the sales side to charge a customer more.

## Where notes go in the returns

| Note                                                                   | GSTR-1                                                                                                            | GSTR-3B                                                                       | GSTR-9                   |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------ |
| Credit / debit note to a **registered** customer                       | **Credit/Debit Notes (Registered) - 9B** (CDNR)                                                                   | Credit note subtracts from 3.1(a); debit adds                                 | 4I (credit) / 4J (debit) |
| Note to an **unregistered** customer, original was B2C Large or export | **Credit/Debit Notes (Unregistered) - 9B** (CDNUR). The B2C Large limit is judged on the original invoice's date. | same                                                                          | 4I / 4J                  |
| Note to an unregistered customer, original was B2C Small               | Netted into **B2C (Small) - 7** in the JSON (the report still lists it under 9B)                                  | same                                                                          | 4I / 4J                  |
| Note on a nil / exempt sale                                            | Nil Rated Invoices - 8                                                                                            | 3.1(c)                                                                        | 5H / 5I                  |
| **Debit note on a purchase** (our purchase return)                     | Not in GSTR-1                                                                                                     | Netted in **4(A)(5)** from Jan-2023 (may be negative); before that in 4(B)(2) | 6B net; 7H before 2023   |
| Credit note on an export                                               | 9B (unregistered), export rate                                                                                    | 3.1(b)                                                                        | 5H                       |

Notes also count in **Document Summary - 13** ("Credit Note", "Debit Note" with Sr. No. from / to).

## Checking a note

- Open [GSTR-1](/tally/doc/gst/gstr-1) and press `Enter` on **Credit/Debit Notes (Registered) - 9B** to list
  them. Amounts show with a minus sign for credit notes: (-)36,113.40.
- `Alt+A` on the note shows the Tax Analysis at the original invoice's rate.

## If something goes wrong

- **Wrong rate on the note**: the reference date is missing or wrong, so the app used the note's own date.
- **The note is "Uncertain"**: the party has an invalid GSTIN or the lines have no HSN; same fixes as an invoice.
- **A supplier's credit note**: enter it as your **Debit Note** on the purchase side; that is what reduces ITC.

## Next steps

- [GST on a sales invoice](/tally/doc/gst/sales-invoice) — The invoice a note corrects.
- [Purchases and input credit](/tally/doc/gst/purchases-itc) — Debit notes on the purchase side.
- [GSTR-3B](/tally/doc/gst/gstr-3b) — How notes change 3.1 and Table 4.
