---
title: 15. Payroll for a small team
description: Switch payroll on, make an employee group, employees and pay heads, run one month's salary with Ctrl+F, and see how PF and ESI are worked out and paid.
order: 150
keywords: [payroll, salary, employee, pay head, basic, hra, pf, esi, professional tax, pay slip, attendance, piece rate, tankhwah, vetan, karigar, staff salary]
---

> **In this chapter:**
>
> - The payroll words: employee group, pay head, salary details, attendance.
> - Switch payroll on and make a group, an employee and pay heads.
> - Run a month's salary with one payroll voucher and `Ctrl+F`.
> - How PF, ESI and professional tax are cut and paid.

## Why this matters

A garment unit with 10 tailors and an office has salaries, overtime, piece rates, PF and ESI every month. Doing it on
paper means mistakes in the most sensitive figure in the business: people's pay. Payroll in the app works out every
salary from rules you set once, makes pay slips, and posts the total to your books so the Profit & Loss shows the real
wage cost.

> **Good to know:** If you pay only two or three people a fixed amount, you do not need payroll at all: a Payment
> voucher (`F5`) to the **Salaries** ledger is enough. Use payroll when attendance, piece rates or PF/ESI come in.

## The words

| Word               | Meaning                                                                       | Example                          |
| ------------------ | ----------------------------------------------------------------------------- | -------------------------------- |
| **Employee group** | People paid by the same rules                                                 | Stitching Unit, Office Staff     |
| **Pay head**       | One part of the salary: an earning, a deduction or an employer's contribution | Basic Pay, HRA, Employee PF      |
| **Salary details** | Which pay heads apply to a group or a person, and at what rate, from a date   | Basic ₹15,000, HRA 20 % of Basic |
| **Attendance**     | Days present or absent, or pieces made, that some pay heads depend on         | 2 days absent, 640 pieces        |

## Step 1: switch payroll on

1. Press `F11`. In the **Payroll** block set **Maintain Payroll** to `Y`.
2. If you pay PF, ESI or professional tax, also set **Enable Payroll Statutory** to `Y`.
3. Press `Ctrl+A`. With statutory on, the **Payroll Statutory Details** screen opens next for your PF code, ESI code and
   PT registration. Fill what you have and press `Ctrl+A`.

![Company Features (F11) with Maintain Payroll and Enable Payroll Statutory set to Yes](/tally-doc/shots/learn-payroll-features.webp)

## Step 2: pay heads, group, employee

1. **Pay heads**: `Alt+G`, **Create Pay Head**. Make **Basic Pay** (type _Earnings for Employees_, calculation _On
   Attendance_) and **HRA** (_Earnings for Employees_, _As Computed Value_, 20 % of Basic Pay). With statutory on, add
   **Employee PF** and **Employee ESI** (_Employees' Statutory Deductions_). Save each with `Ctrl+A`.
2. **Group**: `Alt+G`, **Create Employee Group**. **Name** `Stitching Unit`, **Under** `Primary`, **Define salary
   details** `Y`. Press `Y` at **Accept ?**. The **Salary Details** screen opens for the group.
3. In **Salary Details** pick the pay heads and their rates from 1-Apr-26: Basic Pay ₹15,000 a month, HRA, Employee PF,
   Employee ESI. `Ctrl+A`.
4. **Employee**: `Alt+G`, **Create Employee**. **Name** `Sunita Devi`, **Under** `Stitching Unit`, **Date of joining**
   `1-4-2024`, designation **Tailor**, and her PF **UAN** and ESI number if she has them. `Ctrl+A`.

## Step 3: one month's salary

1. At month-end, record attendance if pay depends on it: `Alt+G`, **Attendance Voucher**, absent days or pieces per
   employee.
2. `Alt+G`, **Payroll Voucher**. Press `F2` and type the last day of the month, for example `30-11-2026`.
3. **Account** shows **Salary Payable** (you pay later). Press `Ctrl+F`. The **Payroll Auto Fill** box asks the period
   (the month), **Employee/Group** (**♦ All Items** or one group) and the payroll ledger. Accept each with `Enter`.
4. Every employee appears with each pay head worked out: for Sunita Devi on ₹15,000 Basic with 2 days absent, Basic
   ₹14,000, HRA ₹2,800, Employee PF and ESI cut, and her **Net Pay**.
5. Type a narration, `Salary for November 2026`, and press `Ctrl+A`.

The voucher posts the gross salary as an expense, the deductions to PF and ESI payable, and the net pay to Salary
Payable.

## Step 4: PF, ESI and PT in plain words

| Deduction            | Who                                     | How much (simple case)                                                  |
| -------------------- | --------------------------------------- | ----------------------------------------------------------------------- |
| **PF**               | Most employees                          | 12 % of Basic from the employee; 12 % from you (split into EPS and EPF) |
| **ESI**              | Employees earning up to ₹21,000 a month | 0.75 % of gross from the employee; 3.25 % from you                      |
| **Professional tax** | Depends on the state and salary         | In Maharashtra, ₹200 a month for most salaries (₹300 in February)       |

You do not calculate these: the pay heads do, from the rules in the app.

## Step 5: pay and report

1. Pay the salaries: a Payment voucher debiting **Salary Payable**, credited to the bank.
2. Pay PF, ESI and PT by the 15th of next month (PT dates vary by state): Payment voucher, `Ctrl+F` (Stat Payment), the
   tax type and the month.
3. Reports: `Alt+G`, **Pay Slip** (print or WhatsApp to each employee), **Pay Sheet**, **PF Monthly Statement** (with
   the ECR file for the PF portal) and **ESI Monthly Contribution**.

## Checkpoint

**1. Where do you set that HRA is 20 % of Basic?**

**Answer:** In the **HRA** pay head (calculation _As Computed Value_) and in the group's **Salary Details**.

**2. A tailor earns ₹25,000 gross. Is ESI cut?**

**Answer:** No. ESI applies only up to ₹21,000 a month gross.

**3. Which key fills every employee's salary into the payroll voucher?**

**Answer:** `Ctrl+F` (Payroll Auto Fill).

## Next steps

- [Chapter 16: Banking](/tally/doc/learn/16-banking) — Match your books with the bank statement.
- [Example: a garment unit's month](/tally/doc/payroll/garment-factory-example) — Three employees, one month, every figure.
- [Payroll overview](/tally/doc/payroll) — Every payroll screen and report.
- [PF and ESI](/tally/doc/payroll/pf-esi) — Rates, ceilings and the portal files.
