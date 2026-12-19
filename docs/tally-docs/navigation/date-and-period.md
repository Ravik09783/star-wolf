---
title: Date and period
description: F2 changes the current date that new vouchers take; Alt+F2 changes the From–To period that reports show. The date formats you may type.
order: 60
keywords: [date, period, f2, alt+f2, change date, change period, from to, financial year, tarikh]
screens: [gateway]
keys: [F2, Alt+F2, Enter, Esc]
---

The app keeps two dates for the open company. The **current date** is the date a new voucher gets. The **current
period** (From and To) is the stretch of time reports show. Both are printed on the Gateway's left panel.

> **Why:** Yesterday's bills must carry yesterday's date, and a quarterly GST return must cover exactly the quarter.

## Change the current date (F2)

1. On the Gateway (or any report) press `F2`. The **Change Date** box opens with one field, **Date**.
2. Type the date and press `Enter`. The Gateway's **Current Date** changes, and the bottom bar shows it.
3. New vouchers now open with this date. Inside a voucher, `F2` changes only **that voucher's** date.

![The Change Date box opened with F2](/tally-doc/shots/navigation-change-date.webp)

## Change the period (Alt+F2)

1. Press `Alt+F2`. The **Change Period** box opens with **From** and **To**.
2. Type the From date, `Enter`, the To date, `Enter`. **To** may not be earlier than **From**.
3. Reports now show this period. The Gateway's **Current Period** changes. On a report, `F2` alone changes the
   report's own period or "as on" date without touching the company's period.

![The Change Period box opened with Alt+F2](/tally-doc/shots/navigation-change-period.webp)

## Date formats you may type

Missing parts are taken from the current date, and a two-digit year means 20yy.

| You type          | Means                                  |
| ----------------- | -------------------------------------- |
| `18`              | The 18th of the current month and year |
| `1-4`             | 1 April of the current year            |
| `1.4` or `1/4/26` | The same, with a year                  |
| `1-4-2026`        | 1 April 2026                           |
| `1-apr`           | 1 April of the current year            |
| `1 Apr 26`        | 1 April 2026                           |
| `20260401`        | 1 April 2026                           |

Dates are shown as `1-Apr-26` in lists and `Friday, 18-Dec-2026` on the Gateway.

> **Good to know:** The financial year runs 1 April to 31 March. A new company's period is set to the financial
> year of its **Books beginning from** date. A voucher dated after **To** is still saved; widen the period to see
> it in reports.

## If something goes wrong

- **A report is empty.** Its period does not cover the entries. Press `Alt+F2` and type `1-4` and `31-3`.
- **"To may not be earlier than From".** Swap the dates.
- **A voucher got today's date instead of the bill's date.** Press `F2` inside the voucher and type the bill's
  date before saving, or alter it from the Day Book.

## Next steps

- [Financial year and books beginning](/tally/doc/company/financial-year) — Where the period comes from and the year-end.
- [Reports](/tally/doc/reports) — F2, Alt+F2, Alt+F1 and the other report keys.
- [Keys that work everywhere](/tally/doc/navigation/keys-everywhere) — The full table.
