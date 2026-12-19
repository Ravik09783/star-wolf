---
title: Create a stock item
description: Add a product, raw material or trim with its group, unit, GST details and opening stock, in the order the form asks for them.
order: 50
keywords: [stock item, create item, new product, item banao, kurti, shirt, fabric, opening stock, hsn, gst rate, alternate unit, F12, item master]
goto: [Create Stock Item]
screens: [stockItem.create]
keys: [Enter, Ctrl+A, Esc, Alt+C, F12, Y]
---

A **stock item** is one thing you buy, make or sell: **Cotton Poplin Fabric**, **Shirt Buttons 14L**,
**Women's Kurti**. Purchases, sales, production and every stock report work item by item.

> **Why:** An invoice line needs an item to pick. The item brings its unit, its GST rate and HSN code, and its
> usual selling price, so you type them once here instead of on every bill.

## Before you start

Create the [stock group](/tally/doc/inventory/stock-groups) and the [unit](/tally/doc/inventory/units) first, or
press `Alt+C` in those fields to make them on the way.

## Steps

Example: a new design, **Ladies Cotton Kurti**, sold loose in Pcs and to shops by the box of 12.

1. `Alt+G`, type **Create Stock Item**, `Enter` (or Gateway → `C` → `I`). **Stock Item Creation** opens.
2. **Name**: `Ladies Cotton Kurti`, `Enter`.
3. **(alias)**, **Part no.**, **Description**: a design code, a style number, a line for the invoice. `Enter` to
   skip each.
4. **Under**: type "Fin", `Enter` on **Finished Goods**.
5. **Units**: type "Pcs", `Enter`. The **Alternate units** field appears.
6. **Alternate units**: `Box`, `Enter`. A **Where** line appears: [1] Box = [ ] Pcs. `Enter` keeps 1 Box; type
   `12` for Pcs and press `Enter`. Leave **♦ Not Applicable** if the item has one unit only.
7. **Costing method** (**Avg. Cost**) and **Market valuation method** (**Avg. Price**): `Enter` to keep them.
8. **Standard cost** `250`, **Standard selling price** `499`, **MRP** `799`, **Reorder level** `100`, each
   followed by `Enter`.
9. **GST Applicable**: `Enter` on **♦ Applicable**. **HSN/SAC**: `6204`, `Enter`. **Taxability**: `Enter` on
   **Taxable**.
10. **GST rate (%)**: leave blank and press `Enter`. **Slab-wise rates (value per unit)**: `Y`. The apparel slabs
    fill in: up to ₹2,500.00 a piece 5 %, above it 18 %. `Enter` through them.
11. **Type of Supply**: `Enter` on **Goods**.
12. **Opening Balance**: **Quantity** `240`, **Rate** `250`. **Value** shows 60,000.00. **Godown**: `Enter` on
    **Main Location** (or pick another).
13. Press `Ctrl+A`. "Stock Item "Ladies Cotton Kurti" created." The form clears for the next item.

![Stock Item Creation for Ladies Cotton Kurti: Units Pcs, alternate unit Box (1 Box = 12 Pcs), Costing Methods list open](/tally-doc/shots/inventory-stock-item-create.webp)

Every field is explained, with when it appears, in [Stock item fields](/tally/doc/inventory/stock-item).

## Choose which fields to show (F12)

Press `F12` in the form. The **Configuration** box lists the optional fields, all Yes at first:

| Option                                    | Shows                                   |
| ----------------------------------------- | --------------------------------------- |
| Provide aliases for Name                  | (alias)                                 |
| Provide Part No. for Stock Items          | Part no.                                |
| Provide Descriptions for Stock Items      | Description                             |
| Use Stock Category for Stock Items        | Category (when a category exists)       |
| Use Alternate Units                       | Alternate units and Where               |
| Provide Standard Buying and Selling Rates | Standard cost, Standard selling price   |
| Use Costing and Market Valuation Methods  | Costing method, Market valuation method |
| Provide MRP and Reorder Level             | MRP, Reorder level                      |

Set the ones you never use to `N` and press `Ctrl+A`. The choice is remembered in this browser.

![F12 Configuration box of the stock item form](/tally-doc/shots/inventory-stock-item-config.webp)

> **Good to know:** Turning an option off hides the field; the values already saved in items stay.

## Fast ways to create items

- From a voucher: in **Name of Item** type a new name and press `Alt+C`. **Stock Item Creation (Secondary)** opens
  over the invoice; `Ctrl+A` puts the new item on the line.
- From Excel or TallyPrime: see [Bring masters from Tally or Excel](/tally/doc/masters/import-masters).

## If something goes wrong

- **Stock Item "Ladies Cotton Kurti" already exists (Duplicate Entry)**: a stock item already has that name or
  alias.
- **Enter the conversion between the alternate unit and the main unit**: both numbers in **Where** must be more
  than zero.
- **GST is not enabled for this company (F11: Features).** shows instead of the GST fields: turn on GST in `F11`.
- **Blank rate: taken from the stock group.** Not an error: with no rate here, the group's rate is used.
- The opening **Godown** is skipped: there is no opening quantity, so there is nothing to place.

## Next steps

- [Stock item fields](/tally/doc/inventory/stock-item) — What each field does and when it appears.
- [Bill of Materials](/tally/doc/inventory/bill-of-materials) — List the fabric and trims for one kurti.
- [Sales invoice](/tally/doc/vouchers/sales-invoice) — Sell the item; its rate and GST come from here.
