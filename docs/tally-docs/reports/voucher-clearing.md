---
title: Voucher Clearing Statement
description: Every receipt, payment and note that settled a bill, with the bill reference it cleared and the amount - the audit trail of bill-wise settlements.
order: 180
keywords: [voucher clearing statement, bills cleared, agst ref, settlement, which payment cleared which bill, bill adjustment]
goto: [Voucher Clearing Statement]
screens: [report.voucher-clearing]
keys: [F2, Alt+F2, Enter]
---

When you save a receipt against a bill (_Agst Ref_), the bill is "cleared". The Voucher Clearing Statement lists
every such clearing in the period: the date, the party, the bill reference, the voucher that cleared it and the
amount.

> **Why:** When a customer disputes "which of my payments did you set against which bill?", this is the
> answer in one list.

## Open it

- Gateway → `D` → `A` (Account Books) → `A` (Voucher Clearing Statement).
- `Alt+G`, type **Voucher Clearing Statement**, `Enter`.

## What you see

![Voucher Clearing Statement of the sample company: Date, Particulars, Bill Ref., Vch Type, Vch No. and Amount Cleared for the year](/tally-doc/shots/reports-voucher-clearing.webp)

| Column             | Meaning                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| **Date**           | Date of the clearing voucher.                                                                                       |
| **Particulars**    | The party.                                                                                                          |
| **Bill Ref.**      | The bill that was cleared (for example OB/001-SUR for an opening bill, or the invoice number).                      |
| **Vch Type / No.** | Receipt, Payment, Debit Note, Credit Note or Journal that did the clearing.                                         |
| **Amount Cleared** | How much of the bill it settled: **Cr** on a customer's bill (money received), **Dr** on a supplier's (money paid). |

In the sample year the first line is a Receipt of ₹98,000 from Surat Style Hub on 9-Apr-26 against bill
OB/001-SUR.

## Keys

| Key             | What it does                |
| --------------- | --------------------------- |
| `Enter`         | Opens the clearing voucher. |
| `F2` / `Alt+F2` | Change the period.          |

## If something goes wrong

- **A payment is missing from the list.** It was saved _On Account_ or as a _New Ref_, so it cleared nothing.
  Open it from the party's [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) and set _Agst Ref_.

## Next steps

- [Outstandings](/tally/doc/reports/outstandings) — Every unpaid bill, receivable and payable, with due dates.
- [Receipt and payment vouchers](/tally/doc/vouchers/) — Record money in and money out.
