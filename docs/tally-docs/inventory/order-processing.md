---
title: Order processing (order to bill)
description: Follow a customer order from Sales Order to delivery and invoice, and a fabric order from Purchase Order to receipt, with the reports that show what is pending.
order: 140
keywords: [order processing, sales order, purchase order, order to delivery, pending order, order book, delivery against order, Ctrl+F8, Ctrl+F9, wholesale order, bulk order, order tracking]
screens: [voucher.entry]
keys: [F11, Ctrl+F8, Ctrl+F9, Alt+F8, Alt+F9, F8, F9]
---

A wholesale buyer rarely takes everything at once. **Nashik Uniform Centre** orders 300 **School Uniform Sets** for
15-Jan; you deliver 120 this week, 180 next month, and bill each delivery. **Order processing** keeps the order
open and shows what is still to deliver, to bill, and to buy.

> **Why:** Without it the order lives in a diary. With it, Sales Order Outstandings lists every piece promised and
> not yet sent, and Reorder Status takes those promises into account before telling you what to make.

## Before you start

`F11` → **Enable Order Processing** must be Yes (it is, in a new company). The order vouchers then appear: Sales
Order (`Ctrl+F8`) and Purchase Order (`Ctrl+F9`).

## The sales cycle

| Step                  | Voucher                                                     | Key       | Example                                                                                  |
| --------------------- | ----------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------- |
| 1. Take the order     | [Sales Order](/tally/doc/vouchers/orders)                   | `Ctrl+F8` | Nashik Uniform Centre, ref. NUC/PO/44, School Uniform Set, due 15-Jan-27, 300 Pcs @ ₹620 |
| 2. Send the goods     | [Delivery Note](/tally/doc/vouchers/delivery-receipt-notes) | `Alt+F8`  | **Order no(s).** 6, 120 Pcs from Main Location                                           |
| 3. Bill them          | [Sales invoice](/tally/doc/vouchers/sales-invoice)          | `F8`      | 120 Pcs, linked to the order and the delivery                                            |
| 4. Check what is left | Sales Order Outstandings, Sales Bills Pending               | `Alt+G`   | 180 Pcs still to deliver                                                                 |

In step 1 the **Rate** suggests the item's standard selling price (₹620 for the uniform set), or the party's price
level when [price levels](/tally/doc/inventory/price-lists) are on. The order changes no stock and no ledger.

In step 2 the Delivery Note asks **Order no(s).** right after the party: type the sales order number so the
delivery counts against it. In step 3 the invoice takes the order number in its **Order Details** (`Ctrl+I`), as
explained on [Sales and purchase orders](/tally/doc/vouchers/orders#what-happens-next).

## The purchase cycle

The same for fabric you order from **Shah Fabrics**: Purchase Order (`Ctrl+F9`, rate suggests the standard cost)
→ Receipt Note (`Alt+F9`) with the order number → Purchase invoice (`F9`). **Purchase Order Outstandings** shows
the fabric ordered and not yet received.

## Orders in your planning

- **Reorder Status** adds pending purchase orders and subtracts pending sales orders before it works out what to
  order. See [Reorder levels](/tally/doc/inventory/reorder-levels).
- **Stock Summary** can show pending orders beside the stock; see [Stock Summary](/tally/doc/reports/stock-summary).
- Orders for job work (stitching outside) use their own vouchers: see [Job work](/tally/doc/inventory/job-work).

## Where to see orders

| Report                                 | What it answers                                        |
| -------------------------------------- | ------------------------------------------------------ |
| Sales Order Book / Purchase Order Book | Every order entered, month by month.                   |
| Sales / Purchase Order Outstandings    | What is still to deliver / receive, order by order.    |
| Sales / Purchase Bills Pending         | Delivered but not billed, or billed but not delivered. |

Details: [Order outstandings and bills pending](/tally/doc/reports/order-outstandings) and
[Inventory registers](/tally/doc/reports/inventory-registers).

## If something goes wrong

- **No Sales Order in the voucher list**: turn on `F11` → **Enable Order Processing**.
- **The order stays pending after delivery**: the delivery note or invoice did not carry the order number. Alter it
  and fill **Order no(s).**.
- **A customer cancels**: open the order from the Day Book and cancel (`Alt+X`) or delete (`Alt+D`) it.

## Next steps

- [Sales and purchase orders](/tally/doc/vouchers/orders) — Every field of the order voucher.
- [Delivery and receipt notes](/tally/doc/vouchers/delivery-receipt-notes) — Move goods against the order.
- [Order outstandings and bills pending](/tally/doc/reports/order-outstandings) — What is still open.
