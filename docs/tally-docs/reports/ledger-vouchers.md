---
title: Ledger Vouchers (account statement)
description: Every entry of one account with opening and closing balance, optional running balance and narrations; the month-wise summary of the same ledger.
order: 40
keywords: [ledger vouchers, ledger statement, account statement, party statement, khata, running balance, ledger monthly summary, F5 monthly]
goto: [Ledger Vouchers, Ledger Monthly Summary]
screens: [report.ledger-vouchers, report.ledger-monthly, report.pick-ledger]
keys: [F2, Alt+F2, F4, F5, +, -, Alt+F1, Alt+F5, Ctrl+H, F12, Ctrl+R, Ctrl+U, Alt+U, Enter]
---

**Ledger Vouchers** is the statement of one account (a _ledger_): a customer, a supplier, a bank, an expense.
It lists every voucher that touched the account in the period, with the opening and closing balance. This is
the "statement of account" you send to a party.

> **Why:** When a customer says "I have paid everything", open his ledger. Every sale and every receipt is
> there, with the balance that is still due.

## Open it

- Gateway → `D` → `A` (Account Books) → `L` (Ledger), then pick the ledger.
- `Alt+G`, type **Ledger Vouchers**, `Enter`. The **List of Ledger Accounts** opens on the right: type a few
  letters of the name, `Down` to it, `Enter`.
- From any report: `Enter` on a ledger line opens its vouchers.

## What you see

![Ledger Vouchers of a sample bank account: Date, Particulars, Vch Type, Vch No., Debit, Credit, with Opening Balance, Current Total and Closing Balance at the bottom](/tally-doc/shots/reports-ledger-vouchers.webp)

| Column / line                       | Meaning                                                                                                     |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Date**, **Vch Type**, **Vch No.** | Which voucher.                                                                                              |
| **Particulars**                     | The _other_ account in that voucher: on a customer's ledger, "Sales" for a bill and the bank for a receipt. |
| **Debit** / **Credit**              | For a customer: Debit = he owes more (a bill), Credit = he paid. For a supplier it is the reverse.          |
| **Balance** (optional)              | The running balance after each line (`F12` → Show Running Balance).                                         |
| **Opening Balance**                 | Balance before the first day of the period.                                                                 |
| **Current Total**                   | Total of the Debit and Credit columns.                                                                      |
| **Closing Balance**                 | Opening ± transactions. **Dr** on a customer = he owes you; **Cr** on a supplier = you owe him.             |

## Keys

| Key                         | What it does                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `Enter`                     | Opens the highlighted voucher. `Esc` comes back.                                                                   |
| `F2` / `Alt+F2`             | Change the period.                                                                                                 |
| `F4`                        | **Ledger**: pick another account without leaving the report.                                                       |
| `+` / `-`                   | Next / previous ledger in alphabetical order.                                                                      |
| `F5`                        | **Monthly**: the Ledger Monthly Summary (below). `F5` again comes back to the vouchers.                            |
| `Alt+F1` / `Alt+F5`         | **Detailed**: every line of each voucher and its narration under the voucher line.                                 |
| `F12`                       | **Configure**: Show in Detailed format, Show Narrations, Show Running Balance, Show Forex details (forex ledgers). |
| `Ctrl+H`                    | **Change View**: Ledger Monthly Summary, Group Summary of the ledger's group, Trial Balance, Balance Sheet, P&L.   |
| `Ctrl+R`, `Ctrl+U`, `Alt+U` | Hide a line, bring back the last one, bring back all. Totals do not change.                                        |

## Ledger Monthly Summary

`F5` on Ledger Vouchers, or `Alt+G` → **Ledger Monthly Summary** and pick the ledger. One line per month with
**Debit**, **Credit** (Transactions) and **Closing Balance**, starting from the Opening Balance line. `Enter` on
a month opens that month's vouchers; `F5` (**Vouchers**) shows the whole period's vouchers again; `F4` changes
the ledger; `Ctrl+H` offers the same related views.

> **Good to know:** A party's monthly summary shows at a glance in which month the balance started to grow.

## If something goes wrong

- **"No vouchers in this period."** The ledger had no entry between the From and To dates. Only the Opening and
  Closing Balance lines show (the sample's _Advance to Staff_ looks like this). `Alt+F2` for a wider period.
- **The party balance looks wrong.** Switch on the running balance (`F12`) and read down until the balance
  jumps; open that voucher with `Enter`.
- **You want this as a PDF for the party.** `Ctrl+P` → `S` saves the statement as PDF; `Ctrl+M` e-mails it. See
  [Print a report](/tally/doc/data/print-report) and [Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp).

## Next steps

- [Group Summary and Group Vouchers](/tally/doc/reports/group-summary) — The ledgers under one group with their balances.
- [Outstandings: the party's unpaid bills](/tally/doc/reports/outstandings) — Every unpaid bill, receivable and payable, with due dates.
- [Create or alter a ledger](/tally/doc/masters/) — Create a ledger or change its group and opening balance.
