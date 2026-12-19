---
title: e-Way Bill
description: The e-Way Bill register: which vouchers need one, the threshold, transporter and vehicle details, the NIC bulk JSON and the printed number.
order: 110
keywords: [e-way bill, eway, ewb, transport, vehicle, transporter id, distance, valid upto, 50000, threshold, nic json, bulk generation, delivery note, job work, challan, f12, alt+e]
goto: [e-Way Bill]
screens: [report.eway-bill]
keys: [Alt+E, F12, Space, Ctrl+J]
---

An **e-way bill** is the electronic permit needed to move goods worth more than ₹50,000 in one consignment.
It is generated on the e-way bill portal from the invoice or delivery challan and carries a 12-digit number
and a validity.

> **Good to know:** Goods on the road without an e-way bill can be detained and penalised. The register shows
> which consignments still need one before the truck leaves.

## What the app does, honestly

- It finds every voucher that moves goods, compares the consignment value with the threshold, lists what is
  pending, and exports the **NIC bulk-generation JSON** (version 1.0.0621).
- It does **not** generate the bill. You upload the JSON on the e-way bill portal and type the number, date and
  validity back with `Enter`. The invoice print then shows the **e-Way Bill No.** in the dispatch box.

## Open the register

Press `Alt+G`, type `e-Way Bill`, `Enter` (or Gateway → `D` → `G` → `W`).

![e-Way Bill register with Pending, Generated, Not Applicable and Threshold at the top](/tally-doc/shots/gst-eway-bill.webp)

The top shows **Pending**, **Generated**, **Not Applicable** and the **Threshold** (₹50,000.00). Columns: Date,
Particulars, Vch Type, Vch No., **Doc Type** (`INV` tax invoice, `BIL` bill of supply, `CHL` delivery challan),
**Value (incl. tax)**, **Status**, e-Way Bill No., Valid Upto, Distance (km).

## Which vouchers are listed

Sales, Purchase, Credit Note, Debit Note, Delivery Note, Receipt Note, Rejections In/Out and the job-work
challans Material Out / Material In. For each the app adds up the goods lines (not services) with their tax:

- **Pending**: the consignment value **exceeds** the threshold (₹52,500 yes, ₹50,000 no). Exempt goods billed
  with taxable ones are left out of the value.
- **Not Applicable**: below the threshold, or no goods ("services / ledgers only").
- Goods sent to a **job worker in another State** (Material Out) always need one, whatever the value.
- Cancelled and optional vouchers are skipped.

The JSON carries the supply type (outward/inward), sub-type (supply, export, import, job work, job work
returns, sales return…), document type and both addresses with state codes and pincodes.

## Enter the bill details (Enter)

1. Move to the voucher and press `Enter`. The **e-Way Bill Details** box shows the voucher, party and value.
2. Fill **e-Way Bill No.** (12 digits), **e-Way Bill Date**, **Valid Upto** (the app suggests one day per 200 km
   from the distance), **Transporter ID** (15 characters), **Transporter Name**, **Mode** (Road, Rail, Air,
   Ship), **Vehicle No.** and **Approx. distance (km)**.
3. Press `Ctrl+A`. The status becomes **e-Way Bill Generated**.

![e-Way Bill Details box with number, dates, transporter, mode, vehicle and distance](/tally-doc/shots/gst-eway-details.webp)

You can also fill only the transporter, vehicle and distance before exporting: the portal needs the distance.

## Export the JSON (Alt+E)

1. Mark the vouchers with `Space`, or leave none marked to take every pending voucher in the view.
2. Press `Alt+E` (Export JSON). The **e-Way Bill — Information Required** box lists missing data, for example
   "Approximate distance (km) is not specified", "Pincode of Shah Fabrics is not specified", "Company pincode is
   not specified", "Vehicle number is invalid". Answer `Y` to export the ready ones.
3. The file `eWayBill_<GSTIN>_<from>_<to>.json` is downloaded; upload it in the portal's bulk generation tool.

## Change the threshold (F12)

Press `F12` (Configure). In **Threshold limit for e-Way Bill** type the value your State uses (for example
`100000` where the intra-state limit is ₹1,00,000) and press `Ctrl+A`. The message confirms "e-Way Bill
threshold set to ₹ 1,00,000.00" and the statuses are recalculated.

## Views and keys

| Key                | Action                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| `F2` / `Alt+F2`    | Period.                                                                                          |
| `Ctrl+H`           | Change View: All Vouchers, e-Way Bill Pending, Generated, Not Applicable, or another GST report. |
| `Ctrl+J`           | Opens the Pending view.                                                                          |
| `Ctrl+F` / `Alt+F` | Filter; show the active filter.                                                                  |
| `Ctrl+E`, `Ctrl+P` | Export or print the register.                                                                    |

## If something goes wrong

- **"e-Way Bill No. must be 12 digits."** / **"Valid Upto cannot be before the e-Way Bill date."**: fix the entry.
- **A purchase is Pending**: inward movements need an e-way bill too when the supplier did not make one.
  Enter the supplier's bill number or leave it; it does not affect the returns.
- **Status Not Applicable but goods were moved**: the value is at or below the threshold; the law needs a bill
  only when the value exceeds it.

## Next steps

- [e-Invoice](/tally/doc/gst/e-invoice) — The IRN for B2B invoices.
- [Stock & inventory](/tally/doc/inventory) — Delivery notes, job work challans and godowns.
- [Common GST errors](/tally/doc/gst/common-errors) — The "Information Required" messages.
