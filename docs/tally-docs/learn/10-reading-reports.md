---
title: 10. Reading the three main reports
description: Read the Trial Balance, Profit & Loss A/c and Balance Sheet of the sample company line by line, drill down, and change the period.
order: 100
keywords: [trial balance, profit and loss, p&l, balance sheet, gross profit, net profit, nett profit, closing stock, drill down, alt+f1, alt+f2, report padhna, munafa, nuksan]
keys: [Alt+F1, Alt+F2, Enter]
---

> **In this chapter:**
>
> - The **Trial Balance**: the check that your books add up.
> - The **Profit & Loss A/c**: did the business earn or lose money, and where.
> - The **Balance Sheet**: what the business owns and owes on a date.
> - Drill down with `Enter`, show detail with `Alt+F1`, change the period with `Alt+F2`.

## Why this matters

You never type a report. Every figure is made from the vouchers you entered, so reading the reports is how you check
your entries and how you see the health of the business. A bank asking for a loan, your CA filing income tax and you
deciding whether to hire another tailor all start from these three reports.

The figures below are from one run of the sample company; yours will be close but not the same.

## Step 1: the Trial Balance

1. Press `Alt+G`, type `trial`, press `Enter`. **Trial Balance** opens for 1-Apr-26 to 31-Mar-27.
2. Each line is a group with its **closing balance** in the **Debit** or **Credit** column: Capital Account
   25,00,000.00 Cr, Current Assets 82,93,657.00 Dr, Sales Accounts 1,04,57,041.40 Cr, and so on.
3. Look at **Grand Total** at the bottom: Debit and Credit are the same (2,04,28,443.52 on both sides). That is double
   entry at work: every voucher had equal debits and credits, so the totals must match.
4. Press `Enter` on **Current Assets**. It opens into Bank Accounts, Cash-in-Hand, Sundry Debtors and the rest. `Enter`
   again on a ledger shows its vouchers; `Enter` on a voucher opens it. `Esc` climbs back up.
5. Press `Alt+F1` to see every ledger at once (detailed), and `Alt+F1` again to fold back to groups.

![Trial Balance of the sample company with group totals in Debit and Credit and equal Grand Totals](/tally-doc/shots/learn-trial-balance.webp)

> **Good to know:** If an expense shows on the Credit side, or a customer's group on the Credit side, a ledger is
> probably under the wrong group or a receipt was posted as a payment. The Trial Balance is where you catch it.

## Step 2: the Profit & Loss A/c

Press `Esc` to the Gateway, then `P`. The report has two halves.

**The top half (trading)** works out the **gross profit**: what you made on the goods themselves.

| Left side (costs)    | Example      | Right side (income) | Example        |
| -------------------- | ------------ | ------------------- | -------------- |
| Opening Stock        | 34,59,900.00 | Sales Accounts      | 1,04,57,041.40 |
| Purchase Accounts    | 54,76,243.88 | Closing Stock       | 47,15,628.07   |
| Direct Expenses      | 24,18,356.00 |                     |                |
| **Gross Profit c/o** | 38,18,169.59 |                     |                |

Read it as: what you had at the start, plus what you bought and the cost of making, compared with what you sold plus
what is left. Closing stock counts as income here because those goods were bought this year but not yet sold.

**The bottom half** takes the gross profit (**Gross Profit b/f**), adds other income (Indirect Incomes), subtracts the
running costs (**Indirect Expenses** 18,30,486.14: rent, salaries, electricity) and gives the **Nett Profit**
(19,87,683.45). A loss would show as **Nett Loss** on the other side.

Press `Enter` on **Indirect Expenses** to see which costs make it up.

![Profit & Loss A/c with the trading part on top and Nett Profit at the bottom](/tally-doc/shots/learn-profit-loss.webp)

## Step 3: the Balance Sheet

Press `Esc`, then `B`. The Balance Sheet is a photograph of one day (**as at 31-Mar-27**).

| Liabilities (left: where the money came from)       | Assets (right: where the money is now)       |
| --------------------------------------------------- | -------------------------------------------- |
| Capital Account: the owners' money                  | Fixed Assets: machines, furniture, computers |
| Loans (Liability): the HDFC term loan               | Current Assets: stock, debtors, bank, cash   |
| Current Liabilities: suppliers, GST payable         |                                              |
| Profit & Loss A/c: Opening Balance + Current Period |                                              |

Both sides always total the same (1,16,46,982.07 here). The **Current Period** line under Profit & Loss A/c is the
Nett Profit from Step 2: profit belongs to the owners, so it sits next to Capital.

## Step 4: a different period

1. On any of the three reports press `Alt+F2`. The **Change Period** box opens.
2. **From** `1-4-26`, `Enter`; **To** `30-9-26`, `Enter`. The report now covers April to September only.
3. `F2` on the Balance Sheet changes its "as at" date in the same way.

## In the app: lesson 9

Lesson **9. Reports** of Learn Tally (`F1` → `L`) ticks itself when you have opened the Balance Sheet, Profit & Loss
and Stock Summary.

## Checkpoint

**1. The Trial Balance Debit and Credit totals differ. Is that possible in this app?**

**Answer:** No. Every voucher must balance before it is saved, so the totals always match. If a figure looks wrong,
the cause is a ledger in the wrong group or a wrong entry, not an unbalanced total.

**2. Gross profit or nett profit: which one counts rent?**

**Answer:** Nett profit. Rent is an indirect expense, taken off in the bottom half after gross profit.

**3. Where does this year's profit appear in the Balance Sheet?**

**Answer:** On the Liabilities side, under **Profit & Loss A/c → Current Period**.

## Next steps

- [Chapter 11: Who owes you money](/tally/doc/learn/11-who-owes-you) — Outstanding bills, ageing and reminders.
- [Trial Balance](/tally/doc/reports/trial-balance) — Every view and key of the report.
- [Profit & Loss A/c](/tally/doc/reports/profit-and-loss) — Detailed view, stock valuation and comparisons.
- [Balance Sheet](/tally/doc/reports/balance-sheet) — Vertical layout, percentages and drill-down.
