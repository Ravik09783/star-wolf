---
title: GST on a sales invoice
description: How the app adds CGST/SGST or IGST to a sales invoice, the Tax Analysis box, Party Details, B2B versus B2C and the printed tax invoice.
order: 50
keywords: [sales invoice, gst, cgst, sgst, igst, tax analysis, alt+a, party details, ctrl+i, place of supply, b2b, b2c, exempt, nil rated, print, ctrl+p, tax invoice, filed period]
screens: [voucher.entry]
keys: [Alt+A, Ctrl+I, Ctrl+P]
---

When GST is on, a sales invoice taxes itself: you pick the party and the items, and the app adds the GST
rows, works out the amounts and prints a Tax Invoice.

> **Good to know:** The invoice is the source of GSTR-1 and GSTR-3B. What you check here with `Alt+A` is
> exactly what the returns will show.

## Steps (sample company)

1. From the Gateway press `V` (Vouchers), then `F8` (Sales). The title reads **Accounting Voucher Creation**.
2. In **Party A/c name** type `Mumbai Fash`, pick **Mumbai Fashion House** and press `Enter`. The party's state
   (Maharashtra) and GSTIN come from the ledger.
3. In **Sales ledger** press `Enter` to accept **Sales A/c**.
4. In **Name of Item** type `Cotton Pop`, pick **Cotton Poplin Fabric**, `Enter`; `Enter` past the godown; type
   `10` (quantity), `Enter`; `300` (rate), `Enter`; `Enter` on the amount (₹3,000.00).
5. On the empty item line press `Enter` (End of List). The GST rows appear: **Output CGST 2.5 %** ₹75.00 and
   **Output SGST 2.5 %** ₹75.00. The total reads ₹3,150.00.
6. Press `Alt+A` (Tax Analysis) to check the tax, `Esc` to close, then `Ctrl+A` to save. The message says
   "Sales No. 64 saved".

![Tax Analysis box of a sales invoice: HSN 5208, 5 %, taxable 3,000, CGST 75, SGST 75](/tally-doc/shots/gst-sales-tax-analysis.webp)

## How the tax is worked out

- **Rate**: from the item, its stock group, the sales ledger or the company, on the voucher date (see
  [GST rates](/tally/doc/gst/gst-rates)). Slab-wise items use the value per billed unit.
- **CGST + SGST or IGST**: the **Place of Supply** (the party's state unless you change it in Party Details) is
  compared with the company's state. Same state → the rate is halved into CGST and SGST; another state → IGST.
- **Which ledgers**: the GST duty ledgers of the matching heads are added for you. A duty ledger with
  **Percentage of calculation** 0 taxes every line at its own rate; a ledger set to 9 picks only 18% lines, so
  you can keep rate-wise ledgers like TallyPrime.
- **Accounting invoice** (no items): the tax comes from the sales ledger's GST rate; if that ledger has none,
  the tax is 0.

### Tax Analysis (Alt+A)

Works in a GST invoice in invoice mode. The box shows **Place of supply** and one line per HSN and rate:
**HSN/SAC, Rate, Taxable Value, CGST, SGST/UTGST, IGST**, with a total. `Esc`, `Enter` or `Ctrl+A` closes it.
For a credit or debit note it uses the rate of the original invoice date.

### Party Details (Ctrl+I)

Press `Ctrl+I` on the invoice to see or change the buyer for this one invoice: **Address, State, Country, GST
Registration Type, GSTIN/UIN, Place of Supply**, the **Consignee (Ship to)** block, dispatch and order
details. For an export or SEZ party an **Export Type** field appears (see [Exports and SEZ](/tally/doc/gst/exports-lut)).
`Ctrl+A` accepts, `Esc` quits.

![Party Details box with Buyer, GST registration type, GSTIN and Place of Supply](/tally-doc/shots/gst-party-details.webp)

## B2B or B2C?

| Buyer                                                  | Where it goes in GSTR-1                                               |
| ------------------------------------------------------ | --------------------------------------------------------------------- |
| Has a GSTIN (Regular, Composition, Regular - SEZ)      | **B2B** (Table 4A, 4B, 6B, 6C), one line per invoice                  |
| No GSTIN, another state, invoice value above ₹1,00,000 | **B2C (Large)** (Table 5). The limit was ₹2,50,000 before 1-Aug-2024. |
| No GSTIN, any other case                               | **B2C (Small)** (Table 7), totalled by state and rate                 |
| Overseas / country other than India                    | **Exports** (Table 6A)                                                |

## Exempt, nil-rated and non-GST lines

Set **Taxability** on the item or ledger. Those lines carry no tax and go to GSTR-1 Table 8 (Nil Rated
Invoices) and GSTR-3B 3.1(c) or 3.1(e). A bill with only exempt lines is a bill of supply and is not sent
for e-invoicing.

## Reverse charge on a sale

Not available in the voucher editor. The app has no "reverse charge" field on a sales invoice; GSTR-9 5C stays
zero. (Purchases under reverse charge: see [Purchases and input credit](/tally/doc/gst/purchases-itc).)

## Saving into a filed period

If the month's GSTR-1 or GSTR-3B is marked filed (see [Export return JSON](/tally/doc/gst/export-json)), saving a
voucher dated in it warns: "GSTR-1 for Apr-2026 is filed (ARN …): this voucher changes a filed return." You can
still save; file an amendment on the portal.

## The printed Tax Invoice (Ctrl+P)

Open the saved voucher (for example from the Day Book or by drilling into GSTR-1) and press `Ctrl+P`. The
preview shows the title **Tax Invoice (ORIGINAL FOR RECIPIENT)**, your GSTIN and "State Name: Maharashtra, Code:
27", the buyer's and consignee's details, each line with **HSN/SAC** and **Rate**, a tax table by HSN (Taxable
Value, Central Tax, State Tax or Integrated Tax, with rate and amount), **Tax Amount (in words)**, the
declaration and signatory. Extra lines appear when relevant: the IRN and Ack No. once saved
([e-Invoice](/tally/doc/gst/e-invoice)), the e-Way Bill No., the LUT endorsement on exports, and a UPI "Scan to
pay" QR when the company has a UPI ID (not on exports).

![Printed Tax Invoice of a B2B sale with GSTIN, HSN and the tax table](/tally-doc/shots/gst-invoice-print.webp)

## If something goes wrong

- **No GST rows appear**: GST is off in F11, the item and its group have no rate, or the party is an export /
  SEZ party under LUT (zero-rated: correct).
- **IGST instead of CGST+SGST**: the party's state or the Place of Supply differs from the company's state.
  Check the ledger's State or `Ctrl+I`.
- **"Tax analysis is available for GST invoices."**: switch to invoice mode (`Ctrl+H`), or enable GST.

## Next steps

- [Exports and SEZ under LUT](/tally/doc/gst/exports-lut) — Bill an overseas or SEZ customer.
- [Credit and debit notes](/tally/doc/gst/credit-debit-notes) — Correct an invoice you already issued.
- [GSTR-1](/tally/doc/gst/gstr-1) — Where this invoice lands in the return.
- [Vouchers (daily entries)](/tally/doc/vouchers) — Every other voucher type.
