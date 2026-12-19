---
title: Export to Tally XML
description: Save masters and vouchers as a Tally XML file that TallyPrime imports as they were.
order: 20
keywords: [export, tally xml, tallyprime, xml, data interchange, accountant, ca, send data to tally, encoding, unicode, utf-8]
goto: [Export in Tally Format (XML)]
screens: [data.export]
keys: [Alt+E, Alt+Y, Alt+F2, Ctrl+A, Enter]
---

**Export in Tally Format (XML)** writes a file that TallyPrime (or Tally.ERP 9) imports with its own Import menu.
Send it to your accountant, or load it back into TallyPrime at the office.

> **Why:** Your CA can file returns and audit in TallyPrime while you work here, and the two sets of books stay the same.

## Steps

1. Open the company (`F3`). Press `Alt+E` (Export) then `X` (Tally Format (XML)), or `Alt+G`, type
   **Export in Tally Format** and press `Enter`.
2. The screen shows **Company**, and **Format** is fixed to _Tally XML (Data Interchange) — opens in TallyPrime_.
3. **Export**: choose **Masters and Transactions**, **Masters** only or **Transactions** only. `Enter` opens the
   list; type the first letters or move with `Up` / `Down`.
4. **Vouchers** (not shown for Masters only): **All vouchers**, or **Current period: 1-Apr-26 to 31-Mar-27**.
   Press `Alt+F2` first if you want a different period, for example one month.
5. **Encoding**: **Same as the imported Tally file (else Unicode)** is right for almost everyone. Pick
   **Unicode (UTF-16)** or **UTF-8** only if TallyPrime refused the file.
6. Below the fields you see how many **Ledgers**, **Stock Items** and **Vouchers** will go into the file and the
   **File name**.
7. Press `Ctrl+A`. The box asks **Export?**: press `Y`. The file is downloaded and a message says _Exported "…".
   In TallyPrime: Alt+O (Import) → Masters / Transactions → choose this file._

![Export in Tally Format (XML) screen with Export, Vouchers and Encoding fields and the record counts](/tally-doc/shots/data-export-tally-xml.webp)

> **Good to know:** The screen stays open after the export so you can export another type. The cursor goes back to the first field.

## What is in the file

- A company that **came from a Tally file** goes back in the **same shape**: same envelope, encoding and order.
  Records you never touched are copied byte for byte, including Tally tags this app does not use. Changed
  records are written with `ACTION="Alter"`, new ones with `ACTION="Create"`, and vouchers you deleted here with
  `ACTION="Delete"`, so TallyPrime deletes them too.
- A company **made here** gets a standard TallyPrime "Import Data" envelope.
- The file name is taken from the company, for example `Sample Garments Pvt. Ltd. - Masters and Vouchers.xml`.
  For a company that came from Tally the original file name is reused when it is not plain `Master.xml` or
  `Transactions.xml`.

## Size

The sample company (48 ledgers, 27 items, 300 vouchers) makes a file of about 1 MB. Count on roughly 3 KB per
voucher. E-mail usually accepts files up to 20–25 MB; above that, zip the file or share it through a drive link.

## Import it in TallyPrime

1. Open the company in TallyPrime.
2. `Alt+O` (Import) → **Masters** (for the masters file) → choose the `.xml` → **Import**.
3. `Alt+O` → **Transactions** → choose the file → **Import**. Import masters before transactions.
4. Check the **Trial Balance** (`Alt+G` → Trial Balance) in both programs; the totals should match.

## If something goes wrong

- _"Nothing was exported."_ — the chosen period has no vouchers, or the company is empty. Change the period with `Alt+F2` or choose **All vouchers**.
- _"Open a company first (F3)."_ — no company is open.
- TallyPrime says the file is not valid — export again with **Encoding: Unicode (UTF-16)**, which is what TallyPrime itself writes.
- TallyPrime imports but a ledger is missing from a voucher — import the **Masters** file first, then **Transactions**.

## Next steps

- [Import a Tally XML file](/tally/doc/data/tally-xml-import) — Bring the accountant's changes back in.
- [Moving between TallyPrime and this app](/tally/doc/data/move-from-tallyprime) — Both directions, step by step.
- [Export masters and transactions](/tally/doc/data/export-masters-transactions) — The same data as JSON, CSV or Excel.
- [Backups and exports](/tally/doc/data/backups-vs-exports) — An export is not a backup; here is the difference.
