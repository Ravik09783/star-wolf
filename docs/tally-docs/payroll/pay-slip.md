---
title: Pay slip
description: Show, print or export an employee's pay slip for a month, with attendance, earnings, deductions, net pay in words and employer's contributions.
order: 80
keywords: [pay slip, payslip, salary slip, print pay slip, salary certificate, tankhwah parchi, ctrl+p, f4 employee]
goto: [Pay Slip]
screens: [report.pay-slip]
keys: [Alt+G, F2, F4, PageUp, PageDown, Ctrl+P, Ctrl+E, Esc]
---

A **pay slip** is the page you hand each employee every month: what was earned, what was cut and what was paid.
The app builds it from the saved payroll vouchers of the month.

> **Why:** Workers need a pay slip for a bank loan, a rented room or a new job. It also shows them how PF and ESI
> were worked out, which avoids arguments on pay day.

## Steps

1. Press `Alt+G`, type **Pay Slip**, press `Enter`. (Or Gateway → `D` → `P` Payroll Reports → `S`.)
2. **Name of Employee**: the _List of Employees_ opens. Type `Sunita` and press `Enter`.
3. The pay slip of the current month opens. Press `F2` to choose another month or period.
4. `PageDown` / `PageUp` show the next / previous employee; `F4` picks another employee by name.
5. Press `Ctrl+P` to print. A printable page opens; print it, or choose _Save as PDF_ in the print box.

What it shows for Sunita Devi, November 2026, in the [garment unit example](/tally/doc/payroll/garment-factory-example):

| Part                     | Shows                                                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Header                   | Company name and address, _Pay Slip for November 2026_                                                           |
| Employee                 | Name, Employee No. _SU-01_, Designation _Tailor_, Group _Stitching Unit_, Date of Joining, PAN / UAN             |
| Attendance               | _Absent 2 Days, Pieces Stitched 640 Pcs_                                                                         |
| Earnings                 | Basic Pay 14,000.00 · HRA 2,800.00 · Stitching Piece Rate 3,200.00 · **Total Earnings 20,000.00**                |
| Deductions               | Employee ESI 150.00 · Employee PF 1,680.00 · **Total Deductions 1,830.00**                                       |
| Net Pay                  | **18,170.00** and _INR Eighteen Thousand One Hundred Seventy Only_                                               |
| Employer's contributions | EDLI Contribution 70.00, Employer EPF 514.00, Employer EPS 1,166.00, Employer ESI 650.00, PF Admin Charges 70.00 |

> **Good to know:** The names on the slip are the pay head names, or the _Name to be displayed in payslip_ you set
> on the [pay head](/tally/doc/payroll/pay-heads). Employer's contributions are listed for information only; they
> are not part of the net pay.

## Other ways to open it

- From the **Pay Sheet**, highlight an employee and press `Enter`.
- From the **PF Monthly Statement** or the **Payroll Statement**, `Enter` on a row opens that employee's slip.

## Export or share

`Ctrl+E` exports the slip (Earnings | Amount | Deductions | Amount) to Excel or PDF. See
[Export a report](/tally/doc/data/export-report) and [Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp).

## If something goes wrong

- **The slip is empty.** No payroll voucher for that employee in the period. Press `F2` and pick the month you paid.
- **A deduction is missing.** It was zero that month (for example ESI above the ₹21,000 limit, or a woman's PT in
  Maharashtra up to ₹25,000). Zero lines are not printed.

## Next steps

- [Payroll reports](/tally/doc/payroll/payroll-reports) — The pay sheet and other statements.
- [Payroll voucher](/tally/doc/payroll/payroll-voucher) — Change an amount and the slip follows.
- [Print a report](/tally/doc/data/print-report) — Printer and paper settings.
