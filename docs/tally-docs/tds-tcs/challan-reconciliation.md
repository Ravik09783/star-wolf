---
title: Challan Reconciliation
description: Fill in or correct the BSR code, challan number and date of every TDS or TCS payment so the quarterly statement can use them.
order: 80
keywords: [challan reconciliation, bsr code, challan serial number, challan date, challan 281, tds challan, tcs challan, cin, reconcile challan, challan number bharna]
goto: [Challan Reconciliation (TDS), Challan Reconciliation (TCS)]
screens: [report.tds-challans]
keys: [Alt+G, Enter, Ctrl+Enter, Ctrl+A, F2, F4, Ctrl+E, Ctrl+Q, Esc]
---

Every TDS or TCS payment needs the three numbers printed on the challan receipt: **BSR code** (the bank branch,
7 digits), **challan serial number** (5 digits) and **challan date**. Together they identify your deposit on the
government's side. This screen lists every payment and lets you fill the numbers you did not have when you saved
the voucher.

> **Why:** The quarterly statement links each deduction to a challan. A payment without challan details shows up
> in Form 26Q → Exceptions as _Challan details not entered: Payment Vch …_, and the supplier may not get credit.

## Open it

- `Alt+G` → **Challan Reconciliation (TDS)** (or **(TCS)**), `Enter`.
- Or Gateway → `D` → **TDS Reports** → **Challan Reconciliation**.

![Challan Reconciliation (TDS) with its columns and buttons](/tally-doc/shots/tds-challan-reconciliation.webp)

The heading says **All challans reconciled** when every payment has its details. Otherwise it says, for example,
_2 payment(s) without challan details — Enter to fill them in_.

| Column       | Meaning                     | Example            |
| ------------ | --------------------------- | ------------------ |
| Date         | Date of the Payment voucher | 19-Dec-26          |
| Vch No.      | Its number                  | 89                 |
| Particulars  | The TDS or TCS ledger paid  | TDS on Contractors |
| Amount       | Amount paid                 | 9,080.00           |
| BSR Code     | From the challan receipt    | 0510308            |
| Challan No.  | Challan serial number       | 00077              |
| Challan Date | Date of deposit             | 19-Dec-26          |
| Bank         | Bank name, optional         | HDFC Bank          |

## Fill in the challan details

1. Move to the payment with `Up` / `Down`.
2. Press `Enter`. The **Challan Details** box opens, titled with the voucher, for example _Challan Details —
   Payment No. 89 (19-Dec-26)_.
3. Type **BSR Code**, **Challan Serial No.**, **Challan Date** and **Bank Name**, pressing `Enter` after each.
4. Press `Ctrl+A`. The bottom bar says _Challan details saved._ and the row updates.

The details are saved on the Payment voucher itself, so Form 26Q (`F6` Challans) and Form 16A pick them up at once.

## Other keys

| Key              | What it does                                                  |
| ---------------- | ------------------------------------------------------------- |
| `Ctrl+Enter`     | Open the Payment voucher in alteration (to change the amount) |
| `F4`             | Switch between TDS and TCS challans                           |
| `F2`             | Change the period                                             |
| `Ctrl+E`         | Export the list                                               |
| `Ctrl+Q` / `Esc` | Close                                                         |

## If something goes wrong

- **A payment is missing from the list.** Only Payment vouchers that debit a TDS or TCS ledger are listed. A Journal
  or Contra does not count. Make the payment as in [Pay TDS](/tally/doc/tds-tcs/pay-tds). Also check the period
  with `F2`.
- **The challan date is before the payment date.** Check the receipt; the challan date is the day the bank
  accepted the money.
- **Wrong amount on the challan.** Press `Ctrl+Enter`, correct the Payment voucher and save.

## Next steps

- [Form 26Q and 27Q](/tally/doc/tds-tcs/form-26q) — See the challans in the statement and clear the exceptions.
- [Pay TDS](/tally/doc/tds-tcs/pay-tds) — Make the payment with Stat Payment.
- [TCS reports and Form 27EQ](/tally/doc/tds-tcs/tcs-reports) — The same steps for TCS.
