---
title: Payroll reports
description: Pay Sheet, Attendance Sheet, Payroll Statement, Employee Pay Head Breakup, Payroll Register and the statutory computation, with their keys.
order: 90
keywords: [payroll reports, pay sheet, salary sheet, attendance sheet, payroll statement, pay head breakup, payroll register, attendance register, monthly salary register, payroll statutory computation]
goto: [Pay Sheet, Attendance Sheet, Payroll Statement, Employee Pay Head Breakup, Payroll Register, Payroll Statutory Computation]
screens: [report.pay-sheet, report.attendance-sheet, report.payroll-statement, report.employee-breakup, report.payroll-register, report.payroll-vouchers, report.payroll-pick, report.payroll-stat-computation]
keys: [Alt+G, F2, Alt+F2, F4, Enter, Ctrl+E, Ctrl+P, Ctrl+Q, Esc]
---

Payroll reports read the saved attendance and payroll vouchers. Use them to check a month before paying, to
answer "how much PF did we cut this year?", and to keep a register for an inspector.

> **Why:** The Pay Sheet is the one-page summary most owners sign before salaries are paid: every employee in a
> row, every pay head in a column, totals at the bottom.

## Open the menu

Gateway → `D` (Display More Reports) → `P` **Payroll Reports**. Or press `Alt+G` and type the report name.

![Payroll Reports menu with Pay Slip, Pay Sheet, Payroll Statement, Payroll Register and the attendance reports](/tally-doc/shots/payroll-reports-menu.webp)

| Letter | Report                    | Shows                                                                                          | Default period |
| ------ | ------------------------- | ---------------------------------------------------------------------------------------------- | -------------- |
| `S`    | Pay Slip                  | One employee's slip ([details](/tally/doc/payroll/pay-slip)).                                  | Current month  |
| `P`    | Pay Sheet                 | Employees × pay heads, with Total Earnings, Total Deductions and Net Pay.                      | Current month  |
| `T`    | Payroll Statement         | One pay head for every employee (Employee, Emp. No., Amount, Grand Total).                     | Financial year |
| `R`    | Payroll Register          | Month by month: Earnings, Deductions, Net Pay and the number of vouchers.                      | Financial year |
| `E`    | Employee Pay Head Breakup | One employee: pay heads × months (Apr … Mar) with a Total column.                              | Financial year |
| `A`    | Attendance Sheet          | Employees × attendance and production types, with units and a Grand Total.                     | Current month  |
| `G`    | Attendance Register       | The list of attendance vouchers.                                                               | —              |
| `U`    | Statutory Reports         | PF, ESI, PT, Form 24Q, Form 16 and the statutory computation (only with Payroll Statutory on). | —              |

## Keys in these reports

| Key                 | Pay Sheet                | Payroll Statement   | Breakup            | Register                      |
| ------------------- | ------------------------ | ------------------- | ------------------ | ----------------------------- |
| `F2` / `Alt+F2`     | Change the period        | Change the period   | Change the period  | Change the period             |
| `F4`                | Choose an employee group | Choose a pay head   | Choose an employee | —                             |
| `Enter`             | Pay Slip of the row      | Pay Slip of the row | —                  | Payroll vouchers of the month |
| `Ctrl+E` / `Ctrl+P` | Export / print           | Export / print      | Export / print     | Export / print                |
| `Esc` / `Ctrl+Q`    | Back                     | Back                | Back               | Back                          |

The **Payroll Statement** and the **Employee Pay Head Breakup** first ask for the pay head or the employee
(_Name of Pay Head_ / _Name of Employee_). Type a few letters and press `Enter`.

## Payroll Register → vouchers

1. `Alt+G` → **Payroll Register**. Twelve rows, April to March, with a Grand Total.
2. Move to _November_ and press `Enter`. The **Payroll Vouchers** of the month open (Date, Vch Type, Vch No.,
   Employees, Net Pay).
3. `Enter` on a voucher opens it in _Payroll Voucher Alteration_.

In the [garment unit example](/tally/doc/payroll/garment-factory-example) the register shows ₹1,52,400 of earnings
every month from April to October and ₹1,54,400 in November (the piece rate), with net pay ₹1,44,710 in November.

## Payroll Statutory Computation

`Alt+G` → **Payroll Statutory Computation** (or Statutory Reports → `C`) lists, for the month, what the payroll
vouchers made you owe for **Provident Fund**, **Employee State Insurance**, **Professional Tax** and **Income Tax
(TDS on Salary)**, with columns _Liability_, _Paid_ and _Balance_, and _Paid up to_ the current date. `Enter` on a
row opens its details (for PF, the PF Monthly Statement). How to clear the balance is on
[Pay PF, ESI, PT and TDS](/tally/doc/payroll/statutory-payments).

## If something goes wrong

- **No Payroll Reports in the menu.** _Maintain Payroll_ is off ([Enable payroll](/tally/doc/payroll/enable-payroll)).
- **No Statutory Reports.** _Enable Payroll Statutory_ is off.
- **A report is empty.** Press `F2`: the default period is the month (or year) of the current date.
- **The pay sheet is very wide.** It scrolls sideways; `Ctrl+E` exports it to Excel for printing on A3.

## Next steps

- [Pay slip](/tally/doc/payroll/pay-slip) — Print one employee's slip.
- [PF and ESI](/tally/doc/payroll/pf-esi) — The statutory statements and upload files.
- [Export a report](/tally/doc/data/export-report) — Excel, PDF and other formats.
