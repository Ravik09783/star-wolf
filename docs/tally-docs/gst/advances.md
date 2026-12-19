---
title: Advances received with GST
description: Record an advance from a customer with GST so GSTR-1 Table 11A shows it, and adjust it against the later invoice (Table 11B).
order: 90
keywords: [advance, receipt, f6, table 11a, 11b, tax on advance, adjustment of advances, agst ref, new ref, bill-wise]
screens: [voucher.entry]
keys: [F6]
---

When a customer pays before you bill them, GST on that advance is due in the month you receive it (for
services always; for goods only if you choose to pay on advances). GSTR-1 reports it in Table 11A and the
later adjustment in Table 11B.

> **Good to know:** An advance with tax that is never reported, or reported twice when the invoice comes, is a
> common notice from the department.

## Steps: receive an advance with GST

1. Press `V`, then `F6` (Receipt).
2. In **Account** pick the bank or cash ledger the money came into.
3. In **Particulars** pick the customer and type the advance **without** tax (₹10,000). In the bill list choose
   **New Ref** and give it a name (for example `ADV-07`). This name links the invoice later.
4. Add two more lines: **Output CGST** ₹250 and **Output SGST** ₹250 (or Output IGST ₹500 for another state).
5. Press `Ctrl+A`.

The app treats any Receipt that credits a GST duty ledger as an advance with tax. The rate is tax ÷ advance
(₹500 ÷ ₹10,000 = 5%), snapped to a valid GST rate; the place of supply is the party's state.

## Where it shows

- **GST Returns – Export JSON** (GSTR-1): row **Tax Liability (Advances Received) - 11A(1), 11A(2)**, totalled
  by place of supply and rate, intra or inter-state.
- When the sales invoice is later entered and settled **Agst Ref** `ADV-07` (bill-wise), the same screen shows
  the amount in **Adjustment of Advances - 11B(1), 11B(2)** for the invoice's month, up to the advance left.
- The GSTR-1 report screen itself does not list advances; only the JSON view does.

## If something goes wrong

- **The advance is missing from 11A**: the receipt has no GST ledger line, or the tax is 0.
- **11B is empty after the invoice**: the invoice was not allocated against the advance's bill reference.
  Alter the invoice and set the bill allocation to **Agst Ref** with the advance's name.

## Next steps

- [Export return JSON and filing status](/tally/doc/gst/export-json) — Where Tables 11A and 11B are shown.
- [GST on a sales invoice](/tally/doc/gst/sales-invoice) — The invoice that adjusts the advance.
- [Vouchers (daily entries)](/tally/doc/vouchers) — Receipt vouchers and bill-wise references.
