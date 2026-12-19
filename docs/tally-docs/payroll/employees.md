---
title: Employees and groups
description: Create employee groups such as Stitching Unit, then each worker with joining date, PAN, UAN, ESI number and bank details.
order: 20
keywords: [employee, employee group, staff, worker, karigar, tailor, department, uan, esi number, pan, joining date, resignation, create employee, list of employees]
goto: [Create Employee Group, Alter Employee Group, Display Employee Group, List of Employee Groups, Create Employee, Alter Employee, Display Employee, List of Employees]
screens: [employeeGroup.create, employeeGroup.alter, employeeGroup.display, employeeGroup.list, employee.create, employee.alter, employee.display, employee.list]
keys: [Alt+G, Enter, Ctrl+A, Alt+S, Alt+C, Alt+D, Ctrl+Enter, F10, PageUp, PageDown, Ctrl+Q, Esc]
---

An **employee** is one person you pay. An **employee group** is a set of employees who are paid the same way, for
example _Stitching Unit_ (tailors and helpers) and _Office Staff_. Give a group its Salary Details once and every
employee under it gets them; one person with a different salary gets his or her own.

> **Why:** Groups save typing. Ten tailors on ₹15,000 need one Salary Details screen, not ten. The pay sheet and
> the auto fill can also be run for one group at a time.

## Create an employee group

1. Press `Alt+G`, type **Create Employee Group**, press `Enter` (or Gateway → `C` → `P`).
2. **Name**: `Stitching Unit`, `Enter`. **(alias)**: `Enter`.
3. **Under**: `Primary` for a top-level group, or pick a parent group. `Enter`.
4. **Define salary details**: press `Y` if everyone in the group gets the same pay heads, then `Enter`.
5. The **Accept ?** box opens. Press `Y`. With _Define salary details_ = Yes, the
   [Salary Details](/tally/doc/payroll/salary-details) screen opens for the group.

![Employee Group Creation with Define salary details set to Yes](/tally-doc/shots/payroll-employee-group-create.webp)

## Create an employee

1. `Alt+G` → **Create Employee** (or Gateway → `C` → `M`). The cursor is on **Name**.
2. Type the name, `Sunita Devi`, `Enter`, `Enter` (alias).
3. **Under**: type `Stitch` and press `Enter` for _Stitching Unit_.
4. **Date of joining**: type `1-4-2024`, `Enter`. It starts with today's date.
5. **Define salary details**: leave `No` when the group's details apply. `Yes` opens Salary Details for this person
   after saving.
6. Fill the other fields you have (table below). Click a field or press `Enter` to move.
7. Press `Ctrl+A` to save. The form clears for the next employee; `Esc` leaves.

![Employee Creation form with the name, employee number, designation, UAN and ESI number filled in](/tally-doc/shots/payroll-employee-create.webp)

| Field                                                                           | What to enter                                                                                    | Example                         |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------- |
| Name, (alias)                                                                   | Full name as on the bank account. Alias is a short name to search by.                            | `Sunita Devi`                   |
| Under                                                                           | The employee group, or Primary.                                                                  | `Stitching Unit`                |
| Date of joining                                                                 | First working day. Auto fill leaves out anyone who joins after the payroll period.               | `1-Apr-2024`                    |
| Define salary details                                                           | `Yes` only when this person's pay differs from the group's.                                      | `No`                            |
| Employee number, Designation, Function, Location                                | Shown on the pay slip and the lists.                                                             | `SU-01`, `Tailor`               |
| Gender                                                                          | Male, Female or Other. Some states charge women a different professional tax.                    | `Female`                        |
| Date of birth                                                                   | Used for EPS (stops at 58) and the income-tax slabs of senior citizens.                          | `12-3-1990`                     |
| Blood group, Father's/Mother's name, Spouse name, Address, Phone number, E-mail | Personal details for your records.                                                               | `9820012345`                    |
| Date of resignation                                                             | Last working day. The employee is left out of payroll periods that start after it.               | `30-11-2026`                    |
| Tax regime _(statutory)_                                                        | New Regime or Old Regime for TDS on salary. Old Regime shows the declarations (80C, 80D, HRA …). | `New Regime`                    |
| Previous employer salary, Previous employer TDS _(statutory)_                   | For someone who joined mid-year: salary and TDS of this year at the last job.                    | `2,40,000`, `0`                 |
| Bank account number, IFS code, Bank name, Branch                                | Where the salary is paid.                                                                        | `50100123456789`, `HDFC0001234` |
| PAN                                                                             | 10 characters like `ABCDE1234F`. Needed for Form 24Q.                                            | `ABCPD1234K`                    |
| Aadhaar number                                                                  | Up to 14 characters.                                                                             | `1234 5678 9012`                |
| UAN                                                                             | The 12-digit PF Universal Account Number. Without it the person is left out of the ECR file.     | `100200300401`                  |
| PF account number                                                               | The old member ID, if you have it.                                                               | `MHBAN00123450000000123`        |
| PF joining date, EPS applicable _(statutory)_                                   | EPS is `Yes` by default; set `No` for a member not in the pension scheme.                        | `Yes`                           |
| ESI number                                                                      | The 10-digit IP number; it goes into the ESI MC file.                                            | `3100123456`                    |
| ESI dispensary, Professional Tax applicable _(statutory)_                       | Set PT `No` for someone exempt from professional tax.                                            | `Yes`                           |

Fields marked _(statutory)_ appear only when [Enable Payroll Statutory](/tally/doc/payroll/enable-payroll) is on.

## Alter, display or list

- `Alt+G` → **Alter Employee** or **Display Employee**, type a few letters, `Enter`. The same for groups.
- `Alt+G` → **List of Employees** shows Name, Emp. No., Designation, Under and Date of Joining. **List of Employee
  Groups** shows Name, Under and the number of employees. Type to search, `Enter` alters, `Ctrl+Enter` displays,
  `Alt+C` creates, `Ctrl+Q` or `Esc` leaves.
- In alteration, `Alt+S` (**Salary Details** on the right) opens this employee's Salary Details, `PageUp` /
  `PageDown` move to the previous / next employee, `F10` opens Other Masters and `Alt+D` deletes.

> **Good to know:** In a payroll voucher you can also press `Alt+C` on the employee field to create a new
> employee in a small window ("Employee Creation (Secondary)") without leaving the voucher.

## If something goes wrong

- **"PAN must be 10 characters like ABCDE1234F."** Check the PAN; leave it blank if you do not have it yet.
- **"Cannot delete: employees are under this group."** Move them to another group first.
- **"Cannot delete: this employee has attendance or payroll vouchers."** Enter a _Date of resignation_ instead;
  the employee drops out of later months by itself.
- **No PF / ESI / tax fields.** Switch on _Enable Payroll Statutory_ in `F11`.

## Next steps

- [Pay heads](/tally/doc/payroll/pay-heads) — The parts of the salary.
- [Salary Details](/tally/doc/payroll/salary-details) — Give the group its pay heads and rates.
- [Attendance and production types](/tally/doc/payroll/attendance-types) — Present, Absent, Pieces Stitched.
