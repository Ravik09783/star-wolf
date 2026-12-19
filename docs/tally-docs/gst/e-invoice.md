---
title: e-Invoice
description: The e-Invoice register: which invoices need an IRN, the INV-01 JSON for the IRP, entering the IRN and Ack No. back, and what prints.
order: 100
keywords: [e-invoice, einvoice, irn, ack no, irp, inv-01, json, b2b, turnover, 5 crore, qr code, cancelled irn, 30 days, alt+e]
goto: [e-Invoice]
screens: [report.einvoice]
keys: [Alt+E, Space, Ctrl+J]
---

An **e-invoice** is a B2B invoice that has been registered on the government's Invoice Registration Portal
(IRP), which returns an **IRN** (a 64-character reference), an **Ack No.** and a signed QR code. Businesses
above the turnover limit (₹5 crore since 1-Aug-2023) must do this for every B2B, SEZ and export document.

> **Good to know:** A B2B invoice without an IRN is not a valid invoice for a business that must e-invoice.
> The register tells you which documents are still pending.

## What the app does, honestly

- It lists every document that needs an IRN, checks that the data the IRP wants is complete, and exports the
  **INV-01 v1.1 JSON** for the IRP's bulk upload tool.
- It does **not** talk to the IRP. You upload the file on the portal, then type the IRN, Ack No. and Ack Date
  back into the app. The printed invoice then shows the IRN line; the IRP's signed QR image is not stored or
  printed by the app.

## Open the register

Press `Alt+G`, type `e-Invoice`, `Enter` (or Gateway → `D` → `G` → `E`).

![e-Invoice register with Pending, IRN Generated and Cancelled counts and the list of B2B invoices](/tally-doc/shots/gst-einvoice.webp)

The top shows **Pending**, **IRN Generated** and **Cancelled** counts. Columns: Date, Particulars, GSTIN/UIN,
Vch Type, Vch No., **Doc / Supply** (`INV`, `CRN`, `DBN` · `B2B`, `SEZWP`, `SEZWOP`, `EXPWP`, `EXPWOP`), Taxable
Value, Tax Amount, Invoice Value, **Status** (IRN Pending / IRN Generated / IRN Cancelled), Ack No. & Date.

Only documents to **registered** parties, SEZ units and exports are listed: Sales, Credit Notes and Debit Notes
on the sales side. B2C sales and bills of supply (only exempt lines) never need an IRN.

## Does e-invoicing apply to me?

The **e-Invoicing applicable** field in Company Alteration decides:

- **Auto**: the app looks at the turnover of every earlier financial year in these books (from 2017-18). If any
  year is above the limit in force on the document date (₹5 crore today), e-invoicing applies. A banner on the
  screen explains the result, for example "no earlier financial year in these books has a turnover above Rs. 5
  crore. If one did, set e-Invoicing applicable to Yes…".
- **Yes** / **No**: your choice wins. An SEZ unit is exempt under Auto; an SEZ developer sets Yes.

When it does not apply, `Alt+E` says "e-Invoicing is not applicable: …" and exports nothing.

## Export the JSON for the IRP (Alt+E)

1. Set the period with `F2` (for example this week).
2. Optionally mark documents with `Space`; without a selection every pending document in the view is taken.
3. Press `Alt+E` (Export JSON). If some documents lack data, the **e-Invoice — Information Required** box lists
   them (for example "Pincode of Pune Retail Mart is not specified", "HSN/SAC of … is not specified", "Company
   address is not specified", "Document number must be 1-16 characters…"). Answer `Y` to export the ready ones.
4. The file `eInvoice_<GSTIN>_<from>_<to>.json` is downloaded. Upload it in the IRP bulk tool.

> **Warning:** With aggregate turnover of ₹10 crore or more, the IRP refuses documents older than 30 days. The
> app flags these: "Document is more than 30 days old…".

## Enter the IRN (Enter)

1. Move to the document and press `Enter`. The **e-Invoice Details** box shows the document and asks for
   **IRN** (64 characters), **Ack No.** (digits), **Ack Date** and **IRN Cancelled** (Yes/No).
2. Press `Ctrl+A`. The status becomes **IRN Generated** and `Ctrl+P` on the voucher prints
   "IRN : … Ack No. : … Ack Date : …" above the invoice header.

![e-Invoice Details box with IRN, Ack No., Ack Date and IRN Cancelled](/tally-doc/shots/gst-einvoice-details.webp)

If the IRP cancels an IRN (within 24 hours), open the same box and set **IRN Cancelled** to Yes; the print adds
"(IRN Cancelled)" and the register counts it under Cancelled.

## Views and keys

| Key                | Action                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `F2` / `Alt+F2`    | Period.                                                                                       |
| `Ctrl+H`           | Change View: All Documents, IRN Pending, IRN Generated, IRN Cancelled, or another GST report. |
| `Ctrl+J`           | Opens the Pending view.                                                                       |
| `Ctrl+F` / `Alt+F` | Filter by party, amount or text; show the active filter.                                      |
| `Ctrl+E`, `Ctrl+P` | Export or print the register.                                                                 |

## If something goes wrong

- **"IRN must be the 64-character reference number from the IRP."**: paste the full IRN, not the Ack No.
- **A B2B invoice is missing from the list**: the party has no GSTIN (it is B2C), or the voucher is cancelled
  or optional.
- **Status stays Pending after upload**: the app cannot know; enter the IRN with `Enter`.

## Next steps

- [e-Way Bill](/tally/doc/gst/e-way-bill) — The permit for moving the goods.
- [GST on a sales invoice](/tally/doc/gst/sales-invoice) — The invoice that gets the IRN.
- [Enable GST in the company](/tally/doc/gst/enable-gst) — The e-Invoicing applicable setting.
