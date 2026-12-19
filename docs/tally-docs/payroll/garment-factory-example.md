---
title: "Example: a garment unit's month"
description: One full payroll month for a small stitching unit, from masters to pay slips, PF ECR, ESI, PT, TDS and the challans, with the figures the app produces.
order: 150
keywords: [payroll example, garment factory payroll, stitching unit salary, tailor salary, piece rate example, karigar salary, worked example, november payroll]
---

This page follows **Sample Garments Pvt. Ltd.** (Maharashtra) through November 2026. It has three employees, pays
tailors by the month plus a piece rate, and is registered for PF, ESI and PT. Every figure below is what the app
showed on screen.

> **Why:** Seeing one real month end to end is the fastest way to understand payroll. Copy this setup and change the
> names and rates to yours.

## 1. The setup (done once)

**F11**: Maintain Payroll = Yes, Enable Payroll Statutory = Yes. **Payroll Statutory Details**: PF code
`MHBAN0012345000`, ESI code `31000123450000999`, PT state Maharashtra, TAN `MUMS12345A`, New Regime.
([Enable payroll](/tally/doc/payroll/enable-payroll), [Statutory Details](/tally/doc/payroll/statutory-details))

**Attendance types**: _Absent_ (Leave without Pay), _Pieces Stitched_ (Production, Pcs).
([Attendance types](/tally/doc/payroll/attendance-types))

**Ledgers** under Current Liabilities: _Salary Payable_, _PF Payable_, _ESI Payable_.

**Pay heads** ([Pay heads](/tally/doc/payroll/pay-heads)):

| Pay head                             | Type                               | Calculation                                                   |
| ------------------------------------ | ---------------------------------- | ------------------------------------------------------------- |
| Basic Pay                            | Earnings for Employees             | On Attendance, _without pay_ = Absent, Months, calendar       |
| HRA                                  | Earnings for Employees             | As Computed Value, 20% of Basic Pay                           |
| Stitching Piece Rate                 | Earnings for Employees             | On Production, Pieces Stitched                                |
| Employee PF                          | Employees' Statutory Deductions    | PF Account (A/c No. 1), on Basic Pay                          |
| Employee ESI                         | Employees' Statutory Deductions    | Employee State Insurance, on current earnings                 |
| Professional Tax                     | Employees' Statutory Deductions    | Professional Tax, on current earnings                         |
| TDS on Salary                        | Employees' Statutory Deductions    | Income Tax, on current earnings                               |
| Employer EPS / Employer EPF          | Employer's Statutory Contributions | EPS (A/c 10) / PF (A/c 1), on Basic Pay; payable _PF Payable_ |
| EDLI Contribution / PF Admin Charges | Employer's Other Charges           | A/c 21 / A/c 2, on Basic Pay; payable _PF Payable_            |
| Employer ESI                         | Employer's Statutory Contributions | Employee State Insurance; payable _ESI Payable_               |

**Employees** ([Employees](/tally/doc/payroll/employees)) and **Salary Details** ([Salary Details](/tally/doc/payroll/salary-details)):

| Employee     | Group          | Details                                 | Salary Details                                         |
| ------------ | -------------- | --------------------------------------- | ------------------------------------------------------ |
| Sunita Devi  | Stitching Unit | Tailor, female, UAN, ESI IP number, PAN | The group's: Basic ₹15,000, HRA, piece rate ₹5 a piece |
| Ramesh Yadav | Stitching Unit | Cutting Master, male, UAN, PAN          | Own: Basic ₹22,000, HRA (no piece rate)                |
| Priya Nair   | Office Staff   | Production Manager, female, UAN, PAN    | Own: Basic ₹90,000, HRA                                |

All three have the statutory pay heads below the earnings. Payroll has been run every month since April 2026, and
each month's PF, ESI, PT and TDS was paid with Stat Payment.

## 2. November attendance

[Attendance voucher](/tally/doc/payroll/attendance-voucher) dated 30-Nov-2026: **Sunita Devi** — Absent 2 days,
Pieces Stitched 640 pcs. Nobody else was absent, so nobody else is entered.

## 3. November payroll

[Payroll voucher](/tally/doc/payroll/payroll-voucher) dated 30-Nov-2026, Account _Salary Payable_, `Ctrl+F` for
all employees:

