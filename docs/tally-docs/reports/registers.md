---
title: Registers (Sales, Purchase, Payment…)
description: All vouchers of one type, month by month: Sales, Purchase, Payment, Receipt, Contra, Journal, Credit Note and Debit Note Registers.
order: 120
keywords: [sales register, purchase register, payment register, receipt register, contra register, journal register, credit note register, debit note register, monthly sales, bikri register, kharid register, columnar]
goto: [Sales Register, Purchase Register, Payment Register, Receipt Register, Contra Register, Journal Register, Credit Note Register, Debit Note Register]
screens: [report.register, report.register-vouchers]
keys: [F2, Alt+F2, F4, Ctrl+J, Enter, Alt+F1, Ctrl+B, Ctrl+H, F12, Alt+A, Alt+2, Alt+I, Alt+D, Alt+X]
---

A register is the Day Book of one voucher type, summed month by month. The **Sales Register** shows the sales of
April, May, June… and `Enter` on a month lists that month's invoices. There is one register for every
accounting voucher type.

> **Why:** "How much did we sell in October?" and "show me all purchase bills of March" are one key each.

## Open it

- Gateway → `D` (Display More Reports) → `A` (Account Books) → the register: `S` Sales, `U` Purchase, `P`
  Payment, `R` Receipt, `O` Contra, `J` Journal, `E` Credit Note, `D` Debit Note.
- `Alt+G`, type the name (**Sales Register**, **Purchase Register**, **Payment Register**, **Receipt
  Register**, **Contra Register**, **Journal Register**, **Credit Note Register**, **Debit Note Register**),
  `Enter`.
- `Ctrl+H` on the Day Book also offers the Sales, Purchase, Payment, Receipt and Journal registers.

## What you see

![Sales Register of the sample company: one line per month with Debit and Credit transactions and a running Closing Balance, Grand Total at the bottom](/tally-doc/shots/reports-sales-register.webp)

| Column                          | Meaning                                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Particulars**                 | The twelve months of the period.                                                                     |
| **Debit / Credit Transactions** | The month's total. Sales show in Credit (sales are credited), purchases and payments in Debit.       |
| **Closing Balance**             | The running total up to that month. The sample's Sales Register ends the year at ₹1,10,17,817.99 Cr. |
| **Grand Total**                 | The period's total.                                                                                  |

## Steps: see the invoices of one month

1. Highlight **April** and press `Enter`. The **Voucher Register** for 1-Apr-26 to 30-Apr-26 opens: the same
   columns as the Day Book (Date, Particulars, Vch Type, Vch No., Debit Amount, Credit Amount).
2. Highlight an invoice and press `Enter`: it opens for alteration. `Ctrl+A` saves a change, `Esc` leaves it.
3. `Esc` again returns to the month list.

The month's Voucher Register has every Day Book key: `Alt+F1` detailed, `F12` options, `Ctrl+B` basis, `Ctrl+F`
filter, `Space` select, `Alt+A` add, `Alt+2` duplicate, `Alt+I` insert, `Alt+D` delete, `Alt+X` cancel. See
[Day Book](/tally/doc/reports/day-book).

## Keys on the month list

| Key             | What it does                                                                    |
| --------------- | ------------------------------------------------------------------------------- |
| `Enter`         | The month's vouchers.                                                           |
| `F2` / `Alt+F2` | Change the period.                                                              |
| `F4`            | **Voucher Type**: switch to another register (the List of Voucher Types opens). |
| `Ctrl+J`        | Exception reports.                                                              |

> **Good to know:** TallyPrime's **columnar** register (`F8`: one column per ledger, used for GST working) is not
> available yet. The `F8: Columnar` button is grey. For GST figures use the [GST reports](/tally/doc/gst/); for a
> ledger-wise breakdown export the month's Voucher Register with `Ctrl+E` to Excel.

## If something goes wrong

- **A month is blank.** No voucher of that type in that month. Check the Day Book for the dates; a sale entered
  as a Receipt will not appear here.
- **The total differs from the GST return.** The register totals the voucher amounts including tax; GSTR-1
  shows taxable value and tax separately.

## Next steps

- [Inventory registers and order books](/tally/doc/reports/inventory-registers) — Delivery notes, receipt notes, order books and stock journals.
- [Memorandum and Reversing Journal registers](/tally/doc/reports/exception-reports) — Optional, cancelled and post-dated vouchers and other things to check.
- [Day Book](/tally/doc/reports/day-book) — Every voucher of a day or period in one list.
- [Statistics: how many vouchers of each type](/tally/doc/reports/statistics-list-of-accounts) — Voucher counts by type and the list of all masters.
