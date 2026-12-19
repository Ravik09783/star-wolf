---
title: Forex Gain/Loss
description: Unadjusted gain or loss on foreign-currency ledgers at today's rate of exchange, and the Alt+J journal that books it.
order: 340
keywords: [forex gain loss, unadjusted forex, exchange difference, revaluation, dollar rate change, currency gain, exchange fluctuation, Alt+J, adjust forex]
goto: [Forex Gain/Loss]
screens: [report.forex-gain-loss]
keys: [F2, Alt+F2, F3, F6, Alt+J, Enter, Esc]
---

When a customer owes you $1,000, the rupee value of that debt changes every time the dollar rate moves. This
report revalues every foreign-currency ledger at the rate of a date you choose and shows the difference your
books do not show yet: the **unadjusted** gain or loss.

> **Why:** At year end the Balance Sheet must show foreign debts at the closing rate. This report tells you how
> much to adjust, and `Alt+J` books it.

## Before you start

- `F11` (Company Features) → **Enable multiple Currencies** must be Yes. Otherwise the report says
  "Forex Gain/Loss: multiple currencies are not enabled for this company". The sample company has it off.
- A currency with its rates, and at least one ledger in that currency. See
  [Currencies and rates of exchange](/tally/doc/masters/currencies).

## Open it

- Gateway → `D` → `E` (Exception Reports) → `F` (Unadjusted Forex Gain/Loss). The line is shown only while
  multiple currencies are on.
- `Alt+G`, type **Forex Gain/Loss**, `Enter`.

The title is **Unadjusted Forex Gain/Loss**, with **As on** today's date under it.

## What you see

One bold line per foreign-currency ledger that has something to adjust. For a party that keeps bill-wise
details, its open bills follow in italics, each with its date.

| Column              | Meaning                                                               | Example           |
| ------------------- | --------------------------------------------------------------------- | ----------------- |
| **Particulars**     | The ledger, then its bills.                                           | Dubai Fashion LLC |
| **Forex Amount**    | The balance in the foreign currency, Dr or Cr.                        | $1,000.00 Dr      |
| **Rate (₹)**        | The standard rate of exchange on the as-on date.                      | 84.10             |
| **Book Value (₹)**  | What the books show in rupees, at the rates of the original vouchers. | ₹83,250.00 Dr     |
| **Revalued (₹)**    | Forex amount × today's rate.                                          | ₹84,100.00 Dr     |
| **Gain** / **Loss** | The difference between Revalued and Book Value.                       | ₹850.00 gain      |

The example figures are made up to show the sum; the sample company has no foreign-currency ledgers. With
none, the report reads "No forex ledgers with a balance as on this date."

## Keys

| Key             | What it does                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| `F2` / `Alt+F2` | **Date**: revalue as on another date, for example 31-Mar for the year end.                              |
| `F6`            | **Rates of Exchange**: check or correct the rate used.                                                  |
| `Enter`         | [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) of the highlighted ledger.                        |
| `Alt+J`         | **Adjust Forex**: book the net difference with a Journal (below). Grey when there is nothing to adjust. |
| `F3`            | Another company.                                                                                        |

## Book the adjustment

1. Set the date with `F2` (usually the last day of the year) and check the rates with `F6`.
2. Press `Alt+J`. A box asks "Adjust Forex Gain/Loss of ₹… (Gain) as on … with a Journal?".
3. Press `Y` (or `Enter`, Yes is already selected).

A **Journal** voucher is saved on that date with the narration "Forex Gain/Loss adjusted at the rates of
exchange as on …". The other side goes to a ledger named **Forex Gain/Loss** (or an existing "Exchange Gain…" /
"Exchange Fluctuation…" ledger). If there is none, the app creates **Forex Gain/Loss** under Indirect Incomes for
a gain or Indirect Expenses for a loss. A message shows the journal number. The report then shows nothing left
to adjust.

> **Warning:** `Alt+J` saves a voucher. To undo it, open the journal from the [Day Book](/tally/doc/reports/day-book)
> and delete or cancel it.

## If something goes wrong

- **"multiple currencies are not enabled".** `F11` → **Enable multiple Currencies** → Yes.
- **A ledger is missing.** It is in rupees, or its revalued amount equals its book value. Ledgers with nothing
  to adjust are left out.
- **The gain looks wrong.** The rate of exchange for that date is missing or old: `F6`, fix the rate, come back.
- **Settled bills.** The gain or loss on a bill paid at another rate is booked in the receipt or payment itself.
  See [Foreign currency in vouchers](/tally/doc/vouchers/multi-currency).

## Next steps

- [Currencies and rates of exchange](/tally/doc/masters/currencies) — Create the currency and keep its daily rates.
- [Foreign currency in vouchers](/tally/doc/vouchers/multi-currency) — Type `$1,000@83.25` in an invoice.
- [Exception reports](/tally/doc/reports/exception-reports) — The other lists to check before closing the year.
