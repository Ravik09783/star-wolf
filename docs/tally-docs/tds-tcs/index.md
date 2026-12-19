---
title: TDS & TCS overview
description: Deduct tax when you pay contractors and professionals, collect it on scrap sales, pay the challan and file the quarterly forms.
order: 0
keywords: [tds, tcs, tax deducted at source, tax collected at source, 194c, 26q, 27eq, challan, tan, kaat, katauti]
---

**TDS** (Tax Deducted at Source) is income tax that _you_ hold back when you pay someone, and deposit with the
government in their name. **TCS** (Tax Collected at Source) is the opposite: you _add_ a little tax to a sale (for
example scrap) and deposit it. In both cases the government gets the tax early and the other party gets credit for
it in their own tax return.

This section takes a small garment factory through the whole cycle: switch the feature on, mark the ledgers, let
the voucher work out the tax, pay it with a challan, check the reports and prepare the quarterly statement.

> **Good to know:** Every rate, limit and form in this app follows the law **on the voucher's date**. A voucher in
> March 2026 uses section 194C and Form 26Q; the same entry in April 2026 uses section 393(1) of the Income-tax Act
> 2025 and Form 140. You do not have to change anything when the year rolls over.

## Which page do I need?

| I want to…                                                | Open                                                                                              |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Understand TDS in five minutes (who, when, how much)      | [TDS in 5 minutes](/tally/doc/tds-tcs/tds-basics)                                                 |
| Switch TDS on and enter my TAN                            | [Enable TDS](/tally/doc/tds-tcs/enable-tds)                                                       |
| See or change the sections, rates and limits              | [TDS Nature of Payment](/tally/doc/tds-tcs/nature-of-payment)                                     |
| Tell the app which supplier and which expense attract TDS | [Mark ledgers for TDS](/tally/doc/tds-tcs/tds-ledgers)                                            |
| Book a contractor's bill and deduct TDS                   | [Deduct TDS in a voucher](/tally/doc/tds-tcs/deduct-tds)                                          |
| Pay the deducted tax to the government (challan 281)      | [Pay TDS](/tally/doc/tds-tcs/pay-tds)                                                             |
| Know what is deducted, paid and still payable             | [TDS Outstandings and Computation](/tally/doc/tds-tcs/tds-reports)                                |
| Prepare the quarterly statement (26Q / 27Q)               | [Form 26Q and 27Q](/tally/doc/tds-tcs/form-26q)                                                   |
| Enter BSR code and challan number after paying            | [Challan Reconciliation](/tally/doc/tds-tcs/challan-reconciliation)                               |
| Give a supplier a TDS certificate                         | [Form 16A and 27D](/tally/doc/tds-tcs/form-16a)                                                   |
| Collect TCS on scrap or other goods                       | [TCS: enable and natures](/tally/doc/tds-tcs/tcs) → [TCS on a sale](/tally/doc/tds-tcs/tcs-sales) |
| See TCS payable, file Form 27EQ, give Form 27D            | [TCS reports and Form 27EQ](/tally/doc/tds-tcs/tcs-reports)                                       |
| Deduct TDS from salaries (Form 24Q, Form 16)              | [Income tax on salary](/tally/doc/payroll/income-tax)                                             |
| Fix a wrong rate, a missing PAN or a late payment         | [Common mistakes](/tally/doc/tds-tcs/common-mistakes)                                             |

## The cycle in one picture

1. **F11** → Enable TDS, enter the TAN. The app creates 19 "Nature of Payment" masters (sections, rates, limits).
2. **Ledgers**: the supplier gets _Is TDS Deductable = Yes_, the expense gets _Is TDS Applicable = Yes_, and one
   ledger under Duties & Taxes becomes the TDS ledger.
3. **Voucher**: book the bill (Purchase, Journal or Payment). Add the TDS ledger as a line: the amount is worked
   out for you, with the threshold, PAN and certificate rules.
4. **Pay**: Payment voucher → `Ctrl+F` (Stat Payment) → TDS. Enter the BSR code and challan number from the bank.
5. **Report and file**: TDS Outstandings, Form 26Q (deductees, challans, exceptions), Form 16A for the supplier.

## Where things are on the screen

- Gateway → `C` (Create) → `D` TDS Nature of Payment / `S` TCS Nature of Goods.
- Gateway → `D` (Display More Reports) → `R` TDS Reports / `O` TCS Reports.
- `Alt+G` and type **TDS** or **TCS**: every master and report of this section is in the list.

![Go To list filtered to TDS: the TDS masters and reports](/tally-doc/shots/tds-goto-list.webp)

## Next steps

- [TDS in 5 minutes](/tally/doc/tds-tcs/tds-basics) — The words and the rules, in plain language.
- [Enable TDS](/tally/doc/tds-tcs/enable-tds) — F11, TAN and the deductor details.
- [Learn Tally course](/tally/doc/learn) — Start from the beginning if you are new to the app.
