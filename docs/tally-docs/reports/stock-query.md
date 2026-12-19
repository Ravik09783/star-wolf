---
title: Stock Query
description: Everything about one stock item on a single screen - master details, closing stock, godown-wise stock, the last five purchases and sales, and pending orders.
order: 280
keywords: [stock query, item enquiry, one item, godown wise, last purchase rate, last sale rate, pending orders of item, HSN, standard cost, MRP, item ki puri jankari]
goto: [Stock Query]
screens: [report.stock-query, report.pick-stock-item]
keys: [F4, F2, Alt+F2, Ctrl+H, Ctrl+J, Enter]
---

Stock Query answers a customer on the phone: "Do you have 500 Pcs of Hoodie Sweatshirt, where is it, what did we
last sell it for?" One item, one screen, no drilling.

> **Why:** The Stock Summary needs three or four `Enter`s to reach the same facts. Stock Query is the shortcut.

## Open it

- Gateway → `D` → `N` (Statements of Inventory) → `Q` (Stock Query).
- `Alt+G`, type **Stock Query**, `Enter`, then pick the item from the list (type a few letters and `Enter`).

## What you see

![Stock Query of Hoodie Sweatshirt in the sample company: item details, closing stock, godown-wise stock, last 5 purchases, last 5 sales and pending orders](/tally-doc/shots/reports-stock-query.webp)

| Block                 | What it shows                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Item Details**      | Under (stock group), Units, HSN/SAC, GST Rate, Standard Cost, Standard Selling Price, MRP from the item master. |
| **Closing Stock**     | Quantity, rate and value as on the To date of the period.                                                       |
| **Godown-wise Stock** | The same closing split by godown; only godowns with stock are listed.                                           |
| **Last 5 Purchases**  | Date, supplier, quantity, rate: the most recent inward bills.                                                   |
| **Last 5 Sales**      | Date, customer, quantity, rate: the most recent outward bills.                                                  |
| **Pending Orders**    | Sales and purchase orders not yet delivered or received.                                                        |

## Keys

| Key                | What it does                                                   |
| ------------------ | -------------------------------------------------------------- |
| `F4`               | **Stock Item**: another item without leaving the screen.       |
| `Enter`            | On a purchase, sale or order line: open that voucher.          |
| `F2` / `Alt+F2`    | Change the period (closing stock follows the To date).         |
| `Ctrl+H`, `Ctrl+J` | Change View to the other inventory reports; Exception Reports. |

> **Good to know:** The rates under Last 5 Purchases and Last 5 Sales are the voucher line rates before
> discount. For the rate after discounts and charges use [Movement Analysis](/tally/doc/reports/movement-analysis).

## If something goes wrong

- **Item Details are blank.** The item master has no HSN, GST rate or standard cost. Alter the stock item and
  fill them; GST invoices need the HSN and rate.
- **Godown-wise stock does not add up to closing stock.** It does, but godowns with zero stock are hidden; a
  negative godown balance also reduces the total. See [Negative Stock](/tally/doc/reports/negative-stock).

## Next steps

- [Stock Item reports](/tally/doc/reports/stock-item-reports) — Every voucher of the item, not just the last five.
- [Order outstandings](/tally/doc/reports/order-outstandings) — All pending orders, not only this item's.
- [Stock item master](/tally/doc/inventory/) — Fill in HSN, GST rate, standard cost and MRP.
