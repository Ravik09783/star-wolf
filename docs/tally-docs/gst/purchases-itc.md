---
title: Purchases and input credit
description: Record purchases with Input CGST/SGST/IGST, see the credit in GSTR-3B Table 4, and how imports, reverse charge and purchase returns are treated.
order: 70
keywords: [purchase, input tax credit, itc, input cgst, input sgst, input igst, f9, reverse charge, rcm, import, gstr-3b table 4, set off, debit note, unregistered supplier]
screens: [voucher.entry]
keys: [F9]
---

The GST you pay on purchases is your **input tax credit (ITC)**. Record the purchase with the Input GST
ledgers and the credit flows to GSTR-3B Table 4 and to the GSTR-2A/2B reconciliation.

> **Good to know:** Credit you do not record is cash you pay twice.

## Steps: a local purchase

1. Press `V`, then `F9` (Purchase).
2. Type the **Supplier Invoice No.** and **Date** when the screen asks (they are the "Reference" the returns use).
3. In **Party A/c name** pick the supplier (for example **Mumbai Trims & Accessories**), then the **Purchase
   ledger** (Purchase A/c).
4. Enter the items with quantity and rate; press `Enter` on the empty line.
5. The **Input CGST** and **Input SGST** rows are added at the item rates (Input IGST for a supplier in another
   state). Press `Ctrl+A`.

Check the credit in [GSTR-3B](/tally/doc/gst/gstr-3b): the purchase sits in **4(A)(5) All other ITC**.

## Who can give you credit

| Supplier                                     | What the app does                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Registered (GSTIN on the ledger)             | ITC in 3B 4(A)(5); appears in the GSTR-2A/2B match; GSTR-9 6B.                                   |
| Unregistered                                 | No GST on the bill. Any exempt/nil value goes to 3B Table 5.                                     |
| Overseas, goods (import)                     | IGST paid at customs: 3B 4(A)(1) "Import of goods" in the Export JSON view; GSTR-9 6E.           |
| Overseas, services only (import of services) | Treated as reverse charge: your liability in 3B 3.1(d), the credit in 4(A)(2); GSTR-9 4G and 6F. |
| Composition dealer                           | No GST on the bill; nothing to claim.                                                            |

## Reverse charge (RCM)

Under reverse charge **you** pay the GST on a purchase (for example transport by a GTA at 5%) and then take it
as credit. The app shows such a purchase in GSTR-3B **3.1(d)**, pays that tax **in cash** (credit cannot pay
reverse-charge tax) and gives the credit in **4(A)(3)** (`ISRC` in the JSON).

- Import of services is treated as reverse charge automatically.
- Marking any other purchase as reverse charge is **not available yet** in the voucher editor, the ledger form
  or XML import. The only switch is `Alt+R` on the CMP-08 / GSTR-4 voucher lists, which open only for a
  composition company. A regular dealer cannot mark a GTA bill as RCM today.

## Purchase returns and supplier credit notes

A **Debit Note** (`Alt+F5`) on a purchase reduces your credit. From the January 2023 period the app nets it in
**4(A)(5)**, which can go negative in a month with no purchases (the portal accepts negative values in Table 4).
For periods before January 2023 it shows in **4(B)(2) ITC Reversed - Others**. See
[Credit and debit notes](/tally/doc/gst/credit-debit-notes).

## Using the credit: set-off

Each month GSTR-3B 6.1 pays your output tax with the credit in the legal order (IGST credit first, then CGST
credit for CGST and SGST credit for SGST; IGST credit fills either gap). The journal that posts this is made
for you by `Alt+J` in a Journal voucher; see [GST payment, set-off and challans](/tally/doc/gst/gst-payment).

## Matching with the portal

Your suppliers' filings appear in GSTR-2A/2B on the portal. Download the JSON and import it with `Alt+O` to see
which of your purchases are matched, mismatched or missing: [GSTR-2A and GSTR-2B](/tally/doc/gst/gstr-2a-2b).

## If something goes wrong

- **No Input GST rows**: the item has no rate, or the purchase ledger has GST applicability "Not Applicable".
- **The supplier's invoice is "Available only in Books"** in GSTR-2B: the supplier has not filed it yet, or the
  invoice number differs. Compare the Supplier Invoice No. you typed with the one on the bill.
- **Credit shows under IGST for a local supplier**: the supplier ledger's State is wrong.

## Next steps

- [GSTR-3B](/tally/doc/gst/gstr-3b) — See the credit in Table 4 and the set-off.
- [GSTR-2A and GSTR-2B](/tally/doc/gst/gstr-2a-2b) — Match purchases with what suppliers filed.
- [GST payment, set-off and challans](/tally/doc/gst/gst-payment) — Use the credit and pay the rest.
