---
title: Batch Summary
description: Stock of each item batch by batch (lot by lot) with inwards, outwards, closing and expiry date; needs Enable Batches in F11.
order: 290
keywords: [batch summary, batch wise stock, lot wise, lot number, expiry date, dye lot, fabric lot, batches, enable batches]
goto: [Batch Summary]
screens: [report.batch-summary, report.pick-stock-item]
keys: [F2, Alt+F2, F4, F12, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Ctrl+L, Enter]
---

A **batch** (or lot) is a named portion of an item's stock: fabric from one dye lot, a shipment with its own
expiry date. When batches are on, every inward and outward line asks for the batch, and this report shows the
stock of each batch separately.

> **Why:** Two rolls of the same fabric from different dye lots are not interchangeable to a tailor. Batches
> keep them apart in the books too.

## Before you start

1. Press `F11` and set **Enable Batches** to Yes.
2. In the stock item (Alter → Stock Item) set **Maintain in batches** to Yes; optionally **Track date of
   manufacturing** and **Use expiry dates**.
3. From then on, purchases and sales of the item ask for a batch name (type a new one to create it).

| Field               | What to enter                                                 | Example    |
| ------------------- | ------------------------------------------------------------- | ---------- |
| **Batch / Lot No.** | The lot name printed on the supplier's bale or your own code. | DL-2026-07 |
| **Mfg date**        | When the lot was made (optional).                             | 1-Jul-2026 |
| **Expiry date**     | When it must not be used (optional).                          | 1-Jul-2028 |

## Open it

- Gateway → `D` → `I` (Inventory Books) → `B` (Batch). The menu line is shown only while batches are on.
- `Alt+G`, type **Batch Summary**, `Enter`. This works even when batches are off.

The report opens for **all items that keep batches**: each item in bold with its batches under it. `Enter` on an
item (or `F4` and pick one) shows only that item: the title becomes **Batch Summary (Stock Item)**.

## What you see

![Batch Summary of the sample company, where batches are off: the notice at the top, the Inwards, Outwards, Closing Balance and Expiry columns, and "No batch-wise stock."](/tally-doc/shots/reports-batch-summary.webp)

The sample company does not keep batches, so the picture shows the empty report. With batches on, each line is
filled like this:

| Column                          | Meaning                                                                                   |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| **Particulars**                 | The item in bold, then each batch of it; "Primary Batch" for lines saved without a batch. |
| **Inwards** Qty / Value         | Received into that batch in the period.                                                   |
| **Outwards** Qty / Value        | Issued from it.                                                                           |
| **Closing Balance** Qty / Value | What is left of the batch.                                                                |
| **Expiry**                      | The expiry date given on the inward line, if any.                                         |

When batches are off, the report still opens with the notice "Batches are not enabled (F11: Enable Batches).
Batches already entered are shown." so old batch data stays visible.

## Keys

| Key                | What it does                                                               |
| ------------------ | -------------------------------------------------------------------------- |
| `F4`               | **Stock Item**: another item.                                              |
| `F12`              | **Show batches with zero balance** (fully used lots are hidden otherwise). |
| `Enter`            | On an item: only that item. On a batch: the batch's vouchers.              |
| `F2` / `Alt+F2`    | Change the period.                                                         |
| `Ctrl+F` / `Alt+F` | Filter by batch name or value.                                             |
| `Ctrl+H`, `Ctrl+J` | Change View; Exception Reports.                                            |
| `Ctrl+L`           | Save View.                                                                 |

> **Good to know:** The sample company has batches off, so its Batch Summary shows only Primary Batch lines.
> Turn the feature on in a copy of the company to try it.

## If something goes wrong

- **Everything is under Primary Batch.** Lines were saved before the item was set to maintain batches. Alter the
  vouchers and give each line a batch, or start batches from a cut-off date and leave old stock in Primary.
- **A batch shows negative closing.** A sale was booked from a batch that had no stock. Alter the sale and pick
  the right batch.

## Next steps

- [Stock Item reports](/tally/doc/reports/stock-item-reports) — The item as a whole, all batches together.
- [Stock Ageing Analysis](/tally/doc/reports/stock-ageing) — How old each lot of stock is.
- [Stock item master](/tally/doc/inventory/) — Turn on batches and expiry dates for an item.
