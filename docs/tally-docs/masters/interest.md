---
title: Interest parameters
description: Charge customers or earn from deposits by giving a ledger an interest rate, period basis and rounding; the interest reports then work it out.
order: 90
keywords: [interest, interest calculation, interest parameters, rate, per annum, 365-day year, debit balances, rounding, late payment, byaj]
goto: [Interest Parameters, Interest Calculations, Interest Receivable, Interest Payable, Ledger Interest]
screens: [utility.interest-params, ledger.create, ledger.alter]
keys: [Ctrl+A, F6, Enter]
---

**Interest parameters** tell the app how a ledger earns or owes interest: the rate, whether it is per year or
per month, and on which balances. The books stay unchanged; the Interest Receivable and Interest Payable
reports show what has accrued, and you post it with a voucher when you decide to.

> **Why:** A customer who pays 90 days late should pay for it. With a rate on the ledger you see the exact
> amount instead of guessing.

## Before you start

On the Gateway press `F11`, set **Enable Interest Calculation** to Yes (`Y`), press `Ctrl+A`. Without it
the screen says "Interest Parameters is not enabled for this company".

## Set the parameters of a ledger

1. `Alt+G`, type **Interest Parameters**, `Enter`. The screen asks **Name of Ledger** with the List of Ledger
   Accounts on the right.
2. Type `Mumbai Fashion`, press `Enter`. The screen shows "Ledger: Mumbai Fashion House".
3. **Activate interest calculation**: press `Y`. The fields below appear.
4. Fill **Rate**, **Per**, **On** and **Rounding** (table below), pressing `Enter` between them.
5. `Ctrl+A` saves.

| Field                         | What to enter                                                                                     | Example             |
| ----------------------------- | ------------------------------------------------------------------------------------------------- | ------------------- |
| Activate interest calculation | Yes to switch interest on for this ledger.                                                        | Yes                 |
| Rate                          | The percentage per the basis chosen in Per.                                                       | 18                  |
| Per                           | 365-day Year, Calendar Year, 30-day Month or Calendar Month. "18 per 365-day Year" is 18% a year. | 365-day Year        |
| On                            | All Balances, Debit Balances Only (customers: only when they owe you) or Credit Balances Only.    | Debit Balances Only |
| Rounding                      | Not Applicable, Normal Rounding, Upward Rounding or Downward Rounding.                            | Normal Rounding     |
| Rounding limit                | With a rounding: 1 for the nearest rupee, 10 for the nearest ten.                                 | 1                   |

The same switch, **Activate interest calculation**, is on the ledger form (Create / Alter Ledger) while the
feature is on; the parameters themselves are set on this screen.

## Where it is used

- **Interest Receivable** / **Interest Payable** list every ledger with interest on and the amount accrued
  to date. `F6` on those reports jumps back to Interest Parameters.
- **Ledger Interest** shows one ledger's working: From, To, Balance, Days, Rate, Interest.

Open them with `Alt+G` by name. **Interest Calculations** in Go To opens the same interest report.

## If something goes wrong

- **A ledger is missing from the list**: every ledger is listed; ledgers with interest already on are sorted
  first. Type more of the name.
- **Interest shows zero**: the balance side does not match **On** (a Dr balance with Credit Balances Only),
  or the report period starts after the balance arose.
- **Feature switched off later**: the parameters are kept and hidden; switch it on again to see them.

## Next steps

- [Outstandings](/tally/doc/reports/outstandings) — The overdue bills that interest is charged on.
- [Journal voucher](/tally/doc/vouchers/journal) — Post the interest once you decide to charge it.
- [Ledger fields explained](/tally/doc/masters/ledger-fields) — The other switch-controlled ledger fields.
