---
title: Moving between TallyPrime and this app
description: Step by step, with TallyPrime's menu names, how to bring a company here, work on it, and send it back; also moving to another computer.
order: 30
keywords: [migrate, tallyprime, tally erp 9, move data, another computer, new laptop, accountant, ca, two computers, transfer, shift, data copy]
screens: [data.import, data.export]
keys: [Alt+O, Alt+E, Alt+Y, Alt+K, Ctrl+A, Ctrl+S, F3]
---

Both programs understand the same **Tally XML (Data Interchange)** format, so a company can travel in either
direction. This page is the full route, using TallyPrime's own menu names.

> **Why:** Most businesses already have years of entries in TallyPrime, and most accountants still work in it. You do not have to choose one or the other.

## Route 1: TallyPrime → this app (first time)

**In TallyPrime**

1. Open the company (`Alt+F3` → Select Company).
2. Press `Alt+E` (Export) → **Masters**. Set **File Format: XML (Data Interchange)**, **Type of Masters: All
   Masters**, and `Enter` / `E` to export. Note the file name and folder (for example `C:\TallyPrime\Master.xml`).
3. Press `Alt+E` → **Transactions**. Set **File Format: XML (Data Interchange)**, the **Period** (the whole
   financial year, or everything), and export. Default name `Daybook.xml`.

**In this app**

4. Press `Alt+O` → `O` (Open Tally File (XML)) and choose `Master.xml`. **Import as: New company**, keep the
   name, `Ctrl+A`, `Y`. The new company opens.
5. Press `Alt+O` → `O` again and choose `Daybook.xml`. **Import as: Merge into current company**, `Ctrl+A`, `Y`.
6. Compare: `Alt+G` → **Trial Balance** here, and `Alt+G` → Trial Balance in TallyPrime. Also check
   **Stock Summary** if you keep stock.
7. In cloud mode press `Ctrl+S` to upload the books.

> **Good to know:** If TallyPrime offers **Masters and Transactions** together in one export, one file is enough: import it once as a New company.

## Route 2: this app → TallyPrime

1. Here: `Alt+E` → `X` (Tally Format (XML)). **Export: Masters and Transactions**, **Vouchers: All vouchers**,
   `Ctrl+A`, `Y`. The file lands in Downloads.
2. In TallyPrime: open (or create) the company, `Alt+O` (Import) → **Masters** → choose the file → **Import**.
3. `Alt+O` → **Transactions** → the same file → **Import**. TallyPrime reads only the vouchers this time.
4. Check the Trial Balance in both.

A company that came from Tally is written back in the same structure, so TallyPrime accepts it as its own. Vouchers
you deleted here are deleted there too (the file carries `ACTION="Delete"`).

## Route 3: keep working in both

Pick **one** program as the place where entries are made for a period, export at the end of the period, and import
into the other. Two people entering vouchers in both programs for the same month cannot be merged
automatically without duplicates. Numbering: TallyPrime numbers vouchers by its own series; after import here the
numbers are kept, not changed.

## Moving this app's books to another computer

You have three ways. Choose by how the computers connect:

| Situation                                           | Do this                                                                                                                                                                                        |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| You are signed in (cloud mode)                      | Nothing. Open `/admin/tally` on the other computer and sign in; the books download. See [Company & data safety](/tally/doc/company).                                                           |
| Local mode, same company must stay exactly the same | `Alt+Y` → `B` (Backup) makes a `.json` file. Copy it (pen drive, e-mail, drive). On the other computer `Alt+Y` → `R` (Restore). See [Backups and exports](/tally/doc/data/backups-vs-exports). |
| The other side is TallyPrime                        | Route 2 above.                                                                                                                                                                                 |

> **Warning:** A backup or export is a snapshot. Entries made after it are not in it. Make the file right before you move, and do not enter on both computers in between.

## File sizes to expect

The sample company (48 ledgers, 27 stock items, 300 vouchers) exports to a Tally XML file of about 1 MB, so count on
roughly 3–4 KB per voucher: a year with 5,000 vouchers is around 15–20 MB. Large files still import; the screen says
_Reading file…_ for a few seconds. For e-mail, zip the file or use a drive link above 20 MB.

## If something goes wrong

- The Trial Balance differs after import — look for vouchers dated before the company's **Books beginning from**
  date; the preview warned about them. Fix the date in Alter Company (`Alt+K` → `A`) and import again as a
  New company.
- TallyPrime shows "Ledger does not exist" while importing transactions — import the masters file first.
- The imported company shows a Payroll voucher you cannot edit — Tally's payroll vouchers come without the
  per-employee split and open read-only. Re-enter them with `Alt+G` → Payroll Voucher if you need to change them.

## Next steps

- [Import a Tally XML file](/tally/doc/data/tally-xml-import) — The import screen in detail.
- [Export to Tally XML](/tally/doc/data/tally-xml-export) — The export screen in detail.
- [Differences from TallyPrime](/tally/doc/reference/differences) — What works differently once you are here.
- [Company & data safety](/tally/doc/company) — Cloud sync, the easiest way to use two computers.
