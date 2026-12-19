---
title: '16. Banking: reconciliation and cheques'
description: Match the bank entries in your books with the bank statement (bank reconciliation) and print cheques for payments you have recorded.
order: 160
keywords: [bank reconciliation, brs, bank date, cheque printing, cheque, bank statement, pass book, uncleared cheque, banking, milan, alt+s]
keys: [Alt+S, Space]
---

> **In this chapter:**
>
> - Why your book balance and the bank's balance differ.
> - Reconcile HDFC Bank A/c entry by entry with the statement.
> - Read the three balances at the bottom of the reconciliation.
> - Print a cheque for a payment you have recorded.

## Why this matters

Your books say HDFC Bank has one balance; the bank statement says another. Usually both are right: a cheque you gave
a supplier on the 28th is in your books but has not reached the bank yet, and a customer's cheque you deposited has not
cleared. **Bank reconciliation** marks each entry with the date the bank actually passed it, so you can see exactly why
the two balances differ, and spot the entries that are really missing or wrong (bank charges, a bounced cheque).

## Step 1: open the reconciliation

1. On the Gateway press `N` (Banking), then `R` (Bank Reconciliation). Or `Alt+G`, type `Bank Reconciliation`.
2. **Name of Bank**: type `HDFC`, press `Enter` on **HDFC Bank A/c**.
3. The screen lists every bank entry that has **no bank date yet**, oldest first: **Date**, **Particulars** (the party),
   **Vch Type**, **Transaction Type** (Cheque, e-Fund Transfer), **Instrument No.** and **Date**, an empty **Bank
   Date** and the amount in **Debit** (money in) or **Credit** (money out).

![Bank Reconciliation of HDFC Bank A/c with uncleared entries and the balances at the bottom](/tally-doc/shots/learn-bank-reconciliation.webp)

## Step 2: mark what the bank has passed

Keep the bank statement (or the net-banking page) next to you.

1. The cursor is in **Bank Date** of the first entry, a receipt from Surat Style Hub by e-Fund Transfer.
2. Find it on the statement. Type the date the bank shows, for example `9-4-26`, and press `Enter`. The cursor moves to
   the next entry.
3. If the bank passed it on the same date as the cheque or transfer, press `Alt+S` instead: it fills that date for you.
4. An entry that is not on the statement yet: press `Down` to skip it. It stays on the list for next month.
5. Press `Ctrl+A`. The message says how many bank dates were saved, and those entries leave the list.

## Step 3: read the balances

At the bottom of the screen:

| Line                              | Meaning                                                                     |
| --------------------------------- | --------------------------------------------------------------------------- |
| **Balance as per Company Books**  | HDFC Bank A/c in your books.                                                |
| **Amounts not reflected in Bank** | Entries still without a bank date: money in and out the bank has not seen.  |
| **Balance as per Bank**           | Books minus the unreflected amounts. It must equal the statement's balance. |

If **Balance as per Bank** still differs from the statement, something is on the statement but not in your books:
usually bank charges, interest or a returned cheque. Enter it (a Payment to **Bank Charges**, a Receipt of interest) and
reconcile it too.

> **Good to know:** You can also import the statement: `Alt+G`, **Import Bank Statement**, choose the bank's CSV file.
> The app matches the lines to your entries by amount and date and gives the matched ones their bank date, leaving
> only the odd ones for you.

## Step 4: print a cheque

1. Once only: alter the bank ledger (`Alt+G`, **Alter Ledger**, **HDFC Bank A/c**), set **Set cheque books** to Yes with
   the range of your cheque book (for example 000101 to 000150), **Enable cheque printing** Yes and **Configure cheque
   printing** Yes; `Ctrl+A` on the cheque layout, then `Ctrl+A` on the ledger.
2. Record the payment (`V`, `F5`): Account **HDFC Bank A/c**, Particulars **Rent**, `125000`; in **Bank Allocations**
   choose **Cheque/DD**. Save it.
3. `N` (Banking), then `H` (Cheque Printing). Pick **HDFC Bank A/c**. The cheques not printed yet are listed.
4. Press `Space` on the cheque to mark it, then `Enter`. The preview shows the cheque with payee, date and amount in
   words.
5. Put the cheque leaf in the printer and press `P`, or `D` for a PDF. The cheque is marked printed and leaves the list.

## Checkpoint

**1. Your books show ₹5,00,000 in HDFC, the statement ₹4,40,000. A ₹60,000 cheque to Shah Fabrics was given on the 30th.
Is anything wrong?**

**Answer:** Probably not. The cheque is in your books but has not been presented yet. It stays without a bank date and
appears in **Amounts not reflected in Bank**; then Balance as per Bank equals ₹4,40,000.

**2. The bank cut ₹236 charges that are not in your books. What do you do?**

**Answer:** Enter a Payment from HDFC Bank A/c to **Bank Charges** for ₹236, then give it a bank date in the
reconciliation.

**3. Which key fills the bank date with the cheque date?**

**Answer:** `Alt+S`.

## Next steps

- [Chapter 17: Keep your data safe](/tally/doc/learn/17-keep-data-safe) — Backups, cloud sync and users.
- [Bank reconciliation](/tally/doc/banking/bank-reconciliation) — Every column and key, and the opening BRS.
- [Cheque printing](/tally/doc/banking/cheque-printing) — Cheque formats and the cheque register.
- [Import a bank statement](/tally/doc/data/bank-statement-csv) — The CSV format and how lines are matched.
