---
title: GSTR-9 annual return
description: The yearly return built from the books: which rows of Tables 4–9, 17 and 18 the app fills, which stay for you, and how to drill into them.
order: 180
keywords: [gstr-9, annual return, table 4, table 5, table 6, table 7, table 8, table 9, table 17, table 18, hsn, itc availed, tax paid, financial year]
goto: [GSTR-9]
screens: [report.gstr9]
keys: [F2, Alt+F2, Ctrl+H, Ctrl+F]
---

GSTR-9 is the annual return of a regular dealer: the whole year's sales, purchases, credit and tax paid in the
portal's table layout. The app fills every row it can compute from the books and from the GSTR-2A/2B imports;
rows that only you can know (amendments, transition credit) stay zero for you to enter on the portal.

> **Good to know:** The portal pre-fills GSTR-9 from your monthly returns. This screen lets you check those
> figures against your books, table by table, before you agree to them.

## Open it

Press `Alt+G`, type `GSTR-9`, `Enter` (or Gateway → `D` → `G` → `9`). The top shows **Financial Year: 2026-27**;
`F2` / `Alt+F2` picks another year. Columns: Taxable Value, Central Tax, State Tax / UT Tax, Integrated Tax, Cess.

![GSTR-9 annual return with Parts II and III filled from the books](/tally-doc/shots/gst-gstr9.webp)

## What the app fills

| Table                                                             | Rows filled from the books                                                                                                                                                                                                                            | Rows left zero                                      |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **Pt. II, 4** Supplies on which tax is payable                    | 4A B2C, 4B B2B, 4C exports with IGST, 4D SEZ with IGST, 4G reverse-charge inward (incl. import of services), 4I credit notes (-), 4J debit notes (+), sub-totals 4H, 4M, 4N                                                                           | 4E deemed exports, 4F advances, 4K/4L amendments    |
| **Pt. II, 5** Supplies on which tax is not payable                | 5A exports under LUT, 5B SEZ under LUT, 5D exempted, 5E nil rated, 5F non-GST, 5H/5I notes, 5G, 5L, 5M, 5N total turnover                                                                                                                             | 5C (reverse charge on your sales), 5J/5K amendments |
| **Pt. III, 6** ITC availed                                        | 6A = sum of GSTR-3B 4(A); 6B inward supplies (Inputs / Capital Goods / Input Services), 6C/6D reverse charge from unregistered / registered suppliers, 6E imports (goods), 6F import of services; 6B is **net of supplier credit notes** like 3B 4(A) | 6G ISD, 6K/6L TRAN credit, 6M others                |
| **Pt. III, 7** ITC reversed                                       | 7H other reversals (credit notes received, periods before Jan-2023 only)                                                                                                                                                                              | 7A–7G (Rules 37, 39, 42, 43, section 17(5), TRAN)   |
| **Pt. III, 8** Other ITC information                              | 8A ITC as per GSTR-2B (from the imported 2B, or 2A when only that is imported), 8B = 6B, 8C, 8D difference                                                                                                                                            | 8E/8F, 8J (imports not availed)                     |
| **Pt. IV, 9** Tax paid                                            | Tax Payable, Paid through Cash, Paid through ITC per head, from the year's GSTR-3B set-off. `Enter` opens the full table.                                                                                                                             |                                                     |
| **Pt. VI, 17 / 18** HSN-wise summary of outward / inward supplies | Totals with the count of codes; `Enter` opens [HSN/SAC Summary](/tally/doc/gst/hsn-summary).                                                                                                                                                          | Tables 10–16 and 19 are not shown                   |

`Enter` on a filled row lists its vouchers (Date, Particulars, GSTIN/UIN, Vch Type, Vch No., amounts); `Enter`
again opens the voucher. A note in brackets after a label explains a rule, for example that 6B is net.

## Checks before filing

1. 4N here should equal the twelve GSTR-3B 3.1 totals; 6A should equal the twelve 4(A) rows. Both come from the
   same vouchers, so a difference means a voucher was changed after filing a month: check the filed periods
   in [Return Filing Status](/tally/doc/gst/export-json).
2. Import every month's GSTR-2B so Table 8A is complete; 8D (8A − 8B − 8C) is the credit you claimed without a
   supplier filing.
3. The year's HSN summary (17, 18) needs 6 digits above ₹5 crore turnover.

> **Good to know:** There is no JSON export for GSTR-9; type the figures into the portal form or its offline tool.

## Keys

`F2` / `Alt+F2` financial year · `Ctrl+H` other GST reports · `Ctrl+F` filter in the voucher lists · `Ctrl+E`
export · `Ctrl+P` print.

## If something goes wrong

- **8A is zero**: no GSTR-2B or 2A imported for the year. See [GSTR-2A and GSTR-2B](/tally/doc/gst/gstr-2a-2b).
- **4B is lower than my sales**: credit notes are in 4I and exports in 4C / 5A; Uncertain vouchers are out
  everywhere until fixed.
- **The year is wrong**: `Alt+F2` and pick the first day of the financial year.

## Next steps

- [GSTR-3B](/tally/doc/gst/gstr-3b) — The monthly figures this return adds up.
- [GSTR-2A and GSTR-2B](/tally/doc/gst/gstr-2a-2b) — Import the year's statements for Table 8A.
- [Year-end GST tasks](/tally/doc/gst/year-end) — The rest of the March checklist.
