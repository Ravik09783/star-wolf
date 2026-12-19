---
title: Other vouchers (F10)
description: The list of every voucher type: open one, show inactive types and activate them, create a new type, and find payroll and job work vouchers.
order: 150
keywords: [F10, other vouchers, voucher types list, change voucher type, inactive, activate, create voucher type, payroll voucher, Ctrl+F4, job work, material out]
goto: [Other Vouchers]
screens: [voucher.other]
keys: [F10, Ctrl+I, Alt+C, Ctrl+F10, Ctrl+F4, Enter, Esc]
---

The `F10` list shows every voucher type in the company, grouped as Accounting, Inventory, Order, Payroll and Other
vouchers, with the key that opens each. Use it for types without a key of their own (Memorandum, Reversing Journal,
Material In/Out) and for your own voucher types (for example "Export Sales").

> **Good to know:** `F10` replaces the voucher screen with this list; `Esc` from the list returns to the Gateway,
> not to the voucher you left.

## Steps

1. In any new voucher press `F10`, or `Alt+G`, "Other Vouchers", `Enter`. The screen **Change Voucher Type** shows
   the **List of Voucher Types**.
2. Type part of a name to filter (for example "memo"). `Up` / `Down` move the highlight; `Backspace` edits the
   filter; `Esc` clears it.
3. `Enter` opens the highlighted type as a new voucher. The type keys (`F8`, `Alt+F7`, `Ctrl+F10` …) also work here.

![Change Voucher Type screen listing every voucher type with its key](/tally-doc/shots/vouchers-other-vouchers.webp)

## Keys in the list

| Key        | What it does                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------- |
| `Enter`    | Open the highlighted voucher type. An inactive type asks "Activate voucher type …?" first.         |
| `Ctrl+I`   | **Show Inactive** / **Show Active Only**: switched-off types appear with "(inactive)" beside them. |
| `Alt+C`    | **Create** a new voucher type (opens Voucher Type Creation).                                       |
| `Ctrl+F10` | Open a Memorandum voucher.                                                                         |
| `F2`       | Change the date for the voucher you are about to open.                                             |
| `Esc`      | Clear the filter; press again to leave.                                                            |

## Types you will find here

| Group               | Types                                                                                          | Needs (F11)                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Accounting Vouchers | Contra, Payment, Receipt, Journal, Sales, Purchase, Credit Note, Debit Note                    |                                                                       |
| Inventory Vouchers  | Delivery Note, Receipt Note, Rejections In/Out, Stock Journal, Physical Stock, Material In/Out | Inventory; tracking numbers; Job Order Processing for Material In/Out |
| Order Vouchers      | Sales Order, Purchase Order, Job Work In/Out Order                                             | Order processing; Job Order Processing                                |
| Payroll Vouchers    | Payroll (`Ctrl+F4`), Attendance                                                                | Maintain Payroll                                                      |
| Other Vouchers      | Memorandum (`Ctrl+F10`), Reversing Journal                                                     |                                                                       |

Payroll and attendance entry is explained in [Payroll vouchers](/tally/doc/payroll/payroll-voucher); job work
material movement in [Job work](/tally/doc/inventory/job-work).

## Your own voucher types

Press `Alt+C` here (or Gateway → Create → Voucher Type) to make, say, "Export Sales" based on Sales with its own
numbering and prefix. It then appears under Accounting Vouchers and shares the `F8` key: pressing `F8` asks which
Sales type you want. Numbering, prefixes and "Use for POS invoicing" are set on the type; see
[Voucher types](/tally/doc/masters/voucher-types).

## If something goes wrong

- "No Sales voucher type": every type with that base is switched off. Press `Ctrl+I` and activate one.
- `F10` does nothing while altering: "The voucher type cannot be changed while altering." Save or quit first.
- You pressed `F10` by mistake and lost a half-typed voucher: `F10` asks "Quit this voucher?" only when something
  was typed; answer **No** to stay.

## Next steps

- [Memorandum and reversing journal](/tally/doc/vouchers/memorandum-reversing) — The two "Other" types.
- [Voucher types](/tally/doc/masters/voucher-types) — Numbering, prefixes, activating a type.
- [Payroll vouchers](/tally/doc/payroll/payroll-voucher) — Salary and attendance entry.
