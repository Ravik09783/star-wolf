---
title: Voucher types and numbering
description: Make a voucher series with its own numbering, prefix and suffix (for example Export Sales), switch types on or off, and set POS printing.
order: 60
keywords: [voucher type, numbering, automatic, manual, prefix, suffix, series, abbreviation, activate, optional voucher, POS invoicing, print after save, default ledger, Manufacturing Journal]
goto: [Create Voucher Type, Alter Voucher Type, Display Voucher Type]
screens: [voucherType.create, voucherType.alter, voucherType.display]
keys: [F10, Ctrl+I, Alt+C, Ctrl+A]
---

A **voucher type** is a kind of entry with its own number series: Sales, Payment, Receipt, Journal… You can
add your own, such as "Export Sales" or "Cash Sales", each numbered separately and based on one of the
built-in kinds.

> **Why:** GST rules want each invoice series to be unbroken and unique. A separate type per series keeps the
> numbers clean, and a type can print a different title or default to a different sales ledger.

## The 24 built-in types

Attendance, Contra, Credit Note, Debit Note, Delivery Note, Job Work In Order, Job Work Out Order, Journal,
Material In, Material Out, Memorandum, Payment, Payroll, Physical Stock, Purchase, Purchase Order, Receipt,
Receipt Note, Rejections In, Rejections Out, Reversing Journal, Sales, Sales Order and Stock Journal.

> **Good to know:** Attendance, Payroll and the four job-work types start **inactive**; the F11 switches
> Maintain Payroll and Enable Job Order Processing activate them. There is no built-in Manufacturing Journal:
> create one if you need it (type of voucher "Manufacturing Journal"), or use the Stock Journal with `Alt+V`.

## Create a voucher type

1. Press `Alt+G`, type **Create Voucher Type**, press `Enter` (or Gateway `C`, `V`).
2. **Name**: `Export Sales`, `Enter`. **(alias)**: optional, `Enter`.
3. **Select type of voucher**: the list of built-in kinds opens; pick **Sales**. The new type behaves like a
   sales invoice.
4. **Abbreviation**: a short form for narrow columns, for example `Exp`.
5. **Activate this Voucher Type**: Yes. (No hides it from the `F10` list.)
6. **Method of voucher numbering**: Automatic, Manual or None. Automatic shows **Starting number**, **Width of
   numerical part**, **Prefix**, **Suffix** and a live **Next number will look like** line. Manual shows
   **Prevent duplicates**.
7. Press `Enter` through the switches (table below), then `Ctrl+A`. "Voucher Type "Export Sales" created."

![Voucher Type Creation for Export Sales with the list of voucher kinds open](/tally-doc/shots/masters-voucher-type-create.webp)

**Example:** Prefix `EXP/`, Starting number `1`, Width `3`, Suffix `/26-27` → the first invoice is
`EXP/001/26-27`.

## Every field

| Field                                           | What to enter                                                                                      | Example                |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------- |
| Name                                            | The series name shown in the `F10` list and on the voucher.                                        | Export Sales           |
| Select type of voucher                          | The built-in kind this type copies (Sales, Payment, Stock Journal, Manufacturing Journal…).        | Sales                  |
| Abbreviation                                    | Short name for registers and the Day Book.                                                         | Exp                    |
| Activate this Voucher Type                      | Yes to use it. In the `F10` list `Ctrl+I` shows inactive types and `Enter` offers to activate one. | Yes                    |
| Method of voucher numbering                     | Automatic (the app counts), Manual (you type the number), None (no number).                        | Automatic              |
| Starting number, Width of numerical part        | First number and zero padding (width 3: 001, 002…; 0 for none).                                    | 1, 3                   |
| Prefix, Suffix                                  | Text before and after the number.                                                                  | EXP/, /26-27           |
| Prevent duplicates                              | Manual numbering: refuse a number already used.                                                    | Yes                    |
| Use effective dates for vouchers                | Yes adds a second date on which the entry takes effect (a post-dated cheque).                      | No                     |
| Allow zero-valued transactions                  | Yes lets you save a voucher whose total is zero (free samples).                                    | No                     |
| Make this voucher type as 'Optional' by default | Yes: new vouchers start as Optional (kept aside, not in the books) until you make them regular.    | No                     |
| Allow narration in voucher                      | No removes the Narration line.                                                                     | Yes                    |
| Provide narrations for each ledger in voucher   | Yes gives a narration per line instead of one for the whole voucher.                               | No                     |
| Default accounting ledger                       | Sales / Purchase types: the ledger an item invoice posts to.                                       | Export Sales A/c       |
| Print voucher after saving                      | Yes opens the print preview on `Ctrl+A`.                                                           | Yes                    |
| Use for POS invoicing                           | Sales types: Yes makes entry open the POS counter screen (cash, card, UPI).                        | No                     |
| Message to print 1 / 2, Default title to print  | POS only: footer lines and the title of the receipt.                                               | Thank you, visit again |

Voucher **classes** (preset ledger allocations) are not available yet.

## Alter, display or delete

- **Alter Voucher Type** → pick the name → change → `Ctrl+A`. Built-in names cannot be changed.
- `Alt+D` deletes a type with no vouchers: "Cannot delete! Voucher type "…" has 12 voucher(s)." otherwise.
- **Chart of Accounts: Voucher Types** lists them with Type of Voucher, Abbr., Numbering and Active.

## Using the new type

In voucher entry press `F10` (Other Vouchers), type `Export` and press `Enter`. `Alt+C` in that list creates
a type on the spot. See [Vouchers](/tally/doc/vouchers).

## Next steps

- [Create a sales invoice](/tally/doc/vouchers/sales-invoice) — Bill with the new series.
- [POS invoice](/tally/doc/vouchers/pos-invoice) — Counter billing when "Use for POS invoicing" is on.
- [Lists of masters and Chart of Accounts](/tally/doc/masters/chart-of-accounts) — Every voucher type in one list.
