---
title: Memorandum and reversing journal
description: Note an entry without touching the books (Memorandum) or make a journal that applies only in a scenario report (Reversing Journal).
order: 140
keywords: [memorandum, memo voucher, Ctrl+F10, reversing journal, scenario, provisional entry, not in books, suspense]
goto: [Memorandum Voucher, Reversing Journal Voucher]
screens: [voucher.entry]
keys: [Ctrl+F10, F10, Enter, Ctrl+A]
---

A **memorandum voucher** is a note in voucher form. It is saved, it can be printed and listed, but it never changes a
ledger balance. A **reversing journal** is the same idea for scenario reports: it is included only when a scenario
asks for it.

> **Good to know:** Use a memorandum when you know money moved but not yet to which account, for example an
> employee took ₹5,000 for purchases and has not brought the bills. Later, enter the real voucher.

## Steps: a memorandum

1. Open voucher entry (`V`), press `F10`, type "memo" and press `Enter` on **Memorandum**. Or `Alt+G`, "Memorandum
   Voucher", `Enter`. From the `F10` list `Ctrl+F10` opens it too.
2. The screen is a journal: **By/To**, **Particulars**, **Debit**, **Credit**. Debit **Advance to Staff** 5,000 and
   credit **Cash** 5,000 (a memorandum may hold cash lines; nothing posts).
3. **Narration**: "Imprest to Ramesh for trims, bills awaited". `Enter`, `Y`. "Memorandum No. 1 saved."

![Memorandum voucher screen](/tally-doc/shots/vouchers-memorandum.webp)

| Field          | What to enter                         | Example          |
| -------------- | ------------------------------------- | ---------------- |
| By/To          | `D` debit or `C` credit for each line | By               |
| Particulars    | Any ledger                            | Advance to Staff |
| Debit / Credit | Equal totals, as in a journal         | 5,000            |

## Reversing journal

`Alt+G`, "Reversing Journal Voucher", `Enter` (or from the `F10` list). Enter it like a journal, for example a
provision for December electricity before the bill arrives. It does not post to the books. A **Scenario** (Create →
Scenario) that includes reversing journals shows the Balance Sheet or P&L "as if" the entry were made. See
[Scenarios](/tally/doc/masters/budgets-scenarios).

## Where they are listed

Memorandum and reversing journals appear in the Day Book with their type, and in **Display More Reports →
Exception Reports → Memorandum Register / Reversing Journals**. Open one from there with `Enter`, make it a real
entry by copying it with `Alt+2` and switching the type, or delete it with `Alt+D`.

## If something goes wrong

- The balances did not change: that is the point. To post the entry, make a Journal, Payment or Receipt.
- "Memorandum vouchers are not active": press `F10`, `Ctrl+I` and activate the type.

## Next steps

- [Journal (F7)](/tally/doc/vouchers/journal) — The real posting when the details are known.
- [Optional and post-dated vouchers](/tally/doc/vouchers/optional-post-dated) — Other ways to keep an entry out of the books.
- [Exception reports](/tally/doc/reports/exception-reports) — Lists of memorandum, optional and cancelled vouchers.
