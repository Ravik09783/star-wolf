---
title: Stock Summary
description: Quantity, rate and value of all stock by group and item, with drill-down, profit, pending orders, valuation and extra columns.
order: 210
keywords: [stock summary, closing stock, stock value, inventory, maal kitna hai, stock group summary, item-wise, valuation, FIFO, average cost, gross profit on stock, Alt+C column, F7 F8 F9]
goto: [Stock Summary]
screens: [report.stock-summary, report.pick-stock-group]
keys: [F2, Alt+F2, F4, F5, F6, F7, F8, F9, Alt+F1, Alt+F5, Shift+Enter, Ctrl+B, Ctrl+H, Ctrl+J, Ctrl+L, Ctrl+F, Alt+F, F12, Alt+C, Alt+A, Alt+D, Alt+N, Space, Ctrl+R, Ctrl+U, Alt+U, Enter]
---

The Stock Summary shows what stock you hold: by **stock group** (Fabric, Trims, Finished Goods), then by item,
with **Quantity**, **Rate** and **Value**. Its Grand Total is the **Closing Stock** on the Balance Sheet and the
P&L.

> **Why:** Stock is usually the biggest number on a garment maker's Balance Sheet. This report is where you
> see what it is made of and whether it is worth what the books say.

## Open it

- Gateway → `S` (Stock Summary). Needs **Maintain Inventory** on in `F11`.
- `Alt+G`, type **Stock Summary**, `Enter`.
- Inventory Books → **Group Summary** asks for a stock group first and opens the same report for that group
  (title **Stock Group Summary**).

## What you see

![Stock Summary of the sample company: the stock groups Fabric, Finished Goods and Trims with Closing Balance Quantity, Rate and Value and the Grand Total](/tally-doc/shots/reports-stock-summary.webp)

| Column                       | Meaning                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Particulars**              | Stock groups; opened, their sub-groups and items.                                                                                                                          |
| **Closing Balance Quantity** | Units in hand at the end of the period. A group shows a total only when its items share a unit ("4,898 Pcs" for Finished Goods; blank for Fabric, which mixes Mtr and Kg). |
| **Rate**                     | Value ÷ quantity for an item (its average cost by default).                                                                                                                |
| **Value**                    | What the stock is worth at the chosen valuation.                                                                                                                           |
| **Grand Total**              | ₹47,15,628.07 in the sample on 31-Mar-27; it moves with the date.                                                                                                          |

`F12` can add **Opening Balance**, **Inwards** and **Outwards** column groups (each Quantity / Rate / Value), the
way TallyPrime shows them.

## Drill down

1. Highlight **Fabric** and press `Enter`: the **Stock Group Summary** lists its items (Cotton Poplin Fabric
   3,700 Mtr at ₹86 …).
2. Press `Enter` on an item: its **Stock Item Monthly Summary** (inwards, outwards and closing per month).
3. Press `Enter` on a month: the **Stock Item Vouchers** of that month; `Enter` again opens the voucher.
4. `Esc` returns one level each time. `Shift+Enter` opens or closes a group in place.

## Keys

| Key                                  | What it does                                                                                                                                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `F2` / `Alt+F2`                      | Change the period. The closing figures are as on the To date.                                                                                                                                    |
| `F4`                                 | **Stock Group**: show only one group (♦ Primary for all).                                                                                                                                        |
| `F5`                                 | **Stock Item-wise**: every item in one alphabetical list without groups. Again for group-wise.                                                                                                   |
| `F6`                                 | **Monthly**: the month-wise summary of the highlighted group or item.                                                                                                                            |
| `F7`                                 | **Show Profit**: adds **Consumption**, **Gross Profit** and **Perc %** columns (sales value of outwards less their cost).                                                                        |
| `F8` (also `Ctrl+B`)                 | **Valuation**: Default, Average Cost, Last Purchase Cost, Standard Cost, Average Price, Last Sale Price, Zero Cost. The heading shows the chosen method.                                         |
| `F9`                                 | **Orders**: adds **Purc. Orders**, **Sales Orders** and **Nett Available** (closing + purchase orders − sales orders).                                                                           |
| `Alt+F1` / `Alt+F5`                  | **Detailed**: every group opened to its items.                                                                                                                                                   |
| `Alt+C`                              | **New Column**: a Change Period box; its closing stock appears as an extra column. See [Compare periods](/tally/doc/reports/compare-periods-columns).                                            |
| `Alt+N`                              | **Auto Column**: Monthly, Quarterly, Half-Yearly or Godowns / Locations columns in one go.                                                                                                       |
| `Alt+A`, `Alt+D`                     | Alter / delete an added column.                                                                                                                                                                  |
| `F12`                                | **Configure**: Show Opening Balance, Inwards, Outwards, Closing Balance; Show detailed; Show stock items only; Show gross profit on outwards; Show pending orders; Hide items with zero balance. |
| `Ctrl+H`                             | **Change View**: Godown Summary, Stock Category Summary, Movement Analysis, Reorder Status, Negative Stock, Sales / Purchase Order Outstandings.                                                 |
| `Ctrl+J`                             | **Exception Reports**: Negative Stock, Reorder Status.                                                                                                                                           |
| `Ctrl+F` / `Alt+F`                   | Filter: Name contains, Closing value greater than / less than.                                                                                                                                   |
| `Ctrl+L`                             | **Save View**: keep these options for next time.                                                                                                                                                 |
| `Space`, `Ctrl+R`, `Ctrl+U`, `Alt+U` | Select, hide, restore lines.                                                                                                                                                                     |

![Stock Summary with F7 Show Profit: Consumption, Gross Profit and Perc % columns beside the closing balance](/tally-doc/shots/reports-stock-summary-profit.webp)

## About valuation

The value of stock depends on which cost you use. **Default** (and **Average Cost**) values each item at the
average of what you paid. **Last Purchase Cost** uses the latest bill rate, **Standard Cost** the rate typed in
the item master, **Average Price** and **Last Sale Price** value stock at selling rates (useful for a quick
margin view, not for the Balance Sheet), **Zero Cost** shows quantities only.

> **Good to know:** The Balance Sheet and the P&L always use the Default valuation, whatever you choose here.

## If something goes wrong

- **A group shows no quantity.** Its items use different units; open the group to see each item.
- **An item shows (-) quantity.** More went out than came in: see [Negative Stock](/tally/doc/reports/negative-stock).
- **Value looks too high or low.** Check the valuation (`F8`) and the rates on recent purchases; one purchase
  entered with a wrong rate moves the average.
- **The Grand Total differs from the Balance Sheet's Closing Stock.** The Balance Sheet is as on its date and at
  default valuation; make the period and valuation the same.

## Next steps

- [Stock Item reports](/tally/doc/reports/stock-item-reports) — One item month by month and voucher by voucher.
- [Godown and category summaries](/tally/doc/reports/godown-category-summary) — The same stock by place and by category.
- [Compare periods with columns](/tally/doc/reports/compare-periods-columns) — Put two periods or all godowns side by side.
- [Stock items, groups and units](/tally/doc/inventory/) — Set up the masters the Stock Summary is built from.
