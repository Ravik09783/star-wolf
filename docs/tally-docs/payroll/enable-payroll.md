---
title: Enable payroll
description: Switch on Maintain Payroll and Enable Payroll Statutory in F11 so the payroll masters, vouchers and reports appear.
order: 10
keywords: [enable payroll, maintain payroll, payroll statutory, f11, company features, payroll on karna, pf esi enable]
screens: [features, payroll.statutory-details]
keys: [F11, Y, N, Ctrl+A, Esc]
---

Payroll is off in a new company, so the screens stay simple for a shop that has no employees. Two switches in
**F11 (Company Features)** turn it on:

| Switch                   | What it adds                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Maintain Payroll         | Employee groups, employees, pay heads, attendance types, Salary Details, the Attendance and Payroll vouchers, and the _Payroll Reports_ menu.          |
| Enable Payroll Statutory | PF, ESI, professional tax and income tax on salary: the _Statutory pay type_ of a pay head, the employee's PF/ESI/tax fields, and _Statutory Reports_. |

> **Why:** Turn on _Enable Payroll Statutory_ when you have to deduct PF or ESI, pay professional tax, or deduct
> income tax from salaries. Without it the app can still pay salaries, but PF and ESI are just percentages you type
> yourself.

## Steps

1. From the Gateway press `F11`. The **Company Features** screen opens.
2. In the **Payroll** block, click **Maintain Payroll** (or move to it with `Enter`) and press `Y`.
3. **Enable Payroll Statutory** becomes available below it. Press `Y` if you pay PF, ESI, PT or TDS on salary.
4. A third line, **Set/alter payroll statutory details**, appears with `Yes`. Leave it `Yes` the first time.
5. Press `Ctrl+A`. With statutory on, the **Payroll Statutory Details** screen opens next: fill your PF code, ESI
   code, PT state and TAN ([how](/tally/doc/payroll/statutory-details)) and press `Ctrl+A`. You are back on the
   Gateway.

![F11 Company Features with Maintain Payroll and Enable Payroll Statutory set to Yes](/tally-doc/shots/payroll-f11-enable.webp)

## What you see afterwards

- Gateway → `C` (Create) shows a **Payroll Masters** block: Employee Group (`P`), Employee (`M`), Pay Head (`H`) and
  Attendance/Production Type (`A`).
- The predefined **Attendance** and **Payroll** voucher types are switched on. In voucher entry `Ctrl+F4` opens a
  Payroll voucher; Attendance is in `F10` (Other Vouchers).
- Gateway → `D` (Display More Reports) → `P` **Payroll Reports**; with statutory on, `U` **Statutory Reports**
  inside it.

## Change the statutory details later

Press `F11`, set **Set/alter payroll statutory details** to `Yes`, and press `Ctrl+A`. Or simply press `Alt+G` and
type **Payroll Statutory Details**.

## If something goes wrong

- **"Voucher type not found."** when you open the Payroll or Attendance voucher: _Maintain Payroll_ is still `No`.
  Switch it on as above; it activates both voucher types.
- **Enable Payroll Statutory is grey.** It depends on _Maintain Payroll_; set that to `Yes` first.
- **You switched payroll off.** _Enable Payroll Statutory_ goes off with it. Nothing is deleted: employees, pay
  heads and payroll vouchers come back when you switch it on again. As the screen says, switching a feature off
  only hides its fields and reports.

## Next steps

- [Payroll Statutory Details](/tally/doc/payroll/statutory-details) — PF, ESI, PT and income-tax settings.
- [Employees and groups](/tally/doc/payroll/employees) — Add your workers.
- [Create your first company](/tally/doc/getting-started/create-first-company) — Where the F11 features screen first appears.
