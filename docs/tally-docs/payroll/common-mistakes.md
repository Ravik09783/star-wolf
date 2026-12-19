---
title: Common payroll mistakes
description: Fix a zero Basic Pay, missing PF or ESI lines, a wrong TDS, a new joiner paid for the full month, and know what to do at year end.
order: 160
keywords: [payroll mistakes, salary zero, pf not coming, esi not coming, tds wrong, new joiner, resigned employee, year end payroll, march payroll, form 16, payroll problems, galti]
---

Most payroll problems come from four places: the order of lines in Salary Details, the attendance voucher, the
statutory switch, and dates. Check them in that order.

> **Why:** A payroll mistake repeats every month until it is found. Five minutes with the Pay Sheet before paying
> salaries saves a month of corrections.

## The salary is wrong

| What you see                               | Why                                                                                    | Fix                                                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Basic Pay is **0**                         | Basic Pay counts _Present_ days and no attendance was entered for the month.           | Enter the attendance voucher, or make Basic Pay count _Absent_ days instead ([pay heads](/tally/doc/payroll/pay-heads)). |
| Full salary although the person was absent | The attendance voucher is dated in another month, or Basic Pay is not _On Attendance_. | Date the attendance voucher inside the payroll month; check the pay head.                                                |
| A new joiner gets the whole month          | Auto fill does not pro-rate by the joining date.                                       | Enter the days before joining as _Absent_ in that month's attendance voucher.                                            |
| Someone is missing from the auto fill      | No Salary Details (own or group's), joined after the period, or resigned before it.    | Open [Salary Details](/tally/doc/payroll/salary-details); check the dates on the employee.                               |
| Piece-rate pay is 0                        | No _Pieces Stitched_ in the attendance voucher, or no rate in Salary Details.          | Enter the pieces; give the On Production line its rate per piece.                                                        |
| A raise did not apply                      | The new effective date is after the payroll month's last day.                          | `Alt+N` in Salary Details with the right _Effective From_.                                                               |

## Statutory lines are wrong

| What you see                                 | Why                                                                                                         | Fix                                                                                        |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| PF, ESI, PT and TDS are all blank            | _Enable Payroll Statutory_ is off, or the pay heads have no _Statutory pay type_.                           | `F11`, then alter the pay heads ([Enable payroll](/tally/doc/payroll/enable-payroll)).     |
| ESI, PT or TDS is 0 but PF is fine           | Those lines are **above** the earnings in Salary Details; they see no earnings.                             | Move the earnings to the top.                                                              |
| PF is not on ₹25,000 in October 2026         | The PF wage ceiling in Statutory Details is a custom amount (not 15,000 or 25,000), so it is used as typed. | Set it back to `25,000` so each month follows the law.                                     |
| ESI keeps coming after a raise above ₹21,000 | The contribution-period rule: covered in April or October means covered to the end of that period.          | Nothing to fix; it stops from the next period (October or April).                          |
| TDS is too low for a high earner             | Payroll started mid-year, so earlier months are missing from the projection.                                | Enter the earlier months' payroll, or the previous employer's salary and TDS for a joiner. |
| ECR file misses a person                     | No UAN on the employee.                                                                                     | Enter the 12-digit UAN.                                                                    |

## Accounting checks

- **Salary Payable does not come back to zero.** Pay the net salaries with a Payment voucher debiting _Salary
  Payable_. Check it in the ledger's report.
- **PF Payable, ESI Payable or TDS on Salary keep a balance.** A month was not paid with Stat Payment, or a payment
  was booked as a plain journal for another period. See
  [Pay PF, ESI, PT and TDS](/tally/doc/payroll/statutory-payments).
- **You changed a saved payroll voucher.** The PF statement, pay slips and Form 24Q follow automatically; download
  the ECR file again if you had not uploaded it yet.

## Year end (March)

1. Run the **March** payroll as usual. TDS in March clears whatever tax of the year is still due, so it can be
   higher than other months.
2. In Maharashtra the February payroll cuts ₹300 PT instead of ₹200 (Karnataka too, from 2025-26). In Tamil Nadu
   PT is cut only in September and March.
3. Open **Form 24Q** for Q4 and press `F8` for **Annexure II** (each employee's salary and tax for the year).
4. Open **Form 16** for each employee after the March voucher is saved; earlier it shows only part of the year.
5. Pay March's PF, ESI, PT and TDS with Stat Payment.
6. In April the ESI contribution period starts again: employees now above ₹21,000 drop out of ESI.

> **Good to know:** Nothing in payroll needs a year-end "closing". Employees, pay heads and Salary Details carry on
> into the new financial year; only the reports start again from April.

## Next steps

- [Example: a garment unit's month](/tally/doc/payroll/garment-factory-example) — A correct month to compare with.
- [Payroll reports](/tally/doc/payroll/payroll-reports) — The Pay Sheet and Register for checking.
- [Income tax on salary](/tally/doc/payroll/income-tax) — The projection and Form 16.
