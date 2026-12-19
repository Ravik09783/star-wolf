---
title: Keys that work everywhere
description: Every key that works on every screen: getting around, the top menu, export and print, tools, lists, Yes/No boxes, the Gateway and the Help screens.
order: 120
keywords: [keys, shortcuts, keyboard, hotkeys, list of keys, all keys, ctrl, alt, function keys]
keys: [Enter, Esc, Ctrl+Q, Ctrl+A, Ctrl+S, F2, Alt+F2, F3, Alt+F3, Ctrl+F3, F11, F12, Ctrl+F1, Alt+K, Alt+Y, Alt+Z, Alt+G, Ctrl+G, Alt+O, Alt+E, Alt+M, Alt+P, F1, Left, Right, Ctrl+E, Ctrl+P, Ctrl+M, Ctrl+Alt+W, Ctrl+N, Alt+C, Alt+4, Ctrl+4, Ctrl+O, Alt+L, Ctrl+K, Ctrl+W, Ctrl+Alt+U, Ctrl+Alt+R, Ctrl+Alt+N, Ctrl+Alt+B, Ctrl+Alt+T, Up, Down, PageUp, PageDown, Ctrl+Home, Ctrl+End, Home, End, Backspace, Alt+Enter, Tab, Shift+Tab, Y, N, Space, Alt+F1, Alt+R, Alt+X]
---

These keys mean the same on every screen, unless a screen gives one of them its own meaning (then its button bar
says so). The same list is inside the app under `Ctrl+F1`, with the keys of the current screen first.

> **Good to know:** Letters are not case-sensitive. A key written `A: Accept` on the button bar is `Ctrl+A`; other
> single letters on the bar are `Alt` + the letter.

## Getting around (every screen)

| Key       | Does                                                                                                                                                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`   | In a form: checks the field and moves to the next; on the last field asks **Accept ?**. In a menu or list: opens the highlighted item. In a report: opens the details of the line; at the last level the voucher or master itself.      |
| `Esc`     | First press after typing: puts back what the field held (clears the typed search in a list). Next press: closes the screen (**Quit ?** if the form has changes). On the Gateway: **Quit ?** and leave the app (cloud mode saves first). |
| `Ctrl+Q`  | Quit the screen like `Esc`, without the put-back step. Asks **Quit ?** if there is unsaved input. On the Gateway leaves the app.                                                                                                        |
| `Ctrl+A`  | Accept / save the form: vouchers, masters, company, settings, dialog boxes. Checks every field; if one is wrong the cursor goes to it; otherwise saves without a question.                                                              |
| `Ctrl+S`  | Save all changes. Local mode: marks the books saved. Cloud mode: uploads everything and reports conflicts. The first save of the day takes an automatic backup. Same as the **S: Save** slot.                                           |
| `F2`      | Change the current date (**Change Date** box). Inside a voucher: that voucher's date. In a report: the report's period or "as on" date.                                                                                                 |
| `Alt+F2`  | Change the period (**Change Period**, From – To). To may not be earlier than From.                                                                                                                                                      |
| `F3`      | Change company. Several loaded: a list; `Enter` makes the chosen one current. One loaded: opens Select Company.                                                                                                                         |
| `Alt+F3`  | Select (load) another company from the list of all companies; the loaded ones stay loaded.                                                                                                                                              |
| `Ctrl+F3` | Shut a company. Several loaded: a list asks which. One loaded: shuts it at once (**Quit ?** if unsaved input). Nothing is deleted.                                                                                                      |
| `F11`     | Company Features: inventory, GST, TDS, TCS, payroll, cost centres, batches, job work, edit log… `Ctrl+A` saves. Needs an open company.                                                                                                  |
| `F12`     | Configure: single entry mode, Dr/Cr, vertical Balance Sheet… On some reports (Day Book, Trial Balance, Balance Sheet, Ledger Vouchers, Stock Summary…) opens that report's own options. Needs an open company.                          |
| `Ctrl+F1` | Keyboard Shortcuts, opened with "What is this screen?" and the keys of the screen you came from.                                                                                                                                        |

## Top menu

| Key              | Does                                                                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+K`          | K: Company menu (create, alter, select, shut, change; users, roles, change user, TallyVault; features, configure).                                 |
| `Alt+Y`          | Y: Data menu (backup, restore, repair, split, synchronisation status; all exceptions; open / export Tally XML).                                    |
| `Alt+Z`          | Z: Exchange menu (data synchronisation, send = save to cloud, receive = get latest).                                                               |
| `Alt+G`          | G: Go To: open any report or screen by name, on top of the current one.                                                                            |
| `Ctrl+G`         | Switch To: like Go To, but replaces the current screen (**Quit ?** first if it has unsaved input).                                                 |
| `Alt+O`          | O: Import menu (Tally XML, masters, transactions, bank statement, restore). On Bank Reconciliation and in file fields `Alt+O` has its own meaning. |
| `Alt+E`          | E: Export menu (current, others, masters, transactions, Tally XML, backup). On e-Invoice, e-Way Bill and ITC-04 it exports their JSON.             |
| `Alt+M`          | M: Share menu (e-mail current `Ctrl+M`, WhatsApp current `Ctrl+Alt+W`).                                                                            |
| `Alt+P`          | P: Print menu (current `Ctrl+P`, multi voucher).                                                                                                   |
| `F1`             | Help menu (Learn Tally, Keyboard Shortcuts, Feature Guide, Glossary, Troubleshooting, Settings, About).                                            |
| `Left` / `Right` | While a drop-down is open: previous / next drop-down (wraps). `Ctrl+Left` / `Ctrl+Right`: first / last. `Esc` or the same `Alt` key closes it.     |

