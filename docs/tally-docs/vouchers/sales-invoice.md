---
title: Sales invoice (F8)
description: Bill a customer. Pick the party and the items; GST lines, totals and the bill reference are worked out for you.
order: 20
keywords: [sales, invoice, bill, F8, tax invoice, customer bill, item invoice, accounting invoice, as voucher, Ctrl+H, tax analysis, Alt+A, party details, Ctrl+I, print, Ctrl+P, bikri]
goto: [Sales Voucher]
screens: [voucher.entry]
keys: [F8, Ctrl+H, Ctrl+I, Alt+A, Ctrl+P, p, s, Alt+S, Ctrl+Enter, Enter, Ctrl+A]
---

A **sales voucher** is the bill you give a customer. It raises your income (the sales ledger), makes the customer
owe you money (or reduces cash if paid at once), adds the GST you collected, and with inventory on it reduces the
stock of each item sold.

> **Good to know:** This one entry feeds the Day Book, the customer's ledger, Bills Receivable, the Stock Summary
> and GSTR-1. You never post those separately.

## Before you start

- The customer must exist as a ledger under **Sundry Debtors** (or use `Alt+C` on the Party field to create one).
- The items must exist as stock items with a unit and a GST rate. See [Stock items](/tally/doc/inventory/stock-item).
- GST lines appear only when GST is on in `F11` and the item (or its group, or the company) has a GST rate.

## Steps: an item invoice

Example from the sample company: Pune Retail Mart buys 10 Hoodie Sweatshirts at ₹690.

1. From the Gateway press `V`, then `F8` (Sales). Or `Alt+G`, type "Sales Voucher", `Enter`.
2. **Party A/c name**: type "Pune" and press `Enter` on **Pune Retail Mart**. Its current balance shows beside the
   name.
3. **Sales ledger**: it already says **Sales A/c**. Press `Enter`.
4. **Name of Item**: type "Hoodie", `Enter`. The list shows the stock of each item.
5. **Godown**: **Main Location** is pre-filled; the list shows the stock in each godown. `Enter`.
6. **Quantity**: type `10`, `Enter`.
7. **Rate**: the item's standard selling price (690.00) is pre-filled. Change it if you like and press `Enter`.
8. **Amount** shows 6,900.00. Press `Enter`. The cursor moves to the next item line.
9. Press `Enter` on the blank item line (or pick **♦ End of List**). The GST lines **Output CGST 2.5 %** 172.50 and
   **Output SGST 2.5 %** 172.50 are added below the items and the cursor stands on them.
10. Press `Enter` through the GST lines, then `Enter` on the blank ledger line.
11. The **Bill-wise Details** box opens: **New Ref**, bill name **64** (the voucher number), **30 Days** → due date
    17-Jan-27, amount 7,245.00 Dr. Press `Ctrl+A` to accept it. See [Bill-wise details](/tally/doc/vouchers/bill-wise).
12. Type a **Narration** such as "Being 10 hoodies sold on credit" and press `Enter`, then `Y` on **Accept ?**.

You see "Sales No. 64 saved." and an empty Sales No. 65 opens.

![Sales voucher for Pune Retail Mart with one item line and the GST lines added](/tally-doc/shots/vouchers-sales-invoice.webp)

> **Tip:** `Ctrl+R` copies the narration of your last sales voucher; `Alt+R` copies the last narration used for
> this party ("Received from Pune Retail Mart by NEFT against 59.").

## The fields

| Field               | What to enter                                                                     | Example               |
| ------------------- | --------------------------------------------------------------------------------- | --------------------- |
| Party A/c name      | The customer ledger (Sundry Debtors), or Cash for a cash sale.                    | Pune Retail Mart      |
| Sales ledger        | The income ledger; pre-filled from the voucher type's default ledger.             | Sales A/c             |
| Name of Item        | A stock item; type part of the name and pick from the list.                       | Hoodie Sweatshirt     |
| Batch               | Only for items kept in batches: pick an active batch.                             | Primary Batch         |
| Godown              | Where the goods leave from; shown only when the company has more than one godown. | Main Location         |
| Quantity            | In the item's unit.                                                               | 10                    |
| Rate                | Price per unit; the standard selling price is suggested.                          | 690.00                |
| Amount              | Worked out as quantity × rate; you may type it and the rate is recalculated.      | 6,900.00              |
| Particulars (lines) | Extra ledgers below the items: GST (automatic), freight, round-off, discount.     | Output CGST           |
| Narration           | A note that prints on the invoice.                                                | Being 10 hoodies sold |

## Three ways to enter a sale (`Ctrl+H`)

