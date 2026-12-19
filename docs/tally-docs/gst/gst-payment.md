---
title: GST payment, set-off and challans
description: Post the monthly ITC set-off with Alt+J, record the cash payment with Ctrl+F Stat Payment and its challan, and reconcile challans.
order: 160
keywords: [gst payment, challan, cpin, cin, brn, pmt-06, stat payment, ctrl+f, stat adjustment, alt+j, set off, itc reversal, interest, late fee, challan reconciliation, journal, payment voucher]
goto: [Challan Reconciliation]
screens: [gst.challan-recon, voucher.entry]
keys: [Ctrl+F, Alt+J, F4, Ctrl+H, Ctrl+J, Ctrl+Enter]
---

Paying GST is two entries a month. A **Journal** sets off your input credit against the tax you charged; a
**Payment** records the cash paid through the portal challan. The app fills both from GSTR-3B.

> **Good to know:** Without the set-off journal your Output and Input GST ledgers keep growing and never show
> what you really owe. Without the challan details the Challan Reconciliation stays "Not Reconciled".

## Step 1: set off ITC (Journal, Alt+J)

1. Press `V`, then `F7` (Journal), then `Alt+J` (Stat Adjustment).
2. **Tax Type** `GST`; **Type of Adjustment** `Set Off of Input Tax Credit`; **Period From** / **To** the month
   (the app proposes the previous month). Press `Ctrl+A`.
3. The lines are filled: Output IGST / CGST / SGST **Dr** and Input IGST / CGST / SGST **Cr** in the legal order
   (IGST credit first). The narration reads "Being GST Set Off of Input Tax Credit for the period 1-Nov-26 to
   30-Nov-26."
4. Press `Ctrl+A` to save. Running it twice for the same month fills nothing ("Nothing to adjust").

Other adjustments in the same box: **Reversal of Input Tax Credit**, **Interest** and **Late Fee**. They open the
right ledgers (an expense ledger named like "Interest" or "Late fee", and the duty ledgers) with the amount
left for you to type. Interest and late fee journals feed GSTR-3B 5.1 in the JSON.

## Step 2: pay the balance (Payment, Ctrl+F)

1. On the portal create the challan (PMT-06) for the cash shown in GSTR-3B 6.1 and pay it. Keep the **CPIN**
   (before payment) and the **CIN** or **BRN** (after payment).
2. In the app press `V`, then `F5` (Payment), then `Ctrl+F` (Stat Payment).
3. Fill the box (table below) and press `Ctrl+A`.
4. The duty ledgers are filled with the cash payable per head (GSTR-3B 6.1 "Tax payable in cash", less any
   earlier payment of the same period). Pick the bank ledger in **Account**, check the total, press `Ctrl+A`.
   The narration reads "Being GST paid for the period … (CPIN …)".

![Stat Payment box in a Payment voucher with Tax Type, period, type of payment and challan details](/tally-doc/shots/gst-stat-payment.webp)

| Field            | What to enter                                                  | Example               |
| ---------------- | -------------------------------------------------------------- | --------------------- |
| Tax Type         | `GST` (the list also offers TDS, TCS, PF, ESI, PT, Income Tax) | GST                   |
| Period From / To | The month (or quarter) the payment is for                      | 1-Nov-26 to 30-Nov-26 |
| Type of Payment  | `Tax`, `Interest` or `Late Fee`                                | Tax                   |
| CPIN             | 14-digit challan number created on the portal                  | 26120700012345        |
| Challan Date     | Date of the challan                                            | 18-Dec-26             |
| CIN              | Challan Identification Number the bank returns after payment   | HDFC26120700012345    |
| BRN              | Bank reference number (if you have it instead of a CIN)        | 123456789             |
| Bank Name        | The bank you paid through                                      | HDFC Bank             |

For a composition dealer the same `Ctrl+F` pays the CMP-08 tax and interest; the CMP-08 screen shows what was
paid and the balance.

## Challan Reconciliation

Press `Alt+G`, type `Challan Reconciliation`, `Enter` (or Gateway → `D` → `G` → `C`). Every Stat Payment of the
period is listed with **Amount**, **CPIN / Challan No.**, **Challan Date**, **CIN / BRN** and **Status**:
**Reconciled** when the CIN or BRN and the challan date are both filled, else **Not Reconciled**. The top shows
**Payments**, **Reconciled** and **Not Reconciled**.

![Challan Reconciliation listing GST stat payments with challan numbers and status](/tally-doc/shots/gst-challan-recon.webp)

1. Move to a payment and press `Enter`. The **Challan Details** box opens; type the CIN/BRN and date you got
   after paying and press `Ctrl+A`. The message says "Challan details saved on Payment No. 12."
2. `Ctrl+Enter` opens the payment voucher itself.

| Key      | Action                                                                               |
| -------- | ------------------------------------------------------------------------------------ |
| `F4`     | Tax Type: All, GST, TDS, TCS, PF, ESI, Professional Tax, Income Tax (TDS on Salary). |
| `Ctrl+H` | Change View: All Challans, Not Reconciled, Reconciled.                               |
| `Ctrl+J` | The Not Reconciled view.                                                             |
| `F2`     | Period.                                                                              |

## If something goes wrong

- **"No GST is pending for payment for 1-Nov-26 to 30-Nov-26."**: the credit covers the liability, or the month
  is already paid. Check GSTR-3B 6.1 for that month.
- **"Autofill (Ctrl+F): Stat Payment is used in Payment vouchers."**: you pressed `Ctrl+F` in another voucher type.
- **The set-off lines are empty**: the duty ledgers are not marked as GST (Type of duty/tax) with a Tax type, or
  there is no "Output"/"Input" pair per head. Name them Output CGST / Input CGST and so on.
- **"No statutory payments in this period (Payment voucher → Ctrl+F: Stat Payment)."**: no payment was made
  through `Ctrl+F`; a plain payment to the duty ledger is not listed here.

## Next steps

- [GSTR-3B](/tally/doc/gst/gstr-3b) — Where the cash figure comes from.
- [Export return JSON and filing status](/tally/doc/gst/export-json) — File the return and record the ARN.
- [Banking](/tally/doc/banking) — Match the payment in the bank reconciliation.
