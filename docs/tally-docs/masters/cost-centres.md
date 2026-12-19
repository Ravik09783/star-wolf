---
title: Cost categories and cost centres
description: Track income and expenses by branch, department or project by creating cost centres and marking which ledgers ask for them.
order: 70
keywords: [cost centre, cost category, department, branch, project, allocation, split expense, Primary Cost Category]
goto: [Create Cost Category, Alter Cost Category, Display Cost Category, Create Cost Centre, Alter Cost Centre, Display Cost Centre]
screens: [costCategory.create, costCategory.alter, costCategory.display, costCentre.create, costCentre.alter, costCentre.display]
keys: [Ctrl+A, Alt+C, Alt+D, PageUp, PageDown]
---

A **cost centre** is a label you attach to an amount to say _who_ spent or earned it: the Mumbai branch, the
stitching department, the "School Uniform Order" project. A **cost category** is a set of such labels, so the
same rupee can be tagged twice (by branch _and_ by project).

> **Why:** Rent is one ledger, but you may want to know how much of it belongs to the factory and how much
> to the showroom. Cost centres answer that without creating a ledger per place.

## Before you start

1. On the Gateway press `F11`, set **Enable Cost Centres** to Yes (`Y`), press `Ctrl+A`.
2. Every company has **Primary Cost Category** ready. Create more categories only if you need a second way
   of tagging.

## Create a cost category (optional)

1. `Alt+G`, type **Create Cost Category**, `Enter` (or Gateway `C`, `Y`).
2. **Name**: `Projects`, `Enter`; alias optional.
3. **Allocate revenue items** and **Allocate non-revenue items**: see the table.
4. `Ctrl+A`.

![Cost Category Creation with Allocate revenue and non-revenue switches](/tally-doc/shots/masters-cost-category-create.webp)

| Field                      | What to enter                                                                            | Example  |
| -------------------------- | ---------------------------------------------------------------------------------------- | -------- |
| Name                       | The kind of tagging this category holds.                                                 | Projects |
| Allocate revenue items     | Yes if income and expense amounts can be tagged with this category.                      | Yes      |
| Allocate non-revenue items | Yes if asset and liability amounts (a machine bought for one project) can be tagged too. | No       |

## Create a cost centre

1. `Alt+G`, type **Create Cost Centre**, `Enter` (or Gateway `C`, `N`).
2. **Name**: `Mumbai Branch`, `Enter`; alias optional.
3. **Category**: shown only when the company has more than one cost category; pick one.
4. **Under**: ♦ Primary, or another cost centre to make a tree (Mumbai Branch → Andheri Showroom).
5. `Ctrl+A`. The form clears for the next centre: `Pune Branch`, `Ctrl+A`.

![Cost Centre Creation with the List of Cost Centres open on Under](/tally-doc/shots/masters-cost-centre-create.webp)

| Field    | What to enter                                                         | Example               |
| -------- | --------------------------------------------------------------------- | --------------------- |
| Name     | The branch, department or project.                                    | Mumbai Branch         |
| Category | Which cost category it belongs to (only with two or more categories). | Primary Cost Category |
| Under    | ♦ Primary, or a parent centre.                                        | ♦ Primary             |

## Tell the ledgers to ask

Open each ledger that should be split (Alter Ledger → Rent) and set **Cost centres are applicable** to Yes.
The field appears only while Enable Cost Centres is on. Ledgers with No never ask.

## What happens in a voucher

When you enter an amount against such a ledger and press `Enter`, a cost allocation box opens: pick the cost
centre and the amount; keep adding lines until the whole amount is allocated. See
[Cost centre allocation in vouchers](/tally/doc/vouchers/allocations).

## Change or delete

- **Alter Cost Centre** / **Alter Cost Category** pick the name, then open the form; `PageUp` / `PageDown`
  step through; `Alt+D` deletes.
- A category with cost centres, a centre with children, or a centre used in vouchers cannot be deleted; the
  message tells you how many.
- **Chart of Accounts: Cost Centres** and **Chart of Accounts: Cost Categories** list them.

## If something goes wrong

- **The voucher never asks for a cost centre**: the ledger has "Cost centres are applicable" set to No, or
  F11 Enable Cost Centres is off.
- **"Cannot delete! Cost category "Projects" has 2 cost centre(s)."** Delete or move the centres first.
- **Category field missing** on Cost Centre Creation: you have only one category, so it is used by default.

## Next steps

- [Cost centre reports](/tally/doc/reports/cost-centre-reports) — Cost Category Summary and the break-up reports.
- [Ledger fields explained](/tally/doc/masters/ledger-fields) — Where "Cost centres are applicable" sits.
- [Budgets and scenarios](/tally/doc/masters/budgets-scenarios) — Plan the amounts you now track.
