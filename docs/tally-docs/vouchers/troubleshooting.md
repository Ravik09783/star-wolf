---
title: Common mistakes and fixes
description: Messages voucher entry shows when something is wrong (ledger not found, totals differ, negative stock, date refused, credit limit) and the fix for each.
order: 250
keywords: [voucher error, mistake, problem, cannot save, ledger not found, negative stock, credit limit exceeded, totals do not match, difference, date refused, books beginning, not active, galti, error message]
screens: [voucher.entry]
keys: [Alt+C, Ctrl+Enter, F2, Ctrl+H, Ctrl+A, Esc, y, n]
---

When a voucher cannot be saved, the app puts the cursor on the field at fault and shows a message at the bottom.
When it can be saved but looks risky, a **Warning** box asks **Accept anyway ?** with **No** highlighted. This page
lists those messages and the fix for each.

> **Good to know:** Nothing is saved until you see "… No. … saved." at the bottom. If you are unsure, press `Esc`
> and `Y` on **Quit ?**: the voucher is thrown away and your books are unchanged.

## The name is not in the list

You type "Rahul" in **Party A/c name** and the list is empty.

- The ledger does not exist yet: press `Alt+C` in the field. Ledger Creation opens with "Rahul" as the name; fill
  **Under** (Sundry Debtors) and press `Ctrl+A`. You are back in the voucher; pick the new ledger.
- The ledger exists under a group this field does not offer (an expense ledger is not offered as a sales party).
  Press `Ctrl+Enter` on a filled field to alter that master, or pick the right field.
- The same works for stock items, godowns and units.

## Messages that stop the save

| Message                                                                                              | What it means and the fix                                                                                                      |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Party A/c name cannot be empty / Account cannot be empty                                             | Pick the party, or the cash or bank account, at the top.                                                                       |
| Enter at least one ledger in Particulars                                                             | The voucher has no lines. Add at least one ledger and amount.                                                                  |
| Amount cannot be zero / Amount cannot be negative                                                    | Type a positive amount. To reverse an entry use the other side (Cr instead of Dr) or another voucher type.                     |
| A voucher needs at least one Debit and one Credit ledger                                             | In a journal, one line must be By (Dr) and one To (Cr).                                                                        |
| Debit (5,000.00) and Credit (4,500.00) totals do not match — difference 500.00                       | Add a line for the difference or correct an amount. The difference also shows under the lines.                                 |
| Voucher total cannot be zero                                                                         | Every line is zero. Type the amounts.                                                                                          |
| Quantity and amount of an item cannot both be zero / Quantity cannot be negative                     | Fill the quantity of the item line, or remove it with `Ctrl+D`.                                                                |
| The Account ledger cannot be used again in Particulars / The party ledger cannot be used again below | The same ledger cannot be on both sides. Pick the other ledger.                                                                |
| Voucher number cannot be empty / Voucher No. 64 already exists.                                      | Manual numbering: type a number that is not used yet.                                                                          |
| A ledger used in this voucher no longer exists                                                       | A ledger was deleted (perhaps on another computer). Pick another one on that line.                                             |
| Select a pending bill                                                                                | In **Bill-wise Details** with **Agst Ref**, choose a bill from **Pending Bills**, or change the type to New Ref or On Account. |

## Warnings you can accept

| Warning box says                                                           | What to do                                                                                                                                                       |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Negative stock: Hoodie Sweatshirt (-5 Pcs)                                 | You are selling or using more than the books show in that godown. Usually a purchase or production entry is missing: `N`, enter it first. `Y` saves anyway.      |
| Cash will go negative: 2,000.00 Cr                                         | You cannot spend cash you do not have. Check the date and the amount, or record the cash that came in first. The check is F12 **Warn on negative Cash balance**. |
| GSTR-1 for Nov-2026 is filed (ARN …): this voucher changes a filed return. | The month's return is already filed. Prefer a credit or debit note in the current month; `Y` only if you will amend the return.                                  |

`N` (or `Enter`, since No is highlighted) takes you back to the voucher with nothing saved.

## Credit Limit Exceeded

For a customer with a credit limit, saving a sale that takes them over it shows **Credit Limit Exceeded**: the
party, the limit, the new balance and **Exceeded by**. By default it says "The voucher cannot be saved beyond the
credit limit. Raise the limit in the ledger, or allow it in F12: Configure." and `Enter` or `Esc` takes you back.
With F12 **Allow saving vouchers beyond credit limit** set to Yes it asks **Accept anyway?** instead. See
[Credit limits](/tally/doc/reports/credit-limits).

## The date is refused

- **"Date cannot be before the books beginning date (1-Apr-26)."**: the books start later. Use `F2` with a later
  date.
- **"Back-dated vouchers are allowed only up to … day(s) before today"**: your user role limits back-dated entries.
  See [Date and voucher number](/tally/doc/vouchers/date-and-numbering).
- There is no other period lock. A filed GST return gives the warning above instead.

## A key does nothing or says "not available"

| Message                                                                   | Fix                                                                                                                                 |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Tax analysis is available for GST invoices.                               | `Alt+A` works in Sales, Purchase and notes in invoice mode with GST on (F11).                                                       |
| More Details are available for invoices.                                  | `Ctrl+I` needs invoice mode. Press `Ctrl+H` and choose Item or Accounting Invoice.                                                  |
| Sales Order vouchers are not active. Activate the voucher type to use it. | Alter the voucher type and set it active, or press `F10`, `Ctrl+I` to show inactive types and `Enter` on it: it offers to activate. |
| The voucher type cannot be changed while altering.                        | An existing voucher keeps its type. Cancel it and enter a new one.                                                                  |

## Next steps

- [Voucher screen basics](/tally/doc/vouchers/voucher-basics) — Fields, keys and saving.
- [Keys on the item and ledger lines](/tally/doc/vouchers/line-keys) — `Alt+C`, `Ctrl+D`, `Ctrl+Enter` and more.
- [Negative stock report](/tally/doc/reports/negative-stock) — Find every item that went below zero.
