---
title: GSTR-2A and GSTR-2B reconciliation
description: Import the GSTR-2A or GSTR-2B JSON downloaded from the portal and match it with your purchases: matched, mismatched, only in portal, only in books.
order: 170
keywords: [gstr-2a, gstr-2b, reconciliation, import, alt+o, portal json, matched, mismatched, available only in portal, available only in books, itc difference, supplier filed, alt+d]
goto: [GSTR-2A, GSTR-2B]
screens: [report.gstr2a, report.gstr2b]
keys: [Alt+O, Alt+D, Ctrl+J, Ctrl+H]
---

GSTR-2A and GSTR-2B are statements the portal prepares **for you** from what your suppliers filed. You may
claim ITC only for invoices that appear in GSTR-2B. This screen compares them with your purchase vouchers.

> **Good to know:** Credit claimed for an invoice the supplier never filed is reversed with interest later.
> Matching each month catches it while the supplier can still correct it. GSTR-2A changes as suppliers file;
> GSTR-2B is frozen on the 14th of the next month. Use 2B for the claim and 2A to chase suppliers.

## Open it

Press `Alt+G`, type `GSTR-2B` (or `GSTR-2A`), `Enter` (or Gateway → `D` → `G` → `B` / `A`). Set the month with `F2`.

![GSTR-2B reconciliation summary before an import: counts, reconciliation status and ITC comparison](/tally-doc/shots/gst-gstr2b.webp)

The top says **GSTR-2B imported: Not imported** until you import a file. The table shows:

- **Returns Summary**: vouchers in Books (purchases, purchase debit/credit notes of registered suppliers) and
  invoices/notes in the Portal file.
- **Reconciliation Status**: **Matched**, **Mismatched**, **Available only in Portal**, **Available only in Books**,
  each with count and amounts. `Enter` opens the list.
- **Input Tax Credit**: As per Portal, As per Books, and the **Difference**.

## Steps: import and reconcile

1. On the GST portal download the month's GSTR-2B as JSON (Returns → GSTR-2B → Download → Generate JSON file).
2. In the app press `Alt+O` (Import Portal File) and choose the file. The app reads 2A (`b2b`, `cdn`) or 2B
   (`docdata`) layouts; if the file's GSTIN is not yours it asks "The file is for GSTIN …, not …. Import anyway?",
   and if the period was imported before, "… is already imported. Replace it?".
3. The message says "Imported 23 invoice(s)/note(s) of GSTR-2B for Nov-2026" and the period moves to that month.
4. Press `Enter` on **Mismatched**. Each line shows the supplier, GSTIN, invoice no., your voucher, and the
   differences ("Differences: SGST 450.00 vs 405.00", date, taxable value). `Enter` opens your voucher.
5. Press `Enter` on **Available only in Portal**: invoices suppliers filed that you have not entered (or entered
   with another number). **Available only in Books**: your entries the supplier has not filed yet; do not claim
   their credit this month.

The imported data is kept with the company (large files are split into parts). `Alt+D` (Delete Portal Data)
removes the period's import after a confirm.

## How matching works

1. Same supplier GSTIN and the same invoice number (spaces, dashes and case ignored), invoice versus invoice or
   note versus note.
2. Otherwise, the same supplier with the same taxable value and tax (within ₹1), nearest date.
3. Anything left is "only in Portal" or "only in Books". A matched pair with any difference in date, value or a
   tax head is **Mismatched**, and the differences are listed.

Your purchase's **Supplier Invoice No.** and **Reference date** are what the portal invoice is compared with, so
type them exactly as on the supplier's bill.

## Keys

| Key             | Action                                                                            |
| --------------- | --------------------------------------------------------------------------------- |
| `Alt+O`         | Import the portal JSON.                                                           |
| `Alt+D`         | Delete the imported data of the period.                                           |
| `Ctrl+J`        | Exception Reports: Mismatched, Available only in Portal, Available only in Books. |
| `Ctrl+H`        | Change View: the other statement and the other GST reports.                       |
| `F2` / `Alt+F2` | Period.                                                                           |
| `Ctrl+F`        | Filter the lists.                                                                 |

## If something goes wrong

- **"Not reconciled: …" in the import message**: parts of the file the app does not use (for example ISD or
  import data). The rest is imported.
- **Everything is "Available only in Books"**: nothing imported for this period, or the period on screen is not
  the file's month.
- **An invoice matches the wrong voucher**: the invoice numbers were typed differently; correct the Supplier
  Invoice No. on your purchase.

## Next steps

- [Purchases and input credit](/tally/doc/gst/purchases-itc) — Enter purchases so they match the portal.
- [GSTR-9](/tally/doc/gst/gstr-9) — Table 8A is filled from this import.
- [GSTR-3B](/tally/doc/gst/gstr-3b) — Claim only the credit that is matched.
