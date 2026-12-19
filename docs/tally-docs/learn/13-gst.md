---
title: 13. GST from set-up to return
description: Check the company's GST details, give items their rates, see CGST + SGST and IGST invoices, and read GSTR-1 and GSTR-3B in plain words before paying the tax.
order: 130
keywords: [gst, gstin, cgst, sgst, igst, gst rate, hsn, gstr-1, gstr-3b, itc, input tax credit, tax payable, gst return, gst bharna, monthly return]
---

> **In this chapter:**
>
> - The four GST words you need: output tax, input tax credit, GSTR-1, GSTR-3B.
> - Where the company's GSTIN and each item's rate are set.
> - Why one invoice gets CGST + SGST and another IGST.
> - How to read GSTR-1 and GSTR-3B, and the monthly GST routine.

## Why this matters

Every sale you made in chapter 6 collected GST for the government, and every purchase in chapter 7 paid GST you can
claim back. Once a month you tell the government both (two returns) and pay the difference. If the books are right,
the app has already worked out every figure: your job is to check, file and pay.

## The four words

| Word                       | Meaning                                                        | In the app                        |
| -------------------------- | -------------------------------------------------------------- | --------------------------------- |
| **Output tax**             | GST you charged on your sales                                  | Output CGST / SGST / IGST ledgers |
| **Input tax credit (ITC)** | GST you paid on purchases, which you may subtract              | Input CGST / SGST / IGST ledgers  |
| **GSTR-1**                 | The monthly list of every sale and note, bill by bill          | `Alt+G` → GSTR-1                  |
| **GSTR-3B**                | The monthly summary: output tax minus ITC = tax to pay in cash | `Alt+G` → GSTR-3B                 |

## Step 1: the company's GST details

1. Press `F11`. Under **Taxation**, **Enable Goods and Services Tax (GST)** is **Yes** in the sample. Press `Esc`.
2. The GSTIN is shown at the top of every GST report: the sample's is **27AABCS1429B1Z5**. The first two digits (27)
   are Maharashtra's state code.
3. For your own company you fill the GST details when you create it (chapter 2) or later with `Alt+K` → Alter.

## Step 2: rates on items

The rate lives on the stock item (chapter 5) or its stock group, never on the invoice. For a garment business:

- Ready garments: **5 %** up to ₹2,500 a piece, **18 %** above it (slab-wise, decided per piece on every bill).
- Fabric, thread, zips: **5 %**. Buttons, hang tags, poly bags: **18 %** (as set in the sample).

To check an item: `Alt+G`, **Alter Stock Item**, pick it, and read **HSN/SAC** and **GST rate** or the slabs.

## Step 3: one invoice, two kinds of tax

1. Make a sales invoice (chapter 6) to **Mumbai Fashion House** (Maharashtra): the app adds **Output CGST 2.5 %** and
   **Output SGST 2.5 %**.
2. Make the same invoice to **Delhi Garment Bazaar** (Delhi): the app adds **Output IGST 5 %** instead.
3. Press `Alt+A` inside either invoice to see the tax analysis: taxable value, rate and tax for each item.

Inside your state the tax is split half to the centre (CGST) and half to the state (SGST). To another state it is one
tax (IGST), and the two governments settle between them.

## Step 4: read GSTR-1 (your sales)

1. `Alt+G`, type `gstr-1`, press `Enter`. The period is the current one; press `Alt+F2` to choose one month.
2. The **Returns Summary** at the top counts the vouchers: **Included in Return**, **Not relevant for this Return**
   (receipts, payments…) and **Uncertain Transactions (Corrections needed)**.
3. **Uncertain Transactions must be 0** before you file. If not, press `Enter` on it: each voucher listed tells you
   what is missing (a GSTIN, a state, an HSN code). Fix the voucher or master and come back.
4. The **Return View** lists the tables of the return: **B2B Invoices** (sales to registered shops, with their GSTIN),
   **B2C** (sales to consumers), **Credit/Debit Notes**, **HSN/SAC Summary** and **Document Summary**.

## Step 5: read GSTR-3B (the tax to pay)

1. `Alt+G`, type `3b`, press `Enter`.
2. **3.1 (a) Outward taxable supplies**: your sales and the output tax on them.
3. **4 Eligible ITC**: the input tax from your purchases.
4. **6.1 Payment of Tax**: for each tax, **Tax payable**, **Paid through ITC** and **Tax payable in cash**. The bold
   **Net Tax Payable in Cash** at the bottom is what you pay this month.

![GSTR-3B of the sample company: outward supplies, eligible ITC and Net Tax Payable in Cash](/tally-doc/shots/learn-gstr-3b.webp)

> **Good to know:** IGST credit is used first, then CGST and SGST credit, in the order the law sets. You do not work
> this out: the **Paid through ITC** row already follows it.

## Step 6: file and pay (the monthly routine)

1. Enter every sale, purchase and note of the month.
2. GSTR-1: Uncertain Transactions = 0. Export it with **GST Returns – Export JSON** and upload the file on the GST
   portal by the 11th.
3. GSTR-3B: read **Net Tax Payable in Cash**, pay it on the portal and file 3B by the 20th.
4. Record the payment: `V`, `F5` (Payment), then `Ctrl+F` (Stat Payment), **Tax Type** GST and the month. The tax amounts
   fill in by themselves; choose the bank and save.
5. Download GSTR-2B and match it with your purchases.

## In the app: lesson 10

Lesson **10. GST basics** of Learn Tally (`F1` → `L`) ticks itself when you have opened GSTR-1 and GSTR-3B.

## Checkpoint

**1. A ₹1,000 shirt sold in Maharashtra by a Maharashtra company. What tax?**

**Answer:** 5 %, split as ₹25 CGST and ₹25 SGST. To a shop in Delhi it would be ₹50 IGST.

**2. GSTR-1 shows Uncertain Transactions 3. Can you file?**

**Answer:** No. Open the line with `Enter`, fix the three vouchers (usually a missing GSTIN, state or HSN) until the
count is 0.

**3. Your output tax is ₹5,22,852 and your ITC ₹3,12,104. Roughly how much do you pay in cash?**

**Answer:** About ₹2,10,748: output tax minus ITC. GSTR-3B's **Net Tax Payable in Cash** gives the exact figure.

## Next steps

- [Chapter 14: TDS for a small business](/tally/doc/learn/14-tds) — Tax you deduct when you pay contractors.
- [GST in 5 minutes](/tally/doc/gst/gst-basics) — The rules behind this chapter.
- [GSTR-1](/tally/doc/gst/gstr-1) — Every table, uncertain transactions and keys.
- [GSTR-3B](/tally/doc/gst/gstr-3b) — Where each row comes from and how the set-off works.
- [GST payment](/tally/doc/gst/gst-payment) — The set-off entry and Stat Payment step by step.
