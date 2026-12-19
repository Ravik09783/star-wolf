---
title: Godown and category summaries
description: Stock by place (each godown or location) and by stock category, with the same drill-down, valuation and column keys as the Stock Summary.
order: 230
keywords: [godown summary, location wise stock, warehouse stock, factory showroom stock, stock category summary, category wise, godown wise]
goto: [Godown Summary, Stock Category Summary]
screens: [report.godown-summary, report.stock-category-summary, report.pick-godown]
keys: [F2, Alt+F2, F4, F6, F7, F8, F9, Alt+F1, Alt+F5, Ctrl+B, Ctrl+H, Ctrl+J, Ctrl+L, Ctrl+F, F12, Alt+C, Alt+N, Alt+A, Alt+D, Enter]
---

A **godown** is a place where stock is kept: the factory, the showroom, a rented warehouse, or a job worker's
premises. A **stock category** is a second way of grouping items across stock groups (for example "Summer" or
"Export" cutting across Fabric and Finished Goods). These two reports show the Stock Summary from those two
angles.

> **Why:** "How much finished stock is in the showroom?" is a Godown Summary; "how much Export-category stock is
> there?" is a Category Summary.

## Open them

- Gateway → `D` → `N` (Statements of Inventory) → `G` (Godowns) or `C` (Categories).
- `Alt+G`, type **Godown Summary** or **Stock Category Summary**, `Enter`.
- `Ctrl+H` on any inventory report lists both.

## Godown Summary

It opens as the list of **Godowns** (title "Godowns", heading "All Godowns"): one line per godown with the
closing value of all stock in it. In the sample, Main Location ₹17,41,358.51, Factory ₹29,74,269.56, Showroom
empty, Grand Total ₹47,15,628.07.

![Godown Summary of the sample company's Main Location: stock groups and items in that godown with closing quantity, rate and value](/tally-doc/shots/reports-godown-summary.webp)

1. Highlight a godown and press `Enter`. The **Godown Summary** of that place opens: its stock groups and items
   with Closing Balance Quantity, Rate, Value.
2. `Enter` on an item: its monthly summary for that godown; `Enter` on a month: the vouchers.
3. `F4` (**Godown**) switches to another godown (♦ All Godowns for the list).

## Stock Category Summary

The same layout by category. A company without categories (the sample) shows "No stock items." until you give
items a category in the stock item master. `F4` (**Stock Category**) picks one category or ♦ All Categories.

## Keys

The right bar is the Stock Summary's: `F6` Monthly, `F7` Show Profit, `F8` Valuation, `F9` Orders, `Alt+F1`
Detailed, `Ctrl+B` basis (valuation), `Ctrl+H` Change View, `Ctrl+J` Exception Reports, `Ctrl+L` Save View,
`Ctrl+F` filter, `F12` the same configuration options, `Alt+C` / `Alt+N` / `Alt+A` / `Alt+D` columns. On the
list of godowns the item-level keys are grey until you open one godown. See
[Stock Summary](/tally/doc/reports/stock-summary) for what each does.

> **Good to know:** `Alt+N` → **Godowns / Locations** on the Stock Summary puts every godown side by side as
> columns, which is often quicker than opening godowns one by one.

## If something goes wrong

- **Everything is in one godown.** Vouchers were saved without choosing a godown, so stock went to the default
  (Main Location). Turn on **Enable multiple Godowns** in `F11` and pick the godown on each item line.
- **A job worker's godown counts in your stock.** That is correct if it is marked "Our stock with third party".
  See [Job work reports](/tally/doc/inventory/job-work-reports).

## Next steps

- [Stock Summary](/tally/doc/reports/stock-summary) — All stock by group and item, with every key explained.
- [Stock Query](/tally/doc/reports/stock-query) — Godown-wise stock of one item on one screen.
- [Godowns and categories](/tally/doc/inventory/) — Create godowns and stock categories.
