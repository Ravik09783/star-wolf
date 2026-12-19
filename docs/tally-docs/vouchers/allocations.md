---
title: Allocations in a voucher
description: The sub-boxes that open from an amount or item line: Bank Allocations (cheque details), Cost Allocations (cost centres), the Batch field and the Godown column.
order: 190
keywords: [bank allocation, cheque details, instrument no, transaction type, cost allocation, cost centre, cost category, batch, godown, allocation]
screens: [voucher.entry]
keys: [Enter, Ctrl+A, Ctrl+D, Alt+C, Up, Down, Esc]
---

Besides the bill-wise box, a voucher line can open three more sub-screens. Which ones depends on the ledger or item
on the line and on the features switched on in `F11`.

> **Good to know:** Every allocation box has the same bottom buttons: **Q: Quit**, **A: Accept** (`Ctrl+A`) and,
> where there are rows, **D: Remove Line** (`Ctrl+D`). `Ctrl+A` is refused until the rows add up to the amount.

## Bank Allocations (cheque and transfer details)

Opens for a bank ledger line in Payment, Receipt, Contra and Journal (not in invoice mode), when you press
`Enter` on the blank line after the amount, or on the bank's amount in double entry.

![Bank Allocations box with Transaction Type, Inst No., Inst Date and Bank Date](/tally-doc/shots/vouchers-bank-allocations.webp)

| Field            | What to enter                                                                                                                        | Example     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Transaction Type | **Cheque/DD**, **e-Fund Transfer** or **Others** (**Cash** appears when a cash ledger is involved).                                  | Cheque/DD   |
| Inst No.         | Cheque number, or UTR for a transfer (the label becomes **UTR/Inst No.**). The next number from the bank's cheque book is suggested. | 000101      |
| Inst Date        | The date on the cheque; the voucher date is suggested.                                                                               | 18-Dec-2026 |
| Bank Date        | The date the bank cleared it. Leave blank now; fill it in Bank Reconciliation.                                                       | (blank)     |

These details feed the [Cheque Register](/tally/doc/banking/cheque-register),
[Cheque Printing](/tally/doc/banking/cheque-printing), the [Deposit Slip](/tally/doc/banking/deposit-slip) and
[Bank Reconciliation](/tally/doc/banking/bank-reconciliation).

## Cost Allocations (cost centres)

Opens when `F11` has **Enable Cost Centres** and the ledger on the line has **Cost centres are applicable** set to
Yes (for example Electricity Charges split between Factory and Showroom).

| Field         | What to enter                                                                     | Example               |
| ------------- | --------------------------------------------------------------------------------- | --------------------- |
| Cost Category | Pick from **List of Cost Categories**; the first is suggested.                    | Primary Cost Category |
| Cost Centre   | Pick from **List of Cost Centres**. No centre yet? Type a name and press `Alt+C`. | Factory Unit          |
| Amount        | The part of the line that belongs to this centre; the rest is suggested.          | 3,000.00              |

Messages: "Cost Centre cannot be empty", "Allocated … is more than …", "Create a Cost Category first" (when
`Alt+C` has no category to put the centre under). Reports: Cost Centre Break-up and Cost Category Summary.

## Batch field

When `F11` has **Enable Batches** and the stock item is kept in batches, a **Batch** field appears right after
**Name of Item** on the item line, with the **List of Active Batches** and the stock of each batch as on the voucher
date.

| Key           | What it does                                                               |
| ------------- | -------------------------------------------------------------------------- |
| `Up` / `Down` | Choose a batch; `Enter` takes it.                                          |
| Typing        | On an inward line (purchase, receipt note) a new name creates a new batch. |
| Typing        | On an outward line an unknown batch shows "has no stock".                  |
| `Esc`         | Clears the typed text.                                                     |

## Godown column

When the company has more than one godown (**Enable Multiple Godowns** in `F11`), every item line has a **Godown**
column after the item (or after the batch). The list shows the stock in each godown. Purchases suggest the first
godown in the list; sales suggest the main location. `Alt+C` creates a godown from the field.

## If something goes wrong

- The box did not open: the feature is off in `F11`, or the ledger/item is not marked for it (bill-by-bill, cost
  centres applicable, maintain in batches).
- You cannot leave the box: the rows do not add up to the amount. Fix an amount or `Ctrl+D` a row, then `Ctrl+A`.
- Wrong cheque number suggested: the bank ledger's cheque range is wrong or used up; see
  [Bank ledger set-up](/tally/doc/banking/bank-ledger-setup).

## Next steps

- [Bill-wise details](/tally/doc/vouchers/bill-wise) — The fourth sub-box, for bills.
- [Cost centres](/tally/doc/masters/cost-centres) — Create categories and centres.
- [Batches and godowns](/tally/doc/inventory/batches) — Set up items in batches and locations.
