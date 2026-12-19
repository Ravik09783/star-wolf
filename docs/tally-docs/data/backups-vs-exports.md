---
title: Backups and exports
description: Which file keeps your books safe (backup) and which one goes to other people and programs (export), and where to find each.
order: 150
keywords: [backup, export, difference, restore, automatic backups, json, zip, safe copy, data safety, alt+y, which file]
goto: [Automatic Backups]
screens: [data.backup, data.restore, data.auto-backups]
keys: [Alt+Y, Alt+E, F6, F12, Alt+B, Alt+D]
---

A **backup** is a complete copy of a company that this app can put back exactly as it was. An **export** is data
in a shape for someone else: TallyPrime, Excel, a PDF reader. Keep backups; send exports.

| Field                         | What to enter                                                                                                                                                                | Example                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Backup (`Alt+Y` → `B`)        | Every master and voucher of the company, with the sync details, as one `.json` (or a `.zip` of it). Restore with `Alt+Y` → `R`.                                              | `Sample-Garments-Pvt-Ltd-Backup-2026-12-18.json` |
| Automatic Backups             | A daily snapshot of every company, taken on the first Save (`Ctrl+S`) of each day and kept in this browser, separate from the books. The last 7 days per company are kept.   | Restore screen → `F6`                            |
| Export to Tally XML           | For TallyPrime. Not a backup: TallyPrime-only fields that this app does not use are kept, but the app's own settings (users, auto-backup options, sync state) are not in it. | `… - Masters and Vouchers.xml`                   |
| Export Masters / Transactions | Lists for Excel or another company. Not a backup.                                                                                                                            | `…-Ledgers-2026-12-18.csv`                       |
| Report export / PDF           | A picture of one report. Not a backup.                                                                                                                                       | `Trial-Balance-2026-12-18.pdf`                   |

## Automatic Backups

1. Press `Alt+Y` → `R` (Restore) → `F6` (Auto Backups), or `Alt+G` → **Automatic Backups**.
2. The screen shows **Automatic backups: On — the last 7 day(s) per company are kept**, **Kept in: This browser
   (separate from the books)**, and a table with Date, Company, Records, Size and Taken at. Before the first Save
   of the day it says _No automatic backups yet. One is taken on the first Save (Ctrl+S) of each day._
3. `Enter` on a line restores it (**Restore as: Replace the existing company** or **New company (keep the
   existing one)**). `Alt+D` deletes a snapshot. `Alt+B` takes one now. `F12` opens **Data Configuration** to
   switch automatic backups off or change the number of days kept (also `F12` on the Backup screen).

> **Warning:** Automatic backups live in the browser. If the browser's site data is cleared, they go with it. Keep a downloaded backup (`Alt+Y` → `B`) somewhere else — another drive, e-mail or cloud storage — at least once a week, and before any import.

> **Good to know:** In cloud mode the cloud copy is itself a safe copy on another computer. Backups are still the only way to go back to how the books were last Tuesday.

## Next steps

- [Company & data safety](/tally/doc/company) — Backup, Restore, Repair and sync screens in detail.
- [Export to Tally XML](/tally/doc/data/tally-xml-export) — The file to send to TallyPrime.
- [Moving between TallyPrime and this app](/tally/doc/data/move-from-tallyprime) — Moving books to another computer.
