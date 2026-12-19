---
title: Balance Sheet
description: What the business owns (assets) and owes (liabilities) on a date, horizontal or vertical, with what each line means in plain words.
order: 80
keywords: [balance sheet, bs, assets, liabilities, capital, net worth, vertical balance sheet, sources of funds, application of funds, as at]
goto: [Balance Sheet]
screens: [report.balance-sheet]
keys: [F2, Alt+F2, Alt+F1, Alt+F5, Shift+Enter, Ctrl+B, Ctrl+H, F12, Ctrl+R, Ctrl+U, Alt+U, Left, Right, Space, Enter]
---

The Balance Sheet is a photo of the business on one date. The **Assets** side lists what it owns (machines,
stock, money in bank, money customers owe). The **Liabilities** side lists where that money came from (the
owner's capital, loans, money owed to suppliers, profit kept in the business). The two sides always total the
same.

> **Why:** A bank, a buyer of the business or the tax officer reads this first. For you, it shows how much of
> the business is really yours after paying everyone.

## Open it

- Gateway → `B` (Balance Sheet).
- `Alt+G`, type **Balance Sheet**, `Enter`.

The heading says "as at 31-Mar-27": the Balance Sheet is as on the **last day** of the current period.

## What you see

![Balance Sheet of the sample company: Liabilities on the left with Capital Account, Loans, Current Liabilities and Profit & Loss A/c; Assets on the right with Fixed Assets and Current Assets; equal totals](/tally-doc/shots/reports-balance-sheet.webp)

| Liabilities (left)      | Meaning                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Capital Account**     | Money the owners put in (Share Capital, partner's capital).                                                  |
| **Loans (Liability)**   | Bank loans and other borrowings (Secured / Unsecured Loans).                                                 |
| **Current Liabilities** | Money to be paid soon: suppliers (Sundry Creditors), GST payable (Duties & Taxes), provisions.               |
| **Profit & Loss A/c**   | Profit kept in the business. Two lines under it: **Opening Balance** (earlier years) and **Current Period**. |

| Assets (right)                              | Meaning                                                                                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fixed Assets**                            | Things kept for years: plant & machinery, furniture, computers.                                                                                                     |
| **Current Assets**                          | Things that turn into cash within the year: **Closing Stock**, **Bank Accounts**, **Cash-in-Hand**, **Sundry Debtors** (customers who owe you), deposits, advances. |
| **Investments**, **Misc. Expenses (Asset)** | If any.                                                                                                                                                             |

In the sample company both sides total ₹1,16,46,982.07: Capital ₹25,00,000, Loans ₹12,00,000, Current
Liabilities ₹19,93,048.62 and Profit & Loss A/c ₹59,53,933.45 on the left; Fixed Assets ₹20,97,597 and Current
Assets ₹95,49,385.07 on the right. (Figures move with the date.)

### Reading it

- **Net worth** = Capital Account + Profit & Loss A/c (what belongs to the owners).
- **Working capital** = Current Assets − Current Liabilities: the money free to run the business day to day.
  It is also the first line of [Ratio Analysis](/tally/doc/reports/ratio-analysis).
- A **negative Profit & Loss A/c** (shown on the Assets side) means accumulated losses.
- **Difference in opening balances** as a line means the opening balances of the ledgers do not add up; fix
  them in the ledger masters.

## Vertical form

`F12` → **Show Vertical Balance Sheet: Yes** (or `Ctrl+H` → Vertical Balance Sheet). The same figures in one
column: **Sources of Funds** (capital, loans, profit) with a Total, then **Application of Funds** (fixed assets,
current assets minus current liabilities) with the same Total. Many CAs prefer this form. The setting is also
in the company's `F12` Configure as "vertical statements".

## Keys

| Key                                  | What it does                                                                                                                                                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`                              | Group: its [Group Summary](/tally/doc/reports/group-summary) as on the date. Ledger (detailed view): Ledger Vouchers. **Closing Stock**: the Stock Summary. **Profit & Loss A/c** lines: the P&L of that period. |
| `F2` / `Alt+F2`                      | Change the period (the date is the To date). The company's current period follows.                                                                                                                               |
| `Alt+F1` / `Alt+F5`                  | **Detailed**: every group opened to show its ledgers. `Shift+Enter` opens or closes one group.                                                                                                                   |
| `Ctrl+B`, `F12`                      | Show in Detailed format; Show Vertical Balance Sheet.                                                                                                                                                            |
| `Ctrl+H`                             | **Change View**: Vertical / Horizontal Balance Sheet, P&L, Trial Balance, Ratio Analysis, Cash Flow, Funds Flow, Dashboard.                                                                                      |
| `Left` / `Right`                     | Jump between the Liabilities and Assets halves.                                                                                                                                                                  |
| `Space`, `Ctrl+R`, `Ctrl+U`, `Alt+U` | Select, hide, restore lines.                                                                                                                                                                                     |

## If something goes wrong

- **The two totals differ.** Look for a line **Difference in opening balances**: the opening balances given in
  the ledgers do not balance. Correct them in the ledger masters (usually a missing capital or stock opening).
- **Closing Stock is missing.** Inventory is off, or no stock item has a value. See
  [Stock Summary](/tally/doc/reports/stock-summary).
- **Last year's profit is not there.** It sits in the Opening Balance line under Profit & Loss A/c. If the company
  started this year, it is zero.

## Next steps

- [Profit & Loss A/c](/tally/doc/reports/profit-and-loss) — Income less expenses: the profit or loss for the period.
- [Trial Balance](/tally/doc/reports/trial-balance) — Closing balance of every group and ledger on one screen.
- [Ratio Analysis](/tally/doc/reports/ratio-analysis) — Liquidity, profitability and turnover ratios in one report.
- [Funds Flow](/tally/doc/reports/cash-flow-funds-flow) — Where cash came from and where it went, month by month.
