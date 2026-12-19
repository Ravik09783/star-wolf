---
title: Common GST errors and fixes
description: Every GST message the app shows, what it means and where to fix it: GSTIN, state code, HSN, rate mismatch, place of supply, invoice numbers.
order: 200
keywords: [error, uncertain, not ready, wrong check digit, state code, hsn missing, rate mismatch, tax does not match, place of supply, invoice number, duplicate, uqc, shipping bill, filed return, fix]
---

Most GST problems are one wrong field on a ledger or item. The app names the problem and, in the Export JSON
screen, the master to fix. This page lists the messages in one place.

> **Good to know:** A fix on the master repairs every voucher that uses it; a fix on one voucher repairs one.

## Party and GSTIN

| Message                                                                         | Meaning and fix                                                                                                                                            |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Invalid GSTIN/UIN of the party                                                  | Not 15 characters in the GSTIN pattern. Alter the ledger (Gateway → `A` → `L`), retype the GSTIN; `Alt+L` checks it.                                       |
| Party GSTIN/UIN 27AAGCP7314L1Z9: wrong check digit                              | The 15th character does not match the first 14. Copy the GSTIN from the party's invoice or the portal search. (The sample company's numbers trigger this.) |
| GSTIN/UIN "…" has an unknown state code                                         | The first two digits are not a GST state code. Fix the GSTIN.                                                                                              |
| GSTIN/UIN must begin with 27 for Maharashtra (company form)                     | The company's GSTIN and State disagree. Correct whichever is wrong in Company Alteration.                                                                  |
| GSTIN/UIN of the party is not specified (registration type is not Unregistered) | A Regular / Composition / SEZ party without GSTIN. Enter it, or set the Registration type to Unregistered/Consumer.                                        |
| Company: GSTIN/UIN is not specified / wrong check digit                         | `Alt+K` → `A` → GSTIN/UIN. Blocks every JSON export until fixed.                                                                                           |

## Place of supply and tax type

| Message                                                   | Meaning and fix                                                                                                                                                                             |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type of tax does not match the place of supply            | IGST charged on a same-state sale, or CGST/SGST on another state. Open the voucher, `Ctrl+I`, check **Place of Supply** and the party's **State**, then re-save so the rows are recomputed. |
| Place of supply is not specified / "…" is not a GST state | The party ledger has no State, or a free-text place. Set the State on the ledger (Mailing Details) or in `Ctrl+I`.                                                                          |

## Rates and HSN

| Message                                                                                             | Meaning and fix                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HSN/SAC is not specified                                                                            | A taxable line whose item, group and ledger have no HSN. Set it on the item ([GST Rate Setup](/tally/doc/gst/gst-rate-setup)).                                       |
| HSN/SAC "620" must have 4, 6 or 8 digits                                                            | Wrong length. Correct the code.                                                                                                                                      |
| HSN/SAC "6204" must have at least 6 digits (aggregate turnover of the previous year above ₹5 crore) | Your turnover needs 6-digit codes. Extend the code on the item.                                                                                                      |
| GST rate 7% is not a GST rate (Kurta)                                                               | A rate outside 0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 7.5, 12, 18, 28, 40. Fix the item or ledger rate.                                                                      |
| Tax amount differs from the rate (expected 150.00)                                                  | The tax rows were edited by hand or the rate changed after saving. Open the voucher and re-save, or set **Applicable from** on the rate so old vouchers keep theirs. |
| GST is not charged (tax ledgers not selected)                                                       | A taxable invoice with no GST rows. Open it, press `Enter` on the empty item line so the rows are added, save.                                                       |
| UQC is not set for the unit "Mtr" (reported as OTH)                                                 | Warning. Set the **UQC** on the Unit master (for example MTR-METERS).                                                                                                |

## Invoice numbers and documents

| Message                                                                    | Meaning and fix                                                      |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Invoice No. "SG/2026/0001-A" is longer than 16 characters                  | Rule 46 allows 16. Shorten the voucher type's numbering.             |
| Invoice No. "SG 12" has characters other than letters, digits, "-" and "/" | Remove spaces and symbols.                                           |
| Invoice No. "12" is used again in this financial year (Sales, 4-May-26)    | Two outward documents with one number. Renumber one.                 |
| No taxable value (no sales/purchase ledger or item)                        | The voucher has no revenue line. Add the sales ledger or item.       |
| Shipping bill (port code, no., date) is not entered                        | Warning on exports. `Enter` on the line opens Shipping Bill Details. |
| Document is more than 30 days old: the IRP does not accept it              | e-Invoice, turnover ₹10 crore+. Report invoices within 30 days.      |

## Company and period

| Message                                                                                                   | Fix                                                                                |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| GST is not enabled for this company (F11: Features)                                                       | `F11` → Enable GST.                                                                |
| GSTR-1 is filed for a month (or a quarter under QRMP): change the period with Alt+F2                      | Set a calendar month or a full quarter.                                            |
| GSTR-1 for Dec-2026 is filed (ARN …): this voucher changes a filed return.                                | Warning on save. Continue only if you will amend on the portal.                    |
| e-Invoicing is not applicable: no earlier financial year in these books has a turnover above Rs. 5 crore… | Set e-Invoicing applicable to Yes in Company Alteration if the law applies to you. |
| Composition category is not set: 1% of the turnover in the State is assumed                               | `F12` on CMP-08.                                                                   |

## e-Way Bill and e-Invoice "Information Required"

Company GSTIN / pincode / address not specified → Company Alteration. Pincode / State / GSTIN / Address of a
party → the party ledger (Mailing Details). HSN/SAC of an item → the item. Approximate distance, vehicle
number (6–15 letters and digits), transporter ID (15 characters) → `Enter` on the voucher in the e-Way Bill
register. Document number rules → the voucher type's numbering.

## Next steps

- [GSTR-1](/tally/doc/gst/gstr-1) — The Uncertain Transactions list where most of these appear.
- [Export return JSON and filing status](/tally/doc/gst/export-json) — The Not Ready list with "Correct in".
- [GST rates and HSN on masters](/tally/doc/gst/gst-rates) — Fix rates and HSN at the source.
