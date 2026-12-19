---
title: Profit & Loss A/c
description: Income less expenses for the period, in two parts - Gross Profit from trading and Nett Profit after office expenses - with what each line means in plain words.
order: 70
keywords: [profit and loss, p&l, pl, income statement, gross profit, nett profit, net profit, munafa, nuksan, trading account, opening stock, closing stock]
goto: [Profit & Loss A/c]
screens: [report.profit-loss]
keys: [F2, Alt+F2, Alt+F1, Alt+F5, Shift+Enter, Ctrl+B, Ctrl+H, F12, Ctrl+R, Ctrl+U, Alt+U, Left, Right, Enter]
---

The Profit & Loss Account (P&L) answers one question: **did the business make money in this period?** It puts
all income on the right and all expenses on the left, in two steps. First the trading step gives the **Gross
Profit** (what is left of sales after the cost of the goods). Then the office expenses are taken off to give the
**Nett Profit**.

> **Why:** Sales going up means nothing if costs went up more. The P&L shows the margin, not just the turnover.

## Open it

- Gateway → `P` (Profit & Loss A/c).
- `Alt+G`, type **Profit & Loss A/c**, `Enter`.

It opens for the company's current period (the financial year by default).

## What you see

![Profit & Loss A/c of the sample company: Opening Stock, Purchase Accounts and Direct Expenses on the left, Sales Accounts and Closing Stock on the right, Gross Profit carried down, then Indirect Expenses and Nett Profit](/tally-doc/shots/reports-profit-loss.webp)

The screen is split in two halves, each with its own **Particulars** column and amount column.

### Upper part: trading (Gross Profit)

| Left (costs)          | Meaning                                                                                                                  | Right (income)     | Meaning                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------ | --------------------------------------------------------------------------------------------------------------- |
| **Opening Stock**     | Value of the goods you had on the first day.                                                                             | **Sales Accounts** | Everything you sold in the period (without GST).                                                                |
| **Purchase Accounts** | Goods bought for resale or production.                                                                                   | **Closing Stock**  | Value of the goods still with you on the last day (from the [Stock Summary](/tally/doc/reports/stock-summary)). |
| **Direct Expenses**   | Costs of making or bringing the goods: factory wages, freight inward, job work charges.                                  | **Direct Incomes** | Income tied to trading, if any.                                                                                 |
| **Gross Profit c/o**  | Right total − left total, "carried over" to the lower part. If costs are higher it shows as **Gross Loss** on the right. |                    |                                                                                                                 |

Both sides then show the same **Total** (₹1,51,72,669.47 in the sample year).

### Lower part: Nett Profit

| Left                  | Meaning                                                                                         | Right                | Meaning                                  |
| --------------------- | ----------------------------------------------------------------------------------------------- | -------------------- | ---------------------------------------- |
| **Indirect Expenses** | Running costs not tied to one product: rent, salaries, electricity, bank charges, depreciation. | **Gross Profit b/f** | The figure "brought forward" from above. |
| **Nett Profit**       | What is finally left. A **Nett Loss** appears on the right instead.                             | **Indirect Incomes** | Interest received, discount received…    |

In the sample year: Gross Profit ₹38,18,169.59, Indirect Expenses ₹18,30,486.14, Nett Profit ₹19,87,683.45.
Your figures differ with the date.

### Reading the two numbers

- **Gross Profit ÷ Sales** is the margin on the goods themselves (36.5 % in the sample). Low or falling: selling
  too cheap, or buying too dear.
- **Nett Profit ÷ Sales** is what the owner really keeps (19 % in the sample). Gross fine but nett low: the
  overheads are eating the margin.
- Both percentages are on the [Ratio Analysis](/tally/doc/reports/ratio-analysis) screen.

## Keys

| Key                         | What it does                                                                                                                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`                     | Group line: its [Group Summary](/tally/doc/reports/group-summary). Ledger line (detailed view): its Ledger Vouchers. **Opening Stock** / **Closing Stock**: the [Stock Summary](/tally/doc/reports/stock-summary) on that date. |
| `F2` / `Alt+F2`             | Change the period.                                                                                                                                                                                                              |
| `Alt+F1` / `Alt+F5`         | **Detailed**: every group opened to its ledgers (Sales A/c, Factory Wages, Rent…). `Shift+Enter` opens one group.                                                                                                               |
| `Ctrl+B`, `F12`             | **Show in Detailed format** (the same single option).                                                                                                                                                                           |
| `Ctrl+H`                    | **Change View**: Balance Sheet, Trial Balance, Ratio Analysis, Cash Flow, Funds Flow, Dashboard.                                                                                                                                |
| `Left` / `Right`            | Jump to the nearest line on the other half.                                                                                                                                                                                     |
| `Ctrl+R`, `Ctrl+U`, `Alt+U` | Hide the highlighted line, bring back the last, bring back all. Totals are not recalculated.                                                                                                                                    |

> **Good to know:** The P&L is for a **period** (From – To). The Balance Sheet is for a **date**. Change the period here
> and the Gateway's current period changes with it.

## If something goes wrong

- **Closing Stock is zero or wrong.** Stock value comes from the stock items' quantities and rates. Check the
  [Stock Summary](/tally/doc/reports/stock-summary) and the valuation method (`F8` there). A company without
  inventory needs a Closing Stock ledger entry instead.
- **Nett Profit here is not what the Balance Sheet shows.** The Balance Sheet's Profit & Loss A/c adds the
  opening balance (earlier years) to the current period's profit. Both lines are shown there.
- **GST is in the sales figure.** Sales should be posted to a Sales ledger and the tax to Output CGST / SGST /
  IGST (Duties & Taxes). Open a doubtful invoice and check the ledgers.

## Next steps

- [Balance Sheet](/tally/doc/reports/balance-sheet) — What the company owns and owes on a date.
- [Ratio Analysis](/tally/doc/reports/ratio-analysis) — Liquidity, profitability and turnover ratios in one report.
- [Trial Balance](/tally/doc/reports/trial-balance) — Closing balance of every group and ledger on one screen.
- [Stock Summary](/tally/doc/reports/stock-summary) — All stock by group and item with quantity, rate and value.
