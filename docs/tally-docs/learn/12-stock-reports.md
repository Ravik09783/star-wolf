---
title: '12. Stock reports: what sells, what is stuck'
description: Use Stock Summary, Movement Analysis, Stock Ageing and Reorder Status to see what you have, what sells, what lies unsold and what to make next.
order: 120
keywords: [stock summary, movement analysis, stock ageing, dead stock, slow moving, reorder, shortfall, negative stock, maal, godam, fast moving, best seller]
---

> **In this chapter:**
>
> - See what you have and what it is worth with **Stock Summary**.
> - Find what sells with **Movement Analysis**.
> - Find stock that is lying unsold with **Stock Ageing Analysis**.
> - Know what to make or buy next with **Reorder Status**.

## Why this matters

In a garment business most of the money is not in the bank: it is on the shelves, as fabric, trims and finished
pieces. Stock that does not move is cash you cannot use, and it goes out of fashion. Stock that runs out loses orders.
These four reports answer "what do I have, what sells, what is stuck, what is short" in a few minutes a week.

## Step 1: Stock Summary — what you have

1. On the Gateway press `S` (Stock Summary).
2. Each stock group is one line with its **Closing Balance**: **Quantity**, **Rate** and **Value**. The sample has
   **Fabric**, **Finished Goods** and **Trims**; the **Grand Total** is the same closing stock that appears in the
   Profit & Loss and the Balance Sheet (chapter 10).
3. Press `Enter` on **Fabric**. Every fabric item shows its metres or kilos, average rate and value, for example
   **Cotton Poplin Fabric** 3,700.00 Mtr at 86.00.
4. `Enter` on an item shows its month-by-month inwards and outwards. `Esc` climbs back up.

**Fabric** and **Trims** show no total quantity: their stock group is set not to add quantities, because metres and
kilos cannot be added together. **Finished Goods** are all in Pcs, so that group adds them up.

## Step 2: Movement Analysis — what sells

1. `Alt+G`, type `Movement`, press `Enter` on **Movement Analysis**.
2. For every item you see **Movement Inward** (bought or made) and **Movement Outward** (sold or used), each with
   **Quantity**, **Eff. Rate** and **Value**.
3. Compare the two rates of a finished item. In the sample **Hoodie Sweatshirt** came in at about ₹332 a piece and went
   out at about ₹637: that gap is your margin per piece.
4. Sort your best sellers by looking at the Outward value: Hoodie Sweatshirt, Men's Casual Shirt and Men's Denim Jeans
   lead in the sample.
5. Press `Enter` on an item to see the movement party by party: which customers bought it and which suppliers
   supplied it.

![Movement Analysis listing each item with inward and outward quantity, effective rate and value](/tally-doc/shots/learn-movement-analysis.webp)

## Step 3: Stock Ageing Analysis — what is stuck

1. `Alt+G`, type `Stock Ageing`, press `Enter`.
2. The closing stock of each group is split by how long it has been lying: **0-45 days**, **45-90 days**, **90-180
   days** and **> 180 days**.
3. Anything in the last column has not moved for six months. In a garment business that is usually a design that
   did not sell or a fabric bought for an order that never came.
4. `Enter` on a group shows the items. `Alt+C` changes the age buckets.

> **Good to know:** Old stock is not lost money yet. Offer it at a discount to a regular customer, use the fabric in a
> new design, or sell it as a lot. Waiting only makes it older.

## Step 4: Reorder Status — what to make or buy

1. `Alt+G`, type `Reorder`, press `Enter` on **Reorder Status**.
2. For each item with a **Reorder level** (set in the stock item, chapter 5) you see **Closing Stock**, pending
   purchase and sales orders, **Nett Available**, **Reorder Level**, **Shortfall** and **Order to be Placed**.
3. In the sample, **Men's Casual Shirt** has sales orders pending for more pieces than are in stock, so Nett Available
   is negative and the report suggests making several hundred more.

## One more check: negative stock

`Alt+G`, **Negative Stock** lists items that show less than zero: you sold more than the books say you had. It almost
always means a purchase or a production entry is missing. Find it and enter it; do not leave negative stock at
month-end.

## Checkpoint

**1. Where is the value of closing stock used, apart from Stock Summary?**

**Answer:** In the Profit & Loss A/c (Closing Stock, on the income side) and in the Balance Sheet (inside Current
Assets).

**2. Which report shows that a design has not sold for six months?**

**Answer:** **Stock Ageing Analysis**: its quantity sits in the **> 180 days** column.

**3. Reorder Status suggests ordering 680 shirts. Where does the 200 in Reorder Level come from?**

**Answer:** From the **Reorder level** field of the stock item. Change it there if the suggestion is too high or low.

## Next steps

- [Chapter 13: GST from set-up to return](/tally/doc/learn/13-gst) — Rates, invoices and the two monthly returns.
- [Stock Summary](/tally/doc/reports/stock-summary) — Every view, column and key.
- [Movement analysis](/tally/doc/reports/movement-analysis) — Party-wise movement and effective rates.
- [Stock ageing](/tally/doc/reports/stock-ageing) — Changing the buckets and reading the values.
