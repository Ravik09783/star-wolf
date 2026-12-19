---
title: Lists of masters and Chart of Accounts
description: The List of Masters behind Create, Alter and Chart of Accounts, the lists of every master kind, and the keys that create or alter straight from a list.
order: 50
keywords: [chart of accounts, list of masters, create master, alter master, list of ledgers, list of groups, voucher types list, Alt+C, Enter alter, type to find, show inactive]
goto: [Create Master, Alter Master, Chart of Accounts, 'Chart of Accounts: Voucher Types', 'Chart of Accounts: Currencies', 'Chart of Accounts: Cost Categories', 'Chart of Accounts: Cost Centres', 'Chart of Accounts: Budgets', 'Chart of Accounts: Scenarios']
screens: [masters.create, masters.alter, masters.chart, voucherType.list, currency.list, costCategory.list, costCentre.list, budget.list, scenario.list]
keys: [Alt+C, Enter, Alt+D, Home, End, PageUp, PageDown, Backspace, Esc]
---

The **List of Masters** is the menu you get from the Gateway with `C` (Create), `A` (Alter) or `H` (Chart of
Accounts). The **Chart of Accounts** lists are the full tables of one kind of master: every group, every
ledger, every voucher type.

> **Why:** This is the quickest way to answer "do I already have a ledger for this?" and to fix a name
> without remembering which screen it lives on.

## The List of Masters

1. From the Gateway press `C`, `A` or `H`. The list opens in sections: **Accounting Masters** (Group,
   Ledger, Currency, Voucher Type, Cost Category, Cost Centre, Budget, Scenario), **Inventory Masters**
   (Stock Group, Stock Category, Stock Item, Unit, Godown) and **Statutory Details** (GST Details). Payroll
   and TDS masters appear when their F11 switches are on; Price Levels and Price List appear under Create
   and Alter when multiple price levels are on.
2. Press the highlighted letter: `G` Group, `L` Ledger, `R` Currency, `V` Voucher Type, `Y` Cost Category,
   `N` Cost Centre, `B` Budget, `E` Scenario, `K` Stock Group, `T` Stock Category, `I` Stock Item, `U` Unit,
   `O` Godown. Or type part of the name and press `Enter`. (Letters work only before you start typing.)
3. **Show Inactive** lists the kinds whose feature is off (for example Cost Centre with cost centres off).
   **Change Company** switches company.

![List of Masters opened with C from the Gateway](/tally-doc/shots/masters-list-of-masters.webp)

With `A` (Alter) the next screen asks **Name of …** and shows the list on the right: type to filter, `Enter`
opens it, `Alt+C` (or the `Create` line at the top) makes a new one instead.

## Chart of Accounts lists

Each kind has a list screen, also reachable with `Alt+G` as "Chart of Accounts: Ledgers",
"Chart of Accounts: Voucher Types" and so on. What the columns show:

| List            | Columns                                            |
| --------------- | -------------------------------------------------- |
| Groups          | Particulars, Under, Nature                         |
| Ledgers         | Grouped by group; Opening Balance, Closing Balance |
| Voucher Types   | Type of Voucher, Abbr., Numbering, Active          |
| Currencies      | Symbol, Formal name, Decimals, Standard rate       |
| Cost Categories | Allocate revenue / non-revenue                     |
| Cost Centres    | Grouped by category; Under                         |
| Budgets         | Under, period                                      |
| Scenarios       | Include Actuals                                    |

The footer counts the masters ("28 masters"). Inventory lists (List of Stock Items…) are described in
[Stock & inventory](/tally/doc/inventory/alter-stock-item).

![List of Voucher Types with Type of Voucher, Abbr., Numbering and Active columns](/tally-doc/shots/masters-voucher-type-list.webp)

## Keys in a list

| Key                                          | What it does                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Letters                                      | Type to find; the list filters as you type. `Backspace` edits, `Esc` clears.                                                   |
| `Up` / `Down`, `PageUp` / `PageDown`         | Move one line / one screen.                                                                                                    |
| `Home` / `End` (or `Ctrl+Home` / `Ctrl+End`) | First / last line.                                                                                                             |
| `Enter`                                      | Open the highlighted master for alteration.                                                                                    |
| `Alt+C`                                      | Create a new master of this kind.                                                                                              |
| `Alt+D`                                      | Delete the highlighted master (inventory, payroll and TDS lists; asks first). Accounting masters: open them and press `Alt+D`. |
| `Ctrl+E` / `Alt+P`                           | Export / print the list, as with any report.                                                                                   |

## The "alter from a list" habit

You rarely need the menus. Anywhere a field shows a list of masters:

- `Alt+C` creates the missing one as "… Creation (Secondary)" without leaving the form.
- In voucher entry `Ctrl+Enter` on a field opens the master named in it for alteration (for example a party
  whose address needs fixing).
- In a report, `Enter` on a ledger line drills down; the last level opens the voucher or master itself.

## Next steps

- [Accounts masters](/tally/doc/masters) — The overview of this section.
- [Alter, display or delete a ledger](/tally/doc/masters/alter-ledger) — What happens after `Enter` on a ledger.
- [Keyboard shortcuts](/tally/doc/reference/shortcuts) — Every key, including the list keys.
