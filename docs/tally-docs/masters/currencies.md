---
title: Currencies and rates of exchange
description: Create a foreign currency such as the US Dollar, keep its daily rates, and give an export customer a dollar ledger.
order: 100
keywords: [currency, foreign currency, dollar, USD, euro, forex, exchange rate, rates of exchange, standard rate, selling rate, buying rate, currency of ledger, export]
goto: [Create Currency, Alter Currency, Display Currency, 'Chart of Accounts: Currencies', Rates of Exchange, Forex Gain/Loss]
screens: [currency.create, currency.alter, currency.display, currency.list, forex.rates]
keys: [F2, Alt+C, Ctrl+A]
---

A **currency** master lets you bill or pay in dollars or euros while the books stay in rupees. The **Rates of
Exchange** screen keeps the rupee value of each currency by date, so an invoice of $1,000 is booked at that
day's rate and the difference on payment shows up as forex gain or loss.

> **Why:** An export customer thinks in dollars; your Balance Sheet is in rupees. The currency master keeps
> both right.

## Before you start

On the Gateway press `F11`, set **Enable multiple Currencies** to Yes (`Y`), press `Ctrl+A`. Rates of
Exchange says "multiple currencies are not enabled for this company" until you do. The base currency is shown
on the form as "Base currency : ₹ (INR)".

## Create a currency

1. `Alt+G`, type **Create Currency**, `Enter` (or Gateway `C`, `R`).
2. **Symbol**: `$`, `Enter`. It must differ from ₹ and from INR.
3. **Formal name**: `US Dollar`, `Enter`.
4. Fill the rest from the table, then `Ctrl+A`. "Currency "$" created." The form clears for the next one.

![Currency Creation for the US Dollar with the base currency shown at the bottom](/tally-doc/shots/masters-currency-create.webp)

| Field                      | What to enter                                   | Example   |
| -------------------------- | ----------------------------------------------- | --------- |
| Symbol                     | The sign printed before (or after) amounts.     | $         |
| Formal name                | The full name, used in amounts in words.        | US Dollar |
| Number of decimal places   | Usually 2; 0 for currencies without a fraction. | 2         |
| Standard rate (₹ per unit) | Fallback rate when no dated rate exists.        | 83.50     |
| ISO Currency Code          | The three-letter code.                          | USD       |
| Suffix symbol to amount    | Yes prints "1,000.00 $" instead of "$1,000.00". | No        |
| Word after decimal         | The name of the fraction for amounts in words.  | Cent      |

## Rates of exchange

1. `Alt+G`, type **Rates of Exchange**, `Enter`. The table shows one row per currency "As on" today, with
   **Standard Rate**, **Selling Rate** and **Buying Rate**; the last two show the **Last Voucher Rate** and a
   **Specified Rate** you can type.
2. Press `F2` to change the date the rates apply from.
3. Type the rates: Standard `83.50`, Selling `83.60`, Buying `83.40`. `Alt+C` creates a currency from here.
4. `Ctrl+A`. "Rates of Exchange saved for 18-Dec-26." The latest rate on or before a voucher's date is used.

| Rate     | Used by                                         |
| -------- | ----------------------------------------------- |
| Standard | Journals, contra, revaluation (Forex Gain/Loss) |
| Selling  | Sales invoices and sales returns                |
| Buying   | Purchases, receipts and purchase returns        |

## A ledger in a foreign currency

Once a currency exists, the ledger form shows **Currency of ledger** under the group (see
[Create a ledger](/tally/doc/masters/create-ledger)). Pick `$` for "US Buyer Inc" under Sundry Debtors. Its
opening balance is typed the Tally way, `1000 @ 80` (dollars at the rate), and a line below shows the rupee
value. In vouchers, amounts for such a ledger are typed as `$1,000@83.25`; see
[Foreign currency in vouchers](/tally/doc/vouchers/multi-currency).

## See, change or delete

**Chart of Accounts: Currencies** lists the currencies. **Alter Currency** / **Display Currency** pick one
by symbol. A currency can be deleted with `Alt+D`; ledgers that used it fall back to rupees.

## Gain or loss

Open bills in dollars change value when the rate moves. The **Forex Gain/Loss** report shows the unadjusted
difference and `Alt+J` posts the adjusting journal. Open it with `Alt+G`, **Forex Gain/Loss**.

## If something goes wrong

- **""$" is the base currency of this company"**: you typed the company's own symbol or name.
- **Currency of ledger not shown**: the feature is off, or no currency exists yet.
- **Wrong rate on an invoice**: the voucher asks for its own Rate of Exchange; change it there, or fix the
  dated rate and re-save.

## Next steps

- [Foreign currency in vouchers](/tally/doc/vouchers/multi-currency) — Type `$1,000@83.25` in an invoice.
- [Ledger fields explained](/tally/doc/masters/ledger-fields) — Where "Currency of ledger" appears.
