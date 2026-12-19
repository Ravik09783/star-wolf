---
title: Accounts masters
description: Set up the names you use in every entry — groups, ledgers, voucher types, cost centres, budgets, currencies — once, then pick them from lists.
order: 0
keywords: [masters, ledger, group, account, khata, party, voucher type, cost centre, budget, currency, setup]
screens: [masters.create, masters.alter]
keys: [Ctrl+A, Esc, F10, PageUp, PageDown, Alt+D, Alt+C, Alt+Q, F2, F3]
---

A **master** is a name you set up once and then pick from a list in every entry: a customer, a supplier, a
bank, an expense head like Rent, or a voucher series like "Export Sales". Vouchers (the daily entries) only
work with masters that already exist, so this is where a new company starts.

> **Good to know:** Good masters make every report right by themselves. Put "Rahul Garments" under Sundry
> Debtors once, and every bill, receipt and outstanding report for that customer falls into place.

## Which page do I need?

| I want to…                                                     | Open                                                                           |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Understand the ready-made headings and pick the right one      | [Groups and the 28 default groups](/tally/doc/masters/groups)                  |
| Add a customer, supplier, bank, tax or expense account         | [Create a ledger](/tally/doc/masters/create-ledger)                            |
| Know what every ledger field means and when it appears         | [Ledger fields explained](/tally/doc/masters/ledger-fields)                    |
| Change, view or delete a ledger                                | [Alter, display or delete a ledger](/tally/doc/masters/alter-ledger)           |
| Track each invoice of a party (New Ref, Agst Ref…)             | [Bill-wise basics](/tally/doc/masters/bill-wise)                               |
| See all masters in one list, create from a list with `Alt+C`   | [Lists of masters and Chart of Accounts](/tally/doc/masters/chart-of-accounts) |
| Make a voucher series with its own numbering, prefix or suffix | [Voucher types and numbering](/tally/doc/masters/voucher-types)                |
| Split expenses by branch, department or project                | [Cost categories and cost centres](/tally/doc/masters/cost-centres)            |
| Plan amounts and compare with actuals                          | [Budgets and scenarios](/tally/doc/masters/budgets-scenarios)                  |
| Charge or earn interest on late balances                       | [Interest parameters](/tally/doc/masters/interest)                             |
| Bill or pay in dollars, euros…                                 | [Currencies and rates of exchange](/tally/doc/masters/currencies)              |
| Bring masters from TallyPrime or Excel                         | [Bring masters from Tally or Excel](/tally/doc/masters/import-masters)         |

Stock items, units and godowns are inventory masters: see [Stock & inventory](/tally/doc/inventory).

## Three ways to reach a master

1. **Gateway letters.** From the Gateway press `C` (Create), `A` (Alter) or `H` (Chart of Accounts). The
   **List of Masters** opens; press the highlighted letter (`L` Ledger, `G` Group, `V` Voucher Type…) or type
   part of the name and press `Enter`.
2. **Go To.** Press `Alt+G`, type the label ("Create Ledger", "Alter Group", "Chart of Accounts: Ledgers")
   and press `Enter`. Every page in this section lists its Go To labels at the top.
3. **From inside a form.** In any field that shows a list ("Under", "Party A/c name", "Units"), press
   `Alt+C` to create the missing master right there. The form opens as "… Creation (Secondary)" over the
   screen; `Ctrl+A` saves it and puts it into the field.

![List of Masters after pressing C on the Gateway](/tally-doc/shots/masters-list-of-masters.webp)

## Switches that unlock extra masters (F11)

Some masters and fields stay hidden until the company feature is on. Press `F11` on the Gateway, move to the
switch, press `Y` for Yes, then `Ctrl+A`.

| F11 switch                    | What it unlocks                                                      |
| ----------------------------- | -------------------------------------------------------------------- |
| Enable Bill-wise entry        | "Maintain balances bill-by-bill" and credit period on party ledgers  |
| Enable Cost Centres           | Cost Category, Cost Centre masters and "Cost centres are applicable" |
| Enable Interest Calculation   | "Activate interest calculation" and the Interest Parameters screen   |
| Enable Budgets and Scenarios  | Budget and Scenario masters                                          |
| Enable multiple Currencies    | Currency use, "Currency of ledger", Rates of Exchange                |
| Enable Goods and Services Tax | GST fields on ledgers (registration type, GSTIN, HSN, GST rate)      |

> **Good to know:** Switching a feature off only hides its fields and reports; what you already entered is kept.

## Keys that work on every master form

| Key                   | What it does                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------- |
| `Enter`               | Next field. In a list field it opens the list; `Enter` again picks the highlighted name. |
| `Ctrl+A`              | Accept (save). A creation form then clears for the next master.                          |
| `Esc`                 | Quit. If you changed something it asks "Quit?" first.                                    |
| `F10`                 | Other Masters: closes this form and shows the List of Masters.                           |
| `PageUp` / `PageDown` | Previous / next master of the same kind (alter and display).                             |
| `Alt+D`               | Delete this master (alteration only). It asks "Delete?" with No highlighted.             |
| `Alt+C`               | Create the master a list field needs, without leaving the form.                          |
| `Alt+Q`               | Edit Log: earlier versions of this master (when Edit Log is on).                         |
| `F2` / `F3`           | Change the date / change the company.                                                    |

## Next steps

- [Groups and the 28 default groups](/tally/doc/masters/groups) — Learn what each ready-made heading means before you create a ledger.
- [Create a ledger](/tally/doc/masters/create-ledger) — Add your first customer with GST details and an opening balance.
- [Stock & inventory](/tally/doc/inventory) — Stock items, units and godowns live in their own section.
- [Learn: the Tally course](/tally/doc/learn) — A guided path from a blank company to the first reports.
