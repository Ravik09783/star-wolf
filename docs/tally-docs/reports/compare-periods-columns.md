---
title: Compare periods with columns
description: Put this quarter beside last quarter, or every godown side by side, in Stock Summary with Alt+C, Alt+N, Alt+A and Alt+D.
order: 350
keywords: [compare, columns, new column, auto column, auto repeat columns, alter column, delete column, quarterly, monthly, half-yearly, godown wise, period comparison, mahine ka comparison]
keys: [Alt+C, Alt+N, Alt+A, Alt+D]
---

A **column** is one more set of figures beside the report's own: the same report for another period, or for one
godown. You read across a line and see how an item changed.

> **Why:** "How much fabric did we hold at the end of June compared with the end of December?" is one look,
> instead of opening the report twice and writing the numbers down.

## Where it works

The column keys work on **Stock Summary**, **Godown Summary** (inside one godown) and **Stock Category
Summary**. The accounting reports (Trial Balance, Balance Sheet, Profit & Loss…) do not have them: their
button bar has no column keys. To compare two periods there, open the report, note the figures, then `Alt+F2` and give
the other period.

## Add one column for another period

1. Open the [Stock Summary](/tally/doc/reports/stock-summary): `S` on the Gateway, or `Alt+G` → **Stock Summary**.
2. Press `Alt+C` (**New Column**). The **Change Period** box opens with **From** and **To**.
3. Type the other period, for example 1-4-26 to 30-6-26, and press `Enter` on the last field.

A new column headed with that period appears to the right of the report's own **Closing Balance**. It shows the
closing quantity and value at the end of that period, line by line. Press `Alt+C` again for a third period.

## Add a whole set of columns at once

1. On the Stock Summary press `Alt+N` (**Auto Column**). The **Auto Repeat Columns** list opens.
2. Choose one and press `Enter`:

| Choice                  | Columns you get                                                                          | Example                |
| ----------------------- | ---------------------------------------------------------------------------------------- | ---------------------- |
| **Monthly**             | One column per month of the report's period.                                             | Apr-26, May-26…        |
| **Quarterly**           | One column per three months.                                                             | Apr-26 to Jun-26       |
| **Half-Yearly**         | One column per six months.                                                               | Apr-26 to Sep-26       |
| **Godowns / Locations** | One column per godown, all for the report's period. Shown only with two or more godowns. | Factory, Main Location |

`Alt+N` replaces any columns you added before.

![Stock Summary of the sample company with Alt+N Quarterly: the closing value at the end of each quarter beside the year's Closing Balance](/tally-doc/shots/reports-stock-summary-columns.webp)

In the sample company the Fabric group reads ₹16,65,797.80 at the end of June and ₹25,50,143.29 at the end of
December. Your figures differ: the sample's entries are made up to today's date.

## Change or remove columns

| Key     | What it does                                                                                          |
| ------- | ----------------------------------------------------------------------------------------------------- |
| `Alt+A` | **Alter Column**: pick a column from the list, then give it a new period. Grey until a column exists. |
| `Alt+D` | **Delete Column**: pick a column, or **♦ All Columns** to remove every extra column.                  |

The columns last while the report is open. `Esc` and open it again to start from the report's own column only.

> **Good to know:** On the list of godowns (Godown Summary before you open a godown) the column keys are greyed.
> Open one godown with `Enter`, or use Stock Summary with **Godowns / Locations**.

## If something goes wrong

- **A column's figures look too high or too low.** Read its heading: a column shows the closing stock at the
  **end** of its period, not what came in or went out during it. For movement use
  [Movement Analysis](/tally/doc/reports/movement-analysis).
- **The screen is too wide.** Twelve monthly columns do not fit on a laptop: use **Quarterly**, or scroll
  sideways. On a phone the report always scrolls sideways.
- **`Alt+C` does nothing.** You are on an accounting report or on the list of godowns; see "Where it works".

## Next steps

- [Stock Summary](/tally/doc/reports/stock-summary) — The report these columns belong to.
- [Godown and category summaries](/tally/doc/reports/godown-category-summary) — Stock by location or by category.
- [How reports work](/tally/doc/reports/how-reports-work) — Period, drill-down and the other common keys.
