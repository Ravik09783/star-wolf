---
title: Enable GST in the company
description: Switch GST on in F11, then enter the GSTIN, registration type, LUT and e-invoicing setting in Company Alteration.
order: 20
keywords: [enable gst, f11, features, gstin, registration type, regular, composition, lut, bond, e-invoicing, upi, qr, statutory details, alt+k]
screens: [company.alter]
keys: [F11, Alt+K]
---

GST is a company feature. Until it is on, the voucher screens add no tax rows, the master forms hide the GST
fields and the GST Reports menu is missing.

> **Good to know:** The GSTIN and state you enter here appear on every printed invoice and in every JSON file.
> A wrong state code makes the portal reject the whole return.

## Step 1: switch GST on (F11)

1. From the Gateway press `F11` (Features). The **Company Features** screen opens with the sections
   Accounting, Inventory, Taxation, Payroll and Edit Log.
2. Move to **Taxation → Enable Goods and Services Tax (GST)** and type `Y` (Yes).
3. Press `Ctrl+A` to save. You are back at the Gateway; `D` → `G` now opens GST Reports.

![Company Features screen with the Taxation section and Enable GST](/tally-doc/shots/gst-features-f11.webp)

> **Good to know:** Switching a feature off later only hides its fields and reports. Data already entered is kept.

## Step 2: fill the GST details (Alt+K → Alter)

1. Press `Alt+K` (Company), then `A` (Alter). The **Company Alteration** screen opens.
2. Go down to **Statutory Details**. Shortcut: from the Gateway press `A` (Alter) and pick **GST Details**
   under Statutory Details; it opens the same screen at this section.
3. Fill the fields in the table below and press `Ctrl+A`.

![Company Alteration with the Statutory Details: GST, registration type, GSTIN, LUT, e-invoicing](/tally-doc/shots/gst-company-settings.webp)

| Field                               | What to enter                                                                                                                                                                                                                                                     | Example                                |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Enable Goods and Services Tax (GST) | `Yes` (same switch as F11).                                                                                                                                                                                                                                       | Yes                                    |
| Registration type                   | **Regular** (normal dealer: GSTR-1 and GSTR-3B), **Composition** (flat-rate dealer: CMP-08 and GSTR-4) or **Unregistered/Consumer** (no GSTIN; no returns).                                                                                                       | Regular                                |
| GSTIN/UIN                           | Your 15-character GSTIN. The app checks the format and that the first two digits match your **State** ("GSTIN/UIN must begin with 27 for Maharashtra"). The Export JSON screen also checks the last character (check digit).                                      | 27AABCS1429B1Z5                        |
| LUT / Bond No.                      | Only if you export or sell to SEZ without charging IGST. Then also **Date of LUT / Bond**, **Valid from** and **Valid to**. A LUT without "Valid to" is treated as valid up to 31 March of its financial year. See [Exports and SEZ](/tally/doc/gst/exports-lut). | AD270326000123X, 1-Apr-26 to 31-Mar-27 |
| e-Invoicing applicable              | **Auto (turnover above Rs. 5 crore)** lets the app decide from the turnover of earlier years in these books; **Yes** or **No** overrides it. Shown for Regular registration only. See [e-Invoice](/tally/doc/gst/e-invoice).                                      | Auto (turnover above Rs. 5 crore)      |
| PAN/Income tax no.                  | 10 characters, printed on the invoice.                                                                                                                                                                                                                            | AABCS1429B                             |
| UPI ID (VPA), Payee name            | Optional. A "Scan to pay" QR with the invoice amount is printed on domestic sales invoices (not on exports).                                                                                                                                                      | starwolf.garments@okhdfcbank           |

The sample company (Sample Garments Pvt. Ltd.) is a Regular dealer in Maharashtra with GSTIN `27AABCS1429B1Z5`.

## Monthly or quarterly (periodicity)

There is no separate setting. GSTR-3B is always a month. For GSTR-1 the Export JSON screen accepts either a
month or a full quarter (Apr–Jun, Jul–Sep, Oct–Dec, Jan–Mar) as the period, so a QRMP dealer sets the quarter
with `Alt+F2` before exporting. See [Export return JSON](/tally/doc/gst/export-json).

## Composition dealers

Set **Registration type** to Composition. The CMP-08 and GSTR-4 screens then fill; the composition category
(the rate) is chosen with `F12` on those screens. See [CMP-08 and GSTR-4](/tally/doc/gst/composition).

## If something goes wrong

- **"Invalid GSTIN/UIN (15 characters, e.g. 27AABCS1429B1Z5)"**: the format is wrong. Pattern: 2 digits, 5
  letters, 4 digits, 1 letter, 1 letter or digit, `Z`, 1 letter or digit.
- **The GST Reports menu is missing**: GST is off in F11, or you are not inside a company.
- **The e-Invoicing field is missing**: it shows only for Registration type Regular.

## Next steps

- [GST rates and HSN on masters](/tally/doc/gst/gst-rates) — Put rates and HSN on your items and ledgers.
- [GST on a sales invoice](/tally/doc/gst/sales-invoice) — Make the first GST bill.
- [Company & data safety](/tally/doc/company) — The rest of the company settings.
