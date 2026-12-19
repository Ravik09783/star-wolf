---
title: Notifications, build and add-on details
description: Three information screens — Notifications, Build Information and TDL & Add-On Details — plus Rewrite Data.
order: 160
keywords: [notifications, build information, version, release, tdl, add-on, addon, tcp, rewrite data, ctrl+alt+n, ctrl+alt+b, ctrl+alt+t, ctrl+alt+r, unsaved changes]
goto: [Notifications, Build Information, TDL & Add-On Details]
screens: [tools.notifications, tools.build-info, tools.tdl, tools.rewrite]
keys: [Ctrl+Alt+N, Ctrl+Alt+B, Ctrl+Alt+T, Ctrl+Alt+R, Esc, Ctrl+E, Ctrl+P]
---

These screens show information, not data to enter. They match the TallyPrime screens of the same names so a Tally
user finds them where expected. Each opens with its key from any screen, or from `Alt+G`; `Esc` goes back;
`Ctrl+E` and `Ctrl+P` export or print the list.

## Notifications (`Ctrl+Alt+N`)

A checklist of things that may need you:

| Field                                      | What to enter                                                                           | Example                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------- |
| Changes not saved yet                      | Records changed since the last Save; `Ctrl+S` saves them.                               | _440 (press Ctrl+S to save)_              |
| Sync conflicts                             | Records changed here and on another computer; settle them in Data Synchronisation.      | _None_                                    |
| Synchronisation                            | Local mode, or the cloud state.                                                         | _Local mode (books kept in this browser)_ |
| Post-dated vouchers waiting for their date | Vouchers dated in the future, not yet in the books.                                     | _None_                                    |
| Optional vouchers / Cancelled vouchers     | Counts, with a link to the report.                                                      | _Show report_                             |
| Negative ledgers / Negative stock          | Cash or bank gone below zero, items sold beyond stock. `Enter` opens the report.        | _Show report_                             |
| Updates                                    | Always _This is the latest release_ — the app updates itself when the page is reloaded. |                                           |

## Build Information (`Ctrl+Alt+B`)

Product name, **Release** (for example _6.2 (compatible)_), **Build** (_2026.12_), the data formats it exchanges
(_Tally XML (TallyPrime 4.x–6.x, Tally.ERP 9), JSON backup_), then **This computer**: mode (local or cloud), user,
records in the local store, number of companies, language, browser; and the open **Company** with its period,
vouchers and ledgers. Quote this screen when you report a problem.

## TDL & Add-On Details (`Ctrl+Alt+T`)

TallyPrime can load add-on programs (TDL / TCP files). This app cannot: **Loaded TDL files: None**, **Loading TDL /
TCP files: Not supported — features are built into the app**. The **Built-in Modules** list shows what is already
inside: accounting, inventory and GST, payroll, Tally XML import / export, the calculator (`Ctrl+N`), GSTIN
validation (`Alt+L`, offline).

## Rewrite Data (`Ctrl+Alt+R`)

Rebuilds the open company's indexes and balances and checks every record, like TallyPrime's Rewrite. The result
screen lists **Records rewritten**, **Masters**, **Vouchers**, **Indexes and balances: Rebuilt**, **Time taken** and
**Problems found**. Use it when a report looks wrong after a big import; it changes no amounts.

## Next steps

- [About and versions](/tally/doc/reference/about) — The About screen, browsers and privacy.
- [Company & data safety](/tally/doc/company) — Data Synchronisation, Repair and conflicts.
- [Troubleshooting](/tally/doc/reference/troubleshooting) — When something looks wrong.
