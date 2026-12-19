---
title: Day Book
description: See every voucher of a day or a period, open one to correct it, add, duplicate, cancel or delete vouchers from the list.
order: 20
keywords: [day book, daybook, today's entries, vouchers list, aaj ki entry, roznamcha, F4 voucher type, Alt+A, Alt+D, Alt+X, Alt+2]
goto: [Day Book]
screens: [report.daybook, report.register-vouchers, report.exception-vouchers]
keys: [F2, Alt+F2, F4, Alt+F1, Alt+F5, Ctrl+B, Ctrl+H, Ctrl+J, Ctrl+L, Ctrl+F, Alt+F, Alt+F12, Ctrl+F12, F12, Alt+A, Alt+2, Alt+I, Alt+D, Alt+X, Ctrl+Enter, Space, Ctrl+R, Ctrl+U, Ctrl+Space, Ctrl+Alt+I, +, -]
---

The Day Book lists every voucher (every entry you saved) of one day, in the order they were made. Change the
period and it becomes the list of every voucher of the month or the year.

> **Why:** It answers "what did we enter today?", and it is the quickest way to find and fix a wrong entry:
> highlight it, press `Enter`, correct, `Ctrl+A`.

## Open it

- Gateway → `K` (Day Book), or Gateway → `D` (Display More Reports) → `D` (Day Book).
- `Alt+G`, type **Day Book**, `Enter`.

It opens for the **current date** of the company (shown as "For 18-Dec-26" under the title).

## What you see

![Day Book of Sample Garments Pvt. Ltd. for one day: Date, Particulars, Vch Type, Vch No., Debit and Credit columns with one payment line](/tally-doc/shots/reports-day-book.webp)

| Column                           | Meaning                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Date**                         | Voucher date.                                                                                             |
| **Particulars**                  | The main account of the voucher: the party on a sale, the bank on a payment, the item on a stock journal. |
| **Vch Type**                     | Sales, Purchase, Receipt, Payment, Contra, Journal, Delivery Note…                                        |
| **Vch No.**                      | The voucher number of that type.                                                                          |
| **Debit Amount / Inwards Qty**   | Amount debited; on a stock voucher the quantity that came in.                                             |
| **Credit Amount / Outwards Qty** | Amount credited; on a stock voucher the quantity that went out.                                           |

In the sample company, 18-Dec-26 shows one line: a Receipt of ₹84,270 from Mumbai Fashion House. Your date will
show your own entries.

## Change the day or the period

1. `F2` opens **Date**: type a date such as `15-9-26` and press `Enter`. The list now shows that day.
2. `Alt+F2` opens **Change Period** with From and To. Give `1-4-26` and `31-3-27` to see the whole year.
3. `+` and `-` move one day forward or back (one period, when a period is set).

## Keys on the Day Book

| Key                                     | What it does                                                                                                                          |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`                                 | Opens the highlighted voucher for alteration. `Esc` brings you back to the same line.                                                 |
| `Ctrl+Enter`                            | The same, without waiting.                                                                                                            |
| `F4`                                    | **Voucher Type**: shows only one type (for example only Sales). Pick **All Vouchers** to clear it.                                    |
| `Alt+F1` / `Alt+F5`                     | **Detailed**: every line of each voucher (all ledgers, items, narration) under its first line. Again for condensed.                   |
| `Ctrl+B`                                | **Basis of Values**: _Include Optional vouchers_, _Include Cancelled vouchers_ (both No by default).                                  |
| `Ctrl+H`                                | **Change View**: Day Book, Statistics, Cash/Bank Book(s), Exception Reports, Sales / Purchase / Payment / Receipt / Journal Register. |
| `Ctrl+J`                                | **Exception Reports**: Optional, Cancelled, Post-Dated, Memorandum vouchers and Voucher Verification.                                 |
| `Ctrl+F` / `Alt+F`                      | Filter by a name or an amount range; `Alt+F` shows the filter again. `Alt+F12` and `Ctrl+F12` open the same box.                      |
| `F12`                                   | **Configure**: Show Narrations, Show in Detailed format, Show Inventory details, Show Bill-wise details, Enable Stripe View.          |
| `Ctrl+L`                                | **Save View**: keep the current options for next time.                                                                                |
| `Space`, `Ctrl+Space`, `Ctrl+Alt+I`     | Select a line, select all, invert the selection.                                                                                      |
| `Ctrl+R` / `Ctrl+U`                     | Hide the selected lines / bring the last one back.                                                                                    |
| `F7` **Show Profit**, `F8` **Columnar** | Shown grey: not available in this app's Day Book.                                                                                     |

## Add, copy, cancel, delete from the list

| Key     | What it does                                                                                                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+A` | **Add Vch**: opens a new voucher of the highlighted voucher's type, dated the same day.                                                                         |
| `Alt+2` | **Duplicate Vch**: a new voucher filled with a copy of the highlighted one. Change what differs and save.                                                       |
| `Alt+I` | **Insert Vch**: a new voucher placed before the highlighted one.                                                                                                |
| `Alt+X` | **Cancel Vch**: the selected (or highlighted) vouchers keep their number but lose their amounts. They stay visible with `Ctrl+B` → Include Cancelled.           |
| `Alt+D` | **Delete**: removes the selected (or highlighted) vouchers after a **Delete?** box. The highlight starts on **No**; press `Y` or move to Yes and press `Enter`. |

> **Warning:** Deleting leaves a gap in the voucher numbers. Cancelling (`Alt+X`) keeps the number, which
> auditors prefer.

## On a phone

The Day Book works the same on a phone. The right button bar becomes a row below the report that scrolls
sideways (tap a key to press it), and the table scrolls sideways when the columns do not fit. See [The phone layout](/tally/doc/navigation/phone-layout).

![Day Book on a phone screen 390 px wide: the title, the voucher line with Date, Particulars and Vch Type, and the key rows at the bottom](/tally-doc/shots/reports-day-book-phone.webp)

## If something goes wrong

- **"No vouchers in this period. Press F2 to change the period."** The company has no entry on that date.
  Press `Alt+F2` and give a wider period.
- **Only some vouchers show.** `F4` has a voucher type set, or a filter is on (a line under the heading says so).
  Press `Esc` once to clear the filter, or `F4` → All Vouchers.
- **A deleted voucher is gone for good.** There is no undo. Restore from a backup or re-enter it.

## Next steps

- [Registers: all vouchers of one type, month by month](/tally/doc/reports/registers) — All vouchers of one type, month by month.
- [Exception reports](/tally/doc/reports/exception-reports) — Optional, cancelled and post-dated vouchers and other things to check.
- [Entering vouchers](/tally/doc/vouchers/) — Create, alter and cancel the vouchers the Day Book lists.
- [How reports work](/tally/doc/reports/how-reports-work) — The keys and views shared by every report.
