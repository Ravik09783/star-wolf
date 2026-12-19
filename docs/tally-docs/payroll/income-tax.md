---
title: Income tax on salary
description: TDS on salary (section 192 / 392), new and old regime slabs, declarations, monthly TDS, Form 24Q (Form 138) and Form 16 (Form 130).
order: 130
keywords: [income tax on salary, tds on salary, section 192, section 392, new regime, old regime, 80c, 80d, hra exemption, standard deduction, rebate 87a, section 156, form 24q, form 138, form 16, form 130, salary tds]
goto: [Form 24Q, Form 16]
screens: [report.form-24q, report.form-16]
keys: [Alt+G, F2, F4, F8, PageUp, PageDown, Enter, Ctrl+E, Ctrl+P, Esc]
---

When an employee's yearly salary is above the tax-free limit, you must cut **income tax (TDS on salary)** every
month, pay it to the government, file a quarterly statement and give the employee a yearly certificate. The app
works out the monthly amount, lists it for the quarterly statement and prints the certificate's salary part.

> **Why:** TDS on salary is spread over the year. If you start late or the salary changes, the app recalculates:
> each month it takes the tax for the whole year, subtracts what was already cut, and divides the rest by the months
> left.

## Names change on 1-Apr-2026

The **Income-tax Act 2025** replaced the 1961 Act from 1 April 2026. The app picks the names by the payroll's
financial year; the rules for salary did not change.

| Item                | Up to FY 2025-26 (1961 Act) | From tax year 2026-27 (2025 Act) |
| ------------------- | --------------------------- | -------------------------------- |
| TDS on salary       | Section 192                 | Section 392                      |
| Quarterly statement | Form 24Q                    | Form 138                         |
| Yearly certificate  | Form 16                     | Form 130                         |
| New regime          | Section 115BAC              | Section 202                      |
| Rebate              | Section 87A                 | Section 156                      |

`Alt+G` still finds them as **Form 24Q** and **Form 16**; the report titles show _Form 138_ and _Form 130_ for
2026-27.

## Set it up

1. In [Payroll Statutory Details](/tally/doc/payroll/statutory-details) enter the **TAN**, the person responsible
   and the **Default tax regime** (New Regime unless your CA says otherwise).
2. Create a pay head _TDS on Salary_: _Employees' Statutory Deductions_, statutory pay type **Income Tax**, Compute
   _On Current Earnings Total_. Put it in Salary Details below all the earnings.
3. On each [employee](/tally/doc/payroll/employees) enter the **PAN**, **Date of birth** and **Tax regime**. With
   _Old Regime_ the declarations appear (below). For someone who joined this year, enter **Previous employer
   salary** and **Previous employer TDS**.

## The tax the app uses

**New regime** (FY 2025-26 and tax year 2026-27): standard deduction ₹75,000; slabs

| Taxable income         | Rate |
| ---------------------- | ---: |
| Up to ₹4,00,000        |  Nil |
| ₹4,00,001 – 8,00,000   |   5% |
| ₹8,00,001 – 12,00,000  |  10% |
| ₹12,00,001 – 16,00,000 |  15% |
| ₹16,00,001 – 20,00,000 |  20% |
| ₹20,00,001 – 24,00,000 |  25% |
| Above ₹24,00,000       |  30% |

Rebate up to ₹60,000 when taxable income is up to ₹12 lakh, so no tax up to ₹12 lakh; just above it, _marginal
relief_ keeps the tax from exceeding the income above ₹12 lakh. Earlier years use their own slabs: FY 2024-25
(3/7/10/12/15 lakh, standard deduction ₹75,000, rebate ₹25,000 up to ₹7 lakh) and FY 2023-24 (3/6/9/12/15 lakh,
standard deduction ₹50,000, rebate ₹25,000 up to ₹7 lakh).

**Old regime**: standard deduction ₹50,000; nil up to ₹2,50,000 (₹3,00,000 at 60+, ₹5,00,000 at 80+), 5% up to
₹5,00,000, 20% up to ₹10,00,000, 30% above; rebate up to ₹12,500 when taxable income is up to ₹5 lakh. The
employee's declarations are deducted:

