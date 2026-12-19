---
title: Negative Stock
description: Items whose book quantity is below zero (more issued than received), usually a missing purchase or a wrong godown.
order: 260
keywords: [negative stock, minus stock, stock below zero, negative quantity, missing purchase, stock mismatch, exception]
goto: [Negative Stock]
screens: [report.negative-stock, report.negative-stock-items]
keys: [F2, Alt+F2, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Ctrl+L, Enter]
---

Stock cannot really be below zero; when the books say it is, an entry is missing or wrong. This report lists
every such item with the negative quantity and its value.

> **Why:** Negative stock makes the closing stock value, the P&L and GST figures wrong. Clear it before month
> end.

## Open it

- Gateway → `D` → `E` (Exception Reports) → `S` (Negative Stock).
- `Alt+G`, type **Negative Stock**, `Enter`. Also `Ctrl+J` on any stock report.

## What you see

| Column                                    | Meaning                                              |
| ----------------------------------------- | ---------------------------------------------------- |
| **Particulars**                           | The item.                                            |
| **Closing Balance** Quantity, Rate, Value | The negative quantity, shown as (-), as on the date. |

A healthy company shows "No stock item has negative stock." (the sample does).

## Steps: fix one item

1. Highlight the item, press `Enter`: its vouchers open with the running closing stock. Read down to the line
   where closing turns (-).
2. Usual causes: a sale or delivery entered before its purchase (fix the dates), a purchase saved without items
   (an accounting invoice instead of an item invoice), stock issued from the wrong godown (the item is positive
   in one godown and negative in another; press `F5` on the vouchers to see one godown), or an opening balance
   never entered.
3. Correct the voucher and `Esc` back; the item leaves the list.

## Keys

`F2` / `Alt+F2` period, `Ctrl+F` filter, `Ctrl+H` Change View, `Ctrl+J` Exception Reports, `Ctrl+L` Save View,
`Enter` the item's vouchers.

> **Good to know:** The app lets you save a sale that takes an item below zero; it does not block it. Check this
> report before you finalise the month's GST returns.

## If something goes wrong

- **The item is positive overall but negative in one godown.** See the godown view of
  [Stock Item Vouchers](/tally/doc/reports/stock-item-reports) (`F5`) or the
  [Godown Summary](/tally/doc/reports/godown-category-summary).
- **It keeps coming back.** A recurring sale is entered before the daily purchase. Change the entry order, or
  enter a Physical Stock voucher to set the true count.

## Next steps

- [Exception reports](/tally/doc/reports/exception-reports) — The other lists of things to check before closing.
- [Stock Summary](/tally/doc/reports/stock-summary) — Where the corrected quantity should now appear.
- [Stock Query](/tally/doc/reports/stock-query) — Godown-wise stock and last movements of the item.
