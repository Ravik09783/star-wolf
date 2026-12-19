---
title: Physical stock count
description: Count what is really in each godown, record it with a Physical Stock voucher, and find out why the books and the shelf disagreed.
order: 150
keywords: [physical stock, stock taking, stock count, stock verification, ginti, audit, shortage, excess, difference, year end count, godown count, Ctrl+F7]
screens: [voucher.entry]
keys: [Ctrl+F7, F2, Enter, Ctrl+A]
---

Books say what _should_ be in the godown. A **physical stock count** says what _is_ there. Pieces get lost, a roll
was measured wrong, a sale was never entered. Counting at least once a year (and before the audit) keeps the Stock
Summary honest.

> **Why:** Your closing stock is part of profit. If the books say 1,320 hoodies and only 1,300 are on the shelf,
> the profit is overstated by the cost of 20 hoodies until you record the count.

## A count, start to finish

1. **Print what the books say.** Open [Godown Summary](/tally/doc/reports/godown-category-summary) for the godown you
   will count (for example **Showroom**) as on the count date, and print it (`Alt+P`) or export it (`Ctrl+E`). Your
   team writes the counted quantity beside each line.
2. **Stop movement while you count.** Enter every sale, delivery and transfer up to the count first, so the books
   and the shelf describe the same moment.
3. **Count by godown.** Fabric in the **Factory** in metres (measure the rolls), trims at **Main Location** by
   piece or box, finished goods in the **Showroom** by piece.
4. **Record the count** with one [Physical Stock voucher](/tally/doc/vouchers/physical-stock): `V`, then `Ctrl+F7`.
   `F2` sets the date of the count. One line per item and godown, with the quantity **in hand** (not the
   difference). Save with `Ctrl+A`.
5. **Look at the differences.** **Physical Stock Register** lists the counts; the Stock Summary now shows the
   counted quantities from the count date.

> **Good to know:** Items you do not put in the voucher keep their book quantity. You can count one godown this
> week and another next week, each with its own voucher and date.

## Why did the count differ?

| Difference                  | Usual reason in a garment unit                              | What to do                                                                                                                |
| --------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Fewer shirts than the books | A sale or delivery not entered; pieces sent for alteration. | Find the missing entry in [Stock item reports](/tally/doc/reports/stock-item-reports) and enter it before the count date. |
| Less fabric than the books  | Cutting used more than the BoM; roll lengths short.         | Raise the consumption in production entries; see [Manufacturing](/tally/doc/inventory/manufacturing).                     |
| More stock than the books   | A purchase or production entry missing.                     | Enter it, dated correctly.                                                                                                |
| Stock in the wrong godown   | A transfer not entered.                                     | Make a [Stock journal](/tally/doc/vouchers/stock-journal) transfer, not a count.                                          |
| Stock below zero            | Something went out before it came in.                       | Check [Negative Stock](/tally/doc/reports/negative-stock).                                                                |

Fix the real cause when you can; record the count for what you cannot explain.

## If something goes wrong

- **Physical Stock is not in the voucher keys**: press `F10` and `Ctrl+I` to show inactive types, then activate it.
  See [Other vouchers (F10)](/tally/doc/vouchers/other-vouchers).
- **You typed the shortage (20) instead of what is in hand (1,300)**: alter the voucher and type the quantity in hand.
- **Batch items**: count by batch too, one line per lot, when [batches](/tally/doc/inventory/batches) are on.

## Next steps

- [Physical stock voucher](/tally/doc/vouchers/physical-stock) — Every field and key of the voucher.
- [Godown and category summaries](/tally/doc/reports/godown-category-summary) — The book stock of each godown.
- [Reorder levels](/tally/doc/inventory/reorder-levels) — Now that stock is right, see what to buy.
