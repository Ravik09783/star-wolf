---
title: Dashboard
description: The main figures of the business on one screen: sales and purchase trend, cash flow, profit, receivables, ratios and top debtors.
order: 110
keywords: [dashboard, tiles, overview, sales trend, purchase trend, top debtors, one screen summary, business at a glance]
goto: [Dashboard]
screens: [report.dashboard]
keys: [Left, Right, Up, Down, Tab, Shift+Tab, Ctrl+Up, Ctrl+Down, Home, End, Enter, F2, Alt+F2]
---

The Dashboard is the owner's screen: ten tiles that each show one headline figure of the period, and open the
full report behind it with `Enter`.

> **Why:** You do not need to remember which report holds which figure. Open the Dashboard, look, press `Enter`
> on the tile you want to know more about.

## Open it

- Gateway → `O` (Dashboard).
- `Alt+G`, type **Dashboard**, `Enter`.

## The tiles

![Dashboard of the sample company: Sales Trend and Purchase Trend charts, Cash In/Out Flow, Trading Details, Assets/Liabilities, Receivables/Payables, Cash/Bank Accounts, Accounting Ratios, Top Debtors, Bank Accounts](/tally-doc/shots/reports-dashboard.webp)

| Tile                            | Shows                                                                                 | `Enter` opens                   |
| ------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------- |
| **Sales Trend**                 | A line per month of nett sales (Apr … Mar).                                           | Sales Register                  |
| **Purchase Trend**              | A line per month of nett purchases.                                                   | Purchase Register               |
| **Cash In/Out Flow**            | Nett Flow, Inflow, Outflow of the period.                                             | Cash Flow                       |
| **Trading Details**             | Gross Profit, Nett Profit, Sales Accounts, Purchase Accounts.                         | Profit & Loss A/c               |
| **Assets/Liabilities**          | Current Assets and Current Liabilities closing balances.                              | Balance Sheet                   |
| **Receivables/Payables**        | Total pending from customers and to suppliers.                                        | Bills Receivable / Payable      |
| **Cash/Bank Accounts**          | Cash-in-Hand and Bank Accounts closing balances.                                      | Cash/Bank Book                  |
| **Accounting Ratios**           | Inventory Turnover, Debt/Equity, Receivable Turnover in Days, Return on Investment %. | Ratio Analysis                  |
| **Top Debtors**                 | The customers with the largest closing balances.                                      | Group Summary of Sundry Debtors |
| **Bank Accounts (Ledger-wise)** | Each bank's closing balance.                                                          | Group Summary of Bank Accounts  |

In the sample company Trading Details reads Gross Profit ₹38,18,169.59 Cr, Nett Profit ₹19,87,683.45 Cr for the
year; the figures move with the date.

## Keys

| Key                                    | What it does                                                |
| -------------------------------------- | ----------------------------------------------------------- |
| `Right` / `Tab`, `Left` / `Shift+Tab`  | Next / previous tile (the orange frame moves).              |
| `Up` / `Down`, `Ctrl+Up` / `Ctrl+Down` | One row of tiles up / down.                                 |
| `Home` / `End`                         | First / last tile.                                          |
| `Enter`                                | Open the report behind the highlighted tile. `Esc` returns. |
| `F2` / `Alt+F2`                        | Change the period of every tile at once.                    |
| Mouse                                  | Click a tile to highlight it, double-click to open.         |

## If something goes wrong

- **The trend lines are flat.** The period is short or has no sales. `Alt+F2` and give the full year.
- **Receivables on the tile differ from the Balance Sheet's Sundry Debtors.** The tile counts pending **bills**
  (bill-wise), the Balance Sheet counts ledger balances. Parties without bill-wise details show only in the
  Balance Sheet.

## Next steps

- [Ratio Analysis](/tally/doc/reports/ratio-analysis) — Liquidity, profitability and turnover ratios in one report.
- [Cash Flow and Funds Flow](/tally/doc/reports/cash-flow-funds-flow) — Where cash came from and where it went, month by month.
- [Outstandings](/tally/doc/reports/outstandings) — Every unpaid bill, receivable and payable, with due dates.
