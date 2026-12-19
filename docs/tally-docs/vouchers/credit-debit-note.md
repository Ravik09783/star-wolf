---
title: Credit and debit notes
description: Record goods returned or a price change after the bill: a credit note to a customer (Alt+F6), a debit note to a supplier (Alt+F5).
order: 80
keywords: [credit note, debit note, Alt+F6, Alt+F5, sales return, purchase return, original invoice no, return, wapas]
goto: [Credit Note Voucher, Debit Note Voucher]
screens: [voucher.entry]
keys: [Alt+F6, Alt+F5, Ctrl+H, Alt+A, Ctrl+P]
---

A **credit note** says to a customer "you owe us less": goods came back, or you charged too much. A **debit note**
says to a supplier "we owe you less": you returned goods, or they overcharged. Both point at the original bill.

> **Good to know:** Never fix a saved invoice by typing a smaller amount into it after the goods come back. A
> credit note keeps the history and reaches GSTR-1 in the right table.

## Steps: credit note for a return

Example: Pune Retail Mart returns 2 Hoodie Sweatshirts from invoice 64.

1. From the Gateway press `V`, then `Alt+F6` (Credit Note). Or `Alt+G`, "Credit Note Voucher", `Enter`.
2. **Original Invoice No.**: type `64`, `Enter`. **Date**: the date of that invoice, `Enter`.
3. **Party A/c name**: "Pune", `Enter`. **Sales ledger**: Sales A/c, `Enter`.
4. **Name of Item**: "Hoodie", `Enter`; **Godown** (where the goods come back to), `Enter`; **Quantity** `2`;
   **Rate** 690; `Enter` through the amount.
5. `Enter` on the blank item line. The GST lines are added (the tax you now give back).
6. `Enter` through the ledger lines. **Bill-wise Details** opens: choose **Agst Ref** and bill **64** so the customer's
   outstanding for that bill comes down. `Ctrl+A`.
7. Narration ("2 hoodies returned, damaged"), `Enter`, `Y`. "Credit Note No. 6 saved."

![Credit Note voucher screen with the Original Invoice No. field](/tally-doc/shots/vouchers-credit-note.webp)

| Field                   | What to enter                                               | Example          |
| ----------------------- | ----------------------------------------------------------- | ---------------- |
| Original Invoice No.    | The number of the sales (or purchase) bill being corrected. | 64               |
| Date                    | The date of that original bill.                             | 18-Dec-2026      |
| Party A/c name          | The same customer or supplier as on the bill.               | Pune Retail Mart |
| Sales / Purchase ledger | The same income or expense ledger as on the bill.           | Sales A/c        |
| Items                   | What came back, with quantity and the billed rate.          | Hoodie · 2 · 690 |

## Debit note to a supplier

`Alt+F5` (Debit Note) has the same screen with **Purchase ledger** instead of Sales ledger. Use it when you return
fabric or trims to a supplier, or they agree a lower price. In the bill-wise box pick **Agst Ref** → the supplier's
bill, so Bills Payable goes down.

## Price change without a return

Press `Ctrl+H` and choose **Accounting Invoice**: then the note has only ledger lines (Particulars / Rate / per /
Amount), with no stock movement. Type the discount or extra amount against the sales or purchase ledger.

## Same keys as an invoice

`Ctrl+H` Change Mode, `Alt+A` Tax Analysis, `Ctrl+I` More Details, `Ctrl+P` print preview and `Alt+S` Stock Query
work as on the [Sales invoice](/tally/doc/vouchers/sales-invoice) page.

## If something goes wrong

- The bill-wise box offers only **New Ref**: the party has no pending bill with that number, or the original was
  saved without bill-wise details. Choose **On Account** and the balance still comes down.
- Stock did not change: the note is in Accounting Invoice mode. Use `Ctrl+H` → Item Invoice.
- You need to cancel a whole invoice that was never sent: open it from the Day Book and press `Alt+X` instead of
  raising a note. See [Change, copy, cancel or delete](/tally/doc/vouchers/alter-voucher).

## Next steps

- [Rejections in and out](/tally/doc/vouchers/rejections) — Record the physical return before the note.
- [Bill-wise details](/tally/doc/vouchers/bill-wise) — Agst Ref against the original bill.
- [GSTR-1](/tally/doc/gst/gstr-1) — Where credit and debit notes are reported.
