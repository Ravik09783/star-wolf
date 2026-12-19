---
title: Sales and purchase orders
description: Record an order from a customer (Ctrl+F8) or to a supplier (Ctrl+F9) with a due date, before any goods or bill move.
order: 90
keywords: [sales order, purchase order, Ctrl+F8, Ctrl+F9, PO, order book, due on, pending orders]
goto: [Sales Order Voucher, Purchase Order Voucher]
screens: [voucher.entry]
keys: [Ctrl+F8, Ctrl+F9, Enter, Ctrl+A]
---

An **order voucher** records a promise: a customer has ordered goods (Sales Order) or you have ordered from a
supplier (Purchase Order). Nothing is billed and no stock moves; the order waits in the order books until a delivery
note or invoice is made against it.

> **Good to know:** Orders need **Enable Purchase/Sales Order processing** in `F11`. The sample company has it on.

## Steps: a sales order

Example: Pune Retail Mart orders 50 Hoodie Sweatshirts for delivery on 31-Dec-2026.

1. From the Gateway press `V`, then `Ctrl+F8` (Sales Order). Or `Alt+G`, "Sales Order Voucher", `Enter`.
2. **Party A/c name**: "Pune", `Enter`. The **Current balance** shows.
3. **Reference no.**: the customer's PO number, or `Enter` to skip.
4. **Name of Item**: "Hoodie", `Enter`.
5. **Due on**: type the delivery date, `Enter`. Leave it blank for the voucher date.
6. **Quantity** `50`, **Rate** 690 (the standard selling price is suggested), `Enter` through **Amount**.
7. `Enter` on the blank item line, then `Enter` on **Narration**. **Accept ?** → `Y`. "Sales Order No. 6 saved."

![Sales Order voucher with party, reference number and the Due on column](/tally-doc/shots/vouchers-sales-order.webp)

| Field           | What to enter                                                 | Example           |
| --------------- | ------------------------------------------------------------- | ----------------- |
| Party A/c name  | The customer (sales order) or supplier (purchase order).      | Pune Retail Mart  |
| Reference no.   | Their order or quotation number.                              | PO/2026/118       |
| Name of Item    | The item ordered. Orders have no godown or batch column.      | Hoodie Sweatshirt |
| Due on          | When the goods are due. Blank = the voucher date.             | 31-Dec-2026       |
| Quantity / Rate | What was agreed. A purchase order suggests the standard cost. | 50 · 690          |

## Purchase order

`Ctrl+F9` (Purchase Order) is the same screen for a supplier. The **Rate** suggests the item's standard cost.

## What happens next

- The order appears in **Sales Order Book** / **Purchase Order Book** and in **Order Outstandings** until it is
  filled. See [Order books and outstandings](/tally/doc/reports/order-outstandings).
- When the goods go out, make a [Delivery Note](/tally/doc/vouchers/delivery-receipt-notes) and type the order
  number in **Order no(s).**; when you bill, put it in the invoice's **Order Details** (`Ctrl+I`).
- Orders are not vouchers of the books: they never change a ledger balance or the stock in hand.

## If something goes wrong

- `Ctrl+F8` does nothing or says "Sales Order vouchers are not active": switch the voucher type on from the `F10`
  list, or enable order processing in `F11`.
- The **Due on** column is missing: you are in a delivery note, not an order. Press `Ctrl+F8`.
- An order was cancelled by the customer: open it from the Day Book and press `Alt+X` (Cancel) or `Alt+D` (Delete).

## Next steps

- [Delivery and receipt notes](/tally/doc/vouchers/delivery-receipt-notes) — Move the goods against the order.
- [Sales invoice (F8)](/tally/doc/vouchers/sales-invoice) — Bill the order.
- [Order books](/tally/doc/reports/order-outstandings) — See what is still pending.
