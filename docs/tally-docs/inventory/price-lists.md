---
title: Price levels and price lists
description: Charge wholesale, retail and dealer buyers different rates, with quantity slabs and discounts, and let sales invoices pick the right rate by themselves.
order: 90
keywords: [price level, price list, wholesale, retail, dealer, rate list, quantity discount, slab rate, party price level, customer rate, rate card, bhav list]
goto: [Price Levels, Price List, Party Price Levels]
screens: [priceLevels.edit, priceList.edit, priceLevel.parties]
keys: [F11, Enter, Ctrl+A, Space, Alt+C, Esc]
---

A **price level** is a named rate card: **Wholesale**, **Retail**, **Dealer**. A **price list** holds the rates of
each item for one level, from a date, with optional quantity slabs ("below 50 pieces ₹650, from 50 pieces ₹620 less
2 %"). Each customer is given a level, and a sales invoice for that customer fills the rate from the list.

> **Why:** A garment maker quotes a boutique, a chain store and a distributor different rates for the same hoodie.
> With price levels the billing clerk never has to remember who gets which rate.

## Before you start

On the Gateway press `F11`, set **Enable multiple Price Levels** to `Y` and press `Ctrl+A`. Until then the three
screens below show "Price levels are not enabled" and invoices ignore them.

## Step 1: name the levels

1. `Alt+G`, type **Price Levels**, `Enter`. (With the feature on, they are also in the List of Masters under
   Create and Alter, with **Price List (Stock Group)**.)
2. In **Name of Price Level** type `Wholesale`, `Enter`, then `Retail`, `Enter`. A new blank row appears each time.
3. Press `Ctrl+A`. "2 price level(s) saved."

Renaming a level here renames it in every price list and party too.

![Price Levels screen with Wholesale and Retail typed in](/tally-doc/shots/inventory-price-levels.webp)

## Step 2: fill the price list

Example: wholesale rates of **Hoodie Sweatshirt** from today — ₹650 below 50 pieces, ₹620 less 2 % from 50 pieces.

1. `Alt+G`, **Price List**, `Enter`.
2. **Stock Group**: "Fin", `Enter` on **Finished Goods** (or **♦ All Items**). The grid lists the group's items.
3. **Price Level**: `Enter` on **Wholesale**. `Alt+C` here opens **Price Levels** if the level is missing.
4. **Applicable From**: today's date is filled; type another date if the rates start later. `Enter`.
5. On **Hoodie Sweatshirt**: **Less Than** `50`, **Rate** `650`, `Enter` through **Disc %**. A second row opens with
   **From** 50.
6. On the second row leave **Less Than** blank (no upper limit), **Rate** `620`, **Disc %** `2`, `Enter`.
7. `Enter` past items you do not price. Press `Ctrl+A`. "Price list saved for 1 item(s)."

| Column    | What to enter                                                    | Example |
| --------- | ---------------------------------------------------------------- | ------- |
| From      | Filled for you: the previous slab's "Less Than".                 | 50      |
| Less Than | The quantity where the next slab starts. Blank on the last slab. | 50      |
| Rate      | The rate per unit in this slab.                                  | 620.00  |
| Disc %    | A discount taken off that rate.                                  | 2       |

> **Good to know:** A new **Applicable From** date starts a new list; the old one still applies to invoices dated
> before it. To revise rates on 1-Jan, enter the list with Applicable From 1-Jan-2027.

## Step 3: give each customer a level

1. `Alt+G`, **Party Price Levels**, `Enter`. Every Sundry Debtor is listed with its **Price Level**.
2. Move to **Bengaluru Kids Wear** with `Down` and press `Enter`. The **List of Price Levels** opens.
3. `Enter` on **Wholesale**. "Price level "Wholesale" for 1 party."
4. To set many parties at once, mark them with `Space`, then press `Enter`. **♦ Not Applicable** removes the level.

## What the invoice does

Make a sales invoice (`V`, `F8`) for **Bengaluru Kids Wear** and pick **Hoodie Sweatshirt**:

| Quantity | Rate filled in | Why                        |
| -------- | -------------- | -------------------------- |
| 20 Pcs   | 650.00         | First slab (below 50).     |
| 60 Pcs   | 607.60         | Second slab: 620 less 2 %. |

A customer with no level gets the item's **Standard selling price** (₹690 for the hoodie). You can still type
over any rate on the invoice.

## If something goes wrong

- **Price levels are not enabled…** note at the top: turn on the `F11` switch.
- **Select the Price Level first.** on `Ctrl+A`: the **Price Level** field of the price list is empty.
- **Create the price levels first (Price Levels).** in Party Price Levels: step 1 is missing.
- **Price level "Retail" is entered twice.**: two rows have the same name.
- The invoice shows the standard rate: the party has no level, the invoice date is before **Applicable From**, or
  the item has no row in that level's list.

## Next steps

- [Sales invoice](/tally/doc/vouchers/sales-invoice) — Where the rate is filled in.
- [Stock item fields](/tally/doc/inventory/stock-item) — The standard selling price used without a level.
- [Order processing](/tally/doc/inventory/order-processing) — Take the order at the agreed rate.
