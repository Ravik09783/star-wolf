---
title: Credit Limits
description: Each customer's credit period and credit limit against his balance, with the amount still available and parties over the limit marked Exceeded.
order: 170
keywords: [credit limit, credit period, exceeded, available credit, customer limit, udhaar limit, sundry debtors limit]
goto: [Credit Limits]
screens: [report.credit-limits]
keys: [F2, F8, Enter, Ctrl+Enter]
---

A credit limit is the most a customer may owe you at one time. This report lists every customer with his
limit, his balance today and what is left, and marks those who have gone over.

> **Why:** A sale that crosses the limit shows "Credit Limit Exceeded" at entry time; this report shows the
> whole picture before you accept the next order.

## Before you start

1. `F12` (Configure) → **Use credit limits for Sundry Debtors: Yes**.
2. In each customer ledger (Alter → Ledger) fill **Credit limit** (₹) and **Credit period** (days).
3. Optional: `F12` → **Allow saving vouchers beyond credit limit** lets the operator save anyway after a warning.

## Open it

- Gateway → `D` → `S` (Statements of Accounts) → `O` (Outstandings) → `C` (Credit Limits).
- `Alt+G`, type **Credit Limits**, `Enter`.

## What you see

![Credit Limits report of the sample company with all debtors shown: Credit Period, Credit Limit, Closing Balance, Available and Status columns](/tally-doc/shots/reports-credit-limits.webp)

| Column              | Meaning                                             |
| ------------------- | --------------------------------------------------- |
| **Particulars**     | The customer (ledgers under Sundry Debtors).        |
| **Credit Period**   | Days allowed to pay (30 Days in the sample).        |
| **Credit Limit**    | The limit set in the ledger. "No limit" when none.  |
| **Closing Balance** | What he owes as on the report date.                 |
| **Available**       | Limit − balance.                                    |
| **Status**          | **Within**, **Exceeded** (in bold) or **No limit**. |
| **Total**           | All balances.                                       |

The sample company sets no limits, so the report first says: "No party has a credit limit. Turn on F12:
Configure → Use credit limits for Sundry Debtors and set Credit limit in the ledger, or press F8 for all
debtors."

## Keys

| Key          | What it does                                                                |
| ------------ | --------------------------------------------------------------------------- |
| `F8`         | **All Debtors** (every customer, limit or not) ↔ **With Limit only**.       |
| `F2`         | The "as on" date.                                                           |
| `Enter`      | The party's outstanding bills.                                              |
| `Ctrl+Enter` | **Alter Ledger**: open the customer's ledger to change the limit or period. |

## If something goes wrong

- **A customer is missing.** His ledger is not under Sundry Debtors. Change _Under_ in the ledger.
- **Status says Exceeded but the sale was allowed.** "Allow saving vouchers beyond credit limit" is on, or the
  voucher was a Delivery Note or Sales Order (the limit is checked on accounting vouchers only).

## Next steps

- [Outstandings](/tally/doc/reports/outstandings) — Every unpaid bill, receivable and payable, with due dates.
- [Reminder letters](/tally/doc/reports/reminder-letters) — Print, PDF, e-mail or WhatsApp a payment reminder to a party.
- [Ledger: credit period and limit](/tally/doc/masters/) — Set the credit period and limit on a party ledger.
