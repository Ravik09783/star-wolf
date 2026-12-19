---
title: 14. TDS for a small business
description: Switch on TDS, set up a stitching contractor, deduct TDS on their bill, deposit it with a challan and see it in TDS Outstandings and Form 26Q.
order: 140
keywords: [tds, tax deducted at source, 194c, contractor, job work, tan, pan, challan 281, form 26q, form 16a, tds katna, nature of payment, deductee]
---

> **In this chapter:**
>
> - What TDS is and when a small garment business must deduct it.
> - Switch TDS on and enter your TAN.
> - Set up a contractor, an expense and a TDS ledger.
> - Deduct TDS on a bill, pay it with a challan, and find it in the TDS reports.

## Why this matters

When you pay a contractor, a professional or a landlord above a limit, the law makes you keep back a small part of the
payment (**Tax Deducted at Source**) and deposit it with the government in their name. A garment unit meets this every
month: outside tailors, embroidery and washing job workers, transporters. If you do not deduct, you pay the tax
yourself plus interest, and the expense may be disallowed.

## The words

- **Deductor**: you, the payer. You need a **TAN** (like `MUMS12345A`).
- **Deductee**: the person you pay. You need their **PAN**.
- **Nature of Payment**: the kind of payment and its section. Stitching and job work are **Payment to Contractors**
  (section 194C): **1 %** for an individual or HUF, **2 %** for others, once a single bill crosses **₹30,000** or the
  year's total crosses **₹1,00,000**.
- **Challan**: the online tax payment. The bank gives a **BSR code**, a **challan serial number** and a date.

## Step 1: switch TDS on

1. On the Gateway press `F11` (Company Features).
2. Under **Taxation**, set **Enable Tax Deducted at Source (TDS)** to `Y`.
3. A line **Set/alter TDS details** appears. Press `Y`. The **TDS Deductor Details** box opens.
4. Type your **TAN** and press `Enter`; fill the **Person Responsible** if you file the returns yourself. Press `Ctrl+A`.
5. Press `Ctrl+A` again to save the features. The app creates the **Nature of Payment** masters (sections, rates and
   limits) for you.

![TDS Deductor Details box opened from F11 with TAN, deductor type and person responsible](/tally-doc/shots/learn-tds-deductor.webp)

## Step 2: three ledgers

**The contractor** (`Alt+G` → Create Ledger):

1. **Name** `Ravi Tailoring Works`, **Under** `Sundry Creditors`.
2. **Is TDS Deductable**: `Y`. **Deductee type**: **Individual/HUF - Resident**. **Nature of Payment**: **Payment to
   Contractors**.
3. **PAN/IT No.**: `ABCPR1234K`. Without a PAN the app deducts at the higher rate (20 %). `Ctrl+A`.

**The expense**: **Name** `Stitching Contract Charges`, **Under** `Direct Expenses`, **Is TDS Applicable** `Y`,
**Nature of Payment** **Payment to Contractors**. `Ctrl+A`.

**The TDS ledger**: **Name** `TDS on Contractors`, **Under** `Duties & Taxes`, **Type of duty/tax** **TDS**, **Nature of
Payment** **Payment to Contractors**. `Ctrl+A`.

## Step 3: deduct TDS on the bill

Ravi Tailoring Works sends a bill of ₹50,000 for stitching 1,000 kurtis.

1. `V`, then `F9` (Purchase). If the screen shows item columns, press `Ctrl+H` and choose **Accounting Invoice** (this
   bill has no stock items).
2. **Party A/c name**: `Ravi Tail`, `Enter`.
3. First ledger line: `Stitching Con`, `Enter` on **Stitching Contract Charges**, amount `50000`, `Enter`.
4. Next line: `TDS on Con`, `Enter` on **TDS on Contractors**. The amount is worked out by itself: **500.00** (1 % of
   ₹50,000), which is taken off the bill.
5. Press `Enter` on that amount. The **TDS Details** box shows how it was worked out: the year's total so far for this
   party, the amount TDS is worked on, and the TDS. Press `Enter` to close it.
6. The bill total is now **49,500.00**: what you owe Ravi Tailoring Works. Press `Ctrl+A` to save.

> **Good to know:** If no TDS is worked out, the bill is below the limit and the year's total for this party has not
> crossed ₹1,00,000 yet. That is correct; once the total crosses, the app deducts on the whole year's amount.

## Step 4: deposit the TDS

TDS deducted in a month is due by the **7th of the next month** (30 April for March).

1. Pay it online (Challan 281) and note the **BSR code**, **challan serial no.** and date.
2. In the app: `V`, `F5` (Payment), **Account** `HDFC`, `Enter`, then `Ctrl+F` (Stat Payment).
3. **Tax Type** `TDS`, the **Period From** and **To** of the month, **Type of payment**, then the BSR code, challan
   number and date. Press `Ctrl+A`. The TDS amount (500.00) fills in. Press `Ctrl+A` to save the payment.

## Step 5: the reports and the return

- `Alt+G`, **TDS Outstandings**: TDS deducted but not yet paid, section by section.
- `Alt+G`, **Form 26Q**: the quarterly statement with your TAN, every deductee with PAN and amounts (`F6` challans,
  `F7` exceptions such as a missing PAN). File it every quarter.
- `Alt+G`, **Form 16A**: the certificate you give each contractor after the quarter.

## Checkpoint

**1. You pay a tailor ₹20,000 once this year. Do you deduct TDS?**

**Answer:** No. The single bill is under ₹30,000 and the year's total is under ₹1,00,000.

**2. The contractor has no PAN. What happens?**

**Answer:** TDS is deducted at the higher rate (usually 20 %). Ask for the PAN before you pay.

**3. Which voucher records the TDS you deposited, and which key fills it in?**

**Answer:** A **Payment** voucher with `Ctrl+F` (Stat Payment), Tax Type **TDS**.

## Next steps

- [Chapter 15: Payroll for a small team](/tally/doc/learn/15-payroll) — Employees, salary, PF and ESI.
- [TDS in 5 minutes](/tally/doc/tds-tcs/tds-basics) — Sections, rates and limits for 2026-27.
- [TDS ledgers](/tally/doc/tds-tcs/tds-ledgers) — The three ledgers field by field.
- [TDS & TCS overview](/tally/doc/tds-tcs) — The full cycle and every TDS report.
