---
title: Stock Item reports
description: One item month by month (inwards, outwards, closing) and every voucher that moved it, with rate and running closing stock, for all godowns or one.
order: 220
keywords: [stock item monthly summary, stock item vouchers, item movement, item register, inward outward, item ka hisab, godown wise item, stock item analysis]
goto: [Stock Item, Stock Item Vouchers]
screens: [report.stock-item, report.stock-vouchers, report.pick-stock-item]
keys: [F2, Alt+F2, F4, F5, F8, +, -, Ctrl+B, Ctrl+H, Ctrl+J, Ctrl+L, Enter]
---

Two reports about **one stock item**. **Stock Item Monthly Summary** shows, month by month, what came in, what
went out and what was left. **Stock Item Vouchers** lists every voucher that touched the item, with the running
closing stock after each one.

> **Why:** When the physical count of Denim Fabric does not match the books, these two reports show every
> movement that made up the book figure.

## Open them

- Gateway → `D` → `I` (Inventory Books) → `S` (Stock Item), then pick the item: the vouchers list opens.
  Analysis & Verification → **Stock Item Analysis** opens the monthly summary.
- `Alt+G`, type **Stock Item**, `Enter`, pick the item from the **List of Stock Items** (type a few letters):
  the **Stock Item Monthly Summary**.
- `Alt+G`, type **Stock Item Vouchers**, `Enter`, pick the item: the voucher list.
- From the [Stock Summary](/tally/doc/reports/stock-summary): `Enter` on an item, then `Enter` on a month.

## Stock Item Monthly Summary

![Stock Item Monthly Summary of Corrugated Cartons: Opening Balance, one line per month with Inwards, Outwards and Closing Balance quantity and value, and a Grand Total](/tally-doc/shots/reports-stock-item-monthly.webp)

| Column                        | Meaning                                                                |
| ----------------------------- | ---------------------------------------------------------------------- |
| **Opening Balance**           | Quantity and value on the first day of the period.                     |
| **Inwards** Quantity / Value  | Purchases, receipt notes, stock transfers in, production in the month. |
| **Outwards** Quantity / Value | Sales, delivery notes, transfers out, consumption.                     |
| **Closing Balance**           | Running balance at the month end.                                      |
| **Grand Total**               | Total inwards and outwards of the period and the final closing.        |

In the sample, Corrugated Cartons open at 800 Box (₹22,400), 3,000 Box come in during the year, 44 Box go out
on a physical count, closing 3,756 Box worth ₹1,05,278.70. A small chart of the months sits under the table.

## Stock Item Vouchers

| Column                                           | Meaning                                                                                                    |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Date**, **Vch Type**, **Vch No.**              | Which voucher.                                                                                             |
| **Particulars**                                  | The party, or the item itself on a Physical Stock / Stock Journal line; the first line is Opening Balance. |
| **Inwards** / **Outwards** Quantity, Rate, Value | What moved and at what rate.                                                                               |
| **Closing** Quantity, Rate, Value                | The stock after that voucher.                                                                              |
| **Totals as per 'Default' valuation**            | Period totals at the chosen valuation method.                                                              |

## Keys (both reports)

| Key                  | What it does                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `Enter`              | Monthly: the month's vouchers. Vouchers: open the voucher for alteration.                       |
| `F2` / `Alt+F2`      | Change the period.                                                                              |
| `F4`                 | **Stock Item**: pick another item.                                                              |
| `+` / `-`            | Next / previous item in alphabetical order.                                                     |
| `F5`                 | **Godown**: ♦ All Godowns, or one godown's movements only.                                      |
| `F8` (also `Ctrl+B`) | **Valuation** method (see [Stock Summary](/tally/doc/reports/stock-summary)).                   |
| `Ctrl+H`, `Ctrl+J`   | Change View to the other inventory reports; Exception Reports (Negative Stock, Reorder Status). |
| `Ctrl+L`             | Shows "This view has no options to save." (nothing to remember here).                           |

> **Good to know:** `+` and `-` walk through the items in alphabetical order, so you can check every item in a
> group without going back to the list.

## If something goes wrong

- **Closing does not match the shelf.** Enter a **Physical Stock** voucher with the counted quantity; the
  difference posts automatically. Then find the cause in the voucher list (a sale without a delivery, a
  transfer to the wrong godown).
- **Rate on an inward line is zero.** The purchase was entered without a rate. Open it and fill the rate; the
  average and the stock value correct themselves.

## Next steps

- [Stock Summary](/tally/doc/reports/stock-summary) — All items by group, with value and valuation choices.
- [Movement Analysis](/tally/doc/reports/movement-analysis) — The same movements party by party.
- [Stock Query](/tally/doc/reports/stock-query) — One item's details, godown stock and last purchases on one screen.
