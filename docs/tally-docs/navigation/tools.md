---
title: Calculator, notifications and other tools
description: The calculator (Ctrl+N), related reports (Ctrl+O), GSTIN check (Alt+L), Notifications, Build Information, TDL & Add-On Details and Rewrite Data.
order: 130
keywords: [calculator, ctrl+n, notifications, build information, version, tdl, add-on, rewrite data, related reports, gstin, language, tools]
goto: [Notifications, Build Information, TDL & Add-On Details]
screens: [tools.notifications, tools.build-info, tools.tdl, tools.rewrite]
keys: [Ctrl+N, Alt+C, Alt+4, Ctrl+4, Ctrl+O, Alt+L, Ctrl+K, Ctrl+W, Ctrl+Alt+U, Ctrl+Alt+R, Ctrl+Alt+N, Ctrl+Alt+B, Ctrl+Alt+T, Esc]
---

A few helpers sit outside the menus and work from any screen. They are the same as TallyPrime's utilities and
information screens.

## Calculator (Ctrl+N)

1. Press `Ctrl+N` on any screen. The **Calculator** pane opens at the bottom with the hint "N: Hide · Esc: Back to
   screen".
2. Type a sum, for example `1250*12+500`, and press `Enter`. The result **15,500** appears and "Last result: 15,500"
   is kept.
3. Start the next line with `+`, `-`, `*` or `/` to go on from the last result. `Up` / `Down` bring back earlier
   lines.
4. `Esc` clears the line, then returns the cursor to the field you were in. `Ctrl+N` (or `Ctrl+Q`) hides the pane.

In an amount or quantity field, `Alt+C` opens the same calculator and `Esc` brings you back to that field.

![The calculator pane at the bottom of the screen with a sum worked out](/tally-doc/shots/navigation-calculator.webp)

## Small helpers

| Key                | Does                                                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+4` / `Ctrl+4` | Types ₹ (the company's currency symbol) at the cursor in any text field.                                                                                                  |
| `Ctrl+O`           | **Related reports** of the ledger, stock item or group on screen or in the current field (its Ledger Vouchers, outstanding bills, stock item report…). `Enter` opens one. |
| `Alt+L`            | **Validate a GSTIN**: type or confirm the number; a valid one shows its State and PAN. In the Ledger form it also fills GSTIN, State and PAN and sets Regular.            |
| `Ctrl+K`, `Ctrl+W` | Display language and data entry language. Only English is available now; other languages say "not available".                                                             |
| `Ctrl+Alt+U`       | While entering a voucher: **Voucher No. details** (numbering method, last and next number, duplicates, unused numbers).                                                   |

## Notifications (Ctrl+Alt+N)

`Ctrl+Alt+N` (or `Alt+G` → **Notifications**) shows a two-column report of things worth knowing:

| Section     | Lines                                                                                                                                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data        | **Changes not saved yet** (for example "497 (press Ctrl+S to save)"), **Sync conflicts** (None or a count), **Synchronisation** ("Local mode (books kept in this browser)" or the cloud state). |
| Books of …  | **Post-dated vouchers waiting for their date**, **Optional vouchers**, **Cancelled vouchers** (None or a count), **Negative ledgers** and **Negative stock** ("Show report": `Enter` opens it). |
| Application | **Updates**: "This is the latest release".                                                                                                                                                      |

![The Notifications screen for the sample company](/tally-doc/shots/navigation-notifications.webp)

## Build Information (Ctrl+Alt+B)

`Ctrl+Alt+B` (or `Alt+G` → **Build Information**) shows:

- **Product**: the site's brand followed by "Accounts Books"; **Release** 6.2 (compatible); **Build** 2026.12;
  **Data exchange**: Tally XML (TallyPrime 4.x–6.x, Tally.ERP 9), JSON backup.
- **This computer**: Mode (Local (this browser) or Cloud), User, Records in the local store, Companies, Display /
  data entry language, Browser.
- **Company** (when one is open): name, Current period, number of Vouchers and Ledgers.

![Build Information for the sample company](/tally-doc/shots/navigation-build-information.webp)

## TDL & Add-On Details (Ctrl+Alt+T)

In TallyPrime, TDL files add features. Here everything is built in, so this screen (`Ctrl+Alt+T` or `Alt+G` →
**TDL & Add-On Details**) simply says **Loaded TDL files: None**, "Loading TDL / TCP files: Not supported — features
are built into the app", and lists the built-in modules: accounting, inventory and GST; payroll; Tally XML import /
export; the calculator; GSTIN validation (built in, offline).

![TDL & Add-On Details listing the built-in modules](/tally-doc/shots/navigation-tdl.webp)

## Rewrite Data (Ctrl+Alt+R)

1. With a company open press `Ctrl+Alt+R`. The box **Rewrite data ?** opens with No highlighted.
2. Press `Y`. The indexes and balances of the company are rebuilt and every record is checked.
3. The **Rewrite Data** screen shows: Company, Records rewritten (for example 440), Masters, Vouchers, "Indexes and
   balances: Rebuilt", Time taken, **Problems found** (None, or a list under **Problems**). The message line says
   "Data rewritten: 440 records, no problems found."

Use it when a report looks wrong after an import or a crash. It never changes your entries. In cloud mode,
[Repair](/tally/doc/company/cloud-sync) goes further and downloads the books again.

## If something goes wrong

- **`Ctrl+N` typed a letter in the field instead.** Some browsers reserve `Ctrl+N` for a new window; click the
  field, then try again, or use `Alt+C` from an amount field.
- **`Ctrl+Alt+R` says it needs a company.** Open one with `F3`.
- **Notifications shows "Negative stock: Show report".** `Enter` on it opens the Negative Stock report so you can
  fix the item.

## Next steps

- [Keys that work everywhere](/tally/doc/navigation/keys-everywhere) — Every key, including these.
- [Cloud sync](/tally/doc/company/cloud-sync) — Repair, the bigger brother of Rewrite.
- [Help inside the app](/tally/doc/getting-started/help-inside-the-app) — About, the Feature Guide and the Glossary.
