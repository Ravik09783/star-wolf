---
title: Interest reports
description: Interest Receivable, Interest Payable and Ledger Interest - the interest worked out on party balances at the rate set in each ledger.
order: 330
keywords: [interest, interest receivable, interest payable, ledger interest, interest calculations, late payment interest, byaj, vyaj, overdue interest, 18 percent]
goto: [Interest Calculations, Interest Receivable, Interest Payable, Ledger Interest]
screens: [report.interest]
keys: [F2, F3, F4, F6, Enter, Esc, Ctrl+E]
---

The interest reports work out interest on a ledger's balance, day by day, at the rate you gave that ledger.
Use them to charge a customer who pays late, or to check the interest a lender or supplier will ask from you.

> **Why:** "Pay within 30 days, 18% a year after that" means nothing if nobody works it out. These reports do
> the sum for every party at once, from the vouchers already in your books.

## Before you start

1. Press `F11` (Company Features) and set **Enable Interest Calculation** to Yes. Until then each report shows
   "Interest Calculations is not enabled for this company" with an `F11: Company Features` button. The sample
   company has it off.
2. Give each party its rate in **Interest Parameters** (`Alt+G` → **Interest Parameters**): the rate, per
   365-day year or month, and on which balances. See [Interest parameters](/tally/doc/masters/interest).

Only ledgers with interest switched on appear in these reports.

## Open them

- Gateway → `D` → `S` (Statements of Accounts) → `I` (Interest Calculations). The menu has Interest
  Receivable (`R`), Interest Payable (`P`), Ledger Interest (`L`) and Interest Parameters (`I`).
- `Alt+G` → **Interest Calculations** opens the same menu. **Interest Receivable**, **Interest Payable** and
  **Ledger Interest** open each report directly.

## Interest Receivable and Interest Payable

One line per ledger that has interest switched on, for the period on the heading (the company's current
period, usually the whole financial year).

| Column                                         | Meaning                                                                                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Particulars**                                | The ledger.                                                                                                          |
| **Rate**                                       | The rate from its Interest Parameters, for example 18.00 %.                                                          |
| **Closing Balance**                            | The ledger's balance at the end of the period, Dr or Cr.                                                             |
| **Interest Receivable** / **Interest Payable** | Interest on debit balances (the party owes you) or on credit balances (you owe the party). Blank when there is none. |

**Grand Total** at the bottom is what you can bill (receivable) or should provide for (payable).

| Key      | What it does                                                                  |
| -------- | ----------------------------------------------------------------------------- |
| `F2`     | **Period**: interest is worked out from the first to the last day you give.   |
| `F4`     | Switch between **Receivable** and **Payable**, same period.                   |
| `F6`     | **Interest Params** of the highlighted ledger.                                |
| `Enter`  | **Ledger Interest** of the highlighted ledger: how the figure was worked out. |
| `Ctrl+E` | Export the report (Excel, PDF and other formats).                             |

## Ledger Interest

Pick a ledger (ledgers with interest on are at the top of the list, with their rate). The title reads
**Ledger: Nashik Uniform Centre** and under it the parameters, for example "18.00 % per 365-day Year on Debit
Balances Only".

| Column                      | Meaning                                                                                  | Example              |
| --------------------------- | ---------------------------------------------------------------------------------------- | -------------------- |
| **From** / **To**           | A stretch of days in which the balance did not change.                                   | 7-Apr-26 to 5-Jun-26 |
| **Balance**                 | The balance during those days.                                                           | ₹1,58,309.00 Dr      |
| **Days**                    | Number of days in the stretch.                                                           | 60                   |
| **Rate**                    | The rate used.                                                                           | 18.00 %              |
| **Interest** Debit / Credit | Balance × rate × days ÷ 365 (or per month, as set). Debit = interest on a debit balance. | ₹4,684.21            |

`Enter` on a line opens [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) for those days, so you can see the
voucher that changed the balance. `F4` picks another ledger; `F6` opens its parameters.

> **Good to know:** The report runs to the last day of the period, even when that day is still ahead. For
> interest up to today, press `F2` and end the period today.

The figures above came from the sample company with interest switched on for Nashik Uniform Centre at 18%.
Your figures will differ.

## If something goes wrong

- **"Interest Calculations is not enabled for this company".** Press `F11` and set **Enable Interest
  Calculation** to Yes.
- **"No ledger has interest calculation activated".** Open Interest Parameters (`F6` or Go To) and switch it on
  for the party.
- **The interest is far too high.** The period runs into the future, or the rate is per month instead of per
  year. Check the line under the title on Ledger Interest.
- **Interest Payable is blank for a customer.** Customers usually have debit balances, so their interest is on
  the Receivable side. `F4` switches.
- **The interest is not in the books.** These reports only work it out. To charge it, make a
  [Debit Note](/tally/doc/vouchers/credit-debit-note) or a [Journal](/tally/doc/vouchers/journal) for the amount.

## Next steps

- [Interest parameters](/tally/doc/masters/interest) — Set the rate and basis for each ledger.
- [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) — The vouchers behind each balance.
- [Outstandings](/tally/doc/reports/outstandings) — Which bills are overdue, bill by bill.
