---
title: Payroll voucher
description: Book the month's salaries with Ctrl+F Payroll Auto Fill, or type the pay heads by hand, and see what the entry posts to your accounts.
order: 70
keywords: [payroll voucher, salary entry, salary voucher, payroll auto fill, ctrl+f, ctrl+f4, process salary, net pay, salary payable, employer contribution, tankhwah entry]
goto: [Payroll Voucher]
screens: [voucher.entry]
keys: [Alt+G, Ctrl+F4, F2, Ctrl+F, Enter, Ctrl+D, Alt+C, Ctrl+Enter, Ctrl+A, Alt+D, Alt+X, PageUp, PageDown, Esc]
---

The **payroll voucher** is the month's salary entry. For every employee it lists the pay heads with their amounts
and the net pay. Saving it posts one balanced entry to your books: salaries as expenses, PF, ESI, PT and TDS as
amounts you owe, and the net pay to _Salary Payable_ (or to the bank if you pay at once).

> **Why:** One voucher a month replaces dozens of journal lines. `Ctrl+F` reads each employee's
> [Salary Details](/tally/doc/payroll/salary-details) and the month's [attendance](/tally/doc/payroll/attendance-voucher)
> and fills everything, PF and ESI included.

## Before you start

- Employees and their Salary Details exist, and the month's attendance voucher is saved.
- A ledger **Salary Payable** under _Current Liabilities_ is handy: the voucher picks it by itself.

## Steps (auto fill)

1. Press `Alt+G`, type **Payroll Voucher**, `Enter`. In voucher entry, `Ctrl+F4` does the same. The title is
   _Payroll Voucher Creation_.
2. Press `F2`, type the last day of the month, `30-11-2026`, and press `Enter`.
3. **Account** shows _Salary Payable_. Keep it to pay later, or pick your bank or cash ledger to book and pay in one
   step. `Alt+C` creates the ledger if you do not have it.
4. Press `Ctrl+F`. The **Payroll Auto Fill** box opens:
   - **Process for**: _Salary_.
   - **From** / **To**: the month of the voucher date (`1-Nov-26` to `30-Nov-26`). `Enter`, `Enter`.
   - **Employee/Group**: `♦ All Items`, one group, or one employee. `Enter`.
   - **Payroll ledger**: _Salary Payable_. `Enter`.
5. Every employee appears with designation and net pay, and below each the pay heads with their type
   (_Earnings_, _Deductions_, _Employer's_) and amount. The line _Period: 1-Nov-26 to 30-Nov-26_ appears at the top.
   The bottom shows **Earnings**, **Deductions** and the total net pay.
6. Change any amount if you need to (click it and type). Then type a narration, `Salary for November 2026`, press
   `Enter`, and `Y` at **Accept ?**. The bar says _Payroll No. 8 saved._

What the November voucher of the [garment unit example](/tally/doc/payroll/garment-factory-example) shows:

| Employee     |        Earnings |   Deductions |         Net Pay | Employer's (not in net pay) |
| ------------ | --------------: | -----------: | --------------: | --------------------------: |
| Priya Nair   |     1,08,000.00 |     5,020.00 |     1,02,980.00 |                    3,250.00 |
| Ramesh Yadav |       26,400.00 |     2,840.00 |       23,560.00 |                    2,860.00 |
| Sunita Devi  |       20,000.00 |     1,830.00 |       18,170.00 |                    2,470.00 |
| **Total**    | **1,54,400.00** | **9,690.00** | **1,44,710.00** |                **8,580.00** |

## What it posts

| Ledger                                     |   Debit (₹) |  Credit (₹) |
| ------------------------------------------ | ----------: | ----------: |
| Basic Pay                                  | 1,26,000.00 |             |
| HRA                                        |   25,200.00 |             |
| Stitching Piece Rate                       |    3,200.00 |             |
| Employer EPS, Employer EPF, EDLI, PF Admin |    7,930.00 |             |
| Employer ESI                               |      650.00 |             |
| Employee PF                                |             |    7,320.00 |
| Employee ESI                               |             |      150.00 |
| Professional Tax                           |             |      400.00 |
| TDS on Salary                              |             |    1,820.00 |
| PF Payable (employer's PF heads)           |             |    7,930.00 |
| ESI Payable (employer's ESI)               |             |      650.00 |
| Salary Payable (net pay)                   |             | 1,44,710.00 |

> **Good to know:** There is no separate "employer contribution" voucher. The employer's PF, EPS, EDLI, admin charges
> and ESI are booked in the same payroll voucher: debited as expenses and credited to their _Payable ledger_.

## Type it by hand

1. In a new payroll voucher, keep the **Account** and press `Enter`.
2. **Name of Employee**: type the name, `Enter`. (`Alt+C` creates a new employee in a small window.)
3. **Pay Head**: type `Basic`, `Enter`, then the amount, `Enter`. Repeat for each pay head.
4. `♦ End of List` moves to the next employee; `♦ End of List` on the employee line moves to Narration.

`Ctrl+D` removes the highlighted line (or the whole employee). `Ctrl+Enter` opens the employee or pay head under
the cursor for alteration. `Esc` asks **Quit ?** if you typed anything.

## Pay the salaries

With _Salary Payable_ as the account, pay the net salaries later with a [Payment voucher](/tally/doc/vouchers/payment):
debit _Salary Payable_, credit the bank. PF, ESI, PT and TDS are paid separately with
[Stat Payment](/tally/doc/payroll/statutory-payments).

## Change or delete a payroll voucher

Open it from the **Day Book** or from Payroll Reports → **Payroll Register** → the month → the voucher. In
alteration `Alt+D` deletes, `Alt+X` cancels it (keeps the number), `PageUp` / `PageDown` go to the previous / next
voucher, `Ctrl+A` saves.

## If something goes wrong

- **"Enter at least one employee (or press Ctrl+F: Payroll Auto Fill)."** The voucher is empty.
- **An employee is missing after auto fill.** No Salary Details for the employee or the group, the joining date is
  after the period, or the date of resignation is before it.
- **PF, ESI, PT or TDS lines are blank.** _Enable Payroll Statutory_ is off, or the pay head has no _Statutory pay
  type_. See [Common mistakes](/tally/doc/payroll/common-mistakes).
- **A payroll voucher imported from Tally XML opens read-only.** Tally XML carries no per-employee breakdown; the
  accounting entry is correct, but it cannot be edited employee by employee.

## Next steps

- [Pay slip](/tally/doc/payroll/pay-slip) — Print each employee's slip.
- [Pay PF, ESI, PT and TDS](/tally/doc/payroll/statutory-payments) — Clear what the voucher credited.
- [Payroll reports](/tally/doc/payroll/payroll-reports) — Pay sheet and register.
