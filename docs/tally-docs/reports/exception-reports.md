---
title: Exception reports
description: Things to check: negative ledgers, optional, cancelled and post-dated vouchers, unbalanced vouchers, overdue bills, and the Ctrl+J popup.
order: 200
keywords: [exception reports, negative ledgers, optional vouchers, cancelled vouchers, post-dated vouchers, memorandum register, reversing journal register, voucher verification, unbalanced, Ctrl+J, galti, errors]
goto: [Exception Reports, Negative Ledgers, Optional Vouchers, Cancelled Vouchers, Post-Dated Vouchers, Voucher Verification, Memorandum Register, Reversing Journal Register]
screens: [report.exceptions, report.negative-ledgers, report.exception-vouchers, report.register, report.negative-stock-items]
keys: [Ctrl+J, F2, Alt+F2, Enter, Alt+F1, Ctrl+B, F12]
---

Exception reports list entries that are unusual or need a second look. None of them changes anything; they only
point. Open each one at month end and before filing GST.

> **Why:** A cash account below zero or a voucher saved as "optional" by mistake is invisible on the Balance
> Sheet. These lists make it visible.

## Open them

- Gateway → `D` (Display More Reports) → `E` (Exception Reports). The menu lists Negative Stock, Negative
  Ledgers, Memorandum Register, Optional Vouchers, Post-Dated Vouchers, Cancelled Vouchers, Reversing Journals,
  Overdue Receivables, Overdue Payables (and Unadjusted Forex Gain/Loss when multiple currencies are on). The
  menu has its own Go To label: `Alt+G` → **Exception Reports**.
- `Ctrl+J` on almost any report opens a popup with the exception reports of that area: on the Day Book the
  voucher ones, on account books the negative-ledger and overdue ones, on stock reports Negative Stock and
  Reorder Status. **Show More** opens the full menu.
- Each report also has a Go To label (below).

![Exception Reports popup opened with Ctrl+J from the Day Book: Optional, Cancelled, Post-Dated and Memorandum vouchers and Voucher Verification](/tally-doc/shots/reports-exceptions-popup.webp)

## The reports

| Report                             | Lists                                                                                                                                                                        | Open                                     |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Negative Ledgers**               | Ledgers whose balance is on the wrong side as on the date: cash below zero, a creditor in debit, Input GST in debit (normal) … Columns: Particulars, Under, Closing Balance. | `Alt+G` → **Negative Ledgers**           |
| **Negative Stock**                 | Items whose quantity is below zero. See [Negative Stock](/tally/doc/reports/negative-stock).                                                                                 | `Alt+G` → **Negative Stock**             |
| **Optional Vouchers**              | Vouchers saved as _Optional_ (`Ctrl+L` in entry): they are not posted to the books.                                                                                          | `Alt+G` → **Optional Vouchers**          |
| **Cancelled Vouchers**             | Vouchers cancelled with `Alt+X`: number kept, amounts removed.                                                                                                               | `Alt+G` → **Cancelled Vouchers**         |
| **Post-Dated Vouchers**            | Vouchers marked post-dated (`Ctrl+T`): they enter the books only on their date.                                                                                              | `Alt+G` → **Post-Dated Vouchers**        |
| **Voucher Verification**           | Vouchers whose debit and credit do not match (should be none). Under Analysis & Verification too.                                                                            | `Alt+G` → **Voucher Verification**       |
| **Memorandum Register**            | Memorandum vouchers (`F10` → Memorandum): notes that never post to the books, month-wise.                                                                                    | `Alt+G` → **Memorandum Register**        |
| **Reversing Journal Register**     | Reversing journals: adjustments that apply only until a date, month-wise.                                                                                                    | `Alt+G` → **Reversing Journal Register** |
| **Overdue Receivables / Payables** | [Outstandings](/tally/doc/reports/outstandings) with `F8` overdue-only already on.                                                                                           | Exception Reports menu → `V` / `Y`       |

The voucher lists (Optional, Cancelled, Post-Dated, Voucher Verification) look and behave like the
[Day Book](/tally/doc/reports/day-book): same columns, `Enter` opens the voucher, `Alt+F1` detailed, `F12`
options, `Ctrl+B` basis, `Ctrl+F` filter, `F2` / `Alt+F2` period. The two registers behave like the other
[registers](/tally/doc/reports/registers). Negative Ledgers is "as on" a date (`F2`).

In the sample company the Negative Ledgers report shows only Input CGST, SGST and IGST in debit, which is
normal: input tax credit is an asset sitting under Duties & Taxes.

## What to do with each

- **Cash in Negative Ledgers**: a payment was entered before the receipt that funded it, or a receipt is missing.
  Open the ledger, find the day it went below zero, fix the dates.
- **A customer in Negative Ledgers (credit balance)**: he paid more than billed, or a sale is missing.
- **An optional voucher that should be real**: open it and press `Ctrl+L` to make it regular.
- **Voucher Verification not empty**: open the voucher and correct the amounts; it will not save unbalanced.

## If something goes wrong

- **The lists are empty.** Good. "No vouchers in this period" is the normal state for Optional, Cancelled and
  Verification.
- **`Ctrl+J` shows a short list.** The popup is per area; press **Show More** for the full menu.

## Next steps

- [Day Book](/tally/doc/reports/day-book) — Every voucher of a day or period in one list.
- [Negative Stock](/tally/doc/reports/negative-stock) — Items whose book quantity has gone below zero.
- [Outstandings](/tally/doc/reports/outstandings) — Every unpaid bill, receivable and payable, with due dates.
- [Forex Gain/Loss](/tally/doc/reports/forex-gain-loss) — Unadjusted exchange differences on foreign-currency ledgers.
