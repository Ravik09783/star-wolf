---
title: Common TDS and TCS mistakes
description: Missed deductions, wrong or missing PAN, wrong deductee type, late payment, missing challan details and the year-end checklist, with the fix for each.
order: 140
keywords: [tds mistakes, tds galti, wrong pan, missing pan, short deduction, not deducted, late payment, interest, wrong section, challan missing, year end tds, march tds, 30 april, tds problem]
keys: [Alt+G, Enter, Ctrl+A, F4, F7]
---

Most TDS trouble comes from a handful of slips. Each one below says how you spot it in the app and how to put it
right. Check **TDS Outstandings** and **Form 26Q → `F7` Exceptions** once a month and you will catch all of them.

> **Why:** Every slip costs money: interest at 1% or 1.5% a month, a late fee on the statement, or a supplier who
> cannot claim the tax you deposited.

## 1. A bill saved without TDS

**You see:** TDS Outstandings → _Not Deducted_ column; the line _— not deducted_ in the section detail; Form 26Q
Exceptions _TDS deductible but not deducted: …_; TDS Computation _Difference_.

**Fix, same month:** press `Enter` on the line to open the bill, add the TDS ledger line, `Ctrl+A`.

**Fix, found later:** leave the bill as it is and record the deduction on the day you make it, with a Journal:

1. `V`, `F7`. **By** Ravi Tailoring Works, `1080`, `Enter`.
2. **To** TDS on Contractors. The app proposes a figure (1,091.00); type `1080` over it, `Enter`, `Ctrl+A`.

TDS Outstandings then shows the line as _Ravi Tailoring Works (deductible 10-Sep-26)_, deducted on 5-Nov-26, with
interest for late deduction: 1% a month for September, October and November = **₹32**. Pay the TDS and the interest.

## 2. PAN missing or wrong

**You see:** the TDS line at 20% (5% for purchase of goods); _PANNOTAVBL_ and remark **C** in Form 26Q; Exceptions
_PAN not available: …_.

**Fix:** `Enter` on the exception opens the party ledger. Type the PAN, `Ctrl+A`. New bills use the normal rate.
For a bill already saved, TDS Computation now shows the excess, for example Deductible 400.00, Deducted 8,000.00,
Difference (-)7,600.00. If that TDS is **not paid yet**, open the bill and save it again with `Ctrl+A`: the TDS line
is worked out again at the normal rate. If it is already paid, leave it and ask your CA.

## 3. Wrong deductee type

A partnership firm entered as _Individual/HUF_ gets 1% instead of 2% under 194C. TDS Computation will not show a
difference, because it uses the same type. Check the type on every contractor ledger once a year, especially for
new parties.

## 4. TDS paid late, or not at all

**You see:** TDS Outstandings → _Payable_ and _Interest_; Form 26Q Exceptions _TDS not paid: …_.

**Fix:** Pay at once with [Stat Payment](/tally/doc/tds-tcs/pay-tds). Add the interest to the challan and book it to an
expense ledger in the same Payment voucher. Interest is 1.5% a month from the month of deduction; a part month counts
as a full month.

## 5. Challan details not entered

**You see:** Form 26Q Exceptions _Challan details not entered: Payment Vch …_; Challan Reconciliation says
_… payment(s) without challan details_.

**Fix:** `Enter` on the exception, type BSR code, challan number and date, `Ctrl+A`.

## 6. One challan for two sections

Stat Payment pays one section at a time. If you typed one Payment voucher by hand with two TDS ledgers, the app
still splits it by ledger, but the challan on the portal must match. Pay one challan per section.

## 7. The TDS line shows "No TDS here…"

- The party is not marked _Is TDS Deductable_, or has no nature and the expense has none either.
- In a Journal, the TDS line was entered before the party line. Enter the party first.
- In a Journal, the expense ledger is not marked _Is TDS Applicable_, so there is nothing to tax.

## 8. The rate or section looks old

The app follows the law on the **voucher date**. A bill of 15-Mar-2026 shows 194C and Form 26Q; a bill of
15-Apr-2026 shows 393(1) and Form 140. That is correct. Only a nature you edited by hand keeps your own figures on
every date.

## 9. Ignore IT exemption limit set by mistake

With _Ignore IT exemption limit_ = Yes in `F11` → _Set/alter TDS details_, TDS is cut from the first rupee of every
bill and the thresholds are ignored. Set it back to No unless your CA asked for it.

## Year-end checklist

1. Book every March bill with its TDS line before you close the year.
2. Pay March TDS by **30 April** (other months: the 7th). March TCS is due by **7 April**.
3. File the Q4 statements (Form 140 / 144 / 143) by **31 May**.
4. Clear Form 26Q `F7` Exceptions for all four quarters.
5. Give Form 16A / 27D to each party after filing.
6. Check TDS Computation for the whole year: every _Difference_ should be 0.

## Next steps

- [TDS Outstandings and Computation](/tally/doc/tds-tcs/tds-reports) — Where most of these slips show up.
- [Form 26Q and 27Q](/tally/doc/tds-tcs/form-26q) — The Exceptions view and how to file.
- [Income tax on salary](/tally/doc/payroll/income-tax) — TDS on salaries (Form 24Q) is handled in Payroll.
