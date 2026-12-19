---
title: CSV and JSON import
description: Load a CSV of ledgers or stock items, or a JSON file made by this app, into the open company.
order: 55
keywords: [csv, json, import, ledgers csv, stock items csv, comma separated, backup json, restore, template, alt+t]
goto: [Import Masters, Import Transactions]
screens: [data.import]
keys: [Alt+O, Alt+T, Ctrl+A]
---

Besides Tally XML and Excel, **Import Masters** reads two simpler formats: a **CSV** (comma-separated text) of
ledgers or of stock items, and the **JSON** files this app writes itself.

## CSV — Ledgers / CSV — Stock Items

A CSV is a plain text file Excel can save (File → Save As → CSV UTF-8). The first line is the header.

1. `Alt+O` → `M` (Import Masters). On **File format** choose **CSV — Ledgers** or **CSV — Stock Items**.
2. Press `Alt+T` for the template: `Ledgers-Template.csv` or `Stock-Items-Template.csv`, with two sample rows.
   Open it in Excel, replace the sample rows, save as CSV.
3. On **File to import** press `Enter` and pick the file. The preview shows the **Result** counts and any
   messages (for example _Row 3: group "Nowhere" not found — "Bad Party" skipped._).
4. `Ctrl+A`, `Y`. Existing masters with the same name are altered; new ones are created.

The columns are the same as the Ledgers and Stock Items sheets in
[Excel and CSV templates](/tally/doc/data/excel-templates). Only **Name** and **Under** (ledgers) or **Name**
(items) are required.

```text filename="Ledgers-Template.csv"
Name,Under,Opening Balance,Dr/Cr,Alias,Mailing Name,Address,State,Country,Pincode,Phone,E-mail,PAN,GSTIN,GST Registration Type,Maintain Bill-wise,Credit Period (Days),Bank Account No.,IFSC Code,Bank Name
Sharma Textiles,Sundry Debtors,25000,Dr,,Sharma Textiles,"12 MG Road, Surat",Gujarat,India,395003,9800000000,accounts@example.com,ABCDE1234F,24ABCDE1234F1Z5,Regular,Yes,30,,,
HDFC Bank Current A/c,Bank Accounts,150000,Dr,,,,,,,,,,,,No,,50100012345678,HDFC0001234,HDFC Bank
```

> **Good to know:** The template starts with a tiny invisible mark (a BOM) so Excel shows ₹ and Indian names correctly. Keep saving as "CSV UTF-8".

## JSON (backup / export of this software)

A `.json` file made with `Alt+Y` → **Backup**, or with **Export Masters / Export Transactions → JSON**, can be
read back here.

1. `Alt+O` → `M` (Masters) or `T` (Transactions). On **File format** choose **JSON (backup / export of this
   software)**.
2. Pick the file. If it holds several companies, **Companies in the File** lets you pick one or all.
3. **Import as**: **New company**, **Merge into current company**, or **Replace "…"** when the file holds the
   open company itself.
4. `Ctrl+A`, `Y`. A merge reports _n new record(s), m already present_.

> **Good to know:** For a full restore of a company use `Alt+Y` → **Restore** instead; it is the same file format with a screen made for that job. See [Company & data safety](/tally/doc/company).

## If something goes wrong

- _"The first row must be the header with at least "Name" and "Under" columns."_ — the header line is missing or
  the columns are named differently. Use the template's names.
- _"This is not a valid backup file (it is not JSON)."_ / _"This file is not a backup made by this software."_ — the
  file is from somewhere else. Tally's JSON export is not read; export XML from Tally instead.
- _"Row 5: opening balance "abc" is not a number — ignored."_ — the ledger is still imported, without an opening
  balance. Fix the cell and import again (the ledger is then altered).

## Next steps

- [Import from Excel](/tally/doc/data/excel-import) — Whole workbooks with several sheets and column mapping.
- [Export masters and transactions](/tally/doc/data/export-masters-transactions) — Make the CSV or JSON this page reads.
- [Import problems and their fixes](/tally/doc/data/troubleshooting-import) — Every import message and what to do.
