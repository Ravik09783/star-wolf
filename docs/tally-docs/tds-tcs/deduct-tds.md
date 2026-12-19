---
title: Deduct TDS in a voucher
description: Book a contractor's or professional's bill with the TDS line worked out for you, see the TDS Details, and deduct TDS on an advance.
order: 50
keywords: [deduct tds, tds in purchase, tds in journal, tds on advance, tds details, threshold, aggregate, 1 percent, 10 percent, no pan 20 percent, lower deduction, tds kaatna, bill booking]
screens: [voucher.entry]
keys: [V, F9, F7, F5, Ctrl+H, Enter, Ctrl+A, Esc]
---

You never type the TDS amount yourself. Put the TDS ledger on the bill as one more line and the app works out
how much to hold back. It looks at the party's PAN, the nature of payment, the limits and everything you booked
for that party earlier in the year.

> **Why:** If you forget to deduct, you pay that tax yourself, plus interest at 1% a month. The voucher catches the
> bill that crosses the yearly limit, which is the one people usually miss.

## Before you start

- [TDS is enabled](/tally/doc/tds-tcs/enable-tds) in `F11`.
- The supplier, the expense and the TDS ledger are set up as in [Mark ledgers for TDS](/tally/doc/tds-tcs/tds-ledgers).
  The examples below use **Ravi Tailoring Works** (an individual stitching contractor with a PAN),
  **Stitching Contract Charges** (expense) and **TDS on Contractors** (Duties & Taxes).

## Book a bill in a Purchase voucher

The bill on 19-Dec-2026 is for ₹35,000. Ravi's earlier bills this year were ₹20,000, ₹25,000 and ₹28,000
(₹73,000 in all), each below the ₹30,000 single-bill limit, so no TDS was cut on them.

1. From the Gateway press `V` (Vouchers), then `F9` (Purchase).
2. If the screen shows item columns, press `Ctrl+H` and choose **Accounting Invoice**.
3. In **Party A/c name** type `Ravi` and press `Enter`.
4. In the first **Particulars** line pick **Stitching Contract Charges** and type `35000`, then press `Enter`.
5. In the next line pick **TDS on Contractors**. The amount fills in by itself: **-1,080.00** at **1 %** (minus,
   because it is taken off the bill). The bill total drops to **33,920.00**. That is what you owe Ravi.
6. Press `Enter` on the TDS amount. The **TDS Details** box opens (see below). Press `Enter` to close it.
7. Press `Ctrl+A` to save.

Why ₹1,080 and not ₹350? This bill takes Ravi's total for the year to ₹1,08,000, which is above the ₹1,00,000
yearly limit. Once the total crosses that limit, TDS is due on **everything not yet taxed**: 1% of ₹1,08,000.

## The TDS Details box

| Line                            | What it shows (this example)                                  |
| ------------------------------- | ------------------------------------------------------------- |
| TDS ledger                      | TDS on Contractors                                            |
| Party · Deductee type · PAN     | Ravi Tailoring Works · Individual/HUF - Resident · ABCPR1234K |
| Nature of Payment               | Payment to Contractors (393(1) Sl. 6(i), code 1023)           |
| Threshold                       | 30,000.00 single · 1,00,000.00 a year                         |
| Assessable value (this voucher) | 35,000.00                                                     |
| Earlier in the year             | 73,000.00                                                     |
| Not yet deducted (earlier)      | 73,000.00                                                     |
| TDS on                          | 1,08,000.00                                                   |
| Rate · TDS amount               | 1 % · 1,080.00                                                |

The last line explains the rule that was used:

