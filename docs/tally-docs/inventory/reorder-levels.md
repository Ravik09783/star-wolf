---
title: Reorder levels
description: Set the stock level at which each item should be bought or made again, and use Reorder Status to get the list of what to order.
order: 160
keywords: [reorder level, reorder, minimum stock, low stock, what to buy, shortfall, reorder status, kab mangana hai, safety stock, refill]
screens: [stockItem.alter]
keys: [F12, Ctrl+A]
---

A **reorder level** is the stock quantity at which you should place a fresh order. Fall below it and the item
shows up in **Reorder Status** with the quantity to order.

> **Why:** Running out of **Shirt Buttons 14L** stops the stitching line for a day. A reorder level turns that risk
> into a line on a report while there is still time to buy.

## Steps

Example: buttons should be reordered when stock falls to 300 boxes.

1. `Alt+G`, **Alter Stock Item**, "Shirt Buttons", `Enter`.
2. Move to **Reorder level** (under **Additional Details**). Type `300`, `Enter`. The unit (Box of 12 Pcs) shows
   beside it.
3. Press `Ctrl+A`.

Repeat for every item that matters. The sample company has a reorder level of 200 Pcs on all finished goods.

> **Good to know:** If **Reorder level** is not on the form, press `F12` in the form and set **Provide MRP and
> Reorder Level** to Yes.

## How to choose the level

A simple rule: **daily use × days the supplier takes to deliver**, plus a cushion.

| Item                 | Daily use | Supplier lead time | Cushion | Reorder level |
| -------------------- | --------- | ------------------ | ------- | ------------- |
| Cotton Poplin Fabric | 80 Mtr    | 10 days            | 400 Mtr | 1,200 Mtr     |
| Shirt Buttons 14L    | 20 boxes  | 7 days             | 160     | 300 boxes     |
| Men's Formal Shirt   | 15 Pcs    | 10 days (to make)  | 50      | 200 Pcs       |

Review the levels each season; a kurti sells faster before Diwali than in June.

## See what to order

Open **Reorder Status** (`Alt+G`). For each item with a level it shows the closing stock, pending purchase and
sales orders, the **Nett Available**, the **Shortfall** and the **Order to be Placed**. See
[Reorder Status](/tally/doc/reports/reorder-status).

> **Note:** **Minimum order quantity** (the smallest lot a supplier accepts) has a column in Reorder Status, but
> the stock item form has no field for it yet, so the column stays blank and **Order to be Placed** equals the
> shortfall.

## If something goes wrong

- **An item is missing from Reorder Status**: it has no reorder level. Set one, or use the report's option to show
  all items.
- **Order to be Placed looks too big**: pending sales orders are subtracted from stock. Check
  [Order processing](/tally/doc/inventory/order-processing) for old orders that should be closed.

## Next steps

- [Reorder Status](/tally/doc/reports/reorder-status) — The report that uses these levels.
- [Purchase order](/tally/doc/vouchers/orders) — Place the order the report suggests.
- [Stock item fields](/tally/doc/inventory/stock-item) — Reorder level among the other fields.
