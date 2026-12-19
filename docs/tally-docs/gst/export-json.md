---
title: Export return JSON and filing status
description: Make the GSTR-1 or GSTR-3B JSON the portal accepts, clear the "Not ready for filing" list, then record the ARN and date of filing.
order: 150
keywords: [export json, gstr-1 json, gstr-3b json, portal, offline tool, upload, not ready for filing, arn, filed, filing status, return filing status, qrmp, quarter, f4, f5, f8, alt+j, ctrl+j]
goto: [GST Returns – Export JSON, Return Filing Status]
screens: [gst.filing, gst.return-status]
keys: [Alt+J, F4, F5, F8, Ctrl+J, Alt+F2]
---

The GST portal takes returns as JSON files made by its offline tool. This screen makes the same file from
your books, tells you which vouchers would make the file invalid, and keeps the ARN (the portal's
acknowledgement) once you have filed.

> **Good to know:** A return filed from a clean file never comes back with "errors in the JSON". The Not Ready
> list is that check, done before you upload.

## Open it

Press `Alt+G`, type `GST Returns – Export JSON`, `Enter` (or Gateway → `D` → `G` → `J`). It opens on GSTR-1 for
the current month; press `F4` (Return) to switch to GSTR-3B.

![GSTR-1 Export JSON screen with the Returns Summary, Return View (JSON) tables and Return Status](/tally-doc/shots/gst-export-json.webp)

The top shows **Return**, **Period** (`Dec-2026 (122026)`, the portal's MMYYYY), **Status** (Not Filed, or Filed
with the ARN), **Ready** and **Not ready** counts.

## Return View (JSON)

GSTR-1 rows, each with its **Table** and the count of vouchers: B2B Invoices (4A, 4B, 6B, 6C), B2C (Large)
Invoices (5), Credit/Debit Notes (Registered / Unregistered) (9B), B2C (Small) Invoices (7), Exports Invoices
(6A), Tax Liability (Advances Received) (11A), Adjustment of Advances (11B), Nil Rated, Exempted and Non-GST
Supplies (8A–8D), HSN/SAC Summary - B2B and - B2C (12), Documents Issued (13). `Enter` opens the matching
report section.

GSTR-3B rows: 3.1(a)–(e), 3.2 (unregistered persons and composition taxable persons), 4(A)(1) Import of goods,
4(A)(2) Import of services, 4(A)(3) reverse charge, 4(A)(5) All other ITC, 4(B)(2), 4(C), Table 5 (exempt/nil and
non-GST inward), 5.1 Interest and Late fee (from your Stat Adjustment journals).

## Steps: file GSTR-1 for a month

1. Press `Alt+F2` and set the month (for QRMP, a full quarter such as 1-Apr to 30-Jun).
2. If **Not ready** is above 0, press `Ctrl+J`. The **Not Ready for Filing** list shows each voucher with
   **Correction needed** and **Correct in** (Voucher, Ledger, Stock Item, Unit, Company or Shipping Bill).
   Press `Enter` on a line: the right form opens; fix it and press `Ctrl+A`. Come back with `Esc`.
3. When the list says "All the vouchers are ready for filing.", press `Alt+J` (Export JSON).
4. The file `returns_122026_R1_27AABCS1429B1Z5.json` is downloaded (GSTR-1 JSON version GST3.2.2). The message
   says "… exported to … Upload it on the GST portal."
5. On the portal, upload the file in **Returns → GSTR-1 → Prepare offline → Upload**, check the summary and file.
6. Back in the app press `F8` (Filing Status): set **Filed on the GST portal** to Yes, type the 15-character
   **ARN** and the **Date of Filing**, press `Ctrl+A`. The status reads "Filed · ARN AA2704260123456".

![Not Ready for Filing list with the correction needed and where to correct it](/tally-doc/shots/gst-not-ready.webp)

GSTR-3B works the same way with `F4`. Its file keeps the report's figures even when some vouchers are
Uncertain; the confirm box asks "Export GSTR-3B with the figures of the report?".

### Errors and warnings

- **Errors** keep a voucher out of the GSTR-1 file (you can still export the rest: "Export GSTR-1 without
  these 3 voucher(s) (12 ready)?"). A company-level error (GST off, invalid GSTIN) blocks the export.
- **Warnings** are included but listed: "Shipping bill (port code, no., date) is not entered", "UQC is not set
  for the unit … (reported as OTH)".

The full list of messages is in [Common GST errors](/tally/doc/gst/common-errors).

## Filing Status box (F8)

| Field                   | What to enter                                    | Example         |
| ----------------------- | ------------------------------------------------ | --------------- |
| Filed on the GST portal | `Yes` after filing; `No` to undo a mistake       | Yes             |
| ARN                     | The 15-character acknowledgement from the portal | AA2704260123456 |
| Date of Filing          | The date on the acknowledgement                  | 11-Jan-2027     |

## Return Filing Status (F5 or Go To)

Press `F5` (Return Status), or `Alt+G` → `Return Filing Status`. One row per month of the financial year with
**Status**, **ARN** and **Filed On** for GSTR-1 and GSTR-3B. Press `F8` on a month to mark it filed or not
filed; a quarterly GSTR-1 filing covers its three months.

![Return Filing Status listing each month with the GSTR-1 and GSTR-3B status](/tally-doc/shots/gst-return-status.webp)

> **Good to know:** Once a period is marked filed, saving a voucher dated in it warns "GSTR-1 for Dec-2026 is
> filed (ARN …): this voucher changes a filed return." Amend on the portal if you go ahead.

## Keys

| Key             | Action                                                                                             |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `F4`            | Select Return: GSTR-1 or GSTR-3B.                                                                  |
| `F5`            | Return Filing Status for the financial year.                                                       |
| `F8`            | Filing Status of this period (ARN and date).                                                       |
| `Alt+J`         | Export the JSON.                                                                                   |
| `Ctrl+J`        | Not Ready for Filing list.                                                                         |
| `Ctrl+H`        | Change View: GSTR-1/3B Export JSON, Return Filing Status, Challan Reconciliation, GSTR-1, GSTR-3B. |
| `F2` / `Alt+F2` | Period.                                                                                            |

## If something goes wrong

- **"GSTR-1 is filed for a month (or a quarter under QRMP): change the period with Alt+F2"**: the period is not
  a calendar month or a whole quarter.
- **"Company: GSTIN/UIN … wrong check digit — Alt+K → Alter company."**: the 15th character of your GSTIN is
  wrong. The sample company's GSTINs are made-up numbers, so this appears there; type your real GSTIN in your
  own company.
- **"ARN must have 15 letters and digits"**: copy the ARN from the portal's acknowledgement.
- **The portal rejects the file**: open it in the offline tool first; it names the table and line. Most causes
  are a date outside the period or a GSTIN the portal has cancelled.

## Next steps

- [GSTR-1](/tally/doc/gst/gstr-1) — Check the tables before you export.
- [GSTR-3B](/tally/doc/gst/gstr-3b) — The summary return and the cash to pay.
- [GST payment, set-off and challans](/tally/doc/gst/gst-payment) — Record the payment after filing.
- [Common GST errors](/tally/doc/gst/common-errors) — Every "Not ready" message and its fix.
