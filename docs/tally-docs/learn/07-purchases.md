---
title: 7. Purchases and stock in
description: Book a supplier's bill for 200 metres of fabric with F9, keep the supplier's invoice number, see input GST added, and watch the stock go up.
order: 70
keywords: [purchase, f9, supplier bill, purchase invoice, kharid, fabric, input gst, itc, igst, supplier invoice no, stock in, godown]
---

> **In this chapter:**
>
> - Book a supplier's bill with `F9`.
> - Keep the supplier's own invoice number for GST matching.
> - See input GST (the tax you can claim back) added for you.
> - Check that the fabric entered your stock.

## Why this matters

A purchase voucher records a supplier's bill. It is the mirror of a sale: the supplier becomes someone you owe, the
goods come into stock, and the GST on the bill becomes **input tax credit** (ITC): tax you have already paid, which
you subtract from the GST you collect on sales. Book every purchase bill, or you pay more GST than you should.

## Before you start

The sample company has the supplier **Shah Fabrics** (in Gujarat) and the item **Cotton Poplin Fabric** counted in Mtr.
Keep the supplier's paper bill in front of you: its number is **INV-2211**, 200 Mtr at ₹120.

## Step 1: the bill header

1. On the Gateway press `V`, then `F9` (Purchase). The screen shows **Purchase** and the next number (for example
   **No. 36**).
2. **Supplier Invoice No.**: type `INV-2211`, press `Enter`. This is the number printed on the supplier's bill, not
   your own voucher number. GSTR-2B matching uses it.
3. **Date**: the date on the supplier's bill. Type it, or press `Enter` to leave it blank.
4. **Party A/c name**: type `Shah`, press `Enter` on **Shah Fabrics**. Its current balance shows with **Cr**: money you
   already owe them.
5. **Purchase ledger**: **Purchase A/c** is filled in. Press `Enter`.

## Step 2: the goods

1. **Name of Item**: type `Cotton Poplin`, press `Enter`.
2. **Godown**: **Factory** is suggested, because fabric is kept there. Press `Enter`.
3. **Quantity**: `200`, `Enter`.
4. **Rate**: the item's standard cost (86.00) is filled in. Type `120` from the supplier's bill and press `Enter`.
5. **Amount** shows 24,000.00. Press `Enter`, then `Enter` on the empty item line.

The app adds **Input IGST 5 %** 1,200.00. Shah Fabrics is in Gujarat and you are in Maharashtra, so the tax is IGST.
A supplier in your own state would give **Input CGST** and **Input SGST** lines instead. The total reads **200.00 Mtr
25,200.00**.

![Purchase from Shah Fabrics: 200 Mtr Cotton Poplin Fabric at 120 with Input IGST 5 % added](/tally-doc/shots/learn-purchase.webp)

## Step 3: due date and save

1. Press `Enter` through the tax line and on the next empty line. **Bill-wise Details** opens with **New Ref**, bill
   **36**, **30 Days** and **25,200.00 Cr**. Press `Ctrl+A`.
2. **Narration**: `Cotton poplin for school shirts, bill INV-2211`.
3. Press `Ctrl+A`. The purchase is saved and a fresh Purchase voucher opens. Press `Esc`.

> **Good to know:** Type the rate **before** GST, as printed on the bill. If your total differs from the supplier's
> total by a few paise, add the **Round Off** ledger as a line and type the difference.

## Step 4: check the stock

1. `Alt+G`, type `Stock Item`, press `Enter` on **Stock Item** (the report). The **List of Stock Items** opens; type
   `Cotton Poplin` and press `Enter`.
2. The report lists the year month by month with **Inwards**, **Outwards** and **Closing Balance**. The month of
   your purchase shows **200.00 Mtr** more under Inwards, and the closing quantity has gone up by 200.
3. `Esc` back to the Gateway.

## When the goods and the bill come apart

- **Goods first, bill later**: record a **Receipt Note** (goods received) now, and the purchase when the bill comes.
- **Goods returned to the supplier**: a **Debit Note** (`Alt+F5`), covered in chapter 9.
- **A bill with no stock** (rent, courier, a service): use an accounting invoice (`Ctrl+H`) or a Payment/Journal.

## In the app: lesson 7

Lesson **7. Buying and paying** of Learn Tally (`F1` → `L`) asks you to save a purchase and a payment. You will do the
payment in chapter 8.

## Checkpoint

**1. Which number do you type in Supplier Invoice No., yours or the supplier's?**

**Answer:** The supplier's, exactly as printed on their bill. Your own voucher number is given by the app.

**2. Why did this bill get IGST and not CGST + SGST?**

**Answer:** The supplier is in Gujarat and you are in Maharashtra: a sale between two states carries IGST.

**3. What is input tax credit?**

**Answer:** The GST you paid on purchases. It is subtracted from the GST you collected on sales, so you pay only the
difference (chapter 13).

## Next steps

- [Chapter 8: Money in and money out](/tally/doc/learn/08-money-in-and-out) — Collect from customers and pay suppliers.
- [Purchase (F9)](/tally/doc/vouchers/purchase) — Every field of the purchase voucher.
- [Purchases and input tax credit](/tally/doc/gst/purchases-itc) — How ITC is worked out and checked.
