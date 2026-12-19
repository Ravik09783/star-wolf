---
title: Cash/Bank Book
description: Cash in hand and every bank balance with opening balance, money in, money out and closing balance; drill down to the month and the entries.
order: 30
keywords: [cash book, bank book, cash in hand, bank balance, rokad, cash/bank summary, account books]
goto: [Cash/Bank Book(s), Account Books]
screens: [report.cash-bank, report.account-books]
keys: [F2, Alt+F2, Alt+F1, Ctrl+H, Ctrl+J, Enter, Esc]
---

The Cash/Bank Book shows your cash and every bank account on one screen: what you started with, how much came
in, how much went out, and what is left. It is the first thing a shop owner checks in the morning.

> **Why:** The Balance Sheet gives one figure for all banks. This report shows each bank and the cash box
> separately, and lets you open the month and the entries behind a figure.

## Open it

- Gateway → `D` (Display More Reports) → `A` (Account Books) → `C` (Cash/Bank Book(s)).
- `Alt+G`, type **Cash/Bank Book(s)**, `Enter`. The screen title reads **Cash/Bank Summary**.
- The **Account Books** menu itself has a Go To label: `Alt+G` → **Account Books**. It lists Cash/Bank Book(s),
  Ledger, Group Summary, Group Vouchers, every register and the Voucher Clearing Statement.

## What you see

![Cash/Bank Summary of the sample company: Cash-in-Hand and Bank Accounts groups with Opening Balance, Debit and Credit transactions and Closing Balance](/tally-doc/shots/reports-cash-bank.webp)

| Column                  | Meaning                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| **Particulars**         | The groups Cash-in-Hand, Bank Accounts and Bank OD A/c, each opened to show its ledgers.    |
| **Opening Balance**     | Balance at the start of the period. **Dr** means money you have; **Cr** means an overdraft. |
| **Debit Transactions**  | Total money that came in during the period.                                                 |
| **Credit Transactions** | Total money that went out.                                                                  |
| **Closing Balance**     | Opening + in − out, as on the last day of the period.                                       |

In the sample company: Cash opens at ₹45,000 Dr, ₹2,00,000 came in, ₹69,524 went out, closing ₹1,75,476 Dr;
HDFC Bank A/c and State Bank of India A/c are listed under Bank Accounts with a Grand Total of all cash and bank.
(Your figures differ: the sample entries run up to today's date.)

## Steps: find one bank entry

1. Highlight **HDFC Bank A/c** with `Down` and press `Enter`. The **Ledger Vouchers** of that bank open: every
   receipt, payment and contra of the period, with Opening and Closing Balance at the bottom.
2. Press `F5` there if you prefer the month-wise view (**Ledger Monthly Summary**), then `Enter` on a month.
3. Highlight a voucher, press `Enter` to open and correct it. `Esc` brings you back one screen at a time.

`Enter` on a **group** line (Cash-in-Hand, Bank Accounts) opens its
[Group Summary](/tally/doc/reports/group-summary) instead.

## Keys

| Key                | What it does                                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `F2` / `Alt+F2`    | Change the period.                                                                                                                |
| `Alt+F1`, `Ctrl+H` | Switch **Condensed** (groups only) and **Detailed** (ledgers under each group). The report opens detailed; both keys do the same. |
| `Ctrl+J`           | Exception reports for accounts: Negative Ledgers, Overdue Receivables / Payables and so on.                                       |
| `Enter`            | Ledger line: its Ledger Vouchers. Group line: its Group Summary.                                                                  |

## If something goes wrong

- **A bank shows Cr (negative).** More went out than you had: a missing deposit, or an overdraft. Open the bank
  (`Enter`), find the month where it turns Cr, and check the entries. The
  [Negative Ledgers](/tally/doc/reports/exception-reports) report lists all such accounts.
- **Cash is wrong.** Compare with the physical cash box; the difference is usually a receipt or payment not yet
  entered. Add it from the [Day Book](/tally/doc/reports/day-book) with `Alt+A`.

## Next steps

- [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) — Every voucher of one ledger with a running balance.
- [Bank reconciliation](/tally/doc/banking/) — Match the bank book with the bank statement.
- [Cash Flow](/tally/doc/reports/cash-flow-funds-flow) — Where cash came from and where it went, month by month.
