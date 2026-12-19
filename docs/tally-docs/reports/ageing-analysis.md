---
title: Ageing Analysis (Bills)
description: Unpaid bills sorted by age (0-30, 30-60, 60-90, 90-180, over 180 days), party-wise, by bill date or due date.
order: 150
keywords: [ageing analysis, aging, bills age, old bills, 0-30 days, overdue buckets, debtors ageing, creditors ageing, purana udhaar]
goto: [Ageing Analysis (Bills)]
screens: [report.outstanding-ageing]
keys: [F2, F4, F12, Enter]
---

Ageing Analysis takes the same unpaid bills as [Outstandings](/tally/doc/reports/outstandings) and puts each
party's total into **age buckets**: how much is 0–30 days old, 30–60, 60–90, 90–180 and over 180 days. The
older the money, the harder it is to collect.

> **Why:** ₹15 lakh outstanding is fine if it is all last week's bills, and a problem if half of it is six
> months old. Only the ageing shows the difference.

## Open it

- From Bills Receivable or Bills Payable: press `F6` (Ageing).
- `Alt+G`, type **Ageing Analysis (Bills)**, `Enter` (opens for receivables).
- The title reads **Ageing Analysis: Receivables** (or Payables, or Ledger when one party is shown).

## What you see

![Ageing Analysis of receivables in the sample company: parties with Pending Amount split into 0-30, 30-60, 60-90, 90-180 and over 180 day columns](/tally-doc/shots/reports-ageing-analysis.webp)

| Column                         | Meaning                                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Particulars**                | One line per party.                                                                                                                          |
| **Pending Amount**             | Everything the party still owes (or you owe him).                                                                                            |
| **0-30 days** … **> 180 days** | The pending amount split by age. The heading says whether the age counts from the **Bill Date** or the **Due Date** ("Ageing by Bill Date"). |
| **Grand Total**                | Per column.                                                                                                                                  |

In the sample, Nashik Uniform Centre's ₹14,79,425 falls into the 30–60, 60–90 and 90–180 day buckets, while
Delhi Garment Bazaar's ₹90,846 is all under 30 days. Figures change daily.

## Steps: see the bills of one party

1. Highlight the party and press `Enter`. The title becomes **Ageing Analysis: Ledger** and each bill is one
   line: Date, Ref. No., Due on, **Age (days)**, Pending Amount and its bucket.
2. `Enter` on a bill opens the voucher. `Esc` returns.

## Change the buckets

1. Press `F12`. The **Ageing Analysis** box opens.
2. **Ageing by**: choose **Bill Date** (age since the invoice) or **Due Date** (days past due; bills not yet due
   fall in the first bucket).
3. **Period 1 up to (days)** … **Period 4**: type the upper limit of each bucket, for example 15, 30, 60, 90.
   Each must be larger than the one before; leave the rest blank for fewer buckets. The last column is always
   "> last limit".
4. `Ctrl+A`. The columns are rebuilt.

## Keys

| Key     | What it does                                                        |
| ------- | ------------------------------------------------------------------- |
| `F2`    | The "as on" date.                                                   |
| `F4`    | Receivables ↔ **Payables**; on the ledger view, another **Ledger**. |
| `F12`   | Ageing by, and the bucket limits (above).                           |
| `Enter` | Party → its bills; bill → the voucher.                              |

## If something goes wrong

- **"Each period must end after the one before it."** The limits in `F12` are not increasing. Re-type them
  (15, 30, 60, 90).
- **A party shows but has no buckets.** It is a **ledger balance** without bill-wise details; its age cannot be
  worked out. Enter the opening balance bill-wise, or use the party's Ledger Vouchers.

## Next steps

- [Outstandings](/tally/doc/reports/outstandings) — Every unpaid bill, receivable and payable, with due dates.
- [Reminder letters](/tally/doc/reports/reminder-letters) — Print, PDF, e-mail or WhatsApp a payment reminder to a party.
- [Stock Ageing Analysis (how old the stock is)](/tally/doc/reports/stock-ageing) — How long each lot of stock has been lying in the godown.
