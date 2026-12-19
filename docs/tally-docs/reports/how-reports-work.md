---
title: How reports work
description: The parts of a report screen and the keys that work on every report - period, drill-down, detailed view, options, filters, hiding lines.
order: 10
keywords: [report screen, drill down, period, F2, Alt+F1, detailed, F12, Ctrl+B, Ctrl+H, filter, remove line, columns, report kaise chalaye]
keys: [Enter, Esc, Ctrl+Q, Up, Down, PageUp, PageDown, Home, End, Ctrl+Home, Ctrl+End, F2, Alt+F2, +, -, Alt+F1, Alt+F5, Shift+Enter, Ctrl+B, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Alt+F12, Ctrl+F12, Ctrl+L, F12, F3, Space, Shift+Up, Shift+Down, Ctrl+Space, Ctrl+Alt+I, Ctrl+R, Ctrl+U, Alt+U, Ctrl+Enter, Ctrl+E, Ctrl+P, Ctrl+M, Ctrl+Alt+W, Alt+E, Alt+P, Alt+M, Ctrl+O]
---

Every report in this app is built the same way, so once you know one you know them all. This page is that
one lesson. The pages after it only say what is special about each report.

> **Why:** Reports are read with the keyboard, like TallyPrime. Knowing ten keys saves you from hunting
> through menus every time.

## The parts of the screen

![Day Book of the sample company with the title strip, column headings, the yellow highlight bar and the right button bar](/tally-doc/shots/reports-anatomy.webp)

| Part                  | What it is                                                                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Title strip** (top) | The report's name on the left. On the right of the heading: the company name and the **period** or **as on** date the report uses. |
| **Column headings**   | Grey row under the title. Amount columns are on the right; the wide first column is **Particulars** (the names).                   |
| **Lines**             | One line per voucher, ledger, group or item. A line you can open is drawn like a link; the **highlight bar** sits on one line.     |
| **Totals** (bottom)   | Grand Total, Closing Balance or Nett Flow, depending on the report.                                                                |
| **Right button bar**  | The keys this report understands, in TallyPrime's order: `F2`…`F10`, then `Ctrl+B`, `Ctrl+H`…, with `F12: Configure` at the end.   |
| **Bottom bar**        | `Q: Quit`, `Enter: Alter / Display`, `Space: Select`, `R: Remove Line` and so on. A grey key means it does nothing right now.      |

A key shown with a `‹` on the right button bar hides a fly-out: for example `F2: Date` also holds `Alt+F2: Period`.

## Moving and opening lines

| Key                                       | What happens                                                                                                                                                   |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Up` / `Down`                             | Move the highlight one line.                                                                                                                                   |
| `PageUp` / `PageDown`                     | Move twenty lines.                                                                                                                                             |
| `Home` / `End` (`Ctrl+Home` / `Ctrl+End`) | First / last line.                                                                                                                                             |
| `Enter`                                   | **Drill down**: open the details of the highlighted line. A group opens its ledgers, a ledger its vouchers, a month its vouchers, a voucher opens for editing. |
| `Ctrl+Enter`                              | Open the highlighted voucher (or budget, or ledger) for alteration straight away, where the report offers it.                                                  |
| `Esc`                                     | Go back one screen, to the same line you came from. In Day Book the first `Esc` clears a selection or filter.                                                  |
| `Ctrl+Q`                                  | Quit the report (same as `Esc` without the clearing step).                                                                                                     |
| `Left` / `Right`                          | In Balance Sheet, P&L and Ratio Analysis: jump to the nearest line on the other half of the screen.                                                            |
| Mouse                                     | Click a line to highlight it, double-click to open it. Click a button on the right to press its key.                                                           |

Drilling down never changes anything. You can go five levels deep and `Esc` your way back; the report
remembers the line you were on at each level.

## Period and date

| Key       | What happens                                                                                                                                                                                               |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `F2`      | Day Book: pick one **date**. Period reports (registers, Trial Balance, P&L…): **Change Period** (from – to). "As on" reports (Outstandings, Credit Limits, Negative Ledgers): the as-on date.              |
| `Alt+F2`  | Always **Change Period**. On Day Book this turns the one-day view into a period view.                                                                                                                      |
| `+` / `-` | Next / previous day (Day Book), next / previous period of the same length, or the next / previous ledger or item on ledger and item reports. Not used on Trial Balance, Balance Sheet, P&L, Stock Summary. |

The financial statements and Stock Summary also make the new period the **current period** of the company
(shown on the Gateway), so the next report you open uses it.

## Views and details

| Key                    | What happens                                                                                                                                                                                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+F1` (or `Alt+F5`) | **Detailed / Condensed.** Detailed opens every group to show its ledgers (or shows every voucher line and narration). The button label flips to show the other state.                                                                                                         |
| `Shift+Enter`          | Expand or collapse only the highlighted group (Trial Balance, Group Summary, Balance Sheet, P&L, Cash / Funds Flow, Stock Summary).                                                                                                                                           |
| `Ctrl+B`               | **Basis of Values**: Yes / No choices about what the figures include. Day Book: optional and cancelled vouchers. Trial Balance: opening balances, transactions, zero balances. Balance Sheet: detailed / vertical. Stock reports: the valuation method.                       |
| `Ctrl+H`               | **Change View**: a list of the other reports of this family (for example Day Book → Statistics, Cash/Bank Books, Sales Register). The chosen one replaces the current report and keeps the period.                                                                            |
| `Ctrl+J`               | **Exception Reports**: a popup listing the exception reports for this area (negative balances, optional, cancelled, post-dated vouchers…). See [Exception reports](/tally/doc/reports/exception-reports).                                                                     |
| `F12`                  | **Configure**: this report's own options (show narrations, running balance, detailed format, vertical balance sheet, which stock columns…). `Ctrl+A` (or `Enter` on the last line) applies, `Esc` cancels. Reports without options open the company Configure screen instead. |
| `Ctrl+L`               | **Save View**: remember the current options so the report opens the same way next time (Day Book family, Stock Summary, Reorder Status, Order Outstandings, job work reports).                                                                                                |
| `F3`                   | **Company**: switch to another company that is already loaded. `Alt+F3` loads one.                                                                                                                                                                                            |

