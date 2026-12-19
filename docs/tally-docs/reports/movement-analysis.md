---
title: Movement Analysis
description: What came in and went out of each item in the period with the effective rate; open an item to see it party by party.
order: 240
keywords: [movement analysis, item movement, supplier wise purchase, customer wise sales, effective rate, basic rate, party wise item, kisse kharida kisko becha]
goto: [Movement Analysis]
screens: [report.movement-analysis]
keys: [F2, Alt+F2, F4, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Ctrl+L, Enter]
---

Movement Analysis shows the **inward** and **outward** movement of every item in the period, and one level down,
the **parties** behind those movements. It is the report for "who sold us Denim at what rate, and who bought the
hoodies".

> **Why:** Before placing a repeat order you want the last rates from each supplier; before a price revision
> you want to know which customer takes most of an item.

## Open it

- Gateway → `D` → `N` (Statements of Inventory) → `M` (Movement Analysis).
- `Alt+G`, type **Movement Analysis**, `Enter`.

## What you see

![Movement Analysis of the sample company: every item with Movement Inward and Movement Outward quantity, effective rate and value](/tally-doc/shots/reports-movement-analysis.webp)

| Column                                          | Meaning                                                                                                          |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Particulars**                                 | Every stock item.                                                                                                |
| **Movement Inward** Quantity, Eff. Rate, Value  | Purchases and other receipts in the period. **Eff. Rate** is value ÷ quantity after discounts and extra charges. |
| **Movement Outward** Quantity, Eff. Rate, Value | Sales and other issues.                                                                                          |

In the sample year Hoodie Sweatshirt came in 3,692 Pcs at an effective ₹331.73 and went out 3,320 Pcs at
₹636.87: the two rates side by side are the margin on the item.

## Steps: see the parties of one item

1. Highlight the item and press `Enter`. The **Item Movement Analysis** opens with two blocks, **Movement
   Inward** and **Movement Outward**, one line per party, with **Quantity**, **Basic Rate** (the rate on the
   voucher line), **Effective Rate** (after discounts and charges) and **Value**, and a Total under each block.
2. `F4` picks another item without going back. `Esc` returns to the list.

## Keys

| Key                | What it does                                                   |
| ------------------ | -------------------------------------------------------------- |
| `Enter`            | Item → party-wise analysis.                                    |
| `F2` / `Alt+F2`    | Change the period.                                             |
| `F4`               | **Stock Item**: one item's analysis directly.                  |
| `Ctrl+F` / `Alt+F` | Filter by name or value.                                       |
| `Ctrl+H`, `Ctrl+J` | Change View to the other inventory reports; Exception Reports. |
| `Ctrl+L`           | "This view has no options to save."                            |

> **Good to know:** Stock journals, physical stock vouchers and godown transfers have no party, so they count in
> the item totals but never appear in the party list.

## If something goes wrong

- **The two totals of an item do not match the Stock Summary's inwards and outwards.** Check the period; the
  Stock Summary shows closing stock as on a date, Movement Analysis shows movement between two dates.
- **Effective rate differs from the invoice rate.** Discounts, freight and other charges on the invoice are
  spread over the items. Compare with **Basic Rate** on the party view.

## Next steps

- [Stock Item reports](/tally/doc/reports/stock-item-reports) — Every voucher of one item in date order.
- [Stock Query](/tally/doc/reports/stock-query) — Last 5 purchases and last 5 sales of an item.
- [Purchase and sales invoices](/tally/doc/vouchers/) — Where the rates in this report come from.
