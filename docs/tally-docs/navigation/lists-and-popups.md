---
title: Lists and the list popup
description: The list that opens on the right of a form field: type to filter, Enter to pick, Alt+C to create a new master from the list, Esc to clear.
order: 30
keywords: [list, popup, select, choose, filter, type, alt+c, create from list, end of list, picker]
screens: [ledger.create, voucher.entry]
keys: [Up, Down, PageUp, PageDown, Ctrl+Home, Ctrl+End, Enter, Backspace, Esc, Alt+C]
---

When the cursor is in a field that takes a master (a ledger, group, stock item, unit, voucher type, company, user
role…), a **list popup** opens on the right with the choices. You never have to remember exact names: type a few
letters and pick.

> **Why:** Every voucher names ledgers and items. Picking them from a filtered list is faster and safer than typing
> them, and `Alt+C` lets you create a missing one without leaving the voucher.

## Steps

1. Move into the field (for example **Under** in Ledger Creation). The list opens on the right, titled by what it
   holds: **List of Groups**, **List of Ledger Accounts**, **List of Companies**, **List of User Roles**.
2. Type part of the name: `sun`. The list shows only matching names. Names that **start** with your text come
   first, then names with a **word** starting with it, then names that merely **contain** it. The highlight jumps
   to the first match.
3. `Up` / `Down` move one line. `PageUp` / `PageDown` move 15 lines. `Ctrl+Home` / `Ctrl+End` jump to the first or
   last entry.
4. Press `Enter`. The highlighted name goes into the field and the cursor moves to the next field.

![Ledger Creation with the Under field active and the List of Groups filtered to sun](/tally-doc/shots/navigation-list-popup.webp)

## Create from the list (Alt+C)

1. Type the new name in the field, for example `Sharma Fashions` in **Party A/c name**. The list says
   "No matching entries" and offers **Create** at its top.
2. Press `Alt+C` (or `Enter` on **Create**). The creation form for that kind of master opens with the typed name
   filled in.
3. Fill the rest and press `Ctrl+A`. You are back in the field, which now holds the new master.

## Other things to know

| Key or mark                       | Meaning                                                                                                                                 |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `♦ End of List`                   | The first entry in some lists. Choosing it means "none / finished" and ends a repeating table (users, member companies, invoice items). |
| `Backspace`                       | Deletes the last typed letter. In a form field that is already empty it moves back to the previous field.                               |
| `Esc` (first press)               | Clears what you typed and keeps the field's old value.                                                                                  |
| `Esc` (second press)              | Closes the list and leaves the screen (a form with changes asks **Quit?**).                                                             |
| An empty optional field + `Enter` | Takes "None".                                                                                                                           |
| Highlighted letter                | In menus (not in a filtered list) opens the line directly.                                                                              |

> **Good to know:** In Go To (`Alt+G`) the same list rules apply, plus `Alt+Enter` to open or close a group heading
> and `Tab` / `Shift+Tab` as Down / Up.

## If something goes wrong

- **"No matching entries" but the master exists.** You typed a spelling the name does not contain. Clear with
  `Esc` (once) and type fewer letters.
- **The list shows the wrong kind of master.** Each field shows only what it can take: a Party field shows
  debtors, creditors, cash and bank; an **Under** field shows groups.
- **`Alt+C` opened the calculator instead.** In an amount or quantity field `Alt+C` is the calculator. Create
  masters from name fields only.

## Next steps

- [Go To and Switch To](/tally/doc/navigation/go-to) — The biggest list of all: every screen.
- [Create a ledger](/tally/doc/masters/create-ledger) — The form `Alt+C` opens for a party.
- [Keys that work everywhere](/tally/doc/navigation/keys-everywhere) — The full table, including list keys.
