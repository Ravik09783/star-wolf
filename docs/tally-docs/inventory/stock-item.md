---
title: Stock item fields
description: Every field of the stock item form — units, costing, standard rates, MRP, reorder level, batches, GST slabs, opening stock — and when each one appears.
order: 60
keywords: [stock item fields, costing method, fifo, average cost, standard cost, selling price, mrp, reorder level, alternate unit, hsn, taxability, slab-wise gst, opening balance, batch, item ki details]
screens: [stockItem.create, stockItem.alter, stockItem.display]
keys: [F12, F11, Alt+C, Ctrl+A]
---

This page lists every field of **Stock Item Creation / Alteration**, top to bottom, with what to enter and when the
field is shown. For the steps, see [Create a stock item](/tally/doc/inventory/create-stock-item).

> **Good to know:** Fields marked "F12" can be hidden with `F12` in the form. Fields marked "F11" appear only when
> that company feature is on.

## Name

| Field       | What to enter                                                               | Example               |
| ----------- | --------------------------------------------------------------------------- | --------------------- |
| Name        | The item as you want it on invoices and reports. Unique among items.        | Men's Formal Shirt    |
| (alias)     | F12. A second name or a code to find the item by. Not the same as the name. | MFS-01                |
| Part no.    | F12. Your style or design number.                                           | ST-2611               |
| Description | F12. A longer line about the item.                                          | Slim fit, full sleeve |

## Group, category and units

| Field    | What to enter                                                                        | Example        |
| -------- | ------------------------------------------------------------------------------------ | -------------- |
| Under    | The [stock group](/tally/doc/inventory/stock-groups), or **♦ Primary**.              | Finished Goods |
| Category | F12, and only when a [stock category](/tally/doc/inventory/stock-categories) exists. | Summer 2026    |
| Units    | The main [unit](/tally/doc/inventory/units). Stock and rates are kept in it.         | Pcs            |

## Units and alternate units

**Alternate units** (F12, after **Units** is filled) is a second unit for the same item, with its own conversion:
**Where** [1] Box = [12] Pcs. Quantities and stock stay in the main unit; in stock vouchers the **per** column can
switch to the alternate unit, so 24 Pcs at ₹5,400 per Box comes to ₹10,800.
Use it when the ratio belongs to the item (one design packed 12 to a box), and a
[compound unit](/tally/doc/inventory/units) when the ratio is the same for every item.

| Field             | What to enter                          | Example |
| ----------------- | -------------------------------------- | ------- |
| Alternate units   | Another unit, or **♦ Not Applicable**. | Box     |
| Where (alternate) | How many alternate units…              | 1       |
| Where (main)      | …equal this many main units.           | 12      |

## Additional details

| Field                   | What to enter                                                                                                                       | Example    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Costing method          | F12. How closing stock is valued: **Avg. Cost**, **FIFO**, **LIFO Annual**, **Last Purchase Cost** or **Std. Cost**.                | Avg. Cost  |
| Market valuation method | F12. The selling-side value: **Avg. Price**, **Last Sale Price** or **Std. Price**.                                                 | Avg. Price |
| Standard cost           | F12. Your usual buying or making cost. Purchase orders and job work orders suggest it as the rate; **Std. Cost** valuation uses it. | 226.00     |
| Standard selling price  | F12. Your usual selling rate. Sales invoices and sales orders suggest it.                                                           | 480.00     |
| MRP                     | F12. The maximum retail price printed on the tag.                                                                                   | 769.00     |
| Reorder level           | F12. The quantity at which you should buy or make more. See [Reorder levels](/tally/doc/inventory/reorder-levels).                  | 200 Pcs    |

> **Good to know:** **Avg. Cost** suits most garment units: every purchase of fabric at a new rate blends into
> one average. **FIFO** values what is left at the latest purchase rates. The Balance Sheet uses the method you
> choose here.

## Batches (F11)

Shown only when `F11` → **Enable Batches** is on. See [Batches and expiry dates](/tally/doc/inventory/batches).

| Field                     | What to enter                                                    | Example |
| ------------------------- | ---------------------------------------------------------------- | ------- |
| Maintain in batches       | `Yes` to give every inward lot a batch name (dye lot, roll no.). | Yes     |
| Track date of manufacture | `Yes` to record the manufacturing date of each batch.            | No      |
| Use expiry dates          | `Yes` to record an expiry date for each batch.                   | No      |

## GST details

Shown when GST is on in `F11`; otherwise the form says "GST is not enabled for this company (F11: Features)."

| Field                            | What to enter                                                                                                                     | Example      |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| GST Applicable                   | **♦ Applicable** or **♦ Not Applicable**.                                                                                         | ♦ Applicable |
| HSN/SAC                          | The tariff code, up to 10 characters (typed in capitals).                                                                         | 6205         |
| Taxability                       | **Taxable**, **Exempt**, **Nil Rated** or **Non-GST**. The rate fields show only for Taxable.                                     | Taxable      |
| GST rate (%)                     | One rate for all prices. Blank: the stock group's rate is used.                                                                   | 5            |
| Slab-wise rates (value per unit) | `Yes` when the rate depends on the price of one piece. It fills the apparel slabs: up to ₹2,500 5 %, above 18 %.                  | Yes          |
| Value per unit up to             | The price per piece at which the next slab starts.                                                                                | 2,500.00     |
| GST rate up to it / above it (%) | The rate below and above that price.                                                                                              | 5 / 18       |
| Applicable from                  | Alteration only. The date a changed rate starts; earlier vouchers keep the old rate ("Vouchers before … keep the present rate."). | 22-Sep-2025  |
| Type of Supply                   | **Goods** or **Services**.                                                                                                        | Goods        |

After a rate change the form lists the old rates under the fields, for example "Up to 21-Sep-25: 5% up to ₹1,000,
12% above" on the sample's shirts and kurtis.

![Stock Item Alteration of Men's Formal Shirt with slab-wise GST and the earlier rate shown below](/tally-doc/shots/inventory-stock-item-alter.webp)

## Opening balance

The stock you had on the first day of the books (books beginning).

| Field           | What to enter                                                                      | Example       |
| --------------- | ---------------------------------------------------------------------------------- | ------------- |
| Quantity        | The quantity in hand, in the main unit.                                            | 600 Pcs       |
| Rate            | The cost per unit. **Value** = Quantity × Rate.                                    | 226.00        |
| Value           | Or type the value; the rate is then worked out (Value ÷ Quantity).                 | 1,35,600.00   |
| Godown          | With multiple godowns: where the opening stock is. Skipped when Quantity is empty. | Main Location |
| Batch           | F11 Batches: the batch name of the opening stock.                                  | Lot-A1        |
| Mfg Dt / Expiry | For a batch item that tracks them: the dates of the opening batch.                 | 1-Mar-2026    |

> **Good to know:** The opening values of all items together are the opening stock of the company. With
> **Integrate Accounts with Inventory** on, they count in the opening balance totals beside the ledgers.

## Next steps

- [Alter, display or delete a stock item](/tally/doc/inventory/alter-stock-item) — Change these fields later.
- [GST rates](/tally/doc/gst/gst-rates) — Which rate and HSN suit which garment.
- [Stock Summary](/tally/doc/reports/stock-summary) — See how the costing method values your stock.
