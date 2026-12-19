---
title: 'Example: stock setup for a garment unit'
description: The order in which a garment maker sets up units, godowns, stock groups, items and BoMs, using the sample company's real names.
order: 5
keywords: [garment, setup, example, fabric, trims, finished goods, kurti, shirt, first time, shuruaat, stock setup, manufacturer]
---

This page walks through the inventory setup of the sample company, **Sample Garments Pvt. Ltd.**, a shirt and
kurti maker in Bhiwandi. Load it (see [The sample company](/tally/doc/getting-started/sample-company)) and follow
along: every name below exists there, except the job worker's godown and the Bills of Materials, which you add.

> **Why:** Masters depend on each other. A stock item needs its group and unit first; a Bill of Materials needs
> its components. Set them up in this order and you never have to leave a form half-filled.

## 1. Check the switches

Press `F11` on the Gateway. Keep **Maintain Inventory**, **Integrate Accounts with Inventory** and **Enable
multiple Godowns** on. Turn on **Enable Batches** if you track fabric lots, **Enable multiple Price Levels** if
wholesale and retail rates differ, and **Enable Job Order Processing** if outside units stitch for you. See
[Stock & inventory](/tally/doc/inventory).

## 2. Units

| Symbol        | Type     | Used for                        | Decimals |
| ------------- | -------- | ------------------------------- | -------- |
| Pcs           | Simple   | Shirts, kurtis, labels, zippers | 0        |
| Mtr           | Simple   | Woven fabric, elastic           | 2        |
| Kg            | Simple   | Knitted fabric, poly bags       | 3        |
| Box           | Simple   | Cartons                         | 0        |
| Box of 12 Pcs | Compound | Buttons bought by the box       | 0        |

How: [Units of measure](/tally/doc/inventory/units).

## 3. Godowns

**Main Location** is already there. Add **Factory** (fabric store, Plot No. 14, MIDC, Bhiwandi) and **Showroom**
(Linking Road, Bandra). Add one godown per job worker, for example **Raj Stitching Works**, with "Our stock with
third party" = Yes. How: [Godowns](/tally/doc/inventory/godowns).

## 4. Stock groups

| Group          | Should quantities be added      | GST on the group |
| -------------- | ------------------------------- | ---------------- |
| Fabric         | Yes (all in Mtr or Kg)          | 5 %              |
| Trims          | No (boxes, pieces and kg mixed) | —                |
| Finished Goods | Yes (all in Pcs)                | —                |

How: [Stock groups](/tally/doc/inventory/stock-groups).

## 5. Stock items

| Item                 | Under          | Unit          | HSN  | GST                          | Opening                   |
| -------------------- | -------------- | ------------- | ---- | ---------------------------- | ------------------------- |
| Cotton Poplin Fabric | Fabric         | Mtr           | 5208 | 5 %                          | 2,400 Mtr @ ₹86 (Factory) |
| Shirt Buttons 14L    | Trims          | Box of 12 Pcs | 9606 | 18 %                         | 1,200 @ ₹30               |
| Woven Labels         | Trims          | Pcs           | 5807 | 5 %                          | 25,000 @ ₹1.20            |
| Men's Formal Shirt   | Finished Goods | Pcs           | 6205 | 5 % up to ₹2,500, 18 % above | 600 @ ₹226                |
| Women's Kurti        | Finished Goods | Pcs           | 6204 | 5 % up to ₹2,500, 18 % above | 900 @ ₹213                |

Finished goods also carry a standard selling price (used as the invoice rate) and a reorder level of 200 Pcs. How:
[Create a stock item](/tally/doc/inventory/create-stock-item).

## 6. Bills of Materials

For each finished item, list what one piece uses. Men's Formal Shirt: 1.6 Mtr Cotton Poplin Fabric (from the
Factory), 0.75 Box of 12 Pcs buttons, 1 woven label, 0.02 cone of thread. How:
[Bill of Materials](/tally/doc/inventory/bill-of-materials).

## 7. Daily work after setup

| What happens                       | Entry                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| Fabric arrives from Shah Fabrics   | [Purchase](/tally/doc/vouchers/purchase) into the Factory godown             |
| Fabric moves to the cutting floor  | [Stock journal](/tally/doc/vouchers/stock-journal) (transfer)                |
| 50 shirts stitched in-house        | [Manufacturing](/tally/doc/inventory/manufacturing) (stock journal with BoM) |
| Fabric sent to Raj Stitching Works | [Job work](/tally/doc/inventory/job-work): Material Out                      |
| Pune Retail Mart orders 300 pieces | [Order processing](/tally/doc/inventory/order-processing)                    |
| Shirts sold                        | [Sales invoice](/tally/doc/vouchers/sales-invoice)                           |
| Year-end count                     | [Physical stock count](/tally/doc/inventory/physical-stock)                  |

## Next steps

- [Units of measure](/tally/doc/inventory/units) — Start with the units; every item needs one.
- [Create a stock item](/tally/doc/inventory/create-stock-item) — Add fabric, trims and finished goods.
- [Stock Summary](/tally/doc/reports/stock-summary) — Check the opening stock you entered.
