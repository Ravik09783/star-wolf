---
title: 6. Your first sales invoice
description: Bill 10 hoodies to Mumbai Fashion House with F8, let the app add CGST and SGST and the due date, save with Ctrl+A, and check it in the Day Book.
order: 60
keywords: [sales invoice, bill, f8, sale, invoice, gst invoice, bikri, day book, bill-wise, new ref, due date, narration]
---

> **In this chapter:**
>
> - Make a sales invoice with `F8` from start to save.
> - See the app add the GST lines and the due date for you.
> - Check the entry in the Day Book and open it again.
> - Understand what one invoice changed in your books.

## Why this matters

The sales invoice is the entry you will make most often. One invoice does four jobs at once: it makes the customer
owe you money, adds to your sales, takes the goods out of stock and records the GST you must pay. Get this one right
and the rest of the course is variations on it.

## Before you start

You need the sample company open (chapter 2). The customer **Mumbai Fashion House** and the item **Hoodie
Sweatshirt** already exist in it.

## Step 1: open a sales voucher

1. On the Gateway press `V` (Vouchers), then `F8` (Sales).
2. The top of the screen shows **Sales**, the next number (for example **No. 64**) and today's date. To bill on another
   date press `F2` and type it.

## Step 2: the customer

1. **Party A/c name**: type `Mumbai` and press `Enter` on **Mumbai Fashion House**. Its **Current balance** shows
   beside it: what it owes you right now.
2. **Sales ledger** already says **Sales A/c**. Press `Enter`.

## Step 3: the goods

1. **Name of Item**: type `Hoodie`. The list shows **Hoodie Sweatshirt** with the pieces in stock. Press `Enter`.
2. **Godown**: **Main Location** is filled in and the list shows the stock in each godown. Press `Enter`.
3. **Quantity**: type `10`, press `Enter`.
4. **Rate**: 690.00 is already there (the item's selling price). Press `Enter`.
5. **Amount** shows 6,900.00. Press `Enter`. The cursor moves to a new, empty item line.
6. You are selling only one item, so press `Enter` on the empty line.

The app now adds two lines by itself: **Output CGST 2.5 %** 172.50 and **Output SGST 2.5 %** 172.50. The customer is in
Maharashtra like you, so GST is split into central and state tax. The total at the bottom reads **10 Pcs 7,245.00**.

![Sales invoice to Mumbai Fashion House: 10 Hoodie Sweatshirts at 690, with Output CGST and SGST added](/tally-doc/shots/learn-sales-invoice.webp)

## Step 4: the due date and save

1. Press `Enter` through the GST lines and on the next empty line.
2. The **Bill-wise Details** box opens. It is already filled: **New Ref**, bill name **64** (the voucher number),
   **30 Days** (the customer's credit period) with the due date beside it, and **7,245.00 Dr**. This is how the app
   will remember that this bill is unpaid. Press `Ctrl+A` to accept the box.
3. **Narration**: type `10 hoodies sold on credit`. A narration is a note for yourself; it prints on reports.
4. Press `Ctrl+A`. The message says the invoice was saved, and a fresh Sales voucher (**No. 65**) opens for the next
   bill. Press `Esc` to leave it.

> **Good to know:** If the party's state is different from yours (Delhi Garment Bazaar, for example), the app adds
> **Output IGST 5 %** instead of CGST + SGST. You never choose the tax ledgers yourself on an item invoice.

## Step 5: check it in the Day Book

1. On the Gateway press `K` (Day Book). It lists every entry of the current date.
2. Find the line **Mumbai Fashion House**, **Sales**, **64**, **7,245.00**.
3. Press `Enter` on it. The invoice opens again exactly as you saved it. You could change it here (chapter 9).
   Press `Esc` to close it.

## What changed in your books

| Where                         | Before          | After                             |
| ----------------------------- | --------------- | --------------------------------- |
| Mumbai Fashion House (debtor) | its old balance | 7,245.00 more Dr (owes you)       |
| Sales A/c                     | …               | 6,900.00 more Cr                  |
| Output CGST and Output SGST   | …               | 172.50 more Cr each (tax you owe) |
| Hoodie Sweatshirt stock       | e.g. 1,320 Pcs  | 10 Pcs less                       |

You did not post any of these yourself. That is the point of an invoice.

## Other things you can do on this screen

- `Ctrl+H` switches between an **item invoice** (with stock, as above) and an **accounting invoice** (only ledgers, for
  services).
- `Alt+A` shows the tax analysis of the bill.
- To print or share the invoice, see [Print a voucher](/tally/doc/data/print-voucher).

## In the app: lesson 5

Lesson **5. Sales invoice** of Learn Tally (`F1` → `L`) ticks itself when you save a sales voucher. Lesson **8. Day
Book: check and correct** continues in chapter 9.

## Checkpoint

**1. The rate came in by itself. Where from?**

**Answer:** From the stock item's **Standard selling price**, set when the item was created. You can type a different
rate on any bill.

**2. Why did the app add CGST and SGST and not IGST?**

**Answer:** Mumbai Fashion House is in Maharashtra, the same state as the company. A customer in another state gets
IGST.

**3. What does the Bill-wise Details box record?**

**Answer:** That bill 64 for 7,245.00 is unpaid and due in 30 days. When the customer pays (chapter 8), you settle the
payment against this bill.

## Next steps

- [Chapter 7: Purchases and stock in](/tally/doc/learn/07-purchases) — The other side: buying fabric from a supplier.
- [Sales invoice (F8)](/tally/doc/vouchers/sales-invoice) — Every field, more details (Ctrl+I) and printing.
- [Day Book](/tally/doc/reports/day-book) — Change the period, see details and act on entries.
