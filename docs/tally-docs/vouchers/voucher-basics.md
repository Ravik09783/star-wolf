---
title: Voucher screen basics
description: The parts of the voucher screen, how to move between fields, how to switch the voucher type, and how saving works.
order: 10
keywords: [voucher screen, accept, save, Ctrl+A, Esc, quit, end of list, F10, switch type, button bar, narration, current balance]
screens: [voucher.entry]
keys: [Enter, Tab, Down, Up, Shift+Tab, Backspace, Esc, Ctrl+A, Ctrl+Q, y, n, Space, F3, F4, F5, F6, F7, F8, F9, F10, Alt+F5, Alt+F6, Alt+F7, Alt+F8, Alt+F9, Ctrl+F4, Ctrl+F5, Ctrl+F6, Ctrl+F7, Ctrl+F8, Ctrl+F9, Ctrl+F10]
---

Every voucher screen has the same shape. Learn it once and every entry type feels familiar.

> **Good to know:** Tally is driven by the keyboard. `Enter` moves on, `Esc` goes back and `Ctrl+A` saves. You can
> make a complete entry without touching the mouse.

## The parts of the screen

![Sales voucher screen with the party, sales ledger, one item line and the GST lines](/tally-doc/shots/vouchers-sales-invoice.webp)

| Field                                  | What to enter                                                                                                       | Example                          |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Title (Sales, Payment …)               | Nothing: it shows the voucher type. The colour tint changes with the type.                                          | Sales                            |
| **No.**                                | Filled for you when the voucher type numbers automatically; type it when numbering is manual.                       | 64                               |
| Date and day                           | The voucher date; `F2` changes it. The weekday shows beside it.                                                     | 18-Dec-26 Friday                 |
| **Party A/c name** / **Account**       | The customer or supplier (invoices), or the cash or bank account (Payment, Receipt, Contra). Current balance shows. | Pune Retail Mart · HDFC Bank A/c |
| **Sales ledger** / **Purchase ledger** | The income or expense ledger the items post to (invoices only). Pre-filled from the voucher type.                   | Sales A/c                        |
| Item lines                             | Name of Item, Godown, Quantity, Rate, per, Amount (invoices with inventory on).                                     | Hoodie Sweatshirt · 10 Pcs · 690 |
| Ledger lines                           | **Particulars** and **Amount** (or **Debit** / **Credit**). GST lines are added here after the items.               | Output CGST 172.50               |
| **Narration**                          | A free note.                                                                                                        | Being 10 hoodies sold on credit  |
| Right-hand button bar                  | Nothing: it lists every key that works here. Greyed buttons do not apply right now.                                 | Ctrl+A Accept                    |

## Moving between fields

| Key                   | What it does                                                                                                                                                |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter` or `Tab`      | Checks the field and moves to the next one. On the last field it asks **Accept ?**; `Y` or `Enter` saves.                                                   |
| `Down`                | Next field. In a field with a pop-up list it moves the highlight in the list instead.                                                                       |
| `Up` or `Shift+Tab`   | Previous field, without checking the current one. In a list field `Up` moves the highlight.                                                                 |
| `Backspace`           | Deletes typed text. On an already empty field it goes back to the previous field.                                                                           |
| `Esc`                 | First press: puts back what the field held before you typed. Next press: leaves the voucher. With changes it asks **Quit ?** (Yes throws the changes away). |
| `Ctrl+A`              | Saves at once from any field. A wrong field gets the cursor and a message.                                                                                  |
| `Ctrl+Q`              | Same as `Esc`: quit.                                                                                                                                        |
| `Y`, `N`, `Space`     | In a Yes / No field, `Y` sets Yes, `N` sets No, `Space` switches.                                                                                           |
| `Enter` in an address | Adds a new line in an address field (up to 6). `Enter` on an empty last line removes it and moves on.                                                       |
| `F3`                  | Switch to another open company.                                                                                                                             |

> **Warning:** `Esc` on an empty, unchanged voucher closes it straight away without asking.

## Picking from a list

Fields such as Party, Ledger, Name of Item and Godown open a list on the right (for example **List of Ledger
Accounts**). Type a few letters to filter it, use `Up` / `Down` to move, and `Enter` to take the highlighted entry.
The list shows the current balance or the stock in hand beside each name. If the name you want is not there,
press `Alt+C` to create it without leaving the voucher (see [Common mistakes](/tally/doc/vouchers/troubleshooting)).

## Switching the voucher type

While entering a **new** voucher, one key changes it to another type. If you already typed something it asks
**Quit this voucher?** first. An existing voucher cannot change its type ("The voucher type cannot be changed
while altering").

| Key      | Type                       | Key        | Type                                    |
| -------- | -------------------------- | ---------- | --------------------------------------- |
| `F4`     | Contra                     | `Alt+F8`   | Delivery Note                           |
| `F5`     | Payment                    | `Alt+F9`   | Receipt Note                            |
| `F6`     | Receipt                    | `Ctrl+F4`  | Payroll (needs Maintain Payroll in F11) |
| `F7`     | Journal                    | `Ctrl+F5`  | Rejections Out                          |
| `F8`     | Sales                      | `Ctrl+F6`  | Rejections In                           |
| `F9`     | Purchase                   | `Ctrl+F7`  | Physical Stock                          |
| `Alt+F5` | Debit Note                 | `Ctrl+F8`  | Sales Order                             |
| `Alt+F6` | Credit Note                | `Ctrl+F9`  | Purchase Order                          |
| `Alt+F7` | Stock Journal              | `Ctrl+F10` | Memorandum (from the F10 list)          |
| `F10`    | List of every voucher type |            |                                         |

If several active voucher types share a key (say two Sales series), a list asks which one. If the type is switched
off you see "… vouchers are not active. Activate the voucher type to use it." See
[Other vouchers (F10)](/tally/doc/vouchers/other-vouchers).

## Ending a list of lines

Item lines and ledger lines never run out: a blank line always waits below. To finish, press `Enter` on the blank
line or pick **♦ End of List** from the pop-up. After the items the GST lines are added and the cursor moves to the
ledger lines; after the ledger lines the bill-wise box opens (if the party keeps bills) and then the cursor goes to
Narration.

## Saving

1. Press `Enter` on the Narration. The box **Accept ?** appears with **Yes** highlighted.
2. Press `Y` or `Enter`. Or press `Ctrl+A` anywhere to skip the question.
3. The message "Sales No. 64 saved." shows at the bottom and a fresh voucher of the same type opens with the next
   number. Press `Esc` to go back to the Gateway.

Before saving, the app may warn you (negative stock, cash going negative, a GST return already filed for that
period). The box says **Accept anyway ?**; `N` returns you to the voucher.

## Next steps

- [Keys on the item and ledger lines](/tally/doc/vouchers/line-keys) — Remove a line, repeat a narration, alter a master from a field.
- [Date and voucher number](/tally/doc/vouchers/date-and-numbering) — F2 inside a voucher and how numbers are given.
- [Sales invoice (F8)](/tally/doc/vouchers/sales-invoice) — Your first full entry, step by step.
- [All keyboard shortcuts](/tally/doc/reference/shortcuts) — Every key in one list.
