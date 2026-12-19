---
title: Budget variance
description: Budgeted amount, actual amount and the difference for each group or ledger in a budget; needs Budgets and Controls in F11 and at least one budget.
order: 320
keywords: [budget, budget variance, actual vs budget, variance %, over budget, budgets and controls, expense budget, kharcha budget]
goto: [Budget Variance]
screens: [report.budget-variance, report.pick-budget]
keys: [F2, Alt+F2, F4, Ctrl+Enter, Alt+C, Ctrl+F, Alt+F, Ctrl+H, Ctrl+L, Enter]
---

A **budget** is the amount you planned to spend or earn under a ledger or group in a period. **Variance** is the
gap between the plan and what actually happened. This report puts the two side by side.

> **Why:** "Did we overspend on freight this quarter?" is a one-line answer here instead of a comparison across
> months of the P&L.

## Before you start

1. `F11` → **Enable Budgets and Controls**: Yes. Otherwise the report shows the Company Features screen with the
   message that budgets are not enabled.
2. Create a budget (Create → Budget, or `Alt+C` on the **List of Budgets** when the report asks you to pick
   one).

| Field                    | What to enter                                               | Example                   |
| ------------------------ | ----------------------------------------------------------- | ------------------------- |
| **Name**                 | A name for the plan.                                        | FY 26-27 Expense Budget   |
| **Period**               | The budget's from and to dates.                             | 1-Apr-2026 to 31-Mar-2027 |
| **Group / Ledger lines** | Each group or ledger with its budget amount for the period. | Freight Outward ₹1,20,000 |

## Open it

- Gateway → `D` → `S` (Statements of Accounts) → `B` (Budget Variance).
- `Alt+G`, type **Budget Variance**, `Enter`, pick the budget.

## What you see

> **Good to know:** The sample company has budgets switched off. Budget Variance shows only "Budgets is not
> enabled for this company" and an `F11: Company Features` button until you set **Maintain Budgets and Scenarios**.

| Column          | Meaning                                                                           |
| --------------- | --------------------------------------------------------------------------------- |
| **Particulars** | The groups and ledgers in the budget.                                             |
| **Budget**      | The planned amount for the period shown.                                          |
| **Actuals**     | What the books show for the same period (net of the ledger's debits and credits). |
| **Variance**    | Actuals − Budget. For an expense, a positive variance means overspent.            |
| **Variance %**  | Variance as a percentage of the budget.                                           |

## Keys

| Key                | What it does                                          |
| ------------------ | ----------------------------------------------------- |
| `F4`               | **Budget**: pick another budget.                      |
| `Ctrl+Enter`       | Alter the budget (change amounts or lines).           |
| `Enter`            | A ledger line → its vouchers for the period.          |
| `F2` / `Alt+F2`    | Change the period; the budget amount is scaled to it. |
| `Alt+C`            | On the List of Budgets: create a budget.              |
| `Ctrl+F` / `Alt+F` | Filter.                                               |
| `Ctrl+H`, `Ctrl+L` | Change View; Save View.                               |

> **Good to know:** A budget on a group (say Indirect Expenses) covers every ledger under it. Budget the group
> for a rough plan, or each ledger for a detailed one, not both.

## If something goes wrong

- **"No budgets yet. Press Alt+C to create one."** The feature is on but no budget exists. Create one.
- **Actuals are zero.** The budget period and the report period do not overlap. Press `F2` and set the report
  period inside the budget's dates.
- **Variance looks reversed for income.** For an income ledger, actuals above budget is good; read the sign
  with that in mind.

## Next steps

- [Profit & Loss A/c](/tally/doc/reports/profit-and-loss) — The actual figures the budget is compared with.
- [Cost centre reports](/tally/doc/reports/cost-centre-reports) — Split the same spend by unit or project.
- [Budgets](/tally/doc/masters/) — Create and alter budgets.
