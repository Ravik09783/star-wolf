---
title: Trial Balance
description: The closing balance of every group or ledger in two columns, Debit and Credit, which must total the same; the check that the books balance.
order: 60
keywords: [trial balance, tb, closing balances, debit credit total, ledger-wise, group-wise, verification of balances, opening balance column]
goto: [Trial Balance]
screens: [report.trial-balance]
keys: [F2, Alt+F2, F4, F5, Alt+F1, Alt+F5, Shift+Enter, Ctrl+B, Ctrl+H, F12, Ctrl+R, Ctrl+U, Alt+U, Space, Shift+Up, Shift+Down, Enter]
---

The Trial Balance lists every account group with its closing balance, debit balances in one column and credit
balances in the other. Because every voucher debits and credits the same amount, the two totals are always
equal: the books "balance". It is the accountant's first check and the raw material of the Balance Sheet and the
P&L.

> **Why:** If you want one page that shows the balance of everything, this is it. Auditors and CAs ask for it
> first.

## Open it

- Gateway → `D` (Display More Reports) → `T` (Trial Balance). Also under Analysis & Verification →
  **Verification of Balances**.
- `Alt+G`, type **Trial Balance**, `Enter`.

## What you see

![Trial Balance of the sample company for the year: groups on the left, Closing Balance Debit and Credit columns, Grand Total equal on both sides](/tally-doc/shots/reports-trial-balance.webp)

| Column                                | Meaning                                                                                                                                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Particulars**                       | The primary groups: Capital Account, Loans (Liability), Current Liabilities, Fixed Assets, Current Assets, Sales Accounts, Purchase Accounts, Direct and Indirect Expenses, Profit & Loss A/c (last year's profit). |
| **Closing Balance Debit**             | What the business owns or has spent: assets, purchases, expenses.                                                                                                                                                   |
| **Closing Balance Credit**            | What the business owes or has earned: capital, loans, creditors, sales.                                                                                                                                             |
| **Opening Balance**, **Transactions** | Optional columns: the balance at the start of the period and the period's total debits and credits (`Ctrl+B` or `F12`).                                                                                             |
| **Grand Total**                       | The same figure on both sides. In the sample year it is ₹2,04,28,443.52 Dr and Cr.                                                                                                                                  |

A group such as Current Liabilities can show an amount on both sides when it holds debit ledgers (Input GST) and
credit ledgers (creditors). In the detailed view the two are listed separately.

## Reading it

- **Debit = Credit** is not a sign of correct accounting, only of complete entries. A wrong account can still be
  used.
- A **Dr balance on a Sales or income group**, or a **Cr balance on Purchase, expenses or cash**, is a sign of a
  wrong entry. Drill down to find it.
- **Profit & Loss A/c** on the Trial Balance is the opening balance of accumulated profit, not this year's
  profit. This year's profit is on the [P&L](/tally/doc/reports/profit-and-loss).

## Keys

| Key                               | What it does                                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Enter`                           | Group: its [Group Summary](/tally/doc/reports/group-summary). Ledger: its Ledger Vouchers.                                |
| `F2` / `Alt+F2`                   | Change the period. It becomes the company's current period.                                                               |
| `F4`                              | **Group**: pick a group; its Group Summary opens on top (`Esc` returns).                                                  |
| `F5`                              | **Ledger-wise**: every ledger in one alphabetical list, no groups. `F5` again for **Group-wise**.                         |
| `Alt+F1` / `Alt+F5`               | **Detailed**: every group opened to its sub-groups and ledgers. `Shift+Enter` opens or closes only the highlighted group. |
| `Ctrl+B`                          | **Basis of Values**: Show Opening Balance, Show Transactions (Debit / Credit), Show zero balances.                        |
| `F12`                             | **Configure**: those three plus Show in Detailed format and Show Ledgers (instead of Groups).                             |
| `Ctrl+H`                          | **Change View**: Balance Sheet, Profit & Loss A/c, Ratio Analysis, Cash Flow, Funds Flow, Dashboard with the same period. |
| `Space`, `Shift+Up`, `Shift+Down` | Select lines (a block with Shift).                                                                                        |
| `Ctrl+R`, `Ctrl+U`, `Alt+U`       | Hide the selected lines, bring back the last, bring back all. The Grand Total does not change.                            |

![Trial Balance in the detailed view after Alt+F1: each group opened to its ledgers, with the same Grand Total](/tally-doc/shots/reports-trial-balance-detailed.webp)

> **Good to know:** `Ctrl+B` → Show Opening Balance and Show Transactions turns the report into the classic six-column
> Trial Balance (Opening, Debit, Credit, Closing) that CAs ask for at year end.

## If something goes wrong

- **The two totals differ.** This should not happen: every voucher is balanced when saved. Open
  [Exception reports → Voucher Verification](/tally/doc/reports/exception-reports) to list any unbalanced
  voucher, and [Negative Ledgers](/tally/doc/reports/exception-reports) for accounts on the wrong side.
- **A ledger is missing.** It has a zero balance. `Ctrl+B` → Show zero balances.
- **Figures changed after you changed the period.** The Trial Balance is "as on" the To date of the period; the
  opening column is "as on" the From date.

## Next steps

- [Balance Sheet](/tally/doc/reports/balance-sheet) — What the company owns and owes on a date.
- [Profit & Loss A/c](/tally/doc/reports/profit-and-loss) — Income less expenses: the profit or loss for the period.
- [Group Summary](/tally/doc/reports/group-summary) — The ledgers under one group with their balances.
- [How reports work](/tally/doc/reports/how-reports-work) — The keys and views shared by every report.
