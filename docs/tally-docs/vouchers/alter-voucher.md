---
title: Change, copy, cancel or delete a voucher
description: Open a saved voucher from the Day Book or any report, change it, duplicate it with Alt+2, insert one before it, cancel it with Alt+X or delete it with Alt+D.
order: 230
keywords: [alter voucher, edit voucher, change voucher, modify bill, duplicate voucher, copy voucher, Alt+2, insert voucher, Alt+I, cancel voucher, Alt+X, delete voucher, Alt+D, edit log, Alt+Q, PageUp, galti sudhar]
screens: [voucher.entry]
keys: [Enter, Ctrl+A, Esc, Alt+2, Alt+I, Alt+A, Alt+X, Alt+D, PageUp, PageDown, Alt+Q, F2]
---

A saved voucher is never locked away. You open it from a report, change what was wrong and save again; every report
updates at once. The same screen also copies a voucher, adds one in between, cancels or deletes it.

> **Good to know:** Prefer **Cancel** over **Delete** for invoices. A cancelled invoice keeps its number, so your
> invoice series has no gap.

## Open a saved voucher

1. From the Gateway press `K` (Day Book). Or open any report that lists vouchers: Ledger Vouchers, a register,
   Cash/Bank Book, Bank Reconciliation (`Ctrl+Enter`).
2. Move to the voucher with `Up` / `Down` and press `Enter`.
3. The voucher opens as **Accounting Voucher Alteration** (or the inventory equivalent) with everything filled in:
   for example **Payment No. 65**, HDFC Bank A/c paid to Mumbai Trims & Accessories, with its Agst Ref bills.

![Payment voucher opened from the Day Book for alteration](/tally-doc/shots/vouchers-alter-voucher.webp)

Use `F2` in the Day Book to pick the day, or `Alt+F2` for a period. See [Day Book](/tally/doc/reports/day-book).

## Change it

1. Go to the field and type the new value. All the voucher keys work: `Ctrl+D` removes a line, `Enter` on an amount
   opens bill-wise and bank details again, `F2` changes the date.
2. Press `Ctrl+A`. You see, for example, "Payment No. 65 altered." and you are back in the report.
3. `Esc` instead leaves without saving; with changes it asks **Quit ?** first.

The voucher type cannot be changed here ("The voucher type cannot be changed while altering."). To turn a Sales into
a Credit Note, cancel it and enter a new one.

## Keys on a saved voucher

| Key                   | What it does                                                                                                                                                                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+2`               | **Duplicate**: a new voucher of the same type with the next number (for example No. 89) filled with a copy of this one. Bill references are not copied: press `Enter` on the party amount to choose them again. Change what you need and save. |
| `Alt+I`               | **Insert**: a new voucher of the same type and date, numbered before this one. With automatic numbering the later vouchers move up by one when you save it.                                                                                    |
| `Alt+A`               | **Add**: a fresh voucher of the same type and date (asks "Quit this voucher?" first if you changed this one).                                                                                                                                  |
| `Alt+X`               | **Cancel**: asks "Cancel this voucher ?" (**No** highlighted). `Y` keeps the number with no amounts and shows "Payment No. 65 cancelled."                                                                                                      |
| `Alt+D`               | **Delete**: asks "Delete ?" (**No** highlighted). `Y` removes it and shows "Payment No. 65 deleted."                                                                                                                                           |
| `PageUp` / `PageDown` | The previous / next voucher. With changes it asks "Quit this voucher?" first. In inventory vouchers they also work in a new voucher (`PageUp` opens the latest one).                                                                           |
| `Alt+Q`               | **Edit Log**: who changed this voucher, when, and what it looked like before. Shown when the Edit Log is on or the voucher already has log entries.                                                                                            |
| `Ctrl+P`              | Print preview of the voucher. See [Print a voucher](/tally/doc/data/print-voucher).                                                                                                                                                            |

The Day Book itself also has `Alt+2`, `Alt+I`, `Alt+X` and `Alt+D` on the highlighted line, so you can act without
opening the voucher.

## Where cancelled and deleted vouchers go

- **Cancelled** vouchers add nothing to any balance. The Day Book hides them unless you press `Ctrl+B` and set
  _Include Cancelled vouchers_; they are always listed in Exception Reports → **Cancelled Vouchers**.
- **Deleted** vouchers disappear from every report.
- An already cancelled voucher answers `Alt+X` with "This voucher is already cancelled."

## If something goes wrong

- **"Access Denied"** when you cancel or delete: your user role does not allow it. Ask the owner.
- **Back-dated vouchers are refused** when you change the date: your role limits back-dated entries. See
  [Date and voucher number](/tally/doc/vouchers/date-and-numbering).
- **A GSTR-1 or GSTR-3B of that month is filed**: saving asks "… is filed (ARN …): this voucher changes a filed
  return. Accept anyway?". Usually the right fix is a credit or debit note in the current month instead. See
  [Credit and debit notes](/tally/doc/vouchers/credit-debit-note).

## Next steps

- [Day Book](/tally/doc/reports/day-book) — Find any voucher by day and open it.
- [Exception reports](/tally/doc/reports/exception-reports) — Cancelled, optional and post-dated vouchers.
- [Edit log](/tally/doc/company/edit-log) — The full history of changes.
