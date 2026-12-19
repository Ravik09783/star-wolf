---
title: Cost centre reports
description: Income and expenses by cost centre (a unit, project or salesperson): Category Summary and the break-ups. Needs Cost Centres in F11.
order: 310
keywords: [cost centre, cost center, cost category, category summary, cost centre break-up, ledger break-up, group break-up, department wise expense, unit wise profit, project wise, branch wise]
goto: [Cost Centres, Cost Category Summary, Cost Centre Break-up, Ledger Cost Centre Break-up, Group Cost Centre Break-up]
screens: [report.cost-centres, report.cost-category-summary, report.cost-centre-breakup, report.ledger-cost-centre-breakup, report.group-cost-centre-breakup]
keys: [F2, Alt+F2, F4, Alt+F1, Ctrl+H, Ctrl+F, Alt+F, Ctrl+L, Alt+C, Enter]
---

A **cost centre** is a tag on a voucher line that says which part of the business the amount belongs to: the
Stitching unit, the Export project, a salesperson, a branch. A **cost category** groups cost centres of one kind
(for example "Departments" and "Salespersons" are two categories; one expense can carry a tag from each). These
reports add up the tags.

> **Why:** The P&L says how much electricity cost. Cost centres say how much of it the Stitching unit used.

## Before you start

1. `F11` → **Enable Cost Centres**: Yes. Without it, every report on this page shows the Company Features screen
   with the message "Cost Centres is not enabled" and an `F11` button.
2. Create cost centres (and categories if you need more than one kind) from Create → Cost Centre, or press
   `Alt+C` on the empty list in these reports.
3. In the ledgers you want to analyse (expenses, incomes) set **Cost centres are applicable** to Yes. Vouchers
   using those ledgers then ask for the cost centre of each amount.

## Open them

- Gateway → `D` → `S` (Statements of Accounts) → `C` (Cost Centres): a menu with Category Summary, Cost Centre
  Break-up, Ledger Break-up, Group Break-up.
- `Alt+G`, type **Cost Centres** (the menu) or any of **Cost Category Summary**, **Cost Centre Break-up**,
  **Ledger Cost Centre Break-up**, **Group Cost Centre Break-up**.

## Cost Category Summary

> **Good to know:** The sample company has cost centres switched off. Its Cost Centres reports show only
> "Cost Centres is not enabled for this company" and an `F11: Company Features` button until you turn them on.

| Column              | Meaning                                                           |
| ------------------- | ----------------------------------------------------------------- |
| **Particulars**     | Categories (Primary Cost Category by default), opened to centres. |
| **Debit**           | Expenses and other debits tagged to the centre in the period.     |
| **Credit**          | Incomes and other credits.                                        |
| **Closing Balance** | Debit less credit: the net cost (Dr) or net income (Cr).          |

`F4` **Category** shows one category; `Alt+F1` opens every category; `Enter` on a centre opens its break-up.

## The three break-ups

Each asks you to pick one thing first, then shows how the amounts are spread.

| Report                          | Pick first    | Lines                                               |
| ------------------------------- | ------------- | --------------------------------------------------- |
| **Cost Centre Break-up**        | A cost centre | The ledgers debited or credited to it, with totals. |
| **Ledger Cost Centre Break-up** | A ledger      | The cost centres that ledger's amounts went to.     |
| **Group Cost Centre Break-up**  | A group       | The cost centres for all ledgers under that group.  |

`Enter` on a line opens the vouchers behind it; `F4` picks another centre, ledger or group.

## Keys

`F2` / `Alt+F2` period, `F4` pick another, `Alt+F1` detailed, `Ctrl+F` / `Alt+F` filter, `Ctrl+H` Change View,
`Ctrl+L` Save View, `Alt+C` create a cost centre from the picker list.

> **Good to know:** The sample company has cost centres off. Turn the feature on and tag a few expense entries
> to see these reports fill.

## If something goes wrong

- **A ledger's amounts are missing from every centre.** Its **Cost centres are applicable** was No when the
  vouchers were saved. Alter the ledger, then alter the vouchers to add the allocation.
- **The category total differs from the P&L.** Only ledgers with cost centres on are included; ledgers without
  the setting never reach these reports.

## Next steps

- [Profit & Loss A/c](/tally/doc/reports/profit-and-loss) — The company-level figures these reports split.
- [Budget variance](/tally/doc/reports/budget-variance) — Compare a cost centre's spend with its budget.
- [Cost centres and categories](/tally/doc/masters/) — Create them and set them on ledgers.