| Pay head             |   Sunita Devi |  Ramesh Yadav |      Priya Nair |
| -------------------- | ------------: | ------------: | --------------: |
| Basic Pay            |     14,000.00 |     22,000.00 |       90,000.00 |
| HRA                  |      2,800.00 |      4,400.00 |       18,000.00 |
| Stitching Piece Rate |      3,200.00 |               |                 |
| **Gross**            | **20,000.00** | **26,400.00** | **1,08,000.00** |
| Employee PF          |      1,680.00 |      2,640.00 |        3,000.00 |
| Employee ESI         |        150.00 |               |                 |
| Professional Tax     |               |        200.00 |          200.00 |
| TDS on Salary        |               |               |        1,820.00 |
| **Net Pay**          | **18,170.00** | **23,560.00** | **1,02,980.00** |
| Employer EPS / EPF   |   1,166 / 514 |   1,833 / 807 |     2,083 / 917 |
| EDLI / PF admin      |       70 / 70 |     110 / 110 |       125 / 125 |
| Employer ESI         |        650.00 |               |                 |

Why these numbers:

- **Sunita**: Basic ₹15,000 × 28 ÷ 30 days = ₹14,000 (2 days absent). HRA 20% = ₹2,800. 640 pieces × ₹5 = ₹3,200.
  PF 12% of ₹14,000. ESI 0.75% of ₹20,000 (gross up to ₹21,000), employer 3.25% = ₹650. PT nil: in Maharashtra a
  woman pays nothing up to ₹25,000.
- **Ramesh**: PF 12% of ₹22,000. Since 17-Sep-2026 the ceiling is ₹25,000, so all of his basic counts (it was
  capped at ₹15,000 until August). No ESI: his gross is above ₹21,000. PT ₹200.
- **Priya**: PF on the ₹25,000 ceiling = ₹3,000; EPS 8.33% of ₹25,000 = ₹2,083. TDS: ₹12,96,000 a year under the
  new regime → ₹21,840 → ₹1,820 a month ([why](/tally/doc/payroll/income-tax)).

Total: earnings ₹1,54,400, deductions ₹9,690, net pay **₹1,44,710** credited to _Salary Payable_.

## 4. Pay slips and checks

- [Pay slip](/tally/doc/payroll/pay-slip) for each person: `Alt+G` → Pay Slip, `PageDown` for the next, `Ctrl+P`.
- [Payroll Register](/tally/doc/payroll/payroll-reports): earnings ₹1,52,400 every month April–October, ₹1,54,400 in
  November. Deductions rise from ₹7,755 (April–August) to ₹8,707 in September and ₹9,795 in October: that is the PF
  ceiling moving from ₹15,000 to ₹25,000 on 17-Sep-2026.

## 5. Files for the portals

- **PF Monthly Statement** → `F8` → `ECR_MHBAN0012345000_202611.txt`, three lines, total challan **₹15,445**
  (A/c 1 ₹9,558, A/c 2 ₹500, A/c 10 ₹5,082, A/c 21 ₹305). ([PF and ESI](/tally/doc/payroll/pf-esi))
- **ESI Monthly Contribution** → `F8` → `ESI_MC_31000123450000999_202611.csv`, one row: Sunita, 28 days, ₹20,000;
  contribution ₹150 + ₹650 = **₹800**.
- **Professional Tax Computation**: **₹400** (Ramesh and Priya). ([Professional tax](/tally/doc/payroll/professional-tax))
- **Form 24Q**, Q3: October and November rows, ₹1,820 each for Priya. ([Income tax](/tally/doc/payroll/income-tax))

## 6. Pay everything

1. Salaries: Payment voucher, debit _Salary Payable_ ₹1,44,710, credit the bank (or one payment per employee).
2. [Stat Payment](/tally/doc/payroll/statutory-payments) four times: PF ₹15,445 (TRRN), ESI ₹800, PT ₹400, Income Tax
   ₹1,820 (BSR code, challan serial number).
3. **Payroll Statutory Computation** for November now shows every balance as nil.

## Next steps

- [Common mistakes](/tally/doc/payroll/common-mistakes) — What usually goes wrong in the first months.
- [Payroll voucher](/tally/doc/payroll/payroll-voucher) — The ledger entry this month posted.
- [Payroll overview](/tally/doc/payroll) — Every payroll page.
