---
title: Professional tax
description: The state professional tax slabs the app knows, how PT is cut each month (₹300 in February in Maharashtra), and the Professional Tax Computation report.
order: 120
keywords: [professional tax, pt, profession tax, ptrc, slab, maharashtra pt, february 300, women pt, karnataka, west bengal, tamil nadu, gujarat, telangana]
goto: [Professional Tax Computation]
screens: [report.pt-computation]
keys: [Alt+G, F2, Enter, Ctrl+E, Ctrl+P, Esc]
---

**Professional tax (PT)** is a small state tax on salaries. You cut it from the employee's salary according to the
state's slabs and pay it to the state. The app picks the slabs from the **State** in
[Payroll Statutory Details](/tally/doc/payroll/statutory-details) and works out the amount on each month's gross
salary.

> **Why:** PT is easy to get wrong by hand: the amount changes with the salary, February is different in some
> states, and women are exempt up to a higher salary in Maharashtra. The app does it on every payroll voucher.

## Set it up

1. In [Payroll Statutory Details](/tally/doc/payroll/statutory-details) check the **State** (it starts with your
   company's state) and type your PT **Registration number**.
2. Create a pay head _Professional Tax_: type _Employees' Statutory Deductions_, statutory pay type _Professional
   Tax_, Compute _On Current Earnings Total_ ([pay heads](/tally/doc/payroll/pay-heads)).
3. Put it in Salary Details **below** all the earnings.
4. For an employee who is exempt, set **Professional Tax applicable** = `No` on the [employee](/tally/doc/payroll/employees).

## The slabs the app knows (monthly gross)

| State       | Slabs                                                                                                                                                | Special rule                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Maharashtra | Up to ₹7,500 nil · up to ₹10,000 ₹175 · above ₹10,000 ₹200                                                                                           | ₹300 in February. Women: nil up to ₹25,000, then ₹200 (₹300 in February).        |
| Karnataka   | Up to ₹24,999 nil · ₹25,000 and above ₹200                                                                                                           | ₹300 in February (from 2025-26).                                                 |
| West Bengal | Up to ₹10,000 nil · up to ₹15,000 ₹110 · up to ₹25,000 ₹130 · up to ₹40,000 ₹150 · above ₹200                                                        | —                                                                                |
| Tamil Nadu  | On the **half year's** gross: up to ₹21,000 nil · up to ₹30,000 ₹180 · up to ₹45,000 ₹425 · up to ₹60,000 ₹930 · up to ₹75,000 ₹1,025 · above ₹1,250 | Deducted only in **September and March**, for April–September and October–March. |
| Gujarat     | Up to ₹11,999 nil · ₹12,000 and above ₹200                                                                                                           | —                                                                                |
| Telangana   | Up to ₹15,000 nil · up to ₹20,000 ₹150 · above ₹200                                                                                                  | —                                                                                |

For any other state the screen says _No built-in slabs for this state: enter its slabs above._ Type them in the
slab grid: **Up to** (blank for the last row), **Tax**, and **February** only if February differs.

> **Good to know:** The slabs are editable per company. If your state changes its schedule, change the grid in
> Payroll Statutory Details; the next payroll voucher follows it. Choosing another state reloads that state's
> built-in slabs.

## Professional Tax Computation

1. `Alt+G` → **Professional Tax Computation** (or Statutory Reports → `T`). The month of the current date opens;
   `F2` changes it.
2. Columns: **Name of Employee**, **Gross Salary**, **PT as per Slab**, **PT Deducted** and **Difference**. A
   difference means the voucher was changed by hand or the slabs changed after it was saved.

November 2026 in the [garment unit example](/tally/doc/payroll/garment-factory-example) (Maharashtra):

| Name of Employee |    Gross Salary | PT as per Slab | PT Deducted | Difference |
| ---------------- | --------------: | -------------: | ----------: | ---------: |
| Priya Nair       |     1,08,000.00 |         200.00 |      200.00 |            |
| Ramesh Yadav     |       26,400.00 |         200.00 |      200.00 |            |
| **Grand Total**  | **1,34,400.00** |     **400.00** |  **400.00** |            |

Sunita Devi (a woman earning ₹20,000) pays no PT in Maharashtra, so she is not in the list.

## Income tax and PT

Under the **old regime** the PT deducted in the year (up to ₹2,500) reduces taxable salary. Under the **new
regime** it does not. See [Income tax on salary](/tally/doc/payroll/income-tax).

## If something goes wrong

- **PT is zero for everyone.** The PT line is above the earnings in Salary Details, the state has no slabs, or the
  employees are marked _Professional Tax applicable_ = `No`.
- **February shows ₹200 instead of ₹300.** The payroll voucher is dated in another month, or the February column of
  the slab is empty.

## Next steps

- [Pay PF, ESI, PT and TDS](/tally/doc/payroll/statutory-payments) — Pay the month's PT.
- [Payroll Statutory Details](/tally/doc/payroll/statutory-details) — State, registration and slabs.
- [Pay heads](/tally/doc/payroll/pay-heads) — The Professional Tax pay head.
