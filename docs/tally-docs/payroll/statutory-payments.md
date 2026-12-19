---
title: Pay PF, ESI, PT and TDS
description: Pay the month's PF, ESI, professional tax and TDS on salary with a Payment voucher and Ctrl+F (Stat Payment), record the challan, and check what is still due.
order: 140
keywords: [pf payment, esi payment, pt payment, tds on salary payment, stat payment, challan, trrn, bsr code, cin, ctrl+f, payroll statutory computation, pf challan, esi challan]
goto: [Payroll Statutory Computation]
screens: [voucher.entry, report.payroll-stat-computation]
keys: [Alt+G, V, F5, Ctrl+F, Enter, Ctrl+A, Esc]
---

Each payroll voucher makes you owe money: the PF, ESI, professional tax and income tax you cut from salaries, plus
your own PF and ESI share. **Stat Payment** fills a Payment voucher with exactly what is due for a month, so the
liability ledgers come back to zero and the challan details are kept for the returns.

> **Why:** Paying with Stat Payment links the payment to the month. The Payroll Statutory Computation then shows the
> month as paid, and Form 24Q shows the date and challan of every TDS deposit.

## See what is due

1. `Alt+G` → **Payroll Statutory Computation** (or Payroll Reports → `U` → `C`). The month of the current date
   opens; `F2` changes it.
2. For each tax it shows **Liability**, **Paid** and **Balance**, with the pay heads underneath, and _Paid up to_
   the current date. `Enter` on a row opens its details.

November 2026 in the [garment unit example](/tally/doc/payroll/garment-factory-example), before paying:

| Particulars                                                |     Liability |
| ---------------------------------------------------------- | ------------: |
| **Provident Fund**                                         | **15,445.00** |
| Employee's PF Contribution (A/c No. 1)                     |      7,320.00 |
| Employer's EPS Contribution (A/c No. 10)                   |      5,082.00 |
| Employer's EPF Contribution (A/c No. 1)                    |      2,238.00 |
| PF Admin Charges (A/c No. 2)                               |        305.00 |
| EDLI Contribution (A/c No. 21)                             |        305.00 |
| Admin charges minimum (A/c No. 2), paid with the challan   |        195.00 |
| **Employee State Insurance** (employee 150 + employer 650) |    **800.00** |
| **Professional Tax**                                       |    **400.00** |
| **Income Tax (TDS on Salary)**                             |  **1,820.00** |
| **Grand Total**                                            | **18,465.00** |

## Pay one of them

1. Pay on the government portal first (EPFO, ESIC, your state's PT site, or the income-tax portal) and keep the
   challan.
2. Gateway → `V` (Vouchers) → `F5` (Payment). In **Account**, pick the bank, for example `HDFC Bank A/c`, `Enter`.
3. Press `Ctrl+F`. The **Stat Payment** box opens.
4. **Tax Type**: pick _Provident Fund (PF)_, _Employee State Insurance (ESI)_, _Professional Tax_ or _Income Tax (TDS
   on Salary)_. `Enter`.
5. **Period From** / **To**: the wage month, `1-11-2026` and `30-11-2026`.
6. **Challan Details**: the fields depend on the tax (table below). Type them and press `Ctrl+A`.
7. The voucher is filled with one line per liability ledger and a narration such as _Being Provident Fund (PF)
   paid for the period 1-Nov-26 to 30-Nov-26._ Check the total and press `Ctrl+A` to save.

| Tax Type                   | Challan details asked                           | Lines filled (November example)                             |     Total |
| -------------------------- | ----------------------------------------------- | ----------------------------------------------------------- | --------: |
| Provident Fund (PF)        | TRRN, Challan date                              | Employee PF 7,320 · PF Payable 7,930 · PF Admin Charges 195 | 15,445.00 |
| Employee State Insurance   | Challan No., Challan date                       | Employee ESI 150 · ESI Payable 650                          |    800.00 |
| Professional Tax           | Challan No., Challan date                       | Professional Tax 400                                        |    400.00 |
| Income Tax (TDS on Salary) | BSR code, Challan serial No., CIN, Challan date | TDS on Salary 1,820                                         |  1,820.00 |

> **Good to know:** The PF line _PF Admin Charges 195_ is the top-up to the ₹500 monthly minimum of admin charges.
> The payroll voucher booked only 0.5% (₹305); the challan pays ₹500, so the difference is debited to the admin
> charges ledger here.

After saving, the Payroll Statutory Computation shows the month's balance as nil, and Form 24Q shows the
income-tax deposit's date and challan number against the month's TDS.

> **Warning:** A payment always clears the **oldest unpaid month first** (the opening balance, then April, May …),
> whatever period you chose in the Stat Payment box. If October is still unpaid, a "November" PF payment settles
> October and November stays due. Pay the months in order.

## If something goes wrong

- **The Stat Payment box fills nothing.** Nothing is pending for that tax and period: the payroll voucher is in
  another month, it was already paid, or _Enable Payroll Statutory_ is off.
- **You paid a month but it still shows a balance.** An earlier month was unpaid and took the payment. Open the
  computation for the earlier months (`F2`) and pay what is left there.
- **You paid a different amount from the challan.** Change the line amounts before `Ctrl+A`; the balance stays in
  the computation until it is cleared.
- **Interest or damages for late PF / ESI.** The app does not work them out. Book them with an ordinary Payment
  voucher to an expense ledger.

## Next steps

- [Payment voucher](/tally/doc/vouchers/payment) — The voucher itself and its other autofills.
- [Income tax on salary](/tally/doc/payroll/income-tax) — Form 24Q uses these payments.
- [Pay TDS](/tally/doc/tds-tcs/pay-tds) — The same box for TDS on contractors and professionals.
