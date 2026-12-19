---
title: Manufacturing (production entry)
description: Record shirts made in your own factory — materials out, finished goods in, valued at material cost — with a Stock Journal and the Bill of Materials.
order: 110
keywords: [manufacturing, production, manufacturing journal, stock journal, consumption, finished goods, cost of production, cutting, stitching, banaya, Alt+V, manufacturing details]
screens: [voucher.entry]
keys: [Alt+F7, Alt+V, Enter, Ctrl+A]
---

When your own tailors turn fabric into shirts, two things happen in stock: fabric, buttons and labels go **out**,
shirts come **in**. A **Stock Journal** records both in one entry. With a [Bill of Materials](/tally/doc/inventory/bill-of-materials)
the app works out the materials and the cost per shirt for you.

> **Why:** Without a production entry the Stock Summary still shows the fabric you cut last week and no shirts.
> With it, both are right, and each shirt carries the cost of what went into it.

## Before you start

Save a Bill of Materials for the finished item. The example uses the BoM of **Men's Formal Shirt** from the
[Bill of Materials](/tally/doc/inventory/bill-of-materials) page: 1.6 Mtr poplin from the Factory, 0.75 box of
buttons, 1 label, 0.02 thread cone.

## Steps

Example: 50 Men's Formal Shirts finished today.

1. `Alt+G`, **Stock Journal Voucher**, `Enter` (or `V`, then `Alt+F7`). The voucher has two halves: **Source
   (Consumption)** and **Destination (Production)**.
2. On the blank Source line press `Enter`. The cursor jumps to **Destination (Production)**.
3. **Name of Item**: "Men's Formal", `Enter`. **Godown**: `Enter` on **Main Location**.
4. **Quantity**: `50`. As you type, the Source half fills from the BoM:

| Source (Consumption) | Godown        | Quantity         | Rate  | Amount   |
| -------------------- | ------------- | ---------------- | ----- | -------- |
| Cotton Poplin Fabric | Factory       | 80.00 Mtr        | 86.00 | 6,880.00 |
| Shirt Buttons 14L    | Main Location | 38 Box of 12 Pcs | 30.21 | 1,132.88 |
| Woven Labels         | Main Location | 50 Pcs           | 1.20  | 60.00    |
| Sewing Thread Cone   | Main Location | 1 Pcs            | 48.00 | 48.00    |

The shirt line gets **Rate** 162.42 and **Amount** 8,120.88: the total cost of the materials. 5. Press `Alt+V` on the shirt line to see **Manufacturing Details**: the item, **Quantity to produce: 50 Pcs**, the
**Bill of Materials** used "(for 1 Pcs)", each component with its rate and amount, and **Cost per unit
produced**. `Enter` applies it; `Esc` closes it. 6. Check the godowns (fabric must come from where it is). `Enter` to **Narration**, type "Being 50 formal shirts
stitched", `Enter`, `Y` on **Accept ?**.

The step-by-step of the voucher itself, with every key, is on [Stock journal](/tally/doc/vouchers/stock-journal).

## Cost of production

The Stock Journal values the shirts at **material cost** only. Wages of your tailors and factory power are expenses
in the books (payroll, payments), not part of this entry. If you want them in the stock value, raise the
Destination **Rate** by hand, for example to ₹185 to include ₹22.58 of stitching labour per shirt.

## Two-step production

Cutting and stitching often happen on different days. Make a semi-finished item, **Cut Panels – Formal Shirt**
(under a stock group such as **Work in Progress**):

1. Cutting day: Stock Journal, fabric in Source, **Cut Panels** in Destination.
2. Stitching day: Stock Journal, **Cut Panels**, buttons and labels in Source, **Men's Formal Shirt** in
   Destination.

Give each step its own BoM (the panels' BoM holds the fabric; the shirt's BoM holds the panels and trims).

## Wastage and scrap

Fabric lost in cutting is part of the consumption. If the cutting master used 84 Mtr instead of 80, change the
Source quantity to 84 before saving. The shirt line is **not** recalculated when you edit Source lines: it keeps
the value filled from the BoM. Add the extra fabric (4 Mtr × ₹86 = ₹344) to the shirt line's **Amount** yourself
if the shirts should carry it. To sell cut-pieces (katran), add an item **Fabric Waste** in Destination with a
small rate.

## If something goes wrong

- **Enter the item and quantity in Destination (Production), then press Alt+V.** The cursor was not on a filled
  Destination line.
- **"… has no Bill of Materials…"**: make the BoM first (`Alt+G`, **Bill of Materials**).
- **Negative stock** on saving: the godown in Source does not hold that much. The fabric is in the **Factory**, not
  **Main Location**.
- Buttons show 38 boxes but cost 37.5 boxes: the quantity is rounded to the unit's decimals; see
  [Bill of Materials](/tally/doc/inventory/bill-of-materials#where-the-bom-is-used).

## Next steps

- [Stock journal](/tally/doc/vouchers/stock-journal) — All keys of the voucher.
- [Job work](/tally/doc/inventory/job-work) — When an outside unit stitches for you.
- [Stock Summary](/tally/doc/reports/stock-summary) — See fabric go down and shirts go up.
