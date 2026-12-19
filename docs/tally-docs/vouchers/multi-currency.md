---
title: Foreign currency in a voucher
description: Type an amount as $1000@83.25 and the rupee value is worked out; settle foreign bills and see the exchange difference.
order: 200
keywords: [foreign currency, forex, dollar, USD, exchange rate, multi currency, $1000@83.25, forex gain loss, export invoice]
screens: [voucher.entry]
keys: [Enter, Alt+C]
---

When **Enable multiple Currencies** is on in `F11` and a currency such as US Dollar exists, you can type a foreign
amount in any amount field. The app converts it to rupees at the rate you give and keeps both figures.

> **Good to know:** The format is **symbol, amount, @, rate**: `$1000@83.25` means 1,000 dollars at ₹83.25 each.
> Without `@rate` the currency's standard rate (Rates of Exchange) is used.

## Steps: receipt in dollars

Example: Mumbai Fashion House pays $1,000 into HDFC Bank at ₹83.25.

1. `Alt+G`, "Receipt Voucher", `Enter`. **Account**: HDFC Bank A/c. **Particulars**: Mumbai Fashion House.
2. **Amount**: type `$1000@83.25` and press `Enter`.
3. The line shows **Forex: $ 1,000.00 @ ₹ 83.25/$ = ₹ 83,250.00** under the party and the amount column shows
   83,250.00.
4. **Bill-wise Details** opens for ₹83,250.00; choose the bill or New Ref as usual, `Ctrl+A`.
5. Bank Allocations (e-Fund Transfer, the SWIFT or UTR reference), narration, `Y`.

| Field  | What to enter                                     | Example     |
| ------ | ------------------------------------------------- | ----------- |
| Amount | `<symbol><amount>@<rate>`                         | $1000@83.25 |
| Amount | `<symbol><amount>` to use the day's standard rate | $1000       |
| Amount | A plain number for rupees                         | 83250       |

## Settling a foreign bill at another rate

When a receipt or payment settles a bill that was raised in dollars at a different rate, the bill-wise box opens in
the foreign currency and a **Forex Gain/Loss** line is added for the difference (a loss shows as a negative amount on
that line; that is the one place a negative amount is allowed). The app offers to create the Forex Gain/Loss ledger
if it does not exist ("Ledger … created for the forex gain/loss."). The year-end revaluation is on
[Forex Gain/Loss](/tally/doc/masters/currencies#gain-or-loss).

## Export invoices

A sales invoice to an overseas party in its currency is treated as an export: no GST lines are added (LUT) unless
Party Details (`Ctrl+I`) says **Export Type** "With payment of IGST". Export invoices print without the UPI QR. See
[Export and SEZ invoices](/tally/doc/gst/exports-lut).

## If something goes wrong

- The field rejects `$`: multiple currencies are off in `F11`, or no currency with that symbol exists (Create →
  Currency).
- The rupee value looks wrong: check the rate after `@`. Without `@` the standard rate for the date is used; set it in
  Rates of Exchange.
- "Amount cannot be negative" on a normal line: only the Forex Gain/Loss line may be negative.

## Next steps

- [Currencies and rates of exchange](/tally/doc/masters/currencies) — Create US Dollar and set daily rates.
- [Forex Gain/Loss](/tally/doc/masters/currencies#gain-or-loss) — Revalue open foreign bills.
- [Export invoices](/tally/doc/gst/exports-lut) — GST treatment of sales abroad.
