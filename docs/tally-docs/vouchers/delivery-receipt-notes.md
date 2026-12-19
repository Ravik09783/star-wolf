---
title: Delivery and receipt notes
description: Move goods out before the invoice (Delivery Note, Alt+F8) or in before the supplier's bill (Receipt Note, Alt+F9).
order: 100
keywords: [delivery note, receipt note, Alt+F8, Alt+F9, challan, dispatch, GRN, goods received note, tracking number, order no]
goto: [Delivery Note Voucher, Receipt Note Voucher]
screens: [voucher.entry]
keys: [Alt+F8, Alt+F9, Enter, Ctrl+A]
---

A **delivery note** (challan) records goods leaving your godown before the invoice is raised. A **receipt note**
(goods received note) records goods arriving before the supplier's bill. Stock changes now; the money entry comes
later with the invoice.

> **Good to know:** These notes need **Use tracking numbers (Delivery / Receipt Notes)** in `F11`. The note's own
> number becomes its tracking number, which you quote on the invoice.

## Steps: a delivery note

Example: send 20 Hoodie Sweatshirts to Pune Retail Mart against their order.

1. From the Gateway press `V`, then `Alt+F8` (Delivery Note). Or `Alt+G`, "Delivery Note Voucher", `Enter`.
2. **Party A/c name**: "Pune", `Enter`.
3. **Order no(s).**: type the sales order number (for example `6`), or `Enter` to skip.
4. **Reference no.**: your challan or LR number, or `Enter`.
5. **Name of Item**: "Hoodie", `Enter`; **Godown** `Enter`; **Quantity** `20`; **Rate** and **Amount** `Enter`.
6. `Enter` on the blank item line, then on **Narration**. **Accept ?** → `Y`. "Delivery Note No. 5 saved."

![Delivery Note voucher with party, order numbers and reference fields](/tally-doc/shots/vouchers-delivery-note.webp)

| Field          | What to enter                                            | Example          |
| -------------- | -------------------------------------------------------- | ---------------- |
| Party A/c name | The customer (delivery note) or supplier (receipt note). | Pune Retail Mart |
| Order no(s).   | The sales or purchase order this note fills.             | 6                |
| Reference no.  | Challan, LR or gate-pass number.                         | CH/118           |
| Name of Item   | The goods moving, with godown, quantity and rate.        | Hoodie · 20      |

## Receipt note

`Alt+F9` (Receipt Note) is the same screen for goods coming in from a supplier. Stock goes up at once; the supplier
is not credited until you enter the Purchase (`F9`).

## Linking the invoice later

In the sales invoice press `Ctrl+I` (More Details) and type the note number in **Delivery Note No(s)** under
Dispatch Details. The invoice then prints the delivery note number and the note stops showing as pending.

## If something goes wrong

- Stock moved twice: you entered the delivery note **and** an item invoice for the same goods without linking them.
  Open the invoice and switch to Accounting Invoice (`Ctrl+H`), or delete the note.
- The note is not in the list of voucher types: enable tracking numbers in `F11`, then activate **Delivery Note** in
  the `F10` list.
- Negative stock warning when saving a delivery note: the godown you chose has fewer pieces than you are sending.

## Next steps

- [Sales and purchase orders](/tally/doc/vouchers/orders) — The order that comes before the note.
- [Rejections in and out](/tally/doc/vouchers/rejections) — When goods on a note come back.
- [Stock Summary](/tally/doc/reports/stock-summary) — See the stock after the movement.
