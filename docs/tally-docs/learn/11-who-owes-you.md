---
title: 11. Who owes you money
description: List every unpaid customer bill, see how old each one is with ageing analysis, and send a reminder letter by print, PDF, e-mail or WhatsApp.
order: 110
keywords: [outstanding, receivables, bills receivable, ageing, overdue, reminder letter, collection, credit limit, udhaar, baki, payment reminder, debtors]
keys: [Space, F9]
---

> **In this chapter:**
>
> - List every unpaid customer bill with **Bills Receivable**.
> - See which money is getting old with **Ageing Analysis**.
> - Look at one customer's bills with **Ledger Outstandings**.
> - Send a polite **reminder letter** listing the overdue bills.

## Why this matters

For a garment maker selling to shops on 30 to 60 days' credit, profit on paper is not money in the bank. A shop that
does not pay is a loan you gave without interest. Checking who owes you every week, and chasing the oldest bills
first, is the single habit that keeps small businesses alive. It only works because you settled receipts against bills
in chapter 8.

## Step 1: Bills Receivable

1. Press `Alt+G`, type `Bills Receivable`, press `Enter`.
2. The report is **as on** today. Each line is one unpaid bill: **Date**, **Ref. No.** (the bill), **Party's Name**,
   **Pending Amount**, **Due on** and **Overdue by days**.
3. In the sample you will see several bills of **Nashik Uniform Centre**, some more than 60 days overdue, and newer
   bills of **Pune Retail Mart** and **Delhi Garment Bazaar** that are not due yet. The **Total** at the bottom is all
   the money customers owe you.
4. Press `Enter` on a bill to open the invoice behind it. `Esc` returns.

> **Good to know:** Bill 42 of Pune Retail Mart is no longer here if you recorded its receipt in chapter 8. If a bill
> you know is paid still shows, the receipt was saved **On Account** instead of **Agst Ref**: alter the receipt and
> pick the bill.

## Step 2: Ageing Analysis

1. `Alt+G`, type `Ageing`, press `Enter` on **Ageing Analysis (Bills)**.
2. **Ageing Analysis: Receivables** shows one line per customer with the pending amount spread over columns:
   **0-30 days**, **30-60 days**, **60-90 days**, **90-180 days** and **> 180 days**.
3. Read it from the right: anything in the last columns is old money that may never come. In the sample most of Nashik
   Uniform Centre's balance sits in the 90-180 days column.
4. Press `Enter` on a customer to see the bills behind the figures.
5. Press `F12` to change the buckets (for example 15, 30, 45, 60 days) or to age by **Due Date** instead of **Bill
   Date**. `Ctrl+A` applies them.

![Ageing Analysis of receivables: customers with pending amounts in 0-30 to over 180 days columns](/tally-doc/shots/learn-ageing.webp)

## Step 3: one customer's account

`Alt+G`, **Ledger Outstandings**, then pick **Nashik Uniform Centre**. You see only its bills, with the total due. This
is what you read out on the phone when the customer asks "how much do we owe you?".

## Step 4: a reminder letter

1. `Alt+G`, type `Reminder Letters`, press `Enter`. Bills Receivable opens with **Overdue bills only**.
2. Highlight a bill of Nashik Uniform Centre and press `Space` to select it.
3. Press `F9` (Reminder Letter). The preview shows your company, the customer's address, the subject "Reminder: payment
   overdue", a table of each overdue bill with its due date and days overdue, and the total.
4. Choose: `P` to print, `D` to save a PDF, `M` to e-mail it, or `W` to send it on WhatsApp to the customer's phone
   number. `Esc` closes the preview.

## Stop the problem before it starts

Give each customer a **credit limit** in its ledger. `Alt+G`, **Credit Limits** then shows who is close to or over
their limit, and the app warns you when a new invoice would cross it.

## Checkpoint

**1. Which report tells you who owes you and how much, bill by bill?**

**Answer:** **Bills Receivable** (`Alt+G` → Bills Receivable).

**2. A customer owes ₹2,00,000: ₹1,50,000 in the 0-30 days column and ₹50,000 in 90-180 days. Which do you chase first?**

**Answer:** The ₹50,000 that is 90 to 180 days old. Recent bills are usually still within their credit period.

**3. How do you send one customer all their overdue bills in one message?**

**Answer:** **Reminder Letters**, select one of their bills with `Space`, `F9`, then `W` (WhatsApp) or `M` (e-mail).

## Next steps

- [Chapter 12: Stock reports](/tally/doc/learn/12-stock-reports) — What sells and what is stuck.
- [Outstandings](/tally/doc/reports/outstandings) — Bills receivable and payable, ledger and group outstandings.
- [Ageing analysis](/tally/doc/reports/ageing-analysis) — Buckets, due-date ageing and drill-down.
- [Reminder letters](/tally/doc/reports/reminder-letters) — The letter, and every way to send it.
