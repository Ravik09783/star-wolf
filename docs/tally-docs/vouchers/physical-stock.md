---
title: Physical stock (Ctrl+F7)
description: After counting the godown, record the actual quantity of each item; the books take that figure from this date.
order: 130
keywords: [physical stock, Ctrl+F7, stock count, stock take, stock verification, audit, actual stock, ginti]
goto: [Physical Stock Voucher]
screens: [voucher.entry]
keys: [Ctrl+F7, Enter, Ctrl+A]
---

A **physical stock** voucher records what you actually counted in the godown. From its date, the books treat that
quantity as the true stock for the item, whatever the earlier entries said.

> **Good to know:** You type the quantity **in hand**, not the difference. If the books say 1,320 pieces and you
> counted 1,300, enter 1,300.

## Steps

Example: the year-end count finds 1,300 Hoodie Sweatshirts in Main Location.

1. From the Gateway press `V`, then `Ctrl+F7` (Physical Stock). Or `Alt+G`, "Physical Stock Voucher", `Enter`.
2. `F2` and set the date of the count if it is not today.
3. **Name of Item**: "Hoodie", `Enter`. **Godown**: Main Location, `Enter`.
4. **Quantity**: `1300`, `Enter`. **Rate**: the cost is suggested; `Enter` through **Amount**.
5. Repeat for every item counted. `Enter` on the blank line, type a **Narration** ("Year-end count"), `Enter`, `Y`.
   "Physical Stock No. 6 saved."

![Physical Stock voucher screen](/tally-doc/shots/vouchers-physical-stock.webp)

| Field        | What to enter                                            | Example           |
| ------------ | -------------------------------------------------------- | ----------------- |
| Name of Item | The item you counted.                                    | Hoodie Sweatshirt |
| Godown       | The location counted; one line per godown.               | Main Location     |
| Quantity     | The quantity actually found, in the item's unit.         | 1,300             |
| Rate         | The value per unit for the stock; the cost is suggested. | 450.00            |

## What it changes

- The Stock Summary shows the counted quantity from the voucher date onward.
- No ledger changes: the difference between book stock and counted stock shows up as a change in the closing stock
  value, and so in profit.
- Items you do not list keep their book quantity.

## If something goes wrong

- The quantity went the wrong way: you typed the shortfall instead of the quantity in hand. Open the voucher from the
  Day Book and correct it.
- The voucher type is missing from `F10`: press `Ctrl+I` there and activate **Physical Stock**.
- Several godowns: enter one line per godown for the same item; the godown list shows the book stock in each.

## Next steps

- [Stock journal](/tally/doc/vouchers/stock-journal) — Move stock between godowns instead of overwriting it.
- [Stock Summary](/tally/doc/reports/stock-summary) — Compare book stock and counted stock.
- [Godown-wise reports](/tally/doc/reports/godown-category-summary) — Stock per location.
