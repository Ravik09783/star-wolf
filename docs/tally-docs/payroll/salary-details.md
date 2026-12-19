---
title: Salary Details
description: Give an employee group or one employee its pay heads and rates from a date, and record a raise with a new effective date.
order: 50
keywords: [salary details, salary structure, ctc, pay structure, rate, increment, raise, effective date, salary badhana, alt+n]
goto: [Salary Details]
screens: [payroll.salary, payroll.salary.pick]
keys: [Alt+G, Enter, Ctrl+A, Ctrl+D, Alt+N, Alt+R, PageUp, PageDown, Alt+S, Esc]
---

**Salary Details** is the list of pay heads one employee (or a whole group) gets, in order, with a rate for each:
Basic Pay ₹15,000, HRA (20% of Basic, no rate needed), Employee PF, and so on. The payroll voucher's auto fill reads
it every month.

> **Why:** Salary Details is the "salary structure" or CTC sheet of the app. Set it on the group, and every tailor
> in _Stitching Unit_ is paid the same way. A raise from October is a new **effective date**; September's salary
> still uses the old rate.

## Open it

- `Alt+G` → **Salary Details**. The **Salary Details of** box lists _Employee Groups_ and _Employees_. Type a few
  letters and press `Enter`.
- Or: on an employee group or employee with _Define salary details_ = Yes, it opens right after you save the master.
- Or: in **Alter Employee**, press `Alt+S` (Salary Details).

## Steps

1. **Effective From**: the first date these rates apply, for example `1-4-2026`. `Enter`.
2. **Pay Head**: type `Basic` and press `Enter`. **Rate**: `15000`, `Enter`. The **Per** column shows _Months_ (or
   _Days_ for a daily-rated head).
3. Next line: `HRA`, `Enter`. A computed head needs no rate; the cursor goes to the next line by itself.
4. Add every pay head in the order it should be worked out: **earnings first**, then the deductions and the
   employer's contributions that are computed on them.
5. On the empty line pick `♦ End of List` and press `Enter`. The **Accept ?** box opens; press `Y`. Or press `Ctrl+A`.

This is what the _Stitching Unit_ group of the [garment unit example](/tally/doc/payroll/garment-factory-example)
looks like (abridged):

| Pay Head                                   | Rate      | Per    | Calculation Type  | Computed On         |
| ------------------------------------------ | --------- | ------ | ----------------- | ------------------- |
| Basic Pay                                  | 15,000.00 | Months | On Attendance     |                     |
| HRA                                        |           |        | As Computed Value | 20 % on Basic Pay   |
| Stitching Piece Rate                       | 5.00      | Unit   | On Production     |                     |
| Employee PF                                |           |        | As Computed Value | on Basic Pay        |
| Employee ESI                               |           |        | As Computed Value | on Current Earnings |
| Professional Tax                           |           |        | As Computed Value | on Current Earnings |
| TDS on Salary                              |           |        | As Computed Value | on Current Earnings |
| Employer EPS / EPF, EDLI, PF Admin Charges |           |        | As Computed Value | on Basic Pay        |
| Employer ESI                               |           |        | As Computed Value | on Current Earnings |

| Column           | Shows                                                                                         | Example                  |
| ---------------- | --------------------------------------------------------------------------------------------- | ------------------------ |
| Pay Head         | The pay head; pick it from the list (`Alt+C` creates one).                                    | `Basic Pay`              |
| Rate             | Monthly (or daily) amount for On Attendance, Flat Rate, On Production and User Defined heads. | `15,000.00`              |
| Per              | Months or Days from the pay head's calculation period; _Unit_ for an On Production head.      | `Months`                 |
| Pay Head Type    | From the pay head.                                                                            | `Earnings for Employees` |
| Calculation Type | From the pay head.                                                                            | `As Computed Value`      |
| Computed On      | For computed heads: the formula and slab.                                                     | `20 % on Basic Pay`      |

> **Good to know:** For an **On Production** head the rate is per unit: ₹5 per piece for _Stitching Piece Rate_.
> For **As User Defined Value** the rate is only the default amount; you can change it in each payroll voucher.

## Group or employee?

An employee without his or her own Salary Details takes the group's. Opening Salary Details for such an employee
shows the group's lines with the note _Salary details of the group "Stitching Unit" — accept to keep them as this
employee's own._ Accept only if this person should keep a separate structure from now on; later changes to the
group will then not reach this employee.

## A raise from a date

1. Open the Salary Details of the group or the employee.
2. Press `Alt+N` (**New Effective Date**). The current lines are copied and **Effective dates** at the top lists the
   dates you have.
3. Type the new **Effective From**, for example `1-10-2026`, `Enter`.
4. Change the rate of Basic Pay to `16000` and press `Ctrl+A`.

`PageUp` / `PageDown` step between the effective dates, `Alt+R` removes the date shown, `Ctrl+D` removes the
highlighted line. The payroll uses the latest effective date on or before the last day of the payroll period.

## If something goes wrong

- **An employee is missing from the payroll auto fill.** Neither the employee nor the group has Salary Details.
  Open Salary Details for one of them.
- **ESI or professional tax is zero for everyone.** The earnings lines are below the statutory lines. Move Basic
  Pay, HRA and the piece rate above them (remove with `Ctrl+D` and add again at the right place).
- **Esc asks "Quit ?"** You changed something; press `N` to stay and `Ctrl+A` to save, or `Y` to drop the changes.

## Next steps

- [Attendance voucher](/tally/doc/payroll/attendance-voucher) — Enter the month's absences and pieces.
- [Payroll voucher](/tally/doc/payroll/payroll-voucher) — Let auto fill compute everyone's pay.
- [Pay heads](/tally/doc/payroll/pay-heads) — Change how a line is worked out.
