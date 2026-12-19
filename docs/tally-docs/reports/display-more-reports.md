---
title: Display More Reports
description: The menu of every report, opened with D from the Gateway, and what sits under each of its sub-menus.
order: 15
keywords: [display more reports, all reports, report menu, D key, account books, statements of accounts, inventory books, statements of inventory, report kahan hai]
goto: [Display More Reports]
screens: [report.more]
keys: [D, Enter, Esc, Q]
---

**Display More Reports** is the menu that holds every report of the app. The Gateway shows the reports used
most (Day Book, Balance Sheet, Profit & Loss, Stock Summary, Ratio Analysis). Everything else is one level
down from here.

> **Why:** When you do not remember a report's name for Go To, this menu shows them all, grouped the way
> TallyPrime groups them.

## Open it

- From the Gateway press `D`.
- `Alt+G`, type **Display More Reports**, `Enter`.

> **Good to know:** `D` is **Display More Reports**, not the Day Book. The Day Book is `K` on the Gateway,
> or `D` again inside this menu.

## What you see

![Display More Reports menu of the sample company: Trial Balance, Day Book, Cash Flow, Funds Flow, Account Books, Statements of Accounts, Inventory Books, Statements of Inventory, GST Reports, Exception Reports, Analysis & Verification and Quit](/tally-doc/shots/reports-display-more.webp)

Each line has one letter shown in a different colour: press that letter to open the line, or move with `Up` /
`Down` and press `Enter`. A line ending in **›** opens a sub-menu. `Esc` (or `Q: Quit`) goes back one menu.

## The menus

| Menu (letter)                             | What is in it                                                                                                                                                                                                                             |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Trial Balance** (`T`)                   | [Trial Balance](/tally/doc/reports/trial-balance).                                                                                                                                                                                        |
| **Day Book** (`D`)                        | [Day Book](/tally/doc/reports/day-book).                                                                                                                                                                                                  |
| **Cash Flow** (`C`), **Funds Flow** (`F`) | [Cash Flow and Funds Flow](/tally/doc/reports/cash-flow-funds-flow).                                                                                                                                                                      |
| **Account Books** (`A`)                   | Cash/Bank Book(s), Ledger, Group Summary, Group Vouchers; the registers (Contra, Payment, Receipt, Sales, POS, Purchase, Journal, Debit Note, Credit Note, Memorandum, Reversing Journal, Optional Vouchers); Voucher Clearing Statement. |
| **Statements of Accounts** (`S`)          | Outstandings (Receivables, Payables, Ledger, Group, Credit Limits, Reminder Letters), Statistics, List of Accounts, and, when switched on, Interest Calculations, Cost Centres and Budgets.                                               |
| **Inventory Books** (`I`)                 | Stock Item, Group Summary, Batch (when batches are on), Stock Transfers, Physical Stock Register, and the inventory registers (Delivery Note, Receipt Note, Rejections, Sales and Purchase Order Books, Material In and Out).             |
| **Statements of Inventory** (`N`)         | Godowns, Categories, Stock Query, Movement Analysis, Ageing Analysis, Reorder Status, the four order and bills-pending reports, and Job Work Reports when job work is on.                                                                 |
| **GST Reports** (`G`)                     | GSTR-1, GSTR-3B, GSTR-2A and 2B, GSTR-9, HSN/SAC Summary, JSON export and the other GST screens. See [GST](/tally/doc/gst/).                                                                                                              |
| **Exception Reports** (`E`)               | Negative Stock, Negative Ledgers, Optional, Post-Dated and Cancelled Vouchers, Overdue Receivables and Payables, Unadjusted Forex Gain/Loss.                                                                                              |
| **Analysis & Verification** (`V`)         | Ledger Analysis, Voucher Analysis, Stock Item Analysis, Voucher Verification, Verification of Balances.                                                                                                                                   |

Payroll Reports (`P`), TDS Reports (`R`), TCS Reports (`O`) and Edit Log (`L`) appear in the list only when
that feature is on in `F11` Company Features. The same rule hides **Batch**, **Interest Calculations**, **Cost
Centres**, **Budgets**, **Job Work Reports** and **Unadjusted Forex Gain/Loss** while their feature is off.

## If something goes wrong

- **A report named in this manual is not in the menu.** Its feature is off. Press `F11`, switch it on, then
  open the menu again. Go To still finds the report and shows which feature it needs.
- **`D` opened the menu, not the Day Book.** That is how TallyPrime works too: press `D` once more (Day Book
  inside the menu), or use `K` on the Gateway.

## Next steps

- [How reports work](/tally/doc/reports/how-reports-work) — The keys that work on every report.
- [Go To](/tally/doc/navigation/go-to) — Open any report by typing its name.
- [Reports overview](/tally/doc/reports/) — Which report answers which question.
