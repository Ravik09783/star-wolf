---
title: Bring masters from Tally or Excel
description: Instead of typing hundreds of ledgers, import them from a TallyPrime XML export or an Excel sheet, then check the Chart of Accounts.
order: 110
keywords: [import masters, Tally XML, Excel import, migrate, move from TallyPrime, bulk ledgers, bulk items]
screens: [masters.chart]
---

If you already have the ledgers, groups, stock items and units in TallyPrime or in a spreadsheet, import
them instead of creating each one by hand.

> **Why:** Two hundred ledgers typed by hand means two hundred chances of a typo in a GSTIN. An import
> copies them exactly.

## What can be imported

| Source                | Masters                                                                                                                                    | Page                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| TallyPrime XML export | Groups, ledgers (with GST, bank and bill-wise details), voucher types, units, godowns, stock groups, stock items, cost centres, currencies | [Import Tally XML](/tally/doc/data/tally-xml-import) |
| Excel (.xlsx)         | Ledgers and stock items from columns you map; no `.xls`                                                                                    | [Import from Excel](/tally/doc/data/excel-import)    |

> **Good to know:** A round trip (export from this app, import into TallyPrime, export again) keeps the same
> XML format.

## After the import

1. Open **Chart of Accounts: Ledgers** (`Alt+G`) and read the count at the bottom; compare with the source.
2. Spot-check a party: Alter Ledger → the GSTIN, State and bill-wise switch should be filled.
3. Open **List of Stock Items** and check units and GST rates.
4. Anything missing can be created now with `Alt+C` from the list.

## If something goes wrong

- **Duplicate names**: a master with the same name or alias already exists; the import keeps the existing
  one. Rename one of them and import again.
- **Ledgers landed under the wrong group**: the group did not exist, so it was created from the file. Alter
  the group's Under to place it.

## Next steps

- [Import, export & printing](/tally/doc/data) — Tally XML, Excel, PDF and backups.
- [Lists of masters and Chart of Accounts](/tally/doc/masters/chart-of-accounts) — Check what arrived.
- [Create a stock item](/tally/doc/inventory/create-stock-item) — Add the items the import did not cover.
