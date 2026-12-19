---
title: Post-dated summary
description: See every post-dated voucher (a cheque written today for a future date) in one list, with its bank, amount and cheque number.
order: 50
keywords: [post dated, post-dated cheque, pdc, future cheque, Ctrl+T, post dated summary, advance cheque]
goto: [Post-Dated Summary]
screens: [utility.post-dated]
keys: [Ctrl+T, Enter, F2, Alt+F2, Esc, Ctrl+E, Ctrl+P]
---

A **post-dated cheque** (PDC) carries a date in the future. A customer hands you a cheque dated 5-Jan-27, or you
give a supplier one. Until that date the money has not moved, so it must not change your balances yet. In voucher
entry you mark such a voucher **Post-Dated** with `Ctrl+T`. The **Post-Dated Summary** lists all of them.

> **Good to know:** A post-dated voucher counts in the books only from its own date. Until then it is kept aside, and
> this list is where you find it.

## Record a post-dated cheque

1. Open the voucher: `V`, then `F5` (Payment) or `F6` (Receipt).
2. Press `F2` and type the cheque date, for example `5-1-27`, `Enter`. See
   [Date and voucher number](/tally/doc/vouchers/date-and-numbering).
3. Press `Ctrl+T`. **Post-Dated** appears next to the voucher number. Press `Ctrl+T` again to make it Regular.
4. Fill the voucher as usual: bank, party, amount, the bill it settles, and the cheque number in **Bank
   Allocations**. Save with `Ctrl+A`.

More on the voucher side is on [Optional and post-dated vouchers](/tally/doc/vouchers/optional-post-dated).

## See the list

1. From the Gateway press `N` (Banking), then `P`. Or `Alt+G`, "Post-Dated Summary", `Enter`.
2. The **Post-Dated Vouchers** list opens, "as on" the current date. There is no bank to pick: all banks and cash are
   listed together.
3. Press `Enter` on a line to open the voucher.

| Column         | Meaning                                            | Example       |
| -------------- | -------------------------------------------------- | ------------- |
| Date           | The date of the cheque (the voucher date).         | 5-Jan-27      |
| Particulars    | The party or ledger on the other side.             | Shah Fabrics  |
| Vch Type       | Payment, Receipt, Contra…                          | Payment       |
| Vch No.        | The voucher number.                                | 90            |
| Bank / Cash    | The bank or cash ledger of the voucher.            | HDFC Bank A/c |
| Instrument No. | The cheque number from Bank Allocations.           | 000102        |
| Debit / Credit | Money into the bank (Debit) or out of it (Credit). | 50,000.00     |

The **Total** line adds the debits and credits.

Keys: `Enter` opens the voucher, `F2` / `Alt+F2` change the date or period, `Ctrl+E` / `Ctrl+P` export or print,
`Esc` goes back.

## When the date arrives

Nothing needs to be done on the day: from its own date the voucher counts in the books like any other. If the cheque
bounces or is cancelled, open it from this list and cancel it with `Alt+X` (see
[Change, copy, cancel or delete a voucher](/tally/doc/vouchers/alter-voucher)).

## If something goes wrong

- **"No post-dated vouchers. (Mark a voucher post-dated with Ctrl+T during entry.)"**: no voucher is marked yet.
- **A post-dated voucher is missing from the Day Book and the balances**: that is expected. Until its date it is
  kept out of the books and listed only here and in Exception Reports → Post-Dated Vouchers.
- **Cancelled vouchers** are not listed.

## Next steps

- [Optional and post-dated vouchers](/tally/doc/vouchers/optional-post-dated) — `Ctrl+L` and `Ctrl+T` in voucher entry.
- [Exception reports](/tally/doc/reports/exception-reports) — Post-Dated Vouchers and other lists to check.
- [Cheque register](/tally/doc/banking/cheque-register) — All cheques, cleared or not.
