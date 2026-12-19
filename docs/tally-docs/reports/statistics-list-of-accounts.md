---
title: Statistics and List of Accounts
description: How many vouchers of each type and how many masters the company has; and the printable chart of accounts with every group and ledger and its opening balance.
order: 190
keywords: [statistics, voucher count, how many vouchers, list of accounts, chart of accounts, ledger list, groups list, opening balances list, voucher analysis]
goto: [Statistics, List of Accounts]
screens: [report.statistics, report.list-of-accounts]
keys: [F2, Alt+F2, Alt+F1, Alt+C, Enter]
---

Two small reports about the company itself rather than its money. **Statistics** counts vouchers and masters.
**List of Accounts** prints every group and ledger with its opening balance: the chart of accounts.

> **Why:** Statistics tells you at once whether a day's entries were all made ("63 sales invoices this year").
> List of Accounts is what a new accountant reads on the first day.

## Statistics

- Gateway → `D` → `S` (Statements of Accounts) → `S` (Statistics). Also Analysis & Verification → **Voucher
  Analysis**, and `Ctrl+H` on the Day Book.
- `Alt+G`, type **Statistics**, `Enter`.

![Statistics of the sample company: Types of Vouchers with Count and Cancelled columns, Total Vouchers, then Types of Accounts with counts of groups, ledgers, stock items and more](/tally-doc/shots/reports-statistics.webp)

| Section               | Columns                                                                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Types of Vouchers** | One line per voucher type (Contra, Credit Note, Payment, Sales…) with **Count** in the period and **Cancelled**. **Total Vouchers** at the end (300 in the sample year).       |
| **Types of Accounts** | Groups, Ledgers, Voucher Types, and when the features are on: Currencies, Cost Categories, Cost Centres, Budgets, Stock Groups, Stock Categories, Units, Godowns, Stock Items. |

| Key             | What it does                                                     |
| --------------- | ---------------------------------------------------------------- |
| `Enter`         | On a voucher type: its [register](/tally/doc/reports/registers). |
| `F2` / `Alt+F2` | Change the period of the counts.                                 |

## List of Accounts

- Gateway → `D` → `S` → `L` (List of Accounts).
- `Alt+G`, type **List of Accounts**, `Enter`.

![List of Accounts of the sample company: groups and ledgers with Under and Opening Balance columns](/tally-doc/shots/reports-list-of-accounts.webp)

| Column              | Meaning                                                              |
| ------------------- | -------------------------------------------------------------------- |
| **Particulars**     | Groups (bold) and the ledgers under them, in the order of the chart. |
| **Under**           | The parent group ("Primary" for the top-level groups).               |
| **Opening Balance** | The ledger's opening balance as on the books-from date.              |

| Key      | What it does                                              |
| -------- | --------------------------------------------------------- |
| `Alt+F1` | **Groups Only** ↔ **Show Ledgers**.                       |
| `Alt+C`  | **New Ledger**: create a ledger without leaving the list. |
| `Enter`  | Opens the group or ledger for alteration.                 |
| `F2`     | The date for the opening balances.                        |

> **Good to know:** `Ctrl+E` here gives an Excel sheet of your whole chart of accounts, useful when moving to a new
> accountant or auditor.

## If something goes wrong

- **Counts look low.** Statistics counts the current period only. `Alt+F2` for the whole year.
- **Cancelled vouchers still count.** They are listed in the Cancelled column and included in Count; the
  [Day Book](/tally/doc/reports/day-book) hides them unless `Ctrl+B` → Include Cancelled is on.

## Next steps

- [Registers](/tally/doc/reports/registers) — All vouchers of one type, month by month.
- [Groups and ledgers](/tally/doc/masters/) — Create and alter the groups and ledgers counted here.
- [Export a report](/tally/doc/data/export-report) — Save as Excel, PDF, CSV, JSON, XML or HTML with `Ctrl+E`.
