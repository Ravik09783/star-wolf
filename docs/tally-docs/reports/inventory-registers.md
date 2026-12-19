---
title: Inventory registers and order books
description: Month-wise lists of stock vouchers - delivery notes, receipt notes, rejections, stock journals, physical stock counts - and the Sales and Purchase Order Books.
order: 130
keywords: [delivery note register, receipt note register, rejections in register, rejections out register, stock journal register, physical stock register, sales order book, purchase order book, inventory books, chalan register]
goto: [Physical Stock Register, Stock Journal Register, Delivery Note Register, Receipt Note Register, Rejections In Register, Rejections Out Register, Sales Order Book, Purchase Order Book]
screens: [report.register, report.register-vouchers]
keys: [F2, Alt+F2, F4, Ctrl+J, Enter]
---

These are the [registers](/tally/doc/reports/registers) of the stock voucher types. Each shows one line per
month; `Enter` on a month lists the vouchers. They need **Maintain Inventory** on in `F11`.

> **Why:** "Which challans did we send in August?" and "how many stock counts did we do this year?" are
> answered here without opening the Day Book.

## Open them

- Gateway → `D` (Display More Reports) → `I` (Inventory Books): `T` Stock Transfers (Stock Journal Register),
  `P` Physical Stock Register, then under REGISTERS `D` Delivery Note, `R` Receipt Note, `I` Rejections In, `O`
  Rejections Out, `L` Sales Order Book, `U` Purchase Order Book.
- `Alt+G` and the exact name: **Physical Stock Register**, **Stock Journal Register**, **Delivery Note
  Register**, **Receipt Note Register**, **Rejections In Register**, **Rejections Out Register**, **Sales Order
  Book**, **Purchase Order Book**.

## What each one lists

| Register                    | Voucher type it sums                                                         | Columns                                              |
| --------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Delivery Note Register**  | Goods sent to a customer before or with the invoice (the challan).           | Debit / Credit Transactions, Closing Balance (value) |
| **Receipt Note Register**   | Goods received from a supplier before the bill.                              | Same                                                 |
| **Rejections In Register**  | Goods a customer sent back.                                                  | Same                                                 |
| **Rejections Out Register** | Goods you sent back to a supplier.                                           | Same                                                 |
| **Sales Order Book**        | Orders customers placed. The sample shows ₹10,14,500 of orders in the year.  | Same                                                 |
| **Purchase Order Book**     | Orders you placed on suppliers.                                              | Same                                                 |
| **Stock Journal Register**  | Stock transfers between godowns and manufacturing journals (no money value). | **No. of Vouchers** per month                        |
| **Physical Stock Register** | Physical stock count entries (the sample has five in the year).              | **No. of Vouchers** per month                        |

![Delivery Note Register of the sample company, month-wise values with a Grand Total](/tally-doc/shots/reports-delivery-note-register.webp)

## Keys

| Key             | What it does                                                                                          |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| `Enter`         | The month's vouchers (a Day Book-style list; `Enter` again opens one; `Alt+F1` shows the item lines). |
| `F2` / `Alt+F2` | Change the period.                                                                                    |
| `F4`            | **Voucher Type**: jump to any other register.                                                         |
| `Ctrl+J`        | Exception reports.                                                                                    |

## If something goes wrong

- **A register is empty.** No voucher of that type was entered, or the voucher was saved as another type. The
  [Statistics](/tally/doc/reports/statistics-list-of-accounts) report shows the count of each type.
- **You want what is still pending, not what was entered.** Use
  [Order outstandings and bills pending](/tally/doc/reports/order-outstandings): orders not yet delivered,
  delivery notes not yet billed.

## Next steps

- [Registers (accounting)](/tally/doc/reports/registers) — All vouchers of one type, month by month.
- [Stock Summary](/tally/doc/reports/stock-summary) — All stock by group and item with quantity, rate and value.
- [Inventory vouchers](/tally/doc/vouchers/) — Enter delivery notes, receipt notes and orders.
