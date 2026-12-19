---
title: Bill-wise basics (New Ref, Agst Ref…)
description: Track every invoice of a customer or supplier until it is paid — what New Ref, Agst Ref, Advance and On Account mean, and how to enter opening bills.
order: 40
keywords: [bill-wise, bill by bill, New Ref, Agst Ref, Advance, On Account, outstanding, due date, credit period, opening bills, pending bills, udhaar]
screens: [ledger.create, ledger.alter]
keys: [Enter, Ctrl+A]
---

**Bill-wise details** means the books remember each invoice separately. Instead of "Mumbai Fashion House owes
₹1,82,500", you see "Invoice 101 ₹95,000 due 15-Apr, invoice 108 ₹87,500 due 30-Apr". Receipts are then
matched to invoices, and the outstanding reports show what is overdue.

> **Why:** Without bill-wise details you know the total a party owes, but not which bills are late or how old
> the money is. Customers and suppliers almost always need it on.

## Switch it on

1. On the Gateway press `F11`. Set **Enable Bill-wise entry** to Yes (`Y`), press `Ctrl+A`.
2. In each party ledger (Sundry Debtors / Sundry Creditors) set **Maintain balances bill-by-bill** to Yes
   and type a **Default credit period** in days (for example 30). See
   [Create a ledger](/tally/doc/masters/create-ledger).

## The four types of reference

When you save a sales or purchase invoice, a receipt or a payment for a bill-wise party, a small
"Bill-wise Details" box asks for the **Type of Ref**:

| Type of Ref | Use it when…                                          | Example                                                             |
| ----------- | ----------------------------------------------------- | ------------------------------------------------------------------- |
| New Ref     | You are making a new bill the party will pay later.   | Sales invoice 101 to Mumbai Fashion House, ₹95,000, due in 30 days. |
| Agst Ref    | Money settles an existing bill ("against reference"). | Receipt of ₹95,000 against invoice 101.                             |
| Advance     | Money comes before any bill exists.                   | Pune Retail Mart pays ₹50,000 before the order is made.             |
| On Account  | You do not know yet which bill the money belongs to.  | A round ₹1,00,000 received; adjust against bills later.             |

Each reference has a **Name** (usually the invoice number), a **Due on** date (from the credit period) and an
**Amount**. One voucher can be split across several references.

## Opening bills

When you start the books, a customer may already owe you several invoices. Enter them so the ageing is right
from day one:

1. Open the ledger (Alter Ledger → Mumbai Fashion House) and move to **Opening Balance**.
2. Type the total, for example `1,82,500`, and press `Enter`. The box **Bill-wise Details for : Mumbai
   Fashion House** opens showing "Upto : 1,82,500.00 Dr".
3. On each line type the **Name** (old invoice number), **Date**, **Due on** and **Amount**, pressing `Enter`
   between them. Keep adding lines until the amounts add up to the total.
4. Press `Ctrl+A` to close the box, then `Ctrl+A` again to save the ledger. The form now says
   "2 opening bill(s)".

![Bill-wise Details box for the opening balance of Mumbai Fashion House](/tally-doc/shots/masters-ledger-opening-bills.webp)

| Field  | What to enter                                   | Example   |
| ------ | ----------------------------------------------- | --------- |
| Name   | The old invoice number the customer knows.      | INV/091   |
| Date   | The invoice date.                               | 12-Mar-26 |
| Due on | When it was due; the credit period fills it.    | 11-Apr-26 |
| Amount | What is still unpaid on that invoice, Dr or Cr. | 95,000 Dr |

## Where the bills show up

- **Bills Receivable** and **Bills Payable** list every pending reference with its due date.
- **Ageing Analysis (Bills)** groups them by how old they are.
- **Ledger Vouchers** of the party shows each voucher with its references.

All three are in [Reports → Outstanding](/tally/doc/reports/outstandings).

## If something goes wrong

- **The invoice did not ask for a reference**: the ledger has bill-wise off, or F11 Enable Bill-wise entry is
  off. Turn them on; earlier vouchers stay as they are.
- **Opening bills do not add up to the opening balance**: the box shows the remaining amount next to
  "Upto"; the last line can take the rest.
- **A receipt was saved On Account by mistake**: open the receipt from Day Book, go to the bill-wise box and
  change the reference to Agst Ref against the right bill.

## Next steps

- [Create a ledger](/tally/doc/masters/create-ledger) — Switch bill-wise on for a new party.
- [Receipt voucher](/tally/doc/vouchers/receipt) — Settle a bill with Agst Ref.
- [Outstanding reports](/tally/doc/reports/outstandings) — Bills Receivable, Bills Payable and ageing.