| Message under the box                                                    | When                                                           |
| ------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Single transaction above the limit: TDS on this amount                   | One bill is above the single limit (₹30,000 for 194C).         |
| The year's total crossed the limit: TDS on every amount not yet deducted | The yearly total went over the yearly limit.                   |
| The month's rent crossed the limit: TDS on the month's amount…           | Rent above ₹50,000 in a month.                                 |
| Tax on the part of the year's total above the limit                      | Purchase of goods (194Q): only the part above ₹50 lakh.        |
| No threshold: tax from the first rupee                                   | The nature has no limit, or _Ignore IT exemption limit_ is on. |
| Within the threshold: no tax yet                                         | Still below the limits. The TDS line is 0.                     |

> **Good to know:** The section in the box follows the voucher date. From 1-Apr-2026 it shows the Income-tax Act
> 2025 section and payment code (393(1) Sl. 6(i), code 1023). On an older voucher it shows 194C.

## Book a bill in a Journal voucher

Use this for a professional's fee or any bill you book without the Purchase screen. Kiran Designs bills ₹60,000
for design work (10%, yearly limit ₹50,000).

1. Press `V`, then `F7` (Journal).
2. Leave **By** and pick **Design Fees** (the expense ledger). Type `60000`, `Enter`.
3. The next line starts with **To**. Pick **Kiran Designs**. The amount shows 60,000.00; type `54000` over it and
   press `Enter`.
4. On the next **To** line pick **TDS on Professional Fees**. The amount fills in as **6,000.00** (10% of ₹60,000).
5. `Enter` shows the TDS Details box; `Enter` again closes it. `Ctrl+A` saves.

> **Warning:** Put the **party line before the TDS line**. If you pick the TDS ledger first, the box says _No TDS
> here: the party is not marked "Is TDS Deductable", or no nature of payment applies_ and the line just takes the
> balancing amount.

## TDS on an advance

When you pay before the bill, TDS is due on the advance.

1. Press `V`, then `F5` (Payment). Press `Ctrl+H` and choose **Double Entry**.
2. **By** Kiran Designs, `60000`, `Enter`.
3. **To** TDS on Professional Fees: the amount fills in as **6,000.00**.
4. **To** HDFC Bank A/c: the balance **54,000.00** fills in. `Ctrl+A` saves.

When the bill comes later, the app sets the taxed advance off against it, so the same amount is not taxed twice.

## No PAN and lower deduction certificates

- **No valid PAN** on the party: the rate becomes 20% (5% for 194Q and 194-O), or the normal rate if that is higher.
  Sonu Embroidery, with no PAN, on a ₹40,000 bill: 20% = **₹8,000**. The box shows _Rate: 20 % (no PAN, s.397(2))_.
- **Lower deduction certificate** (s.197, s.395 from 1-Apr-2026) on the party: the certificate rate applies up to
  its amount limit, then the normal rate. Shree Ganesh Job Works (a firm, certificate 0.5% up to ₹2,00,000) on a
  ₹2,50,000 bill: 0.5% of ₹2,00,000 + 2% of ₹50,000 = **₹2,000**. Form 26Q shows the rate as 0.8% with remark **A**.

## If something goes wrong

- **The TDS line is 0.** The party is still within the limits. Check _Earlier in the year_ in the TDS Details.
- **"No TDS here…"** The party is not marked _Is TDS Deductable_, it has no nature, or the TDS line came before the
  party line in a Journal.
- **You saved a bill without the TDS line.** Nothing is lost: TDS Outstandings shows it under _Not Deducted_ and
  TDS Computation shows the _Difference_. Alter the
  bill (see [Alter a voucher](/tally/doc/vouchers/alter-voucher)) and add the TDS line.
- **The rate looks wrong.** Check the deductee type (1% individual, 2% firm or company) and the PAN on the party.

## Next steps

- [Pay TDS](/tally/doc/tds-tcs/pay-tds) — Deposit the deducted tax with challan 281 by the 7th.
- [TDS Outstandings and Computation](/tally/doc/tds-tcs/tds-reports) — See what is deducted, paid and missed.
- [Purchase voucher](/tally/doc/vouchers/purchase) — The rest of the Purchase screen.
