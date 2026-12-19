---
title: Group Summary and Group Vouchers
description: The closing balance of every ledger under one group (all customers, all expenses), or every voucher of the group in one list.
order: 50
keywords: [group summary, group vouchers, sundry debtors list, all customers balance, group monthly summary, group wise]
goto: [Group Summary, Group Vouchers]
screens: [report.group-summary, report.group-vouchers, report.pick-group]
keys: [F2, Alt+F2, F4, F5, Alt+F1, Alt+F5, Shift+Enter, Ctrl+B, Ctrl+H, F12, Ctrl+R, Ctrl+U, Alt+U, Enter]
---

A _group_ is a heading that holds ledgers: **Sundry Debtors** holds every customer, **Indirect Expenses** every
office expense. **Group Summary** shows the closing balance of each ledger under a group. **Group Vouchers**
shows every voucher of all those ledgers in one list.

> **Why:** "How much do all my customers owe together, and who owes most?" is one Group Summary of Sundry
> Debtors.

## Open it

- Gateway → `D` → `A` (Account Books) → `G` (Group Summary) or `V` (Group Vouchers), then pick the group.
- `Alt+G`, type **Group Summary** (or **Group Vouchers**), `Enter`, pick the group from the **List of Groups**.
- From the Balance Sheet, P&L or Trial Balance: `Enter` on a group line opens its Group Summary.

## Group Summary

![Group Summary of Bank Accounts in the sample company: HDFC Bank A/c and State Bank of India A/c with their closing balances and a Grand Total](/tally-doc/shots/reports-group-summary.webp)

| Column                                               | Meaning                                                                                 |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Particulars**                                      | Sub-groups and ledgers under the chosen group. The heading says "Group: Bank Accounts". |
| **Closing Balance Debit / Credit**                   | The balance of each line at the end of the period.                                      |
| **Opening Balance**, **Transactions Debit / Credit** | Optional columns (`Ctrl+B` or `F12`).                                                   |
| **Grand Total**                                      | Total of the Debit and Credit columns.                                                  |

### Keys

| Key                         | What it does                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `Enter`                     | A ledger opens its [Ledger Vouchers](/tally/doc/reports/ledger-vouchers); a sub-group opens its own Group Summary. |
| `F4`                        | **Group**: switch to another group.                                                                                |
| `F5`                        | **Ledger-wise** ↔ **Group-wise**: list every ledger directly, or keep the sub-groups.                              |
| `Alt+F1` / `Alt+F5`         | **Detailed**: open every sub-group. `Shift+Enter` opens or closes only the highlighted one.                        |
| `Ctrl+B`                    | **Basis of Values**: Show Opening Balance, Show Transactions (Debit / Credit), Show zero balances.                 |
| `F12`                       | **Configure**: the same three plus Show in Detailed format and Show Ledgers (instead of Groups).                   |
| `Ctrl+H`                    | **Change View**: Group Vouchers, Group Monthly Summary, Trial Balance, Balance Sheet, P&L.                         |
| `Ctrl+R`, `Ctrl+U`, `Alt+U` | Hide a line, restore the last, restore all.                                                                        |

## Group Vouchers

The same choice of group, but every voucher of every ledger in it, in date order: **Date**, **Particulars**
(the ledger), **Vch Type**, **Vch No.**, **Debit**, **Credit**. In the sample company the Bank Accounts group
lists every payment, receipt and contra of both banks.

| Key      | What it does                                                                     |
| -------- | -------------------------------------------------------------------------------- |
| `Enter`  | Opens the voucher.                                                               |
| `F4`     | Another group.                                                                   |
| `F5`     | **Monthly**: the Group Monthly Summary (one line per month). `F5` again returns. |
| `Alt+F1` | Detailed: all lines and narrations of each voucher.                              |
| `F12`    | Show in Detailed format, Show Narrations, Show Running Balance.                  |
| `Ctrl+H` | Group Summary, Group Monthly Summary, Trial Balance, Balance Sheet, P&L.         |

## If something goes wrong

- **The group is empty.** No ledger under it has a balance in the period. `Ctrl+B` → Show zero balances to see
  the ledgers anyway.
- **A ledger is missing from Sundry Debtors.** It was created under another group. Open it from
  [List of Accounts](/tally/doc/reports/statistics-list-of-accounts) and change _Under_.

## Next steps

- [Trial Balance](/tally/doc/reports/trial-balance) — Closing balance of every group and ledger on one screen.
- [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) — Every voucher of one ledger with a running balance.
- [Groups and ledgers](/tally/doc/masters/) — Create groups and ledgers, or move a ledger to another group.
