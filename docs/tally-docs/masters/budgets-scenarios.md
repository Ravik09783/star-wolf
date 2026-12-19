---
title: Budgets and scenarios
description: Plan the amounts you expect for groups or ledgers in a period, compare them with the actuals, and set up scenarios that include or leave out voucher types.
order: 80
keywords: [budget, budget variance, scenario, provisional, forecast, planning, on closing balance, on nett transactions, include actuals, memorandum, optional vouchers]
goto: [Create Budget, Alter Budget, Display Budget, Create Scenario, Alter Scenario, Display Scenario]
screens: [budget.create, budget.alter, budget.display, scenario.create, scenario.alter, scenario.display]
keys: [Ctrl+A, Alt+C, Alt+D, Enter]
---

A **budget** is the amount you plan for a group or ledger over a period: "Rent ₹6,00,000 for the year",
"Indirect Expenses ₹25,00,000". The Budget Variance report then shows plan against actual. A **scenario** is
a named set of voucher types to include or leave out, used to see provisional figures (for example "what if
the pending Memorandum vouchers were real").

> **Why:** A budget turns "we spent too much" into a number you can check every month.

## Before you start

On the Gateway press `F11`, set **Enable Budgets and Scenarios** to Yes (`Y`), press `Ctrl+A`.

## Create a budget

1. `Alt+G`, type **Create Budget**, `Enter` (or Gateway `C`, `B`).
2. **Name**: `FY 26-27 Budget`, `Enter`.
3. **Under**: ♦ Primary, or another budget to make a sub-budget (quarterly budgets under a yearly one).
4. **Period of Budget**: **From** and **To** default to the current period (1-Apr-26 to 31-Mar-27). Change
   them if the budget is for a quarter.
5. **Budgets of Groups**: on the first line pick a **Group** from the List of Groups (`Alt+C` creates one),
   choose the **Type of Budget** and type the **Amount**. The next blank line appears; pick ♦ End of List
   when done.
6. **Budgets of Ledgers**: the same for single ledgers, for example Rent ₹6,00,000.
7. `Ctrl+A`. "Budget "FY 26-27 Budget" created."

![Budget Creation with the period and the Budgets of Groups and Budgets of Ledgers grids](/tally-doc/shots/masters-budget-create.webp)

| Field          | What to enter                                                                                                                              | Example              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| Name           | A name that says the period.                                                                                                               | FY 26-27 Budget      |
| Under          | ♦ Primary or a parent budget.                                                                                                              | ♦ Primary            |
| From, To       | The period the amounts cover.                                                                                                              | 1-Apr-26, 31-Mar-27  |
| Group / Ledger | The heading or account the line is for.                                                                                                    | Indirect Expenses    |
| Type of Budget | On Nett Transactions for income and expenses (the period's total); On Closing Balance for assets and liabilities (the balance at the end). | On Nett Transactions |
| Amount         | The planned figure. Its side follows the nature: assets and expenses Dr, income and liabilities Cr.                                        | 25,00,000            |

## Compare with actuals

Open **Budget Variance** (`Alt+G`) and pick the budget: it shows Budget, Actual and the difference for each
line. See [Reports → Budget Variance](/tally/doc/reports/budget-variance).

## Create a scenario

1. `Alt+G`, type **Create Scenario**, `Enter` (or Gateway `C`, `E`).
2. **Name**: `Provisional`, `Enter`.
3. **Include Actuals**: Yes to start from the real books; No to see only the chosen voucher types.
4. **Include (Voucher Types)**: pick the types to add, for example Memorandum and Reversing Journal. These
   are the entries that are normally kept out of the books.
5. **Exclude (Voucher Types)**: types to leave out, for example Sales Order. A type cannot be in both lists.
6. `Ctrl+A`.

![Scenario Creation with Include Actuals and the Include and Exclude voucher type lists](/tally-doc/shots/masters-scenario-create.webp)

| Field                   | What to enter                                             | Example                       |
| ----------------------- | --------------------------------------------------------- | ----------------------------- |
| Name                    | What the "what if" is about.                              | Provisional                   |
| Include Actuals         | Yes to add the chosen types on top of the real books.     | Yes                           |
| Include (Voucher Types) | Types normally outside the books that this scenario adds. | Memorandum, Reversing Journal |
| Exclude (Voucher Types) | Types to leave out.                                       | Sales Order                   |

Scenarios are picked in the reports that support them: see [How reports work](/tally/doc/reports/how-reports-work).

## Change or delete

- **Alter Budget** / **Alter Scenario** pick the name and open the form. `Alt+D` deletes; a budget with
  sub-budgets under it cannot be deleted until they are moved.
- **Chart of Accounts: Budgets** and **Chart of Accounts: Scenarios** list them.

## If something goes wrong

- **"Budget period: "To" date is before "From" date"**: swap the dates.
- **A line vanished on save**: lines without a group or ledger are dropped; pick the name first, then the
  amount.
- **Budget Variance shows nothing**: the report period is outside the budget's From–To; press `F2` and set it.

## Next steps

- [Budget Variance](/tally/doc/reports/budget-variance) — Plan against actual, line by line.
- [Memorandum and optional vouchers](/tally/doc/vouchers/memorandum-reversing) — The entries a scenario can include.
- [Cost categories and cost centres](/tally/doc/masters/cost-centres) — Tag the actuals by branch or project.
