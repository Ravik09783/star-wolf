---
title: Godowns
description: Set up the places where stock is kept — factory, showroom, a job worker — and see stock place by place.
order: 40
keywords: [godown, location, warehouse, store, factory, showroom, branch, job worker godown, third party, main location, multiple godowns, godaam]
goto: [Create Godown, Alter Godown, Display Godown, List of Godowns]
screens: [godown.create, godown.alter, godown.display, godown.list]
keys: [Ctrl+A, Esc, Enter, Alt+C, Alt+D, F11]
---

A **godown** is any place that holds your stock: a warehouse, the factory store, a shop, even a job worker's
premises. Every stock entry says which godown the goods came out of or went into, so each place has its own stock.

The sample company has three: **Main Location** (comes with every company), **Factory** (the fabric store in
Bhiwandi) and **Showroom** (the shop in Bandra).

> **Why:** "We have 600 shirts" is not enough when 450 are in the showroom and 150 at the factory. Godowns tell you
> where to send the delivery boy.

## Before you start

`F11` → **Enable multiple Godowns** must be Yes (it is, in a new company). With it on, vouchers show a **Godown**
column and the stock item form shows a **Godown** for the opening stock.

## Steps

Example: a godown for the job worker **Raj Stitching Works**, who keeps your fabric while stitching it.

1. `Alt+G`, type **Create Godown**, `Enter` (or Gateway → `C` → `O`).
2. **Name**: `Raj Stitching Works`, `Enter`. **(alias)**: `Enter`.
3. **Under**: `Enter` on **♦ Primary**, or pick a parent godown (for example racks under **Factory**).
4. **Address**: `Dharavi, Mumbai`, `Enter`. Up to 5 lines; `Enter` on an empty line moves on.
5. **Our stock with third party**: `Y`. The goods there are still yours.
6. Press `Ctrl+A`. "Godown "Raj Stitching Works" created."

![Godown Creation for Raj Stitching Works with Our stock with third party set to Yes](/tally-doc/shots/inventory-godown-create.webp)

## Fields

| Field                      | What to enter                                                                                                                                                                                                                                                               | Example                     |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Name                       | The place. Unique among godowns.                                                                                                                                                                                                                                            | Factory                     |
| (alias)                    | A short code.                                                                                                                                                                                                                                                               | FAC                         |
| Under                      | **♦ Primary**, or a parent godown (racks or floors under one building).                                                                                                                                                                                                     | ♦ Primary                   |
| Address                    | Up to 5 lines.                                                                                                                                                                                                                                                              | Plot No. 14, MIDC, Bhiwandi |
| Our stock with third party | `Yes` for a job worker, a processor or a consignee holding your goods. Still counted in your closing stock.                                                                                                                                                                 | Yes                         |
| Third party stock with us  | Shown only when `F11` → **Enable Job Order Processing** is on, and skipped when the field above is Yes. `Yes` when you are the job worker and this godown holds a principal's material. That stock is **not** yours: it is left out of your stock totals and closing stock. | No                          |

> **Good to know:** Name the job worker's godown exactly like the job worker's ledger. Job work vouchers then fill
> the godown by themselves when you pick the party. See [Job work](/tally/doc/inventory/job-work).

## A multi-godown example

| Godown              | What it holds                    | How stock gets there                                                           |
| ------------------- | -------------------------------- | ------------------------------------------------------------------------------ |
| Factory             | Fabric                           | Purchase with Godown = Factory                                                 |
| Main Location       | Trims, finished goods            | Purchase, production                                                           |
| Showroom            | Finished goods for walk-in sales | [Stock journal](/tally/doc/vouchers/stock-journal) transfer from Main Location |
| Raj Stitching Works | Fabric and trims being stitched  | Job work **Material Out**                                                      |

To see the stock of one place, open [Godown Summary](/tally/doc/reports/godown-category-summary).

## Alter, display, list or delete

- **List of Godowns** shows each godown with **Under** and **Address**. `Alt+C` creates, `Enter` alters,
  `Alt+D` deletes.
- **Main Location** is reserved: its name cannot be changed and it cannot be deleted. You can change its address.

![List of Godowns: Factory, Main Location and Showroom with their addresses](/tally-doc/shots/inventory-godown-list.webp)

## If something goes wrong

- **Cannot delete: "Main Location" is a reserved Godown.** Keep it; it is the default for every entry.
- **Cannot delete: opening stock of "Cotton Poplin Fabric" is in this Godown.** Change the item's opening godown.
- **Cannot delete: this Godown is used in vouchers.** / **other Godowns are under this Godown.** It stays.
- **No Godown column in vouchers.** Turn on `F11` → **Enable multiple Godowns**.
- **Third party stock with us** is missing: turn on **Enable Job Order Processing**, or set **Our stock with third
  party** to No.

## Next steps

- [Create a stock item](/tally/doc/inventory/create-stock-item) — Put opening stock in the right godown.
- [Stock journal](/tally/doc/vouchers/stock-journal) — Move goods between godowns.
- [Job work](/tally/doc/inventory/job-work) — Send material to a job worker's godown.
