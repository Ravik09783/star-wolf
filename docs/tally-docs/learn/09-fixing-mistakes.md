---
title: 9. Journals, notes and fixing mistakes
description: Make an adjustment with a journal (F7), take back returned goods with a credit note, and correct, cancel or delete a saved voucher.
order: 90
keywords: [journal, f7, credit note, debit note, sales return, alter voucher, change entry, cancel voucher, delete voucher, edit log, galti, sudhar, correction, mistake]
---

> **In this chapter:**
>
> - Write a **journal** (`F7`) where you choose the debit and credit yourself.
> - Record goods returned by a customer with a **credit note** (`Alt+F6`).
> - Change a saved voucher from the Day Book.
> - Cancel or delete a voucher, and keep a record of changes with the **Edit Log**.

## Why this matters

Not everything is a sale, purchase or payment. Depreciation, a write-off or moving an amount from one ledger to
another needs a **journal**. Goods come back. And everyone types a wrong amount sometimes. Knowing how to fix an entry
properly keeps your reports right and leaves a clean trail for your accountant and the GST officer.

## Step 1: a journal for depreciation

Your computers lose value every year. You record that loss (depreciation) of ₹5,000 like this:

1. On the Gateway press `V`, then `F7` (Journal). The first line says **By** (the debit side).
2. Press `Enter`. **Particulars**: type `Depreciation`, `Enter`. **Debit**: `5000`, `Enter`. The bottom shows
   **Difference: 5,000.00 Dr**: the entry is not balanced yet.
3. The next line says **To** (the credit side). Press `Enter`. **Particulars**: `Computers`, `Enter`. **Credit** fills
   in 5,000.00 by itself. Press `Enter`.
4. Both totals now read 5,000.00. Press `Enter` on the empty line to reach **Narration**, type `Depreciation for the
year`, and press `Ctrl+A`.

Remember chapter 1: an expense (Depreciation) goes up with a debit; an asset (Computers) goes down with a credit.

> **Good to know:** If debit and credit do not match, the app will not save. Read the **Difference** line at the
> bottom: it tells you how much and on which side is missing.

## Step 2: a credit note for returned goods

Mumbai Fashion House sends back 2 hoodies from your invoice 64 (chapter 6).

1. `V`, then `Alt+F6` (Credit Note).
2. **Original Invoice No.**: `64`, `Enter`. **Date**: the date of that invoice, `Enter`.
3. **Party A/c name**: `Mumbai`, `Enter` on **Mumbai Fashion House**. **Sales ledger**: **Sales A/c**, `Enter`.
4. **Name of Item**: `Hoodie`, `Enter`. **Godown**: where the goods come back to, `Enter`. **Quantity**: `2`.
   **Rate**: 690.00. `Enter` through to the empty item line and press `Enter` again.
5. The GST lines are added: this time it is tax you give back.
6. `Enter` to the **Bill-wise Details** box. Choose **Agst Ref** and bill **64**, so the invoice now shows ₹1,449 less
   to collect. `Ctrl+A`.
7. Narration `2 hoodies returned, damaged`, then `Ctrl+A`.

For goods **you** return to a supplier, use a **Debit Note** (`Alt+F5`) the same way, against the supplier's bill.

## Step 3: change a saved voucher

1. Press `K` (Day Book). Move to the voucher with `Up` / `Down` and press `Enter`.
2. The voucher opens with everything filled in. Change what is wrong (the quantity, the rate, the narration).
3. Press `Ctrl+A`. The message says it was altered, and you are back in the Day Book.

If the voucher is not dated today, widen the Day Book first: `Alt+F2`, From `1-4-26`, To `31-3-27`.

![A voucher opened from the Day Book for alteration, with all its lines filled in](/tally-doc/shots/learn-voucher-alteration.webp)

## Step 4: cancel or delete

On the highlighted Day Book line (or inside the open voucher):

| Key     | Does                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+X` | **Cancel**: asks "Cancel this voucher ?". `Y` keeps the voucher number but removes all amounts. The line shows **(cancelled)**. |
| `Alt+D` | **Delete**: asks "Delete ?". `Y` removes the voucher completely.                                                                |
| `Alt+2` | **Duplicate**: a copy of the voucher, ready to change and save as a new one.                                                    |

Use **cancel** for invoices: GST rules want your invoice numbers in an unbroken series, and a cancelled number is
still counted (as cancelled) in the Document Summary of GSTR-1. Use **delete** for an entry made by mistake that was
never sent to anyone.

## Step 5: keep a record of every change (Edit Log)

1. Press `F11` (Company Features). Under **Edit Log** set **Enable Edit Log** to `Y`. Press `Ctrl+A`.
2. From now on, every change and deletion is kept with who did it and when.
3. Inside a voucher press `Alt+Q` to see its history. `Alt+G`, **Voucher Edit Log** lists every changed voucher of
   the period.

Companies covered by the Companies Act must keep this log on (there is a separate switch for that in `F11`).

## In the app: lesson 8

Lesson **8. Day Book: check and correct** of Learn Tally (`F1` → `L`) ticks itself when you change and save a voucher,
or delete one.

## Checkpoint

**1. Which voucher records depreciation?**

**Answer:** A **Journal** (`F7`): By Depreciation (debit), To the asset (credit).

**2. You billed a wrong customer on invoice 70 and the bill was already e-mailed. Delete or cancel?**

**Answer:** **Cancel** (`Alt+X`) and make a fresh invoice. The number 70 stays in the series as cancelled, which keeps
your GST invoice numbering unbroken.

**3. How can you see who changed a voucher last month?**

**Answer:** With the Edit Log switched on in `F11`: `Alt+Q` inside the voucher, or the **Voucher Edit Log** report.

## Next steps

- [Chapter 10: Reading the three main reports](/tally/doc/learn/10-reading-reports) — See what all these entries add up to.
- [Change, copy, cancel or delete a voucher](/tally/doc/vouchers/alter-voucher) — Every key on the alteration screen.
- [Journal (F7)](/tally/doc/vouchers/journal) — More journal examples: provisions, transfers, write-offs.
- [Credit and debit notes](/tally/doc/vouchers/credit-debit-note) — Returns and price changes, with GST.