| Field on the employee            | Limit the app applies |
| -------------------------------- | --------------------- |
| Section 80C (PF, LIC, ELSS …)    | ₹1,50,000             |
| Section 80CCD(1B) (NPS)          | ₹50,000               |
| Section 80D (medical insurance)  | ₹1,00,000             |
| HRA exemption                    | as declared           |
| Interest on housing loan         | ₹2,00,000             |
| Other deductions                 | as declared           |
| Professional tax cut in the year | ₹2,500                |

Both regimes: surcharge 10% above ₹50 lakh, 15% above ₹1 crore, 25% above ₹2 crore, and above ₹5 crore 25% (new) or
37% (old), with marginal relief; health and education cess 4%. Taxable income and the tax are rounded to ₹10.

## Monthly TDS

For each employee, in each payroll voucher:

1. **Projected salary** = salary in this year's payroll vouchers so far + this month's earnings × the months left
   (this month included) + previous employer salary.
2. **Tax for the year** on that, by the employee's regime and age.
3. **This month's TDS** = (tax for the year − TDS already cut − previous employer TDS) ÷ months left, to the rupee.

Example: Priya Nair, ₹1,08,000 a month, new regime, payroll since April 2026. ₹12,96,000 − ₹75,000 = ₹12,21,000
taxable → tax ₹63,150 → marginal relief brings it to ₹21,000 → cess ₹840 → **₹21,840 for the year, ₹1,820 a
month**. A colleague on ₹1,25,000 a month (₹15 lakh a year) pays ₹97,500 a year, ₹8,125 a month.

> **Warning:** The projection only knows the payroll vouchers in the app. If you start using payroll in November,
> the app assumes there was no salary from April to October and cuts too little. Start in April, or enter the
> months already paid.

## Form 24Q (Form 138)

1. `Alt+G` → **Form 24Q** (or Statutory Reports → `2`). The quarter of the current date opens, for example _Q3 FY
   2026-27 · TAN: MUMS12345A_, 1-Oct-26 to 31-Dec-26.
2. `F4` (**Quarter**) picks another quarter.
3. **Annexure I** lists each payment: Sl., Name of Employee, PAN, Date of Payment, Amount Paid/Credited, Tax
   Deducted, Deposited on, Challan / Reference. _Deposited on_ and the challan come from your
   [income-tax payments](/tally/doc/payroll/statutory-payments).
4. In Q4 (January–March), `F8` switches to **Annexure II**: each employee's salary and tax for the whole year.
5. `Enter` on a row opens that employee's Form 16. `Ctrl+E` exports the table.

> **Good to know:** The app prepares the figures. Filing the statement still needs the government's RPU/FVU utility
> (or your CA's software): export with `Ctrl+E` and copy the figures there. The app does not make the `.fvu` file.

## Form 16 (Form 130) Part B

1. `Alt+G` → **Form 16** (or Statutory Reports → `1`), pick the employee. `F4` changes the employee,
   `PageUp` / `PageDown` go to the previous / next one, `F2` changes the year.
2. It shows the regime and TAN, then: gross salary as per section 17(1), HRA exemption, standard deduction u/s
   16(ia), income chargeable under "Salaries", deductions (80C, 80D …), total taxable income, tax on total income,
   rebate under section 156 (87A before 2026-27), surcharge, cess (4%), tax payable (rounded u/s 288B), tax
   deducted at source and the balance (or _tax deducted in excess_).
3. `Ctrl+P` prints it for the employee.

Open Form 16 after the March payroll: before that it counts only the months saved so far, and the tax looks lower
than the TDS cut. Part A (the TDS certificate itself) comes from the TRACES portal.

## If something goes wrong

- **TDS is zero for a high earner.** The _TDS on Salary_ head has no statutory type _Income Tax_, it is above the
  earnings in Salary Details, or the projection is low because earlier months are missing.
- **The PAN column is blank in Form 24Q.** Enter the PAN on the employee.
- **The employee changed regime mid-year.** Change _Tax regime_ on the employee; the next month's TDS is worked out
  again for the whole year.

## Next steps

- [Pay PF, ESI, PT and TDS](/tally/doc/payroll/statutory-payments) — Pay the month's TDS with challan details.
- [TDS in 5 minutes](/tally/doc/tds-tcs/tds-basics) — TDS on payments to contractors and professionals.
- [Employees and groups](/tally/doc/payroll/employees) — Regime and declarations on the employee.
