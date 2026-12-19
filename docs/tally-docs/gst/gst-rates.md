---
title: GST rates and HSN on masters
description: Where the app reads the GST rate and HSN from, how to set slab-wise and dated rates on items, and the GST fields of ledgers.
order: 30
keywords: [gst rate, hsn, sac, slab, value per unit, applicable from, rate history, taxability, exempt, nil rated, stock item, stock group, ledger, gstin, alt+l, duty ledger]
keys: [Alt+L]
---

Every GST figure starts with a rate and an HSN code on a master. Set them once; every invoice, print, return
and JSON file reads them from there.

> **Good to know:** An item without a rate is taxed at 0 and an item without HSN is flagged "Uncertain" in
> GSTR-1. Fix the master and every voucher that uses it is fixed.

## Where the rate comes from

For a line in an item invoice the app looks, in this order, at:

1. the **stock item**'s own GST details;
2. its **stock group**, then the group's parent, and so on;
3. the **sales or purchase ledger** of the line;
4. the **company**'s GST rate (shown as "As per Company" in GST Rate Setup);
5. otherwise 0.

A line in an accounting invoice (no stock item) uses the ledger's rate, then its account group's, then the
company's. The HSN/SAC is found the same way.

## The rate on a voucher date

- Each rate can carry an **Applicable from** date. Vouchers dated earlier keep the rate they had; the app
  stores the old rate as history ("Up to 21-Sep-25: 5% up to ₹1,000, 12% above").
- A **credit or debit note** is taxed at the rate of the invoice it corrects: the app uses the note's
  Reference date, not the note's own date (section 34).
- A **slab-wise** rate is picked on the value of one billed unit. A blazer at ₹1,850 is 5%; at ₹2,800 it is 18%.
  Free quantity is not billed and does not change the value per unit.

## Stock item (Gateway → C or A → I)

Under **Statutory Details** of the Stock Item form:

| Field                            | What to enter                                                                                                                                             | Example                                          |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| GST Applicable                   | `♦ Applicable`, or `♦ Not Applicable` for non-GST goods.                                                                                                  | ♦ Applicable                                     |
| HSN/SAC                          | 4, 6 or 8 digits (SAC starts with 99 for services).                                                                                                       | 5208 (Cotton Poplin Fabric), 6203 (Men's Blazer) |
| Taxability                       | `Taxable`, `Exempt`, `Nil Rated` or `Non-GST`. Only Taxable shows the rate fields.                                                                        | Taxable                                          |
| GST rate (%)                     | The flat rate. Leave blank to use the stock group's rate ("Blank rate: taken from the stock group").                                                      | 5                                                |
| Slab-wise rates (value per unit) | `Yes` replaces the flat rate with **Value per unit up to**, **GST rate up to it (%)** and **GST rate above it (%)**.                                      | 2500 · 5 · 18                                    |
| Applicable from                  | Shown when altering. Date from which the new rate or slabs apply; the hint says "Vouchers before 22-Sep-25 keep the present rate". Blank = every voucher. | 22-Sep-2025                                      |
| Type of Supply                   | `Goods` or `Services`. Services get no quantity or UQC in the returns.                                                                                    | Goods                                            |

![Stock Item Alteration of Men's Blazer with slab-wise rates and the rate history line](/tally-doc/shots/gst-item-gst-details.webp)

1. From the Gateway press `A` (Alter), then `I` (Stock Item), type the name and press `Enter`.
2. Move to **GST rate (%)**, type the new rate, press `Enter`.
3. In **Applicable from** type the date the new rate starts (for example `22-9-2025`) and press `Enter`.
4. Press `Ctrl+A`. The history line now shows the old rate and the date it ended.

## Stock group

The same fields, with **GST applicability** `♦ Undefined` (inherit), `♦ Applicable` or `♦ Not Applicable`.
Items under the group with a blank rate use the group's HSN and rate, so a group "Fabric" at 5% covers all
fabrics at once.

## Sales, purchase, income and expense ledgers

Under **Statutory Details** of the Ledger form: **GST applicability**, **HSN/SAC**, **Taxability**, **GST rate**
and **Rate applicable from**. The rate is used for accounting invoices (no items) and as the fallback for items
without one.

## GST duty ledgers (Output CGST, Input IGST …)

Ledgers under **Duties & Taxes** with **Type of duty/tax** = GST carry a **Tax type**: `Integrated Tax`,
`Central Tax`, `State Tax` or `Cess`, and a **Percentage of calculation**. Leave the percentage 0 to tax every
line at its own rate (the sample's Output CGST does this). Set 9 to make the ledger pick only 18% lines
(CGST 9%), as TallyPrime does with rate-specific ledgers. Cess needs its own percentage.

## Party ledgers: registration type and GSTIN

Under **Tax Registration Details** of a customer or supplier: **PAN/IT No.**, **Registration type**
(`Regular`, `Composition`, `Consumer`, `Unregistered/Consumer`, `Regular - SEZ`, `Overseas`) and **GSTIN/UIN**
(hidden for Unregistered, Consumer and Overseas). The State of the mailing address decides CGST+SGST or IGST.

Press `Alt+L` on the form to check the GSTIN offline: the **Validate GSTIN** box shows State, PAN, type of
holder, registration and the check character ("Check character is 3; a valid GSTIN with these 14 characters
ends in 5"). `Enter` fills the State and PAN of the ledger. Nothing is fetched from the portal.

![Validate GSTIN box opened with Alt+L on a party ledger](/tally-doc/shots/gst-ledger-gstin-check.webp)

## If something goes wrong

- **"HSN/SAC must be 4 to 8 digits"**: only digits, no spaces.
- **Rate shows 5 / 18 %** in GST Rate Setup: the item is slab-wise; that is correct for apparel.
- **Old invoices changed after a rate edit**: you left **Applicable from** blank. Alter the item again, set the
  date, and the earlier vouchers return to the old rate.

## Next steps

- [GST Rate Setup](/tally/doc/gst/gst-rate-setup) — Change rates for many masters on one screen.
- [GST on a sales invoice](/tally/doc/gst/sales-invoice) — See the rate applied on a bill.
- [Stock & inventory](/tally/doc/inventory) — The rest of the stock item and group forms.
- [Accounts masters](/tally/doc/masters) — Ledgers and groups.