## Export, print and share

| Key          | Does                                                                                                                                                                                    |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Ctrl+E`     | Export the current report: the Export box (Excel, PDF, CSV, JSON, XML, HTML; file name, orientation, detail), then `Ctrl+A` downloads. On a voucher: saves it as PDF at once.           |
| `Ctrl+P`     | Print: on a report the Print box (`P` or `Enter` prints through the browser, `S` saves a PDF); on a voucher the print preview. Pay Slip, Form 16A / 27D and POS print their own layout. |
| `Ctrl+M`     | E-mail the current report or voucher: makes a PDF and opens the device's share sheet, or downloads it and opens an e-mail draft.                                                        |
| `Ctrl+Alt+W` | WhatsApp the current report or voucher: makes a PDF and shares it to WhatsApp, or downloads it and opens WhatsApp with a message.                                                       |

## Tools (any screen)

| Key                | Does                                                                                                                                                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Ctrl+N`           | Calculator pane at the bottom. Type `1250*12+500`, `Enter`. Start a line with `+ − * /` to go on from the last result. `Up` / `Down` recall lines. `Esc` clears, then returns to your field. `Ctrl+N` or `Ctrl+Q` hides it. |
| `Alt+C`            | In an amount or quantity field: the calculator (when the field has no `Alt+C` of its own). `Esc` returns to the field.                                                                                                      |
| `Alt+4` / `Ctrl+4` | Types the currency symbol (₹, or the company's) at the cursor in any text field.                                                                                                                                            |
| `Ctrl+O`           | Related reports of the ledger, item or group on the current screen or in the current field. `Enter` opens one. Needs an open company.                                                                                       |
| `Alt+L`            | Validate a GSTIN (from the field if it holds one): shows State and PAN. In the Ledger form also fills GSTIN, State, PAN and sets Regular. On the Excel import screen shows Map Columns instead.                             |
| `Ctrl+K`           | Display language list (only English now).                                                                                                                                                                                   |
| `Ctrl+W`           | Data entry language list (only English now).                                                                                                                                                                                |
| `Ctrl+Alt+U`       | While entering a voucher: Voucher No. details (numbering method, last and next number, duplicates, unused numbers; `Enter` on an unused number uses it).                                                                    |
| `Ctrl+Alt+R`       | Rewrite data: asks **Rewrite data ?**, rebuilds the indexes of the open company and checks it; a result screen lists any problems.                                                                                          |
| `Ctrl+Alt+N`       | Notifications screen.                                                                                                                                                                                                       |
| `Ctrl+Alt+B`       | Build Information screen.                                                                                                                                                                                                   |
| `Ctrl+Alt+T`       | TDL & Add-On Details screen.                                                                                                                                                                                                |

See [Tools](/tally/doc/navigation/tools) for what each of these screens shows.

## Lists, menus and pickers

| Key                      | Does                                                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typing                   | Filters the list: names starting with the text first, then names with a word starting with it, then names containing it. The highlight jumps to the first match.  |
| `Up` / `Down`            | Move the highlight one line.                                                                                                                                      |
| `PageUp` / `PageDown`    | In a list or picker: 15 entries (10 in bill-wise and cost-centre cells). In menus and the voucher type list: first / last item.                                   |
| `Ctrl+Home` / `Ctrl+End` | First / last entry of a list.                                                                                                                                     |
| `Home` / `End`           | First / last item of a menu (and of the `F10` Other Vouchers list). In a text field they move the text cursor.                                                    |
| `Enter`                  | Pick the highlighted entry (or open it in a menu). An empty optional field takes "None". With no match the cursor stays, except in fields that accept new text.   |
| `Backspace`              | Delete a typed letter; in an empty form field, go back to the previous field.                                                                                     |
| `Esc`                    | Clear the typed search and keep the old value; the next `Esc` closes the list or goes back.                                                                       |
| `Alt+C`                  | Create a master from a list field (ledger, group, item, unit…): the creation form opens with the typed text as the name; after `Ctrl+A` it is put into the field. |
| Highlighted letter       | Opens a menu item at once. In the List of Masters only before you start typing.                                                                                   |
| `Alt+Enter`              | Go To / Switch To: open or close a group heading without moving into it (`Enter` opens and moves in).                                                             |
| `Tab` / `Shift+Tab`      | Go To / Switch To: next / previous entry, like `Down` / `Up`.                                                                                                     |

## Yes / No boxes

| Key                | Does                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `Y`                | Yes.                                                                                                                   |
| `N` or `Esc`       | No.                                                                                                                    |
| `Enter` or `Space` | The highlighted button: Yes for **Accept ?** and **Quit ?**, No for **Delete ?**, "Cancel this voucher?" and warnings. |
| `Left` / `Right`   | Move between Yes and No (`Up` / `Down` and `Tab` too). `Ctrl+A` also means Yes.                                        |

## Gateway of Tally

| Key       | Does                                                                                         |
| --------- | -------------------------------------------------------------------------------------------- |
| `C`       | Create a master (List of Masters). With no company open: Create Company.                     |
| `A`       | Alter a master.                                                                              |
| `H`       | Chart of Accounts.                                                                           |
| `V`       | Vouchers, with the type used last (Sales the first time); `F4`–`F10` switch the type inside. |
| `K`       | Day Book.                                                                                    |
| `N`       | Banking.                                                                                     |
| `B`       | Balance Sheet.                                                                               |
| `P`       | Profit & Loss A/c.                                                                           |
| `S`       | Stock Summary. With no company open: Select Company.                                         |
| `R`       | Ratio Analysis. With no company open: Restore Backup.                                        |
| `D`       | Display More Reports.                                                                        |
| `O`       | Dashboard.                                                                                   |
| `L` / `2` | With no company open: load the one-year / two-year sample company.                           |
| `Q`       | Quit (asks **Quit ?** when a company is open).                                               |

## Help screens (Keyboard Shortcuts, Feature Guide, Learn Tally, Glossary)

| Key           | Does                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Typing        | Filters: a key (`Ctrl+E`, `F5`) or words (`bank date`, `delete`). `Esc` clears; the next `Esc` goes back.                             |
| `Up` / `Down` | Move the highlight; `PageUp` / `PageDown` move ten lines.                                                                             |
| `Enter`       | Keyboard Shortcuts: open / close the explanation of the key. Feature Guide: open the feature's screen. Learn Tally: start the lesson. |
| `Alt+F1`      | Keyboard Shortcuts: show every explanation (Detailed) or hide them (Condensed).                                                       |
| `Alt+L`       | Learn Tally: open the Glossary.                                                                                                       |
| `Alt+R`       | Learn Tally: start the lessons again (asks first, then clears every ✓).                                                               |
| `Alt+X`       | Learn Tally, while a lesson panel is open: close the panel. `F1` → Learn Tally → `Enter` opens it again.                              |

## Next steps

- [Reference](/tally/doc/reference) — The keys of every voucher, report and other screen as well.
- [Tools](/tally/doc/navigation/tools) — The screens behind `Ctrl+N`, `Ctrl+Alt+N`, `Ctrl+Alt+B`, `Ctrl+Alt+T` and `Ctrl+Alt+R`.
- [Help inside the app](/tally/doc/getting-started/help-inside-the-app) — The same list inside the app, filtered as you type.
