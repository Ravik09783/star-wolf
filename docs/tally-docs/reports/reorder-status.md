---
title: Reorder Status
description: Which items have fallen below their reorder level, the shortfall after pending orders, the minimum order quantity and how much to order now.
order: 250
keywords: [reorder status, reorder level, shortfall, minimum order quantity, order to be placed, what to buy, kya order karna hai, below reorder level, nett available]
goto: [Reorder Status]
screens: [report.reorder-status]
keys: [F2, Alt+F2, F4, F5, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Ctrl+L, Enter]
---

A **reorder level** is the quantity at which you should buy more of an item, set in the stock item master. This
report compares each item's stock (plus purchase orders already placed, minus sales orders already taken) with
that level and tells you what to order.

> **Why:** It turns "I think we are low on buttons" into a list with quantities you can hand to the purchase
> clerk.

## Before you start

In each stock item (Alter → Stock Item) fill these two fields. Items without a reorder level do not appear in the
default view.

| Field                      | What to enter                                          | Example |
| -------------------------- | ------------------------------------------------------ | ------- |
| **Reorder level**          | The quantity at which a fresh order should go out.     | 200 Pcs |
| **Minimum order quantity** | The smallest lot the supplier accepts (blank if none). | 500 Pcs |

## Open it

- Gateway → `D` → `N` (Statements of Inventory) → `R` (Reorder Status).
- `Alt+G`, type **Reorder Status**, `Enter`. Also under `Ctrl+J` on stock reports.

## What you see

![Reorder Status of the sample company: finished goods with Closing Stock, pending orders, Nett Available, Reorder Level, Shortfall, Min. Order Qty and Order to be Placed](/tally-doc/shots/reports-reorder-status.webp)

| Column                   | Meaning                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| **Closing Stock**        | Quantity in hand as on the date.                                                   |
| **Purc. Orders Pending** | Already ordered from suppliers, not yet received.                                  |
| **Sales Orders Pending** | Already promised to customers, not yet delivered.                                  |
| **Nett Available**       | Closing + purchase orders − sales orders. Shown as (-) when promises exceed stock. |
| **Reorder Level**        | From the item master (200 Pcs for the sample's finished goods).                    |
| **Shortfall**            | Reorder level − nett available, when positive.                                     |
| **Min. Order Qty**       | From the item master.                                                              |
| **Order to be Placed**   | The larger of the shortfall and the minimum order quantity.                        |

In the sample, Kids T-Shirt has 170 Pcs on sales orders and nothing in stock: Nett Available (-)170, Shortfall
370, Order to be Placed 370 Pcs.

## Keys

| Key                | What it does                                                                          |
| ------------------ | ------------------------------------------------------------------------------------- |
| `F5`               | **All Items** (every item, with or without a reorder level) ↔ **Reorder Items** only. |
| `F4`               | **Stock Group**: one group (♦ Primary for all).                                       |
| `F2` / `Alt+F2`    | The period; closing is as on its To date.                                             |
| `Enter`            | The item's monthly summary.                                                           |
| `Ctrl+F` / `Alt+F` | Filter.                                                                               |
| `Ctrl+H`, `Ctrl+J` | Change View; Exception Reports.                                                       |
| `Ctrl+L`           | **Save View** (remembers All Items / Reorder Items).                                  |

> **Good to know:** Pending orders count only when **Enable Purchase / Sales Orders** is on in `F11` and the
> orders were entered as order vouchers, not as a note in the narration.

## If something goes wrong

- **The report is empty.** No item has a reorder level. Press `F5` to see all items, then set levels in the
  masters.
- **An item shows a shortfall although the shelf is full.** Stock is lying in a godown not counted, or a receipt
  note was never converted to a purchase. Check [Stock Query](/tally/doc/reports/stock-query) for the item.

## Next steps

- [Order outstandings and bills pending](/tally/doc/reports/order-outstandings) — The pending orders behind the Nett Available figure.
- [Stock Summary](/tally/doc/reports/stock-summary) — `F9` adds the same order columns to the Stock Summary.
- [Stock item master](/tally/doc/inventory/) — Where the reorder level and minimum order quantity are set.
