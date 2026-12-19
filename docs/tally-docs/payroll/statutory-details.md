---
title: Payroll Statutory Details
description: Enter the company's PF establishment code, ESI employer code, professional tax state and slabs, TAN and default tax regime.
order: 100
keywords: [payroll statutory details, pf code, establishment code, esi code, employer code, pt registration, professional tax state, tan, tax regime, wage ceiling, pf settings]
goto: [Payroll Statutory Details]
screens: [payroll.statutory-details]
keys: [Alt+G, F11, Enter, Ctrl+A, Esc]
---

**Payroll Statutory Details** holds the company-level settings for PF, ESI, professional tax and income tax on
salary. The rates are already filled with the law the app knows; you mostly type your registration numbers.

> **Why:** The PF establishment code names the ECR file, the ESI employer code names the ESI upload file, the PT
> state picks the slabs, and the TAN is printed on Form 24Q and Form 16.

## Open it

- Right after switching on _Enable Payroll Statutory_ in `F11` (it opens by itself the first time).
- Any time: `Alt+G` → **Payroll Statutory Details**, or `F11` → _Set/alter payroll statutory details_ = `Yes` → `Ctrl+A`.

## Steps

1. The cursor is on **PF establishment code**. Type it, for example `MHBAN0012345000` (letters are capitalised for
   you), `Enter`.
2. Move through the fields with `Enter`, or click the one you need. Change only what is yours or what your CA tells
   you; the rates below are the defaults.
3. Press `Ctrl+A` to save. You are back where you came from.

![Payroll Statutory Details with the PF, ESI, professional tax and income tax sections](/tally-doc/shots/payroll-statutory-details.webp)

## Provident Fund

| Field                            | What to enter                                                                                              | Example / default           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------- |
| PF establishment code            | Your EPFO establishment ID.                                                                                | `MHBAN0012345000`           |
| Establishment name               | As registered with EPFO.                                                                                   | `Sample Garments Pvt. Ltd.` |
| PF wage ceiling                  | The ceiling on PF wages. Default ₹25,000. A statutory value follows the wage month (see the note).         | `25,000.00`                 |
| Restrict contribution to ceiling | `Yes`: PF is worked out on wages up to the ceiling. `No`: on the full PF wages (EPS and EDLI stay capped). | `Yes`                       |
| Employee's contribution          | Percent of PF wages cut from the employee.                                                                 | `12` %                      |
| Employer's contribution          | Employer's total percent; EPS is taken out of it.                                                          | `12` %                      |
| EPS (A/c No. 10)                 | Pension share of the employer's contribution.                                                              | `8.33` %                    |
| Admin charges (A/c No. 2)        | On PF wages.                                                                                               | `0.5` %                     |
| Admin charges minimum            | Minimum admin charges a month for the establishment.                                                       | `500.00`                    |
| EDLI (A/c No. 21)                | Insurance contribution.                                                                                    | `0.5` %                     |
| EDLI admin (A/c No. 22)          | Nil at present.                                                                                            | `0` %                       |

> **Good to know:** The note under the ceiling reads _Statutory ceiling: ₹15,000 up to 16-Sep-2026, ₹25,000 from
> 17-Sep-2026 (S.O. 5109(E)). Each wage month uses its own; any other amount is used as entered._ So keep
> `25,000`: April–August 2026 salaries still use ₹15,000 and September 2026 is split by days. Type another amount
> only if your establishment uses a different ceiling.

## Employee State Insurance

| Field                           | What to enter                                                   | Example / default   |
| ------------------------------- | --------------------------------------------------------------- | ------------------- |
| ESI employer code               | Your 17-digit ESIC employer code.                               | `31000123450000999` |
| ESI branch office               | Your ESIC branch.                                               | `Bhiwandi`          |
| ESI eligibility (gross up to)   | Employees with gross wages up to this a month are covered.      | `21,000.00`         |
| Employee's contribution         | Cut from the employee.                                          | `0.75` %            |
| Employer's contribution         | Paid by you.                                                    | `3.25` %            |
| No employee share up to (daily) | Average daily wage at or below which the employee pays nothing. | `176.00`            |

## Professional Tax

| Field                       | What to enter                                                                                                                        | Example                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| State                       | From the _List of States_. It starts with the company's state. Changing it loads that state's slabs.                                 | `Maharashtra`                                               |
| Registration number         | Your PT employer registration (PTRC) number.                                                                                         | `27123456789P`                                              |
| Slabs (men) / Slabs (women) | _Gross above_, _Up to_, _Tax_ and _February_ (a different amount for February). Women's slabs appear only for states that have them. | see [Professional tax](/tally/doc/payroll/professional-tax) |

## Income Tax

| Field                           | What to enter                                                                          | Example                  |
| ------------------------------- | -------------------------------------------------------------------------------------- | ------------------------ |
| Tax deduction account no. (TAN) | Your TAN, printed on Form 24Q and Form 16.                                             | `MUMS12345A`             |
| Income tax circle/ward          | Your TDS ward, if you know it.                                                         | `TDS Ward 1(1)`          |
| Person responsible, Designation | Who signs Form 16.                                                                     | `Ravi Verma`, `Director` |
| Default tax regime              | _New Regime (Section 115BAC / 202)_ or _Old Regime_, for employees who did not choose. | `New Regime`             |

## If something goes wrong

- **The ECR or MC file name has no code.** Fill the PF establishment code or the ESI employer code here.
- **"No built-in slabs for this state: enter its slabs above."** The app has slabs for Maharashtra, Karnataka, West
  Bengal, Tamil Nadu, Gujarat and Telangana. For any other state type the slabs from your state's PT schedule.
- **You changed a rate by mistake.** Type the default from the tables above and save again.

## Next steps

- [PF and ESI](/tally/doc/payroll/pf-esi) — How these settings become the monthly figures.
- [Professional tax](/tally/doc/payroll/professional-tax) — The slabs of each state.
- [Income tax on salary](/tally/doc/payroll/income-tax) — Regimes, declarations and Form 24Q.
