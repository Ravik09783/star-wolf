---
title: TDS Outstandings and Computation
description: See TDS deducted, paid and still payable by section, the bills where TDS was missed, and the interest for paying late.
order: 70
keywords: [tds outstandings, tds computation, tds payable, not deducted, short deduction, interest 201(1a), 398(3), late payment interest, tds report, kitna tds baaki hai]
goto: [TDS Outstandings, TDS Computation]
screens: [report.tds-outstanding, report.tds-computation]
keys: [Alt+G, D, R, F2, Alt+F2, F3, F4, Enter, Ctrl+E, Ctrl+Q, Esc]
---

Two reports answer the questions you ask every month: **how much TDS do I owe the government** (TDS
Outstandings) and **did I deduct the right amount from every party** (TDS Computation).

> **Why:** Paying on time and deducting on every bill keeps you clear of interest and of a disallowed expense in
> your income-tax return. Check both reports before the 7th.

## Open the reports

- `Alt+G`, type **TDS Outstandings** (or **TDS Computation**), `Enter`.
- Or Gateway → `D` (Display More Reports) → **TDS Reports** → **TDS Outstandings** / **TDS Computation**.

Both cover the current period (the financial year unless you changed it). Press `F2` (or `Alt+F2`) to change the
period.

## TDS Outstandings

The first screen has one line per section and a heading _Interest as on_ the current date.

| Column       | Meaning                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------ |
| Particulars  | Nature of payment with its section, for example _Payment to Contractors (393(1) Sl. 6(i))_ |
| Deducted     | TDS cut in vouchers                                                                        |
| Paid         | Part of it already deposited (Stat Payment)                                                |
| Payable      | Deducted but not yet paid                                                                  |
| Not Deducted | TDS that was due on a bill but never deducted                                              |
| Interest     | Interest for late deduction and late payment up to the _as on_ date                        |

Press `Enter` on a section to see every voucher behind it:

| Date      | Vch No. | Party                               | Assessable  | TDS      | Due On   | Paid | Balance  | Months | Interest |
| --------- | ------- | ----------------------------------- | ----------- | -------- | -------- | ---- | -------- | ------ | -------- |
| 10-Sep-26 | 36      | Shree Ganesh Job Works              | 2,50,000.00 | 2,000.00 | 7-Oct-26 |      | 2,000.00 |        |          |
| 10-Sep-26 | 37      | Ravi Tailoring Works — not deducted | 1,08,000.00 | 1,080.00 |          |      | 1,080.00 | 1      | 11.00    |

- A line marked **— not deducted** is a bill saved without its TDS line. Interest runs at 1% a month until you
  deduct.
- **Due On** is the 7th of the next month (30 April for March).
- **Months** counts every month or part of a month, so 10-Sep to 30-Sep is already one month.
- `Enter` on a line opens that voucher in alteration. Fix it, `Ctrl+A`, and the report updates.

Interest is worked out up to the end of the period you chose, or up to the current date if the period runs past it.

## TDS Computation

One line per party and section, for the whole period:

| Column            | Meaning                                           |
| ----------------- | ------------------------------------------------- |
| Particulars       | The party                                         |
| PAN               | The party's PAN, or _Not available_               |
| Nature of Payment | Section and name                                  |
| Assessable        | Total of the bills that attract TDS               |
| Deductible        | TDS the app says was due                          |
| Deducted          | TDS actually cut in the vouchers                  |
| Difference        | Deductible minus deducted: short deduction to fix |

In the example above, Ravi Tailoring Works shows Deductible 1,080.00, Deducted blank, Difference 1,080.00. Press
`Enter` on the party to open its ledger vouchers and alter the bill.

## Keys on both reports

| Key              | What it does                                                                          |
| ---------------- | ------------------------------------------------------------------------------------- |
| `F2` / `Alt+F2`  | Change the period                                                                     |
| `F3`             | Change the company                                                                    |
| `F4`             | Switch between the TDS and the TCS version of the same report                         |
| `Enter`          | Open the line (section → vouchers → voucher; party → ledger vouchers)                 |
| `Ctrl+E`         | Export to Excel, PDF, CSV and more ([Export a report](/tally/doc/data/export-report)) |
| `Ctrl+Q` / `Esc` | Close                                                                                 |

## If something goes wrong

- **The report is empty.** TDS is not enabled in `F11`, or no voucher in the period has a TDS line or a TDS
  party. Check the period with `F2`.
- **A party is missing from TDS Computation.** The party is not marked _Is TDS Deductable_. See
  [Mark ledgers for TDS](/tally/doc/tds-tcs/tds-ledgers).
- **Paid shows less than you paid.** The challan was matched to older unpaid TDS first. Open the section with
  `Enter` to see which bills are still open.

## Next steps

- [Pay TDS](/tally/doc/tds-tcs/pay-tds) — Clear the payable amount with a challan.
- [Form 26Q and 27Q](/tally/doc/tds-tcs/form-26q) — The quarterly statement built from the same data.
- [Common mistakes](/tally/doc/tds-tcs/common-mistakes) — Missed deductions, wrong PAN and late payments.
