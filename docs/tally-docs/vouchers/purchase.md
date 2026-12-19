---
title: Purchase (F9)
description: Record a supplier's bill with its invoice number and date; stock goes up and the supplier shows as payable.
order: 30
keywords: [purchase, F9, supplier bill, supplier invoice no, purchase ledger, input GST, GRN, kharid]
goto: [Purchase Voucher]
screens: [voucher.entry]
keys: [F9, Ctrl+H, Ctrl+I, Alt+A, Ctrl+P]
---

A **purchase voucher** records a bill you received from a supplier. It raises your purchase (expense) ledger, adds
the GST you can claim (input tax), makes the supplier a creditor (you owe them), and with inventory on it adds the
goods to stock.

> **Good to know:** Without the purchase entry your stock is understated, your payables are missing and you cannot
> claim the input GST in GSTR-3B.

## Before you start

- The supplier is a ledger under **Sundry Creditors**.
- The items exist with a unit and GST rate. Fabric in the sample company is in metres (Mtr).

## Steps

Example: Shah Fabrics sends bill INV-2211 for 200 Mtr of Cotton Poplin Fabric at ₹120.

1. From the Gateway press `V`, then `F9` (Purchase). Or `Alt+G`, "Purchase Voucher", `Enter`.
2. **Supplier Invoice No.**: type `INV-2211`, `Enter`. This is the number printed on the supplier's bill, not your
   voucher number.
3. **Date** (the supplier's bill date): type it or press `Enter` to leave it blank.
4. **Party A/c name**: type "Shah", `Enter` on **Shah Fabrics**.
5. **Purchase ledger**: **Purchase A/c** is pre-filled. `Enter`.
6. **Name of Item**: "Cotton Poplin", `Enter`. **Godown**: **Factory** is suggested for purchases; `Enter`.
7. **Quantity** `200`, `Enter`; **Rate** `120`, `Enter`; **Amount** 24,000.00, `Enter`.
8. `Enter` on the blank item line. The **Input IGST** line is added, because Shah Fabrics is in Gujarat and your
   company is in Maharashtra. A supplier in your own state gives **Input CGST** and **Input SGST** lines instead.
9. `Enter` through the ledger lines and on the blank one. **Bill-wise Details** opens with **New Ref** named after
   the voucher number; type the supplier's bill number as the bill name if you want to settle payments against it
   later. `Ctrl+A`.
10. Narration, `Enter`, `Y` on **Accept ?**. You see "Purchase No. 36 saved."

![Purchase voucher with supplier invoice number, Shah Fabrics and a fabric line](/tally-doc/shots/vouchers-purchase.webp)

## The fields

| Field                | What to enter                                                        | Example              |
| -------------------- | -------------------------------------------------------------------- | -------------------- |
| Supplier Invoice No. | The number on the supplier's bill.                                   | INV-2211             |
| Date                 | The date on the supplier's bill (optional).                          | 15-Dec-2026          |
| Party A/c name       | The supplier ledger (Sundry Creditors), or Cash for a cash purchase. | Shah Fabrics         |
| Purchase ledger      | The expense ledger; pre-filled from the voucher type.                | Purchase A/c         |
| Name of Item         | The stock item received.                                             | Cotton Poplin Fabric |
| Godown               | Where the goods go in.                                               | Factory              |
| Quantity / Rate      | As on the bill.                                                      | 200 Mtr · 120.00     |

## Same keys as a sales invoice

`Ctrl+H` changes the mode (Item Invoice, Accounting Invoice, As Voucher), `Ctrl+I` opens the supplier and dispatch
details, `Alt+A` shows the Tax Analysis and `Ctrl+P` previews the voucher. They work exactly as on the
[Sales invoice](/tally/doc/vouchers/sales-invoice) page.

## If something goes wrong

- **Purchase ledger has no GST rate** in Accounting Invoice mode: the tax is 0. Set the rate on the ledger or use
  Item Invoice mode.
- You typed your own number in **Supplier Invoice No.**: the voucher **No.** at the top is yours; the supplier's
  number is only a reference. Fix it with `Up` and retype.
- The item's godown is wrong: `Up` to the Godown field and pick another; `Alt+C` creates a new godown.

## Next steps

- [Credit and debit notes](/tally/doc/vouchers/credit-debit-note) — Return goods to a supplier with a debit note.
- [Delivery and receipt notes](/tally/doc/vouchers/delivery-receipt-notes) — Goods received before the bill arrives.
- [Payment (F5)](/tally/doc/vouchers/payment) — Pay the supplier and settle this bill.
- [GSTR-3B](/tally/doc/gst/gstr-3b) — Where the input tax from purchases ends up.
