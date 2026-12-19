---
title: Exports and SEZ under LUT
description: Bill an overseas or SEZ customer without IGST under your LUT or bond, or with payment of IGST, and see where it lands in the returns.
order: 60
keywords: [export, sez, lut, bond, zero rated, igst, with payment of igst, wopay, wpay, sewop, sewp, shipping bill, port code, rfd-11, endorsement, overseas]
screens: [voucher.entry, company.alter]
keys: [Ctrl+I]
---

Exports and supplies to an SEZ are **zero-rated**: either you charge no IGST under a Letter of Undertaking
(LUT) or bond, or you charge IGST and claim it back. The app handles both from one field on the invoice.

> **Good to know:** An export invoice with CGST/SGST on it is wrong in the return and on the customer's desk.
> The LUT settings make the invoice come out clean by itself.

## Before you start

1. Enter the LUT in **Company Alteration** (`Alt+K` → `A` → Statutory Details): **LUT / Bond No.**, **Date of LUT /
   Bond**, **Valid from** and **Valid to**. A LUT is given for one financial year (RFD-11), so an empty "Valid
   to" means 31 March of the year it starts in.
2. Make the customer's ledger an export or SEZ party: **Registration type** `Overseas` (or a **Country** other
   than India) for an export customer; `Regular - SEZ` with the GSTIN for an SEZ unit.

## Steps: export under LUT (no IGST)

1. Press `V`, then `F8` (Sales), pick the overseas party, the sales ledger and the items as usual.
2. Press `Ctrl+I` (Party Details). **Export Type** already reads **Under LUT / Bond** because the company's LUT
   covers the invoice date. Press `Esc`.
3. Press `Enter` on the empty item line. No GST rows are added; the total equals the goods value.
4. Press `Ctrl+A`. Print with `Ctrl+P`: the invoice carries the endorsement
   "SUPPLY MEANT FOR EXPORT UNDER LUT NO. … WITHOUT PAYMENT OF INTEGRATED TAX" and no "Integrated Tax" column.
   No UPI QR is printed on exports.

## Steps: export with payment of IGST

1. On the invoice press `Ctrl+I`, move to **Export Type**, press `Enter` and pick **With payment of IGST**.
   **Place of Supply** changes to **Other Countries**. Press `Ctrl+A`.
2. The **Output IGST** row is added at the item rate (₹150.00 on ₹3,000 at 5%). The print says "SUPPLY MEANT
   FOR EXPORT ON PAYMENT OF INTEGRATED TAX" and shows the Integrated Tax column.

For an SEZ party the field is called **SEZ Supply** and works the same way.

## Where it goes

| Case                        | GSTR-1                             | GSTR-3B | GSTR-9  |
| --------------------------- | ---------------------------------- | ------- | ------- |
| Export under LUT            | Table 6A, export type `WOPAY`      | 3.1(b)  | 5A      |
| Export with payment of IGST | Table 6A, `WPAY`, with the IGST    | 3.1(b)  | 4C      |
| SEZ under LUT / with IGST   | Table 6B with `SEWOP` / `SEWP`     | 3.1(b)  | 5B / 4D |
| Credit note on an export    | Table 9B (unregistered), same rate | 3.1(b)  | 5H      |

The e-Invoice register marks these documents `EXPWOP`, `EXPWP`, `SEZWOP` or `SEZWP`.

## Shipping bill (Table 6A)

GSTR-1 wants the shipping bill of each export. In **GST Returns – Export JSON** the export invoice shows the
warning "Shipping bill (port code, no., date) is not entered". Press `Enter` on it: the **Shipping Bill Details**
box asks for the **Port code** (6 letters/digits, for example `INNSA1`), the **Shipping bill no.** (up to 7
digits) and its **date**. `Ctrl+A` saves it on the voucher. The warning does not block the export; you can add
the bill later.

## If something goes wrong

- **"No LUT / Bond is set in the company GST details (Alt+K → Alter); export under LUT needs one."**: enter the
  LUT first, or choose With payment of IGST.
- **"Invoice date … is outside the LUT / Bond validity (…)"**: the LUT has expired. Enter the new year's LUT, or
  the invoice is taxed. The Export Type field stays empty until you choose.
- **The invoice still shows CGST/SGST**: the party is not Overseas / SEZ. Fix the ledger's Registration type
  or Country, or set GST Registration Type in `Ctrl+I`.
- **Export Type is missing in Party Details**: it shows only for export or SEZ parties.

## Next steps

- [GST on a sales invoice](/tally/doc/gst/sales-invoice) — The ordinary domestic invoice.
- [Export return JSON and filing status](/tally/doc/gst/export-json) — Add the shipping bill and file Table 6A.
- [e-Invoice](/tally/doc/gst/e-invoice) — Exports need an IRN too when e-invoicing applies.
