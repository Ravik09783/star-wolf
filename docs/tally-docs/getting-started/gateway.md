---
title: The Gateway of Tally
description: The home screen: what the left panel shows, what every menu line does and its letter, and the Masters menus behind C, A and H.
order: 60
keywords: [gateway, home, main menu, menu, create master, alter master, chart of accounts, letters, hotkey]
goto: [Create Master, Alter Master, Chart of Accounts]
screens: [gateway, masters.create, masters.alter, masters.chart]
keys: [C, A, H, V, K, N, B, P, S, R, D, O, Q, Up, Down, Enter, Esc, F2, F3]
---

The **Gateway of Tally** is the home screen. Every other screen is reached from here and `Esc` on any screen
eventually brings you back. It has a left information panel and the menu box on the right.

![Gateway of Tally with the sample company open](/tally-doc/shots/getting-started-gateway.webp)

## The left panel

| Line                                          | Meaning                                                                                                                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Current Period** `1-Apr-26 to 31-Mar-27`    | The financial year reports use. `Alt+F2` changes it.                                                                                                            |
| **Current Date** `Friday, 18-Dec-2026`        | The date new vouchers take. `F2` changes it.                                                                                                                    |
| **Name of Company / Date of Last Entry**      | Every loaded company, the current one first, with the date of its last voucher ("No Vouchers Entered" for a new company). Click another one to make it current. |
| `(c)` and "* (c) Connected for online access" | Shown in cloud mode only: this company is synchronised.                                                                                                         |
| **Current User : admin**                      | Shown when Security Control is on: who is logged in.                                                                                                            |
| The hint line                                 | One plain sentence about the highlighted menu item, for example "Vouchers — Record sales, purchases, payments and receipts (F8, F9, F5, F6)."                   |

## The menu with a company open

Press the highlighted letter, or move with `Up` / `Down` and press `Enter`. A click works too.

| Letter | Line                 | Opens                                                                                                                                                                                                                                                                                         |
| ------ | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `C`    | Create (Masters)     | **List of Masters**: Group, Ledger, Currency, Voucher Type; Stock Group, Stock Category, Stock Item, Unit, Godown; GST Details. Each has its own letter.                                                                                                                                      |
| `A`    | Alter (Masters)      | The same list, to change or delete a master you made.                                                                                                                                                                                                                                         |
| `H`    | Chart of Accounts    | Every master as lists: Groups, Ledgers, Currencies, Voucher Types, Stock Groups, Stock Categories, Stock Items, Units, Godowns. `Enter` on a kind shows its list (for example 28 groups with **Under** and **Nature**); `Enter` on a line alters it, `Alt+C` creates a new one, typing finds. |
| `V`    | Vouchers             | Voucher entry with the type you used last (Sales the first time). `F4`–`F10` switch the type.                                                                                                                                                                                                 |
| `K`    | Day Book             | Every voucher of a day or period.                                                                                                                                                                                                                                                             |
| `N`    | Banking              | Bank reconciliation, cheque register, cheque printing, post-dated cheques, deposit slip.                                                                                                                                                                                                      |
| `B`    | Balance Sheet        | What the business owns and owes on a date.                                                                                                                                                                                                                                                    |
| `P`    | Profit & Loss A/c    | Income minus expenses for the period.                                                                                                                                                                                                                                                         |
| `S`    | Stock Summary        | Quantity and value of every item.                                                                                                                                                                                                                                                             |
| `R`    | Ratio Analysis       | Working capital, current ratio, margins.                                                                                                                                                                                                                                                      |
| `D`    | Display More Reports | Trial Balance, Cash Flow, Funds Flow, Account Books, Statements of Accounts, Inventory Books, Statements of Inventory, GST Reports, Exception Reports, Analysis & Verification. The Edit Log lives here when it is on.                                                                        |
| `O`    | Dashboard            | Tiles with the main figures; `Enter` on a tile opens its report.                                                                                                                                                                                                                              |
| `Q`    | Quit                 | Leaves the accounts app after asking **Quit?**. In cloud mode it saves first. `Esc` on the Gateway does the same.                                                                                                                                                                             |

> **Good to know:** `D` is **Display More Reports**, not the Day Book. The Day Book is `K`.

The List of Masters also offers **Change Company** and **Show Inactive** at its top. More masters appear as you turn
features on in `F11`: cost centres and budgets, payroll masters, TDS and TCS natures.

## The menu with no company open

| Letter | Line                | Does                                                              |
| ------ | ------------------- | ----------------------------------------------------------------- |
| `C`    | Create Company      | Opens Company Creation.                                           |
| `S`    | Select Company      | Lists every company kept in this browser (or your cloud account). |
| `R`    | Restore Backup      | Loads a backup file.                                              |
| `L`    | Load Sample Company | A year of practice books.                                         |
| `2`    | Load 2-Year Sample  | Two years of practice books.                                      |
| `Q`    | Quit                | Leaves the app.                                                   |

A **Group Company** (one that adds up other companies) has its own smaller Gateway: Member Companies, Balance
Sheet, Profit & Loss A/c, Trial Balance, Group Summary, Quit. See [Group company](/tally/doc/company/group-company).

## Buttons and keys on the Gateway

The button bar offers `F2: Date` and `F3: Company`. `Alt+F2` changes the period, `Alt+F3` loads another company,
`Ctrl+F3` shuts one. `Ctrl+F1` opens Keyboard Shortcuts with "What is this screen?" for the Gateway. Every key that
works here works on every other screen too: see [Keys that work everywhere](/tally/doc/navigation/keys-everywhere).

## If something goes wrong

- **The menu shows only Create Company, Select Company…** No company is loaded. Press `S` (or `F3`) and pick one.
- **A letter does nothing.** A box or list is open on top; press `Esc` first.
- **You pressed `Esc` and a "Quit ?" box appeared.** Press `N` (or `Esc` again) to stay.

## Next steps

- [Menus and the highlighted letter](/tally/doc/navigation/menus-and-letters) — How every menu in the app works.
- [Go To: find any screen](/tally/doc/navigation/go-to) — `Alt+G` and type a name.
- [Accounts masters](/tally/doc/masters) — Ledgers, groups and the other masters behind `C` and `A`.
- [Reports](/tally/doc/reports) — What is behind `B`, `P`, `S`, `R` and `D`.
