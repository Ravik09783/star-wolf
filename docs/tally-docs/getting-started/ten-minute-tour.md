---
title: A ten-minute tour
description: Create a customer ledger, raise a sales invoice, find it in the Day Book and watch it land on the Balance Sheet.
order: 70
keywords: [tour, quick start, ledger, sales invoice, day book, balance sheet, example, pehla bill]
screens: [ledger.create, voucher.entry, report.daybook, report.balance-sheet]
keys: [C, L, Enter, Ctrl+A, V, F8, K, B, Alt+F1, Alt+F2, Esc]
---

This tour walks once through the whole flow on the [sample company](/tally/doc/getting-started/sample-company):
a new customer, an invoice to that customer, the entry in the Day Book, and the effect on the Balance Sheet. It
takes about ten minutes. Load the sample first (Gateway → `L`).

> **Why:** After this you will know how the four ideas connect: a ledger is used in a voucher, the voucher appears
> in the books, and the reports change by themselves.

## 1. Create a customer ledger (2 minutes)

1. On the Gateway press `C` (Create), then `L` (Ledger). The **Ledger Creation** form opens.
2. **Name**: type `Sharma Fashions`, press `Enter`.
3. **Under**: a list of groups opens on the right. Type `sun` and press `Enter` on **Sundry Debtors** (customers
   who owe you money).
4. **Maintain balances bill-by-bill**: `Y`, so each invoice is tracked until it is paid.
5. Press `Enter` through the address and GST fields (fill the **State** if you know it), then `Ctrl+A` to save.
   The message line confirms the ledger was created.

Details, field by field: [Create a ledger](/tally/doc/masters/create-ledger).

## 2. Raise a sales invoice (3 minutes)

1. Press `Esc` until you are on the Gateway, then `V` (Vouchers). Press `F8` so the title reads **Sales**.
2. **Party A/c name**: type `sha`, `Enter` on Sharma Fashions. Press `Enter` through the despatch details.
3. **Sales ledger**: choose the sales ledger from the list (for example `Sales`), `Enter`.
4. **Name of Item**: choose an item such as a kurta, type **Quantity** `20`, **Rate** `450`, `Enter`. The amount
   ₹9,000 appears. Press `Enter` on an empty item line to finish the items.
5. The GST lines are added for you (CGST + SGST for a customer in your state, IGST otherwise).
6. Type a **Narration** if you like, then `Ctrl+A`. The message line says the invoice was saved with its number.

More: [Sales invoice](/tally/doc/vouchers/sales-invoice).

## 3. See it in the Day Book (2 minutes)

1. Press `Esc` to the Gateway, then `K` (Day Book). It shows today's vouchers; your invoice is the last line.
2. Press `Alt+F1` for the detailed view (ledger lines under each voucher); `Alt+F1` again condenses it.
3. Press `Enter` on the invoice to open it. Change the quantity if you wish and `Ctrl+A`; or `Esc` to leave it.
4. `Alt+F2` changes the period if you want to see the whole month or year.

More: [Day Book](/tally/doc/reports/day-book).

## 4. Watch the Balance Sheet (2 minutes)

1. `Esc` to the Gateway, then `B` (Balance Sheet). Under **Assets**, **Current Assets** now includes ₹9,000 more
   in Sundry Debtors (Sharma Fashions owes you) and a little less stock value.
2. Press `Enter` on **Current Assets**, then on **Sundry Debtors**: the list of customers shows Sharma Fashions
   with its balance. `Enter` once more shows the ledger's vouchers; `Enter` on one opens the invoice itself.
3. `Esc` steps back one level at a time. `P` on the Gateway shows the Profit & Loss A/c with the sale as income.

More: [Balance Sheet](/tally/doc/reports/balance-sheet).

> **Good to know:** A **master** (the ledger) is made once and used many times. A **voucher** is one entry; saving
> it updates the customer, sales, stock and GST at the same time. **Reports** are views of the vouchers: drill down
> with `Enter`, come back with `Esc`.

## If something goes wrong

- **No Stock Item appears in the invoice.** Press `F11` and set **Maintain Inventory** to Yes. Or press `Ctrl+H`
  in the voucher to switch to an accounting invoice without items.
- **The GST lines are missing.** The item or the sales ledger has no GST rate, or GST is off in `F11`.
- **You saved a wrong invoice.** Open it from the Day Book, fix it and `Ctrl+A`; or `Alt+D` to delete it.

## Next steps

- [Accounting basics for non-accountants](/tally/doc/getting-started/accounting-basics) — Why the Balance Sheet moved the way it did.
- [Vouchers (daily entries)](/tally/doc/vouchers) — Receipts, payments, purchases and every other entry.
- [Reports](/tally/doc/reports) — Day Book, Trial Balance, outstanding bills, stock.
- [Learn Tally from scratch](/tally/doc/learn) — The same journey as a full course.
