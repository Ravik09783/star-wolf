---
title: Pay TDS
description: Deposit the deducted TDS with challan 281 using a Payment voucher and Ctrl+F (Stat Payment), with the BSR code and challan number.
order: 60
keywords: [pay tds, tds payment, challan 281, stat payment, ctrl+f, autofill, bsr code, challan serial number, due date, 7th, 30 april, interest, late payment, tds jama karna, tds bharna]
screens: [voucher.entry]
keys: [V, F5, Ctrl+F, Ctrl+H, Enter, Ctrl+A]
---

The TDS you hold back is not your money. You deposit it with the government on the income-tax portal (challan
ITNS 281), then record that payment in the books. The **Stat Payment** box fills the Payment voucher for you with
exactly the TDS that is still unpaid.

> **Why:** Late payment costs 1.5% a month on the unpaid tax, counted from the month you deducted it. A wrong or
> missing challan number means the supplier does not get credit, and Form 26Q shows an exception.

## When to pay

| TDS deducted in   | Pay by                                          |
| ----------------- | ----------------------------------------------- |
| April to February | 7th of the next month (December's TDS by 7-Jan) |
| March             | 30 April                                        |

## Before you start

- Pay the challan on the income-tax portal first (or at the bank). Keep the receipt: it has the **BSR code**
  (7 digits), the **challan serial number** (5 digits) and the **date**.
- Pay one challan per section. The app asks for the section in the Stat Payment box.

## Steps

1. From the Gateway press `V`, then `F5` (Payment). If the screen shows _Dr/Cr_ columns, press `Ctrl+H` and pick
   **Single Entry**.
2. In **Account** pick the bank you paid from, for example `HDFC Bank A/c`, and press `Enter`.
3. Press `Ctrl+F` (Autofill). The **Stat Payment** box opens.
4. **Tax Type**: type `TDS`, `Enter`.
5. **Period From / To**: the previous month is filled in. Change it if needed, for example `1-12-2026` and
   `31-12-2026`, pressing `Enter` after each.
6. **Type of Payment**: the section, for example _393(1) Sl. 6(i) - Payment to Contractors_. `Enter`.
7. **Challan Details**: type the **BSR Code** (`0510308`), **Challan Serial No.** (`00077`), **Challan Date**
   (`19-12-2026`) and the **Bank Name** if you like.
8. Press `Ctrl+A`. The box closes and the voucher now has a line **TDS on Contractors** with the unpaid amount
   (₹9,080 in the example: ₹1,080 from Ravi Tailoring Works and ₹8,000 from Sonu Embroidery). The narration is
   filled in: _Being TDS … paid for the period 1-Dec-26 to 31-Dec-26 (Challan No. 00077)._
9. Press `Ctrl+A` to save the voucher.

If nothing is due, the box stays open and the bottom bar says _No TDS is pending for payment for …_. Check the
period and the section.

## What happens next

- **TDS Outstandings** shows the amount under _Paid_ and nothing under _Payable_.
- **Form 26Q → Challans** (`F6`) lists the challan with its BSR code, number and date.
- **Challan Reconciliation (TDS)** shows the payment as reconciled.

> **Good to know:** A payment is matched to the **oldest unpaid TDS first**, per TDS ledger. If an older month is
> still unpaid, your December challan settles that month in the books, and December stays payable. Pay months in
> order to keep the reports clean.

## Interest for paying late

TDS Outstandings works out the interest (see [TDS Outstandings and Computation](/tally/doc/tds-tcs/tds-reports)):

- **1% a month** from the date TDS was due to be deducted until you deduct it.
- **1.5% a month** from the date you deducted it until you pay it.
- A part of a month counts as a full month, as on the TRACES portal. Example: ₹2,000 deducted on 10-Sep, still
  unpaid on 19-Dec: September to December is 4 months, 2,000 × 1.5% × 4 = **₹120**.

The Stat Payment box fills only the tax, not the interest. Pay the interest in the same challan and add a second
line in the Payment voucher to an expense ledger such as _Interest on TDS_ (under Indirect Expenses). Form 26Q's
challan _Interest_ column stays 0, so enter the interest in the return utility when you file.

## Fill or fix the challan later

Saved the payment before you had the challan number? Open **Challan Reconciliation (TDS)**, select the payment and
press `Enter`. See [Challan Reconciliation](/tally/doc/tds-tcs/challan-reconciliation).

## If something goes wrong

- **"Select the Tax Type."** The Tax Type field is empty. Type `TDS`.
- **"The period ends before it begins."** Swap the From and To dates.
- **`Ctrl+F` is greyed out.** Stat Payment works only in a Payment voucher, not in a Journal or Receipt.
- **The amount is larger than you expected.** The period includes older unpaid TDS. Narrow _Period From / To_.

## Next steps

- [Challan Reconciliation](/tally/doc/tds-tcs/challan-reconciliation) — Enter or correct the BSR code and challan number.
- [Form 26Q and 27Q](/tally/doc/tds-tcs/form-26q) — The quarterly statement uses these challans.
- [Payment voucher](/tally/doc/vouchers/payment) — The rest of the Payment screen.
