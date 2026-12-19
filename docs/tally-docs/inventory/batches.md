---
title: Batches and expiry dates
description: Keep stock lot by lot — fabric dye lots, roll numbers, elastic with a shelf life — with manufacturing and expiry dates, and pick the lot in every voucher.
order: 80
keywords: [batch, lot, dye lot, shade, roll number, expiry, expiry date, mfg date, manufacturing date, batch wise, lot number, F11 batches]
screens: [stockItem.alter]
keys: [F11, Enter, Up, Down, Ctrl+A]
---

A **batch** is one lot of an item that you want to keep apart from other lots. In a garment unit the classic case
is fabric: two lots of **Cotton Poplin Fabric** dyed on different days never match exactly in shade, so you cut a
shirt from one lot only. With batches, the books know how many metres of **Lot-B7** are left.

> **Why:** Without batches you only know "1,800 Mtr of poplin". With them you know "1,200 Mtr of Lot-A1 and 600 Mtr
> of Lot-B7", and you can see which lot went into which order.

## Steps: switch batches on

1. On the Gateway press `F11`. In the **Inventory** block set **Enable Batches** to `Y`. Press `Ctrl+A`.
   "Company features saved."
2. Open the item: `Alt+G`, **Alter Stock Item**, "Cotton Poplin", `Enter`.
3. **Maintain in batches**: `Y`. Two more questions appear:
   - **Track date of manufacture**: `Y` if each lot has a manufacturing date worth keeping.
   - **Use expiry dates**: `Y` for goods that go bad, like **Elastic Tape**, which loses its stretch.
4. In **Opening Balance**, the **Batch** column takes the name of the lot you already hold, for example
   `Lot-A1`. With dates switched on, **Opening batch** **Mfg Dt** and **Expiry** fields appear below it.
5. Press `Ctrl+A`.

![F11 Company Features with Enable Batches set to Yes](/tally-doc/shots/inventory-f11-batches.webp)

## Steps: batches in a voucher

Example: 500 Mtr of a new lot of poplin arrives from Shah Fabrics.

1. Make the purchase as usual (`V`, `F9`). In **Name of Item** pick **Cotton Poplin Fabric**.
2. A **Batch** field opens right after the item, with the **List of Active Batches** and the stock of each.
3. On an inward line (purchase, receipt note, the production side of a stock journal) type a new name, `Lot-B7`,
   and press `Enter`. For an item with dates, **Mfg date** and **Expiry date** follow; type them (`1-12-26`) and
   press `Enter`.
4. Fill **Godown**, **Quantity** and **Rate** as usual and save.

On an outward line (sale, delivery note, consumption) pick an existing batch with `Up` / `Down` and `Enter`. The
list shows how much of each batch is in stock on the voucher date.

| Field       | What to enter                                                | Example     |
| ----------- | ------------------------------------------------------------ | ----------- |
| Batch       | Inward: a new or existing lot name. Outward: a lot in stock. | Lot-B7      |
| Mfg date    | Only for items that track it, only on a new inward batch.    | 1-Dec-2026  |
| Expiry date | Only for items that use expiry dates.                        | 30-Nov-2027 |

The Batch field in vouchers is also explained in
[Allocations in vouchers](/tally/doc/vouchers/allocations#batch-field).

## See stock by batch

**Batch Summary** (`Alt+G`) lists items, then batches with their inward, outward and closing quantities and expiry.
See [Batch Summary](/tally/doc/reports/batch-summary).

## If something goes wrong

- **No Maintain in batches field in the item.** `F11` → **Enable Batches** is off.
- **An outward batch "has no stock".** You typed a lot name that never came in, or it is used up. Pick from the
  list.
- **Batches are not enabled (F11: Enable Batches). Batches already entered are shown.** You switched the feature
  off after using it; the old batches stay in the reports.

## Next steps

- [Batch Summary](/tally/doc/reports/batch-summary) — Stock of each lot, with expiry.
- [Purchase](/tally/doc/vouchers/purchase) — Where new lots come in.
- [Stock item fields](/tally/doc/inventory/stock-item) — The batch fields among the others.
