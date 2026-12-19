---
title: Print settings
description: What changes the printed invoice or report — company details, UPI QR, LUT, bank details, paper and orientation — and what cannot be changed yet.
order: 130
keywords: [print settings, print configuration, invoice format, logo, upi id, payee, lut, bank details on invoice, address on invoice, gstin on invoice, paper size, orientation, copies]
screens: [company.alter]
keys: [Alt+K, Ctrl+A, Ctrl+E, Ctrl+P]
---

There is no separate print configuration screen. What prints comes from three places: the **company** (Alter
Company), the **masters** (party and bank ledgers, stock items) and the **voucher** itself (Party Details). This page
lists each setting and where to change it.

## Company details (`Alt+K` → `A` Alter Company)

| Field                                        | What to enter                                                                                                                                                                                                                       | Example                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Mailing name                                 | The name printed at the top of invoices and reports (the company name when blank).                                                                                                                                                  | Sample Garments Pvt. Ltd.                |
| Address, State, Pincode                      | Printed under the name. The state also decides CGST/SGST against IGST.                                                                                                                                                              | Plot No. 14, MIDC … Maharashtra - 421302 |
| GSTIN, PAN                                   | Printed as _GSTIN/UIN_, _State Name … Code_, and _Company's PAN_.                                                                                                                                                                   | 27AABCS1429B1Z5                          |
| Phone, E-mail                                | Printed as _Contact_ and _E-Mail_.                                                                                                                                                                                                  | 022-25530000                             |
| UPI ID (VPA) for payment QR                  | `name@bank`. When filled, every sales invoice and POS bill prints a QR with the bill amount and _Scan to pay Rs. … via any UPI app_. Blank = no QR. An invalid ID is refused: _UPI ID must be name@bank, e.g. starwolf@okhdfcbank_. | samplegarments@okhdfcbank                |
| Payee name                                   | Shown under the QR; defaults to the mailing name.                                                                                                                                                                                   | Sample Garments Pvt. Ltd.                |
| LUT / Bond No., Date of LUT / Bond, validity | For exporters. Export invoices dated inside the validity print the LUT endorsement and charge no IGST (unless the invoice says "With payment of IGST").                                                                             | AD2703260012345, 1-Apr-2026              |

Press `Ctrl+A` to save. The next preview reads the new values at once.

## Masters

| Field                                                | What to enter                                                                                                                                  | Example                   |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Party ledger: Mailing name, Address, State, GSTIN    | Printed in **Buyer (Bill to)** and **Consignee (Ship to)**. Alter Ledger → fill them.                                                          | Rahul Garments, Surat     |
| Bank ledger: Bank details (A/c No., IFSC, Bank Name) | The first bank ledger under **Bank Accounts** with an account number prints as **Company's Bank Details** on the saved PDF of a sales invoice. | HDFC Bank, 50200012345678 |
| Stock item: HSN/SAC, GST rate                        | Printed per line and in the HSN summary.                                                                                                       | 6204, 5 %                 |

## The voucher (`Ctrl+I` Party Details)

Consignee, Buyer's Order No., Dispatch Doc No., Dispatched through, Destination, Bill of Lading / LR-RR No.,
Motor Vehicle No., Mode/Terms of Payment, Terms of Delivery, and for exports **Under LUT / Bond** or **With payment
of IGST**. These print on that invoice only.

## Paper and layout

| Field               | What to enter                                                                                           | Example                    |
| ------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------- |
| Paper               | A4. Reports choose Landscape by themselves when they are wide (more than 5 columns).                    | _A4 Landscape (automatic)_ |
| Orientation (PDF)   | `Ctrl+E` → PDF → **Orientation**: Automatic, Portrait or Landscape.                                     | Landscape                  |
| Browser print (`P`) | Printer, paper size, margins and scale are the browser's print dialog settings.                         | Fit to page                |
| Currency symbol     | On screen and in browser printing: ₹. In saved PDFs: **"Rs."** (standard PDF fonts have no rupee sign). | Rs. 1,18,000.00            |

## Not available yet

- A company **logo** on invoices or reports.
- Choosing the number of copies or the copy titles (every print is _ORIGINAL FOR RECIPIENT_).
- Custom invoice layouts, extra fields, or a different paper size.
- Cheque printing has its own layout settings — see [Banking](/tally/doc/banking).

## Next steps

- [Print a voucher or invoice](/tally/doc/data/print-voucher) — Where each line on the invoice comes from.
- [Print a report](/tally/doc/data/print-report) — Browser print or PDF.
- [Company & data safety](/tally/doc/company) — The Alter Company screen.
- [GST](/tally/doc/gst) — Rates, e-Invoice and exports under LUT.
