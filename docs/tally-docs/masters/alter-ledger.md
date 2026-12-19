---
title: Alter, display or delete a ledger
description: Open an existing ledger to change it, view it read-only, step through ledgers with PageUp/PageDown, or delete one that is not in use.
order: 30
keywords: [alter ledger, edit ledger, change ledger, delete ledger, display ledger, list of ledgers, PageUp, Alt+D, edit log]
goto: [Alter Ledger, Display Ledger, 'Chart of Accounts: Ledgers']
screens: [ledger.alter, ledger.display, ledger.list, master.pick]
keys: [Alt+D, PageUp, PageDown, F10, Alt+Q, Ctrl+A, Esc, Enter, Alt+C]
---

Altering a ledger changes its details for every future report: a new address, a GSTIN, a credit period or
the group it sits under. Display opens the same form read-only, for checking without the risk of a change.

> **Why:** Address and GSTIN print on invoices from the ledger, so fix them here once instead of on every bill.

## Alter a ledger

1. Press `Alt+G`, type **Alter Ledger**, press `Enter` (or Gateway `A`, then `L`). The screen "Ledger
   Alteration" shows **Name of Ledger** with the List of Ledger Accounts on the right.
2. Type part of the name, for example `Mumbai Fashion`, and press `Enter` on **Mumbai Fashion House**.
   (`Create` at the top of the list, or `Alt+C`, opens Ledger Creation instead.)
3. The form opens filled in. Move with `Enter`, change what you need. The bottom shows the **Closing balance
   (as on today)** and, for bill-wise ledgers, "2 opening bill(s)".
4. Press `Ctrl+A`. The message "Ledger "Mumbai Fashion House" altered." appears and you return to the list.

![Ledger Alteration of Mumbai Fashion House with bill-wise details on and two opening bills](/tally-doc/shots/masters-ledger-alter-billwise.webp)

## Keys on the alteration form

| Key                   | What it does                                                                          |
| --------------------- | ------------------------------------------------------------------------------------- |
| `PageUp` / `PageDown` | Previous / next ledger in name order. If you changed something it asks "Quit?" first. |
| `Alt+D`               | Delete this ledger. Asks "Delete?" with **No** highlighted; press `Y` to confirm.     |
| `F10`                 | Other Masters: back to the List of Masters to open a group, voucher type, stock item… |
| `Alt+Q`               | Edit Log of this ledger: who changed what and when (when Edit Log is on in F11).      |
| `Alt+L`               | Validate the GSTIN and fill State and PAN.                                            |
| `Esc`                 | Leave. "Quit?" appears if there are unsaved changes; `Y` discards them.               |

## Display a ledger

**Display Ledger** (`Alt+G`) opens the same form read-only: no Accept button, and `PageUp` / `PageDown`
step through ledgers. To change something, leave with `Esc` and use Alter Ledger.

> **Good to know:** Accounting masters have no `Ctrl+Enter` switch from display to alteration; inventory
> masters (stock items, units, godowns) do.

## The list of all ledgers

**Chart of Accounts: Ledgers** (`Alt+G`, or Gateway `H` then `L`) shows every ledger under its group with
two columns: **Opening Balance (1-Apr-26)** and **Closing Balance (today)**. Group lines show the count
("7 ledgers"). Type to find, `Enter` opens the highlighted ledger for alteration, `Alt+C` creates a new one.

![List of Ledgers grouped by group with opening and closing balances](/tally-doc/shots/masters-ledger-list.webp)

## Delete a ledger

1. Open it with Alter Ledger and press `Alt+D`.
2. "Delete?" appears with No highlighted. Press `Y`.
3. "Ledger "…" deleted." appears. Only ledgers with no vouchers can go.

## Not available yet

- **Multi-ledger creation / alteration** (one grid for many ledgers) is not built. Create ledgers one at a
  time; after `Ctrl+A` the creation form clears so you can type the next name straight away.

## If something goes wrong

- **"Cannot delete! Ledger "…" is used in 12 voucher(s)."** Delete or re-point those vouchers first, or
  simply keep the ledger.
- **"Cannot delete! Ledger "…" is the default ledger of voucher type "…"."** Change that voucher type's
  Default accounting ledger first.
- **"Cannot delete! "Cash" is a predefined ledger."** Cash and Profit & Loss A/c stay.
- **"This ledger no longer exists."** It was deleted on another device; press `Esc`.

## Next steps

- [Create a ledger](/tally/doc/masters/create-ledger) — Add a new account instead of changing one.
- [Ledger fields explained](/tally/doc/masters/ledger-fields) — What each field on the form means.
- [Lists of masters and Chart of Accounts](/tally/doc/masters/chart-of-accounts) — Find and open any master from a list.
- [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) — Every entry of this ledger, with drill-down.
