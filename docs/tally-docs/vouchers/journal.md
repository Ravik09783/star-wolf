---
title: Journal (F7)
description: Adjustments with no cash or bank: depreciation, provisions, corrections and GST adjustments with Alt+J.
order: 70
keywords: [journal, F7, adjustment, depreciation, provision, By, To, Dr, Cr, debit, credit, stat adjustment, Alt+J, correction entry]
goto: [Journal Voucher]
screens: [voucher.entry]
keys: [F7, Alt+J, d, c, Space, Enter, Ctrl+A]
---

A **journal voucher** is for entries that do not touch cash or bank: depreciation, a provision for expenses, moving
an amount from one ledger to another to correct a mistake, or a GST adjustment.

> **Good to know:** Debit and credit must always be equal. The journal screen shows both columns so you can see
> them balance before you save.

## Reading the screen

Each line has a **By/To** column, **Particulars**, **Debit** and **Credit**. **By** means debit (the ledger that
receives), **To** means credit (the ledger that gives). If you prefer the words Dr and Cr, switch on `F12` → "Use
Cr/Dr instead of To/By during voucher entry".

| Key in the By/To column | Sets                     |
| ----------------------- | ------------------------ |
| `D` or `B`              | Dr (By)                  |
| `C` or `T`              | Cr (To)                  |
| `Space`                 | Switches between the two |

## Steps: record depreciation

Example: depreciate Computers by ₹5,000.

1. From the Gateway press `V`, then `F7` (Journal). Or `Alt+G`, "Journal Voucher", `Enter`.
2. The first line says **By**. `Enter`.
3. **Particulars**: "Depreciation", `Enter`. **Debit**: `5000`, `Enter`.
4. The second line says **To**. `Enter`. **Particulars**: "Computers", `Enter`. **Credit** already shows 5,000.00
   (the amount needed to balance). `Enter`.
5. Debit now equals credit, and a new **By** line opens. Press `Enter` on it while it is empty to move to
   **Narration**. Type "Depreciation for the year", `Enter`, `Y`.

![Journal voucher with Depreciation debited and Computers credited](/tally-doc/shots/vouchers-journal.webp)

Each line shows the ledger's **Cur Bal** underneath so you can check you picked the right account.

| Field       | What to enter                                       | Example      |
| ----------- | --------------------------------------------------- | ------------ |
| By/To       | `D` for the ledger that receives, `C` for the giver | By           |
| Particulars | Any ledger except cash and bank                     | Depreciation |
| Debit       | The amount on a By line                             | 5,000        |
| Credit      | The amount on a To line (suggested to balance)      | 5,000        |

## GST adjustments: `Alt+J` Stat Adjustment

Press `Alt+J` in a journal. The **Stat Adjustment** box asks **Tax Type**, **Type of Adjustment**, **Period From** and
**To**. Use it for input tax credit reversal, ITC set-off and similar entries; the GST ledgers and types are explained
in [GST adjustment journals](/tally/doc/gst/gst-payment).

## Bill-wise and cost centres in a journal

`Enter` on a party's amount opens **Bill-wise Details** (settle a bill against another, write off a small balance
with On Account). `Enter` on an expense ledger with cost centres opens **Cost Allocations**. See
[Bill-wise details](/tally/doc/vouchers/bill-wise) and [Allocations](/tally/doc/vouchers/allocations).

## If something goes wrong

- The cursor will not move to Narration: debit and credit are not equal yet. Add a line or fix an amount.
- You need cash or bank in the entry: use Payment, Receipt or Contra instead. A journal is only for non-cash entries.
- "Narration is not allowed in …": the voucher type has narration switched off. Change the voucher type (Alter →
  Voucher Type).

## Next steps

- [Memorandum and reversing journal](/tally/doc/vouchers/memorandum-reversing) — Journals that stay out of the books.
- [Credit and debit notes](/tally/doc/vouchers/credit-debit-note) — Adjustments tied to a party's bill.
- [Ledger vouchers](/tally/doc/reports/ledger-vouchers) — Check the two ledgers after saving.
