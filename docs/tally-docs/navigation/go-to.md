---
title: Go To and Switch To
description: Alt+G opens a search box with every report and screen; type part of a name and press Enter. Ctrl+G does the same but replaces the current screen.
order: 40
keywords: [go to, goto, alt+g, switch to, ctrl+g, search, find screen, open report, jump]
screens: [gateway]
keys: [Alt+G, Ctrl+G, Enter, Alt+Enter, Tab, Shift+Tab, Up, Down, Esc]
---

**Go To** is the one key to learn if you learn none other: `Alt+G`, type part of a screen's name, `Enter`. It
works on every screen, with or without a company, and lists more than 200 reports and screens.

> **Why:** You do not need to know that the Voucher Edit Log sits under Display More Reports → Exception Reports.
> Type `edit log` and you are there.

## Steps

1. Press `Alt+G` (or click **G: Go To** in the top bar). The **Go To** box opens with **List of Reports**.
2. At the top are three shortcuts, **Create Voucher**, **Create Master**, **Alter Master**, then **Expand All**,
   then **Common Reports** (Balance Sheet, Profit & Loss A/c, Cash/Bank Book(s), Day Book, Ledger Vouchers, Stock
   Summary, Trial Balance, Bills Receivable, Bills Payable, Statistics, Godown Summary, Sales Order Outstandings,
   Chart of Accounts), then the groups: Masters, Company, Accounting Masters, Inventory Masters, Transactions,
   Financial Statements, Accounting Reports, Account Books, Exception Reports, Inventory Books, Statements of
   Accounts, Inventory Reports, Statutory Reports, Utilities, Data, Help, and more.
3. Type part of a name: `comp`. The list shows every match with its group under it: Create Company, Alter Company,
   Select Company, Change Company, Shut Company, Group Company Creation, Split Company Data, TDS Computation…
   The number at the bottom is how many entries are shown.
4. `Up` / `Down` (or `Tab` / `Shift+Tab`) move the highlight. On a group heading `Enter` opens the group and moves
   into it; `Alt+Enter` opens or closes it without moving.
5. Press `Enter`. The screen opens **on top of** the current one. `Esc` later brings you back to where you were.

![Go To box filtered to comp, showing the Company screens with their groups](/tally-doc/shots/navigation-goto.webp)

## Switch To (Ctrl+G)

`Ctrl+G` opens the same box titled **Switch To**. The difference: the new screen **replaces** the current one
instead of stacking on it. If the current screen holds unsaved input it asks **Quit?** first. Use it when you are
done with a report and want the next one without a trail of `Esc` presses.

![Switch To box, the same list as Go To](/tally-doc/shots/navigation-switch-to.webp)

## Tips for finding things

| Type…             | To get…                                                         |
| ----------------- | --------------------------------------------------------------- |
| `day`             | Day Book                                                        |
| `gstr`            | GSTR-1, GSTR-3B, GSTR-9, GSTR-4…                                |
| `f12` or `config` | Configuration (F12)                                             |
| `backup`          | Backup, Automatic Backups                                       |
| `sync`            | Data Synchronisation                                            |
| `users`           | Users and Passwords, User Roles                                 |
| `learn`, `help`   | Learn Tally, Keyboard Shortcuts, Feature Guide, Glossary, About |

Each entry also matches hidden keywords (for example `brs` finds Bank Reconciliation, `pdc` finds Post-Dated
Summary, `alt+f3` finds Select Company).

> **Good to know:** Screens that need a company are listed even when none is open. Opening one then shows a
> message asking you to select a company first.

## If something goes wrong

- **Nothing matches.** Try a shorter word, or a synonym (`party` for ledgers, `bill` for invoices).
- **The screen opened but shows nothing.** It needs a feature that is off. Press `F11` and turn it on (for example
  **Enable Edit Log** for the Edit Log reports, **Maintain Payroll** for payroll).
- **You lost your place.** `Esc` closes the screens one by one until you are back; or `Ctrl+G` to go straight to
  the next one.

## Next steps

- [The top menu](/tally/doc/navigation/top-menu) — The other way to reach company, data and help screens.
- [Lists and the list popup](/tally/doc/navigation/lists-and-popups) — The same typing rules in every list.
- [Reference](/tally/doc/reference) — Every Go To label and screen.