![F12 Configuration of the Day Book: Show Narrations, Show in Detailed format, Show Inventory details, Show Bill-wise details, Enable Stripe View](/tally-doc/shots/reports-f12-config.webp)

Each report's `F4`–`F9` keys mean something different; the report pages list them. The common pattern:
`F4` changes what the report is about (voucher type, ledger, group, item, godown), `F5` switches the view
(ledger-wise ↔ group-wise, monthly ↔ vouchers, item-wise ↔ party-wise), `F8` is valuation or "overdue only".

## Filters

| Key                    | What happens                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `Ctrl+F`               | **Apply Filter**: a box asking for text (a name to match) and a value range (from – to). Leave it empty to clear the filter. |
| `Alt+F`                | **Filter Details**: shows the active filter again, so you can change or clear it. Grey when no filter is on.                 |
| `Alt+F12` / `Ctrl+F12` | Old TallyPrime names for the same filter box, kept for habit. Day Book only.                                                 |

When a filter is on, a line under the heading says so, and totals are of the filtered lines only.

## Selecting and hiding lines

| Key                       | What happens                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `Space`                   | Select / unselect the highlighted line and move down. Selected lines are shaded.                            |
| `Shift+Up` / `Shift+Down` | Select and move, to pick a block of lines (Trial Balance, Group Summary, Balance Sheet, P&L).               |
| `Ctrl+Space`              | Select all; press again to clear the selection.                                                             |
| `Ctrl+Alt+I`              | Invert the selection (Day Book, registers, account books).                                                  |
| `Ctrl+R`                  | **Remove Line**: hide the selected lines, or the highlighted one. Nothing is deleted; totals do not change. |
| `Ctrl+U`                  | **Restore Line**: bring back the last hidden line. Again for the one before.                                |
| `Alt+U`                   | **Restore All** hidden lines.                                                                               |

In Day Book and the voucher lists, the selection is also what `Alt+D` (delete) and `Alt+X` (cancel) act on. See
[Day Book](/tally/doc/reports/day-book).

## Columns

`Alt+C: New Column`, `Alt+N: Auto Column`, `Alt+A: Alter Column` and `Alt+D: Delete Column` exist on **Stock
Summary**, Godown Summary and Stock Category Summary only. On the accounting reports the same comparison is done
by opening the report twice with different periods. See
[Compare periods with columns](/tally/doc/reports/compare-periods-columns).

## Export, print, share

| Key                                    | What happens                                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `Ctrl+E` (menu `Alt+E`)                | Export the report on screen: Excel, PDF, CSV, JSON, XML or HTML. Choose the format and file name, `Ctrl+A`. |
| `Ctrl+P` (menu `Alt+P`)                | Print box: `P` prints through the browser, `S` saves a PDF.                                                 |
| `Ctrl+M` / `Ctrl+Alt+W` (menu `Alt+M`) | E-mail / WhatsApp the report as a PDF.                                                                      |
| `Ctrl+O`                               | **Related reports** of the highlighted ledger or item: pick one and `Enter`.                                |

Details: [Export a report](/tally/doc/data/export-report), [Print a report](/tally/doc/data/print-report) and
[Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp).

## If something goes wrong

- **The report is empty.** Check the period on the right of the heading: `Alt+F2` and give the whole year. On
  "as on" reports press `F2` and give a later date.
- **A key does nothing.** Look at the right button bar: a grey key is not available on this report, or needs a
  line highlighted first.
- **A report says a feature is off.** Cost centres, budgets, interest, batches, job work and multiple currencies
  are switched on in `F11` Company Features. The screen names the feature and `F11` opens it.
- **The wrong company is shown.** `F3` switches between loaded companies; the name is on the right of the heading.

## Next steps

- [Reports overview](/tally/doc/reports/) — Which report answers which question.
- [Day Book](/tally/doc/reports/day-book) — The report most people open first.
- [Moving around: Go To and the Gateway](/tally/doc/navigation/) — Gateway menus, Go To and the keyboard.
- [Every keyboard shortcut](/tally/doc/reference/shortcuts) — The full list, screen by screen.
