---
title: Order outstandings and bills pending
description: Sales and purchase orders not yet delivered or received, party-wise or item-wise, and deliveries made or goods received that still have no invoice.
order: 270
keywords: [sales order outstanding, purchase order outstanding, pending orders, order book, bills pending, sales bills pending, purchase bills pending, delivered not billed, received not billed, tracking number, kitna order baaki hai]
goto: [Sales Order Outstandings, Purchase Order Outstandings, Sales Bills Pending, Purchase Bills Pending]
screens: [report.order-outstandings, report.bills-pending]
keys: [F2, Alt+F2, F4, F5, F8, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Ctrl+L, Enter]
---

An **order** is a promise: a customer's sales order you still have to deliver, or a purchase order a supplier
still has to send. A **bill pending** is a delivery that has gone out (or goods that have come in) on a delivery
or receipt note, but the invoice has not been made yet. These reports list both kinds of unfinished business.

> **Why:** Orders are not in the books until they are delivered and billed, so they are easy to forget. These
> reports are the only place they show.

## Before you start

Turn on **Enable Purchase / Sales Orders** (and **Delivery / Receipt Notes** for bills pending) in `F11`.
Order vouchers carry an **Order No.**; delivery and receipt notes carry a **Tracking No.** that the invoice later
refers to.

## Open them

- Gateway → `D` → `N` (Statements of Inventory) → `O` (Sales Order Outstandings) / `P` (Purchase Order
  Outstandings); Exception Reports → **Sales Bills Pending** / **Purchase Bills Pending**.
- `Alt+G`, type **Sales Order Outstandings**, **Purchase Order Outstandings**, **Sales Bills Pending** or
  **Purchase Bills Pending**, `Enter`.
- `Ctrl+H` on any inventory report lists the two order outstandings.

## Order Outstandings

![Sales Order Outstandings of the sample company, party-wise: each customer's pending orders with ordered, delivered and balance quantity, rate, value and due date](/tally-doc/shots/reports-sales-order-outstandings.webp)

| Column                                          | Meaning                                                                                           |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Date**, **Order No.**                         | The order voucher.                                                                                |
| **Name of Item** or **Party's Name**            | The other half of the pair you chose with `F5` (party-wise shows items; item-wise shows parties). |
| **Ordered**                                     | Quantity on the order.                                                                            |
| **Delivered** (sales) / **Received** (purchase) | Quantity already moved on delivery or receipt notes or invoices.                                  |
| **Balance**                                     | Still to deliver or receive.                                                                      |
| **Rate**, **Value**                             | Of the balance quantity.                                                                          |
| **Due on**                                      | The delivery date typed on the order.                                                             |

Keys: `F5` **Party-wise** ↔ **Item-wise**; `F8` **Show All Orders** ↔ **Pending Only** (all includes orders
fully delivered); `F4` picks one party or item; `Enter` opens the order voucher; `F2` / `Alt+F2` period; `Ctrl+F`
filter; `Ctrl+L` Save View.

## Bills Pending

Heading **Bills to make only** (sales) or **Bills to receive only** (purchase).

| Column                                 | Meaning                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| **Date**, **Tracking No.**             | The delivery or receipt note.                                                        |
| **Particulars**                        | The party.                                                                           |
| **Status**                             | To Bill (goods moved, no invoice) or To Deliver (invoice made, goods not yet moved). |
| **Delivered**, **Billed**, **Pending** | Quantities; Pending is the gap between the two.                                      |
| **Rate**, **Value**                    | Of the pending quantity.                                                             |

Keys: `F5` cycles **To Bill** / **To Deliver**; `F4` switches Sales ↔ Purchase; `Enter` opens the note; `F2` /
`Alt+F2` period.

> **Good to know:** A delivery note is a stock movement without an invoice. Until you raise the sales invoice
> against its tracking number, there is no sale in the P&L and no GST liability. Clear this list before every
> GST return.

## If something goes wrong

- **An order shows pending although it was delivered.** The invoice was entered without choosing the order in
  the **Order No.** field, so the two were never linked. Alter the invoice and pick the order.
- **Bills Pending shows a note that was invoiced.** The invoice did not refer to the **Tracking No.**. Alter the
  invoice and select it.
- **The reports are empty but you have orders.** They were entered as narrations on invoices, not as order
  vouchers.

## Next steps

- [Reorder Status](/tally/doc/reports/reorder-status) — Pending orders netted against stock to show what to buy.
- [Inventory registers and order books](/tally/doc/reports/inventory-registers) — All order, delivery and receipt vouchers month by month.
- [Order, delivery and receipt vouchers](/tally/doc/vouchers/) — How to enter them and link them to invoices.
