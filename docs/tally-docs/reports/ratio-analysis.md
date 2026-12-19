---
title: Ratio Analysis
description: The health of the business in one screen - working capital, current ratio, gross and nett profit %, debtor days - with each ratio explained in one line.
order: 90
keywords: [ratio analysis, ratios, working capital, current ratio, quick ratio, debt equity, gross profit %, net profit %, receivable turnover days, return on investment, business health]
goto: [Ratio Analysis]
screens: [report.ratio]
keys: [F2, Alt+F2, Ctrl+H, Left, Right, Enter]
---

Ratio Analysis turns the Balance Sheet and P&L into a dozen figures a banker reads in a minute. The left half,
**Principal Groups**, shows the big amounts; the right half, **Principal Ratios**, divides them into ratios and
percentages. Under each ratio the screen prints its formula.

> **Why:** "Is the business healthy?" is hard to see from a Balance Sheet. "Current ratio 4.79 : 1, debtor
> days 43" is easy.

## Open it

- Gateway → `R` (Ratio Analysis).
- `Alt+G`, type **Ratio Analysis**, `Enter`.

## What you see

![Ratio Analysis of the sample company: Principal Groups on the left (Working Capital, Cash-in-Hand, Sundry Debtors...) and Principal Ratios on the right (Current Ratio, Quick Ratio, Gross Profit %...)](/tally-doc/shots/reports-ratio-analysis.webp)

### Principal Groups (left)

| Line                                                 | What it is                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Working Capital**                                  | Current Assets − Current Liabilities: money free for daily running.                   |
| **Cash-in-Hand**, **Bank Accounts**, **Bank OD A/c** | Your cash, bank balances and overdraft.                                               |
| **Sundry Debtors** / (due till today)                | Total owed by customers, and the part already past its due date.                      |
| **Sundry Creditors** / (due till today)              | Total owed to suppliers, and the part already overdue.                                |
| **Sales Accounts**, **Purchase Accounts**            | Turnover of the period.                                                               |
| **Stock-in-Hand**                                    | Closing stock value.                                                                  |
| **Nett Profit**                                      | From the P&L.                                                                         |
| **Wkg. Capital Turnover**                            | Sales ÷ Working Capital: how many times the working capital was "used" in the period. |
| **Inventory Turnover**                               | Sales ÷ Closing Stock: how many times the stock was sold through.                     |

### Principal Ratios (right)

| Ratio                        | One-line meaning                                                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Current Ratio**            | Current Assets : Current Liabilities. Above 1 : 1 you can pay what is due soon; 1.5 to 3 is comfortable.                     |
| **Quick Ratio**              | The same without stock (stock is slow to turn into cash). Above 1 : 1 is safe.                                               |
| **Debt/Equity Ratio**        | Loans : (Capital + Nett Profit). How much of the business runs on borrowed money; below 1 : 1 banks like.                    |
| **Gross Profit %**           | Gross Profit ÷ Sales. The margin on the goods themselves.                                                                    |
| **Nett Profit %**            | Nett Profit ÷ Sales. What is left after all expenses.                                                                        |
| **Operating Cost %**         | (Sales − Nett Profit) ÷ Sales. The share of every rupee of sales that goes in costs; Nett Profit % + Operating Cost % = 100. |
| **Recv. Turnover in days**   | How many days, on average, a customer takes to pay. Compare with the credit period you give (30 days in the sample).         |
| **Return on Investment %**   | Nett Profit ÷ (Capital + Nett Profit). What the owners earned on their money.                                                |
| **Return on Wkg. Capital %** | Nett Profit ÷ Working Capital.                                                                                               |

In the sample year: Current Ratio 4.79 : 1, Quick Ratio 2.43 : 1, Gross Profit 36.51 %, Nett Profit 19.01 %,
receivable turnover 43.08 days. Figures change with the date.

## Keys

| Key             | What it does                                                                                                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`         | Shows how the figure is made: Working Capital opens the Balance Sheet; Cash, Bank, Debtors, Creditors, Sales, Purchases open that group's Group Summary; Stock-in-Hand the Stock Summary; Nett Profit the P&L. |
| `Up` / `Down`   | Move within a half; `Left` / `Right` jump to the other half.                                                                                                                                                   |
| `F2` / `Alt+F2` | Change the period.                                                                                                                                                                                             |
| `Ctrl+H`        | **Change View**: Balance Sheet, P&L, Trial Balance, Cash Flow, Funds Flow, Dashboard.                                                                                                                          |

## If something goes wrong

- **A ratio shows nothing.** The divisor is zero (no sales, no stock, no working capital). Enter the period's
  vouchers or widen the period with `Alt+F2`.
- **Debtor days look very high.** Old bills are still open. Open [Outstandings](/tally/doc/reports/outstandings)
  and the [Ageing Analysis](/tally/doc/reports/ageing-analysis); settle or write off what is really paid.
- **Gross Profit % is negative.** Closing stock is undervalued or purchases include items not yet in stock. Check
  the [Stock Summary](/tally/doc/reports/stock-summary) with `F7` Show Profit.

## Next steps

- [Dashboard](/tally/doc/reports/dashboard) — Four of these ratios as a tile.
- [Profit & Loss A/c](/tally/doc/reports/profit-and-loss) — Income less expenses: the profit or loss for the period.
- [Balance Sheet](/tally/doc/reports/balance-sheet) — What the company owns and owes on a date.
