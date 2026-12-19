---
title: HSN/SAC Summary
description: Sales or purchases totalled by HSN/SAC code with quantity, UQC and tax, as GSTR-1 Table 12 and GSTR-9 Tables 17–18 need.
order: 140
keywords: [hsn, sac, hsn summary, table 12, uqc, quantity, outward, inward, f5, 4 digits, 6 digits, turnover]
goto: [HSN/SAC Summary]
screens: [report.gst-hsn]
keys: [F5, F2, Ctrl+F]
---

HSN (Harmonised System of Nomenclature) is the code of a product; SAC is the same for a service. GSTR-1
Table 12 wants your sales totalled by code, and GSTR-9 wants both sales and purchases. This screen is that
table.

> **Good to know:** The portal rejects a GSTR-1 whose HSN table does not add up to the invoices. Here you see
> the table before you export.

## Open it

Press `Alt+G`, type `HSN/SAC Summary`, `Enter` (or Gateway → `D` → `G` → `H`). It opens on **Outward Supplies**;
press `F5` to switch to **Inward Supplies** and back.

![HSN/SAC Summary of outward supplies by code with quantity, rate and tax](/tally-doc/shots/gst-hsn-summary.webp)

| Column                                                               | Meaning                                                                             |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| HSN/SAC                                                              | The code from the item, group or ledger. Blank codes group under "(Not specified)". |
| Description                                                          | The first item's name for that code (for example 6103 Track Pants).                 |
| UQC                                                                  | GST unit code of the item's unit, like `PCS-PIECES`; `NA` for services.             |
| Total Quantity                                                       | Sum of billed quantities (sales minus credit notes).                                |
| Rate                                                                 | GST rate of the group (a code sold at two rates shows two rows).                    |
| Taxable Value, IGST, CGST, SGST/UTGST, Cess, Tax Amount, Total Value | The money columns.                                                                  |

`Enter` on a row opens **HSN/SAC Vouchers** for that code: Date, Particulars, Vch Type, Vch No., Quantity,
Rate and tax. `Enter` again opens the voucher.

## Rules the app applies

- **4, 6 or 8 digits.** When your aggregate turnover of the previous year is above ₹5 crore, 6 digits are
  required; the Export JSON screen flags "HSN/SAC … must have at least 6 digits".
- **B2B and B2C split**: the GSTR-1 JSON reports Table 12 in two blocks (HSN/SAC Summary - B2B and - B2C), as the
  portal requires since May 2025. Both are shown on the Export JSON screen.
- **Services** (SAC 99…, or Type of Supply = Services) carry no quantity or UQC.
- A unit without a GST UQC is reported as `OTH` with a warning; set the UQC on the Unit master.

## Keys

| Key                | Action                                                 |
| ------------------ | ------------------------------------------------------ |
| `F5`               | Outward Supplies ↔ Inward Supplies.                    |
| `F2` / `Alt+F2`    | Period.                                                |
| `Ctrl+H`           | Change View: GSTR-1, GSTR-3B, the other HSN direction. |
| `Ctrl+F`           | Filter; `Alt+F` shows the filter.                      |
| `Ctrl+E`, `Ctrl+P` | Export or print.                                       |

## If something goes wrong

- **A "(Not specified)" row**: items or ledgers without HSN. Fix them in [GST Rate Setup](/tally/doc/gst/gst-rate-setup).
- **Two rows for one code**: the code is sold at two rates (for example slab-wise apparel: 5% and 18%). Correct.
- **Quantity looks wrong**: the UQC of the unit differs (Mtr versus Pcs) or free quantity was billed.

## Next steps

- [GSTR-1](/tally/doc/gst/gstr-1) — The return this table belongs to.
- [GST rates and HSN on masters](/tally/doc/gst/gst-rates) — Set or correct an HSN code.
- [GSTR-9](/tally/doc/gst/gstr-9) — Tables 17 and 18 use the same summary for the year.
