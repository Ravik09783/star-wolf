---
title: Date and voucher number
description: Change the date of a voucher with F2, understand which dates are refused, and see how voucher numbers are given, kept and moved.
order: 210
keywords: [voucher date, F2, change date, back date, backdated, voucher number, numbering, automatic, manual, duplicate number, insert voucher, tarikh, bill number]
screens: [voucher.entry]
keys: [F2, Enter, Esc, Alt+I, Ctrl+T]
---

Every voucher has a **date** (the day the business event happened) and, for most types, a **number**. Reports
use the date to decide which day, month and return the voucher belongs to. The number is how you and your customer
refer to it ("Invoice 64").

## Change the date inside a voucher

A new voucher takes the current date of the app (the date on the Gateway). To give one voucher another date:

1. Open the voucher, for example `V`, then `F7` (Journal).
2. Press `F2`. The **Change Voucher Date** box opens with the date selected.
3. Type the new date, for example `15-12-26`, and press `Enter`. Short forms work: `15` means the 15th of the
   current month. See [Date formats you may type](/tally/doc/navigation/date-and-period#date-formats-you-may-type).
4. The date and the weekday at the top change. Only this voucher changes; `Esc` closes the box without a change.

![Change Voucher Date box opened with F2 in a journal voucher](/tally-doc/shots/vouchers-change-date.webp)

> **Good to know:** In a new **inventory** voucher (Stock Journal, Delivery Note, Physical Stock…) `F2` also moves
> the current date of the app, so the next voucher you enter gets the same date.

`F2` works the same way on an existing voucher opened from the Day Book: change the date and save with `Ctrl+A`.

### Dates that are refused

| You see                                                                                  | Why                                                                    | Fix                                                                  |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| "Date cannot be before the books beginning date (1-Apr-26)."                             | The company's books start on that day; nothing can be entered earlier. | Use a later date, or alter the company's **Books beginning from**.   |
| "Back-dated vouchers are allowed only up to 3 day(s) before today (earliest 16-Dec-26)." | Your user role limits back-dated entries.                              | Ask the owner (an administrator) to enter it or to change your role. |
| "Back-dated vouchers are not allowed for your user role (voucher date 15-Dec-26)."       | Your role allows only today's date.                                    | Same as above.                                                       |

A cheque dated in the future is not refused. Enter it with its own date and press `Ctrl+T` to mark it
**Post-Dated**, so it stays out of the books until that day. See
[Optional and post-dated vouchers](/tally/doc/vouchers/optional-post-dated).

## How voucher numbers are given

Each voucher type has a **Method of voucher numbering**, set in the voucher type master
([Voucher types and numbering](/tally/doc/masters/voucher-types)):

| Method    | What you see at **No.**                                       | What happens on save                                                                                                                                     |
| --------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automatic | The next number, for example **64**. You cannot type over it. | The number is given at the moment you save. If someone saved a voucher of the same type in between (cloud mode), you get the next free one.              |
| Manual    | An empty **Voucher No.** field to type in.                    | An empty number is refused: "Voucher number cannot be empty". With **Prevent duplicates** on, a used number is refused: "Voucher No. 64 already exists." |
| None      | No number at all.                                             | Nothing to check.                                                                                                                                        |

An automatic number is the highest number of the type plus one, with the type's prefix, suffix and width: with
prefix INV/ and width 3, after **INV/009** comes **INV/010**.

### Inserting a voucher between two others

Forgot yesterday's bill and want it numbered in order? Open the voucher it should come before (from the Day Book)
and press `Alt+I`. A new voucher of the same type and date opens. With automatic numbering, saving it takes that
voucher's number and every later voucher of the type moves up by one. See
[Change, copy, cancel or delete a voucher](/tally/doc/vouchers/alter-voucher).

### Deleted and cancelled numbers

- **Cancel** (`Alt+X`) keeps the number in the series with no amounts, so there is no gap. Auditors prefer this for
  invoices.
- **Delete** (`Alt+D`) removes the voucher and leaves a gap in the numbers.

## Next steps

- [Change, copy, cancel or delete a voucher](/tally/doc/vouchers/alter-voucher) — `Alt+I`, `Alt+2`, `Alt+X`, `Alt+D`.
- [Voucher types and numbering](/tally/doc/masters/voucher-types) — Prefix, suffix, starting number, series.
- [Date and period](/tally/doc/navigation/date-and-period) — The current date of the app and the report period.
