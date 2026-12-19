---
title: TCS on a sale
description: Add TCS to a sales invoice for scrap or other listed goods, read the TCS Details, and deposit the collected TCS with Stat Payment.
order: 120
keywords: [tcs on sale, tcs in sales invoice, scrap sale, katran, tcs details, collect tcs, tcs payment, stat payment tcs, tcs challan, tcs lagana]
screens: [voucher.entry]
keys: [V, F8, F5, Ctrl+H, Ctrl+F, Enter, Ctrl+A]
---

On a TCS sale the buyer pays you the bill **plus** the TCS. You keep the TCS in the TCS ledger and deposit it by
the 7th of the next month. The app works out the TCS from the nature of goods, the buyer's PAN and the date.

> **Why:** Not collecting TCS makes you liable for it, with interest. The buyer also loses the credit they could
> have claimed.

## Before you start

[Enable TCS and set up the three ledgers](/tally/doc/tds-tcs/tcs): the buyer **Kabadi Traders** (Is TCS Applicable,
Partnership Firm, PAN `AAFFK1234M`), the sales ledger **Scrap Sales** (Nature of Goods (TCS): Scrap) and the duty
ledger **TCS on Scrap**.

## Bill the buyer

1. From the Gateway press `V`, then `F8` (Sales). If item columns show, press `Ctrl+H` and choose **Accounting
   Invoice**.
2. **Party A/c name**: `Kabadi`, `Enter`.
3. First line: **Scrap Sales**, amount `100000`, `Enter`.
4. Next line: **TCS on Scrap**. The amount fills in as **2,000.00** at **2 %**. The bill total becomes
   **1,02,000.00**.
5. Press `Enter` on the TCS amount to see the **TCS Details**, then `Enter` to close it.
6. Press `Ctrl+A` to save.

## The TCS Details box

| Line                   | This example                      |
| ---------------------- | --------------------------------- |
| TCS ledger             | TCS on Scrap                      |
| Party · Collectee type | Kabadi Traders · Partnership Firm |
| PAN                    | AAFFK1234M                        |
| Nature of Goods        | Scrap (394(1), code 1073)         |
| Threshold              | None                              |
| Sale value (incl. GST) | 1,00,000.00                       |
| TCS on · Rate          | 1,00,000.00 · 2 %                 |
| TCS amount             | 2,000.00                          |

The note at the bottom says _No threshold: tax from the first rupee_. TCS is worked out on the sale value
**including GST**, as the box says. For a motor vehicle or notified luxury goods TCS starts only when one sale is
above ₹10 lakh; below that the note says _Within the threshold: no tax yet_.

> **Good to know:** A buyer with no PAN pays the higher rate: twice the normal rate or 5%, whichever is more (5%
> for scrap). The box shows _(no PAN, s.397(2))_ next to the rate.

## Deposit the TCS

TCS collected in a month is due by the **7th of the next month** (March too).

1. Pay the challan (ITNS 281, TCS) on the income-tax portal. Keep the BSR code, challan number and date.
2. `V`, `F5` (Payment). **Account**: the bank. Press `Ctrl+F` (Stat Payment).
3. **Tax Type**: `TCS`. **Period From / To**: the month. **Type of Payment**: the nature, for example _Scrap_.
4. Type the **BSR Code**, **Challan Serial No.** and **Challan Date**. `Ctrl+A`.
5. The voucher gets a line **TCS on Scrap 2,000.00**. `Ctrl+A` saves.

It works exactly like [Pay TDS](/tally/doc/tds-tcs/pay-tds), including interest for paying late (1% a month for
late collection, 1.5% a month for late payment from 1-Apr-2026; 1% for both before that).

## If something goes wrong

- **The TCS line stays 0.** The buyer is not marked _Is TCS Applicable_, the sales ledger has no _Nature of Goods
  (TCS)_, or the sale is below the nature's threshold.
- **The box says "No TCS here…"** The party or the nature is missing. Check the three ledgers.
- **The rate is 1% on a scrap sale.** The voucher date is before 1-Apr-2026, when scrap was 1%.

## Next steps

- [TCS reports and Form 27EQ](/tally/doc/tds-tcs/tcs-reports) — Check what is collected, paid and payable.
- [Sales invoice](/tally/doc/vouchers/sales-invoice) — The rest of the Sales screen.
- [Challan Reconciliation](/tally/doc/tds-tcs/challan-reconciliation) — Fill in challan details later (press `F4` for TCS).
