---
title: 5. Stock items, units and godowns
description: Tell the app what you buy, make and sell — a unit to count it in, a stock item with its HSN code and GST, an opening stock, and the godown where it lies.
order: 50
keywords: [stock item, item, unit, uom, pcs, mtr, godown, warehouse, opening stock, hsn, maal, saman, inventory]
---

> **In this chapter:**
>
> - What a stock item, a unit and a godown are.
> - Create a unit (Dozen) and a stock item (Ladies Cotton Kurti) with GST and opening stock.
> - Know where the stock lies with godowns.
> - Check the new item in the Stock Summary.

## Why this matters

A **stock item** is one thing you buy, make or sell: a fabric, a button, a finished kurti. When your invoices name the
item, the app counts the stock for you: every sale lowers it, every purchase raises it, and the Balance Sheet shows
what the stock is worth without you counting it by hand. The item also carries its HSN code and GST rate, so the tax
on every bill is right.

## The three masters

| Master          | In plain words                                  | In the sample                                               |
| --------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| **Unit**        | How you count it                                | Pcs, Mtr (metres), Kg, Box, Box of 12 Pcs                   |
| **Stock group** | A shelf label that keeps similar items together | Fabric, Trims, Finished Goods                               |
| **Stock item**  | The thing itself                                | Hoodie Sweatshirt, Denim Fabric 12 oz, Metal Zippers 7 inch |
| **Godown**      | Where it is kept                                | Main Location, Factory, Showroom                            |

Create in this order: unit, then stock group (if you need a new one), then the item. A godown can come any time.

## Step 1: a unit

1. Press `Alt+G`, type `Create Unit`, press `Enter`. **Unit Creation** opens on **Type**.
2. **Type**: press `Enter` on **Simple**.
3. **Symbol**: type `Dzn`, press `Enter`. This is what invoices will print.
4. **Formal name**: `Dozen`, `Enter`.
5. **Unit Quantity Code (UQC)**: the list of GST unit codes opens. Type `DOZ` and press `Enter` on **DOZ-DOZENS**.
6. **Number of decimal places**: `0`. Press `Ctrl+A`. The message says the unit "Dzn" was created.
7. Press `Esc`.

> **Good to know:** Decimal places matter. Fabric in Mtr needs 2 (you sell 2.50 metres); pieces need 0. Set it right
> the first time: a quantity typed with more decimals is rounded, so 2.5 Pcs becomes 3 Pcs.

## Step 2: a stock item

1. Press `Alt+G`, type `Create Stock Item`, press `Enter`. (Or Gateway `C`, then `I`.)
2. **Name**: `Ladies Cotton Kurti`, `Enter`. Press `Enter` to skip **(alias)**, **Part no.** and **Description**.
3. **Under**: type `Fin`, press `Enter` on **Finished Goods**.
4. **Units**: the **List of Units** opens. Type `Pcs`, press `Enter`. Press `Enter` on **Alternate units** to keep
   **♦ Not Applicable**.
5. Press `Enter` past **Costing method** (Avg. Cost) and **Market valuation method** (Avg. Price).
6. **Standard cost** `250`, **Standard selling price** `499`, **MRP** `799`, **Reorder level** `100`, each followed by
   `Enter`. The selling price fills itself into sales invoices later.
7. **GST Applicable**: `Enter` on **♦ Applicable**. **HSN/SAC**: `6204`, `Enter`. **Taxability**: **Taxable**, `Enter`.
8. **GST rate (%)**: leave it blank to take the rate from the stock group, or set **Slab-wise rates** to `Y`: the
   garment slabs fill in (5 % up to ₹2,500 a piece, 18 % above). Press `Enter` through them.
9. **Type of Supply**: **Goods**, `Enter`.
10. **Opening Balance**: **Quantity** `240`, **Rate** `250`. **Value** shows 60,000.00. **Godown**: `Enter` on
    **Main Location**.
11. Press `Ctrl+A`. The message says the stock item "Ladies Cotton Kurti" was created. Press `Esc`.

![Stock Item Creation with Ladies Cotton Kurti under Finished Goods and the List of Units open](/tally-doc/shots/learn-stock-item.webp)

## Step 3: a godown

The sample already keeps stock in three places. Add the tailor who stitches for you, so you can see the cloth lying
with him:

1. `Alt+G`, `Create Godown`, `Enter`.
2. **Name**: `Raj Stitching Works`, `Enter`, `Enter`. **Under**: `Enter` on **♦ Primary**.
3. **Address**: `Dharavi, Mumbai`, `Enter`, then `Enter` on the empty line.
4. **Our stock with third party**: `Y`. The goods there are still yours.
5. `Ctrl+A`, then `Esc`.

## Step 4: check it

Press `S` on the Gateway (Stock Summary). **Finished Goods** now includes 240 Pcs more. Press `Enter` on
**Finished Goods** to open the group and find **Ladies Cotton Kurti** with 240 Pcs, rate 250.00, value 60,000.00.

> **Good to know:** If **Create Stock Item** is missing from Go To in your own company, inventory is switched off.
> Press `F11` and set **Maintain Inventory** to Yes.

## In the app: lesson 4

Lesson **4. Stock items and units** of Learn Tally (`F1` → `L`) ticks itself when you create a stock item.

## Checkpoint

**1. You sell fabric by the metre and sometimes cut 1.75 metres. What must the unit have?**

**Answer:** Two decimal places (like the sample's Mtr unit). A unit with 0 decimals would round 1.75 to 2.

**2. Why give an item its HSN code and GST rate once, in the master?**

**Answer:** Every invoice that uses the item then picks the right tax by itself, and the HSN summary of your GST
return is filled from it.

**3. Cloth sent to a tailor for stitching. Is it still your stock?**

**Answer:** Yes. Keep it in a godown marked **Our stock with third party** so you always know what lies with him.

## Next steps

- [Chapter 6: Your first sales invoice](/tally/doc/learn/06-first-sales-invoice) — Sell the goods and watch stock and GST move.
- [Create a stock item](/tally/doc/inventory/create-stock-item) — Alternate units, batches and every other field.
- [Setting up a garment business](/tally/doc/inventory/garment-setup) — Sizes, colours, fabric and finished goods.
