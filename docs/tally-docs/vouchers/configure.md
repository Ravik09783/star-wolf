---
title: Settings that change the voucher screen
description: Which F11 company features and F12 configuration options add or remove fields in voucher entry, and what you see when each one is on.
order: 240
keywords: [F11, F12, voucher settings, single entry, double entry, By To, Dr Cr, narration per line, godown column, cost centre, bill-wise, negative cash, credit limit, discount column, configure voucher]
screens: [voucher.entry, features, configure]
keys: [F11, F12, Ctrl+H]
---

The voucher screen is not the same in every company. A shop that does not track stock sees no item lines; a company
with two godowns sees a Godown column. Two screens decide this: **F11 Company Features** (what the company uses)
and **F12 Configuration** (how entry behaves).

> **Good to know:** Both are company settings. Changing them changes the screen for everyone working in the company
> and keeps your existing vouchers as they are.

## F11 features you will notice in vouchers

Press `F11` from the Gateway. These options change the voucher screen:

| Feature (F11)                                                             | What changes in voucher entry                                                                         | Example                                 |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Enable Bill-wise entry                                                    | **Bill-wise Details** opens after the amount of a party that keeps bills.                             | New Ref 64 for Pune Retail Mart         |
| Enable Cost Centres                                                       | **Cost Allocation** opens after the amount of a ledger with cost centres on.                          | Rent split between Factory and Showroom |
| Enable multiple Currencies                                                | Amounts like `$1,000@83.25` are accepted. See [Foreign currency](/tally/doc/vouchers/multi-currency). | Export sale in USD                      |
| Maintain Inventory                                                        | Sales and Purchase open as item invoices with item lines.                                             | Hoodie Sweatshirt × 10                  |
| Enable multiple Godowns                                                   | A **Godown** column on item lines, shown only when the company has more than one godown.              | Main Location / Factory                 |
| Enable Batches                                                            | A **Batch** field for items kept in batches. See [Allocations](/tally/doc/vouchers/allocations).      | Primary Batch                           |
| Enable Order Processing                                                   | Sales Order and Purchase Order vouchers, and **Order No(s)** in delivery notes and invoices.          | Sales Order 6                           |
| Enable Goods and Services Tax (GST)                                       | GST lines after the items, `Alt+A` Tax Analysis, GST details in `Ctrl+I` Party Details.               | Output CGST 2.5 %                       |
| Enable Tax Deducted at Source (TDS), Enable Tax Collected at Source (TCS) | **TDS / TCS Details** after the amount of a ledger with TDS or TCS on.                                | Contractor payment                      |
| Maintain Payroll                                                          | `Ctrl+F4` Payroll and the Attendance voucher.                                                         | Monthly salary                          |

**Not available yet:** **Use Discount column in invoices** can be switched on in F11, but item lines have no
discount column yet. Enter a discount as a separate ledger line (for example "Discount Allowed") below the items. A
discount % that came in with an imported Tally invoice is kept and printed.

## F12 options for voucher entry

Press `F12` from the Gateway (Configuration). The **Voucher Entry** block:

| Option (F12)                                          | What you see                                                                                             | Default |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------- |
| Use Single Entry mode for Payment, Receipt and Contra | Yes: one **Account** at the top, then Particulars and Amount. No: every line has By/To and Debit/Credit. | Yes     |
| Use Cr/Dr instead of To/By during voucher entry       | The side column shows **Dr** / **Cr** instead of **By** / **To**.                                        | No      |
| Provide narrations for each ledger in voucher         | A narration field under every ledger line, as well as the voucher narration.                             | No      |
| Warn on negative Cash balance                         | Saving a voucher that takes Cash below zero asks "Cash will go negative: … Cr … Accept anyway?".         | Yes     |
| Allow saving vouchers beyond credit limit             | Yes: the **Credit Limit Exceeded** box lets you save with `Y`. No: it only lets you go back.             | No      |

In a single voucher you can also switch with `Ctrl+H` (**Change Mode**): Item Invoice, Accounting Invoice, As
Voucher, or Single / Double entry. The app remembers the mode for that voucher type.

The full list of options, including the report ones, is on [Configuration (F12)](/tally/doc/navigation/configuration-f12).

## Next steps

- [Configuration (F12)](/tally/doc/navigation/configuration-f12) — Every option with its default.
- [Company features (F11)](/tally/doc/company/features-f11) — Switch GST, inventory, payroll and the rest on or off.
- [Voucher screen basics](/tally/doc/vouchers/voucher-basics) — The fields every voucher has.