`Ctrl+H` opens **Change Mode**:

| Mode                   | What you see                                                                                                                                     | Use it when                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| **Item Invoice**       | Party, Sales ledger, item lines, then ledger lines. Stock is reduced.                                                                            | You sell goods (the default with inventory on).   |
| **Accounting Invoice** | Party, then **Particulars / Rate / per / Amount** ledger lines only. GST is taken from the sales ledger's GST rate; if it has none the tax is 0. | You sell a service or do not keep stock.          |
| **As Voucher**         | Plain **Particulars / Debit / Credit** lines with By/To, like a journal.                                                                         | You want to type the debits and credits yourself. |

Switching away from Item Invoice with items already typed asks "Item details will be replaced by the item total.
Change mode ?" (Yes/No, **No** highlighted). The app remembers the mode per voucher type.

![Change Mode list with Item Invoice, Accounting Invoice and As Voucher](/tally-doc/shots/vouchers-change-mode.webp)

## Checking the tax: `Alt+A` Tax Analysis

In invoice mode press `Alt+A`. **Tax Analysis** lists the place of supply and, per HSN and rate, the taxable value,
CGST, SGST/UTGST and IGST. `Esc`, `Enter` or `Ctrl+A` closes it. The detailed rules (intra-state vs inter-state,
export, reverse charge) are in [GST on invoices](/tally/doc/gst/sales-invoice).

![Tax Analysis box showing HSN 6110 at 5 % with CGST and SGST](/tally-doc/shots/vouchers-tax-analysis.webp)

## Buyer, consignee and dispatch: `Ctrl+I` More Details

`Ctrl+I` opens **Party Details**: Dispatch Details (Delivery Note No(s), Dispatch Doc No., Dispatched through,
Destination, Carrier Name/Agent, Bill of Lading/LR-RR No., Motor Vehicle No.), Order Details (Order No(s),
Mode/Terms of Payment, Other References, Terms of Delivery), **Buyer (Bill to)** (address, State, Country, GST
Registration Type, GSTIN/UIN, Place of Supply) and **Consignee (Ship to)**. The buyer's details are pre-filled from
the ledger. `Ctrl+A` accepts, `Esc` quits. These print on the invoice.

![Party Details box with Dispatch, Order, Buyer and Consignee sections](/tally-doc/shots/vouchers-party-details.webp)

## Printing

`Ctrl+P` shows the **Tax Invoice** as it will print: your company block, Consignee and Buyer, invoice number and
date, the item table with HSN, the total, "Amount Chargeable (in words)" and the declaration. `P` prints, `S` saves a
PDF, `Esc` closes. More in [Print a voucher](/tally/doc/data/print-voucher).

![Print preview of Sales No. 64 as a Tax Invoice](/tally-doc/shots/vouchers-print-preview.webp)

## Other keys on this screen

| Key                 | What it does                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `Alt+S`             | Stock Query of the item on the current line (or asks **Name of Stock Item**): stock, rates, recent vouchers.        |
| `Ctrl+Enter`        | Alter the master in the field you are in (party, sales ledger, item, godown). Save it with `Ctrl+A` and you return. |
| `Alt+C`             | Create a missing party, ledger, item or godown from the field. What you typed becomes its name.                     |
| `Ctrl+D`            | Remove the item or ledger line under the cursor.                                                                    |
| `F2`                | Change the voucher date.                                                                                            |
| `Ctrl+L` / `Ctrl+T` | Mark the invoice Optional / Post-Dated.                                                                             |

## If something goes wrong

- **Negative stock: Kids T-Shirt (-5 Pcs) Accept anyway ?** — you are selling more than you have. `N` goes back;
  `Y` saves anyway and the Stock Summary shows a negative balance.
- **Credit Limit Exceeded** — the party has a credit limit and this bill crosses it. See
  [Common mistakes](/tally/doc/vouchers/troubleshooting).
- The party is not in the list: type the name and press `Alt+C`; **Ledger Creation (Secondary)** opens with the name
  filled in.
- No GST lines appeared: the item has no GST rate, or GST is off in `F11`.

## Next steps

- [Purchase (F9)](/tally/doc/vouchers/purchase) — The mirror entry for a supplier's bill.
- [Credit and debit notes](/tally/doc/vouchers/credit-debit-note) — When goods come back or the price changes.
- [Bill-wise details](/tally/doc/vouchers/bill-wise) — New Ref, Agst Ref, Advance and On Account explained.
- [POS invoice](/tally/doc/vouchers/pos-invoice) — Fast counter billing with cash, card and UPI.
