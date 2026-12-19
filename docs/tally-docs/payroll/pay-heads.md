---
title: Pay heads
description: Create the parts of a salary (Basic Pay, HRA, piece rate, PF, ESI, PT, TDS, advance recovery) and choose how each one is calculated.
order: 40
keywords: [pay head, basic pay, hra, da, allowance, deduction, earning, piece rate, overtime, pf, esi, professional tax, tds on salary, bonus, gratuity, advance, loan, calculation type, as computed value, on attendance, flat rate, slab]
goto: [Create Pay Head, Alter Pay Head, Display Pay Head, List of Pay Heads]
screens: [payHead.create, payHead.alter, payHead.display, payHead.list]
keys: [Alt+G, Enter, Ctrl+A, Alt+C, Alt+D, Ctrl+Enter, F10, PageUp, PageDown, Ctrl+Q, Esc]
---

A **pay head** is one line of a salary: an earning (Basic Pay, HRA, piece rate), a deduction (PF, ESI,
professional tax, income tax, advance recovery) or something the employer pays on top (employer's PF and ESI).
Each pay head is also a **ledger** (an account): saving _Basic Pay_ creates a ledger _Basic Pay_ under Indirect
Expenses, so the payroll voucher can post to it.

> **Why:** The pay head decides _how_ an amount is worked out: for the days present, for the pieces made, as 20% of
> Basic, or by the PF and ESI rules. Set it up once and every month's payroll follows it.

## Steps

1. `Alt+G` → **Create Pay Head** (or Gateway → `C` → `H`).
2. **Name**: `Basic Pay`, `Enter`. **(alias)**: `Enter`.
3. **Pay head type**: the list below opens. Pick one and press `Enter`.
4. **Statutory pay type** (only for statutory types, when Payroll Statutory is on): pick PF, ESI, PT or Income Tax.
5. **Under**: the group is filled from the type (Indirect Expenses for earnings). `Enter`.
6. **Affect net salary**: `Yes` adds to or cuts the take-home pay. **Name to be displayed in payslip**: optional.
7. **Calculation type**: pick one (table further down) and fill the fields it shows.
8. **Rounding method** and **Limit**, then `Enter`. The **Accept ?** box opens; press `Y`. `Ctrl+A` saves at once.

![Pay Head Creation with the list of pay head types open](/tally-doc/shots/payroll-pay-head-types.webp)

## Pay head types

| Pay head type                      | Acts as                               | Starts under             | Typical pay heads                        |
| ---------------------------------- | ------------------------------------- | ------------------------ | ---------------------------------------- |
| Earnings for Employees             | Adds to pay (Dr the expense)          | Indirect Expenses        | Basic Pay, HRA, Conveyance, Piece Rate   |
| Bonus                              | Adds to pay                           | Indirect Expenses        | Diwali Bonus                             |
| Reimbursements to Employees        | Adds to pay                           | Indirect Expenses        | Travel reimbursement                     |
| Loans and Advances                 | Adds to pay (an advance given)        | Loans & Advances (Asset) | Festival Advance                         |
| Deductions from Employees          | Cuts pay                              | Current Liabilities      | Advance recovery, canteen                |
| Employees' Statutory Deductions    | Cuts pay                              | Duties & Taxes           | Employee PF, Employee ESI, PT, TDS       |
| Employer's Statutory Contributions | Employer's cost, not in take-home pay | Indirect Expenses        | Employer EPF, Employer EPS, Employer ESI |
| Employer's Other Charges           | Employer's cost, not in take-home pay | Indirect Expenses        | EDLI, PF admin charges                   |

Employer's heads have **Affect net salary** = `No` and a **Payable ledger**: the liability they are credited to,
for example _PF Payable_. Press `Alt+C` there to create it (it goes under Current Liabilities).

## Calculation types

![Pay Head Creation with the list of calculation types open](/tally-doc/shots/payroll-pay-head-calc.webp)

| Calculation type      | Fields it shows                                                                                            | The amount is                                                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| On Attendance         | Attendance/leave with pay _or_ Attendance/leave without pay, Calculation period, Per day calculation basis | rate × payable days ÷ days in the month. Payable days = the _with pay_ count, or the month's days − the _without pay_ count. |
| On Production         | Production type                                                                                            | rate × quantity from the attendance voucher.                                                                                 |
| Flat Rate             | Calculation period (Months or Days)                                                                        | the rate for every month (or day) of the period, whatever the attendance.                                                    |
| As Computed Value     | Compute, the formula, the slabs                                                                            | a percentage or a fixed value of a basis (see below).                                                                        |
| As User Defined Value | —                                                                                                          | typed in the payroll voucher; the Salary Details rate is the default.                                                        |

**Per day calculation basis**: _As per Calendar Period_ divides by the days in that month (30 in November, 31 in
December). _User Defined_ asks **Days in a month**, for example `26`, and divides by that instead.

**As Computed Value** has a _Computation Information_ part:

1. **Compute**: _On Specified Formula_ (pay heads you pick), _On Current Earnings Total_, _On Current Deductions
   Total_ or _On Current Sub Total_ (earnings − deductions of the lines above it in Salary Details).
2. For a formula: **Function** _Add Pay Head_ or _Subtract Pay Head_, then the **Pay Head**. Pick `♦ End of List` to
   finish.
3. **Slabs**: _Amount up to_ (blank = no upper limit), **Slab type** _Percentage_ or _Value_, and the **Value**.
   HRA at 20% of Basic is one slab: blank, Percentage, `20`.

**Rounding method**: _Normal_, _Upward_ or _Downward_, to the **Limit** (`1` = whole rupees, `10` = tens).

## Statutory pay heads (PF, ESI, PT, TDS)

With _Enable Payroll Statutory_ on, a pay head of a statutory type gets a **Statutory pay type** and the law does
the sum. Its calculation is _As Computed Value_; you only choose what it is computed on. A note at the bottom says
how it is worked out.

| Pay head           | Pay head type                      | Statutory pay type              | Compute                                |
| ------------------ | ---------------------------------- | ------------------------------- | -------------------------------------- |
| Employee PF        | Employees' Statutory Deductions    | PF Account (A/c No. 1)          | On Specified Formula: Basic Pay (+ DA) |
| Employee ESI       | Employees' Statutory Deductions    | Employee State Insurance        | On Current Earnings Total              |
| Professional Tax   | Employees' Statutory Deductions    | Professional Tax                | On Current Earnings Total              |
| TDS on Salary      | Employees' Statutory Deductions    | Income Tax                      | On Current Earnings Total              |
| Employer EPS       | Employer's Statutory Contributions | EPS Account (A/c No. 10)        | Basic Pay (+ DA)                       |
| Employer EPF       | Employer's Statutory Contributions | PF Account (A/c No. 1)          | Basic Pay (+ DA)                       |
| Employer ESI       | Employer's Statutory Contributions | Employee State Insurance        | On Current Earnings Total              |
| EDLI Contribution  | Employer's Other Charges           | EDLI Contribution (A/c No. 21)  | Basic Pay (+ DA)                       |
| PF Admin Charges   | Employer's Other Charges           | Admin Charges (A/c No. 2)       | Basic Pay (+ DA)                       |
| EDLI Admin Charges | Employer's Other Charges           | EDLI Admin Charges (A/c No. 22) | Basic Pay (+ DA)                       |

> **Good to know:** "On Current Earnings Total" counts only the earnings **above** the line in Salary Details. Keep
> all earnings (Basic, HRA, piece rate, overtime) above the statutory lines. The rates are on
> [PF and ESI](/tally/doc/payroll/pf-esi), [Professional tax](/tally/doc/payroll/professional-tax) and
> [Income tax on salary](/tally/doc/payroll/income-tax).

Without Payroll Statutory you can still deduct PF as an ordinary computed head: _Employees' Statutory Deductions_,
On Specified Formula Basic Pay, slabs _up to 15,000: Percentage 12_, _no limit: Value 1,800_.

## Bonus, gratuity, advances and LWF

- **Bonus**: a pay head of type _Bonus_, usually _As User Defined Value_ or _As Computed Value_ on Basic Pay. The
  app has no bonus-act rule; use the percentage your CA gives you.
- **Gratuity provision**: an _Employer's Other Charges_ head, As Computed Value on Basic Pay, with your CA's
  percentage and a _Payable ledger_ such as _Gratuity Payable_. The app does not compute gratuity by itself.
- **Advance recovery**: give the advance with a Payment voucher to the ledger _Advance to Staff_. Then create a pay
  head with **the same name**, type _Deductions from Employees_, Under _Loans & Advances (Asset)_, _As User
  Defined Value_. It links to the existing ledger, and each month's instalment reduces the advance.
- **Labour Welfare Fund (LWF)** is not built in. Use a _Deductions from Employees_ head (employee share) and an
  _Employer's Other Charges_ head (employer share) with Flat Rate amounts.

## Alter, display or list

`Alt+G` → **List of Pay Heads** shows Name, Pay Head Type, Calculation Type and Under. **Alter Pay Head** / **Display
Pay Head** ask for the name. In alteration `PageUp` / `PageDown` move between pay heads, `F10` opens Other Masters,
`Alt+D` deletes.

## If something goes wrong

- **"Enter at least one slab (e.g. Percentage 12)."** An As Computed Value head needs a slab row.
- **"Specify the pay heads this pay head is computed on."** Add at least one pay head to the formula.
- **"Select the production type."** An On Production head needs one.
- **"Ledger … already belongs to pay head …"** Two pay heads cannot share a ledger; use another name.
- **"Cannot delete: this pay head is used in Salary Details."** / **"… used in payroll vouchers."** / **"… other pay
  heads are computed on this one."** Remove it from those first, or keep it.

## Next steps

- [Salary Details](/tally/doc/payroll/salary-details) — Put the pay heads in order with their rates.
- [PF and ESI](/tally/doc/payroll/pf-esi) — How the statutory heads are worked out.
- [Attendance and production types](/tally/doc/payroll/attendance-types) — What On Attendance and On Production count.
