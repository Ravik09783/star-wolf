---
title: Print a voucher or invoice
description: Open the print preview of a sales invoice or any voucher, print it, save it as PDF, and know where every line on it comes from.
order: 100
keywords: [print, invoice, tax invoice, bill, ctrl+p, print preview, pdf, upi qr, scan to pay, gst invoice, voucher slip, alt+p, bill print, challan print]
screens: [voucher.entry]
keys: [Ctrl+P, Alt+P, Enter, Esc, Ctrl+E, Ctrl+M, Ctrl+Alt+W, Up, Down, PageUp, PageDown, Home, End]
---

Press `Ctrl+P` while a voucher is open and a **print preview** of the document appears: a **Tax Invoice** for
Sales, Purchase, Credit Note and Debit Note, and a **voucher slip** for everything else (Payment, Receipt, Journal,
Contra…).

> **Why:** The customer needs a bill with your GSTIN, HSN codes and GST split; the PDF is what you WhatsApp them.

## Steps

1. Open the voucher: make a new one (`V` from the Gateway, `F8` for Sales) or open an existing one from the Day
   Book or a register (`Alt+G` → **Sales Register** → `Enter` on the month → `Enter` on the voucher).
2. Press `Ctrl+P` (or `Alt+P` → `C` Current). The preview opens over the screen, titled **Print Preview — Sales
   No. 1**, with the keys **P: Print**, **S: Save as PDF**, **Esc: Close** at the top.
3. Read it. `Up` / `Down` scroll a little, `PageUp` / `PageDown` a page, `Home` / `End` top and bottom.
4. Choose:
   - `P` (or `Enter`, `Ctrl+P`) — the browser's print dialog opens; pick the printer or "Save as PDF" there.
   - `S` — a PDF is downloaded at once, named like `Sales-1-2026-04-07.pdf`.
   - `Ctrl+M` / `Ctrl+Alt+W` — send the PDF by e-mail or WhatsApp (see
     [Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp)).
5. `Esc` closes the preview and you are back in the voucher.

![Print preview of a tax invoice from the sample company with the P, S and Esc keys at the top](/tally-doc/shots/data-print-invoice.webp)

> **Good to know:** `Ctrl+E` in a voucher skips the preview and downloads the same PDF straight away.

## What is on the tax invoice, and where it comes from

| Field                                                                                                                                                                           | What to enter                                                                                                                                                                                                                           | Example                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Company name, address, GSTIN, State, PAN, Contact, E-mail                                                                                                                       | **Alter Company** (`Alt+K` → `A`): Mailing name, Address, State, Pincode, GSTIN, PAN, phone, e-mail.                                                                                                                                    | Sample Garments Pvt. Ltd., Maharashtra 27 |
| Consignee (Ship to) / Buyer (Bill to)                                                                                                                                           | The party ledger (name, address, GSTIN, state). **Party Details** (`Ctrl+I` in the voucher) can change the consignee for this invoice.                                                                                                  | Rahul Garments                            |
| Invoice No., Dated                                                                                                                                                              | The voucher number and date.                                                                                                                                                                                                            | 1, 7-Apr-26                               |
| Delivery Note, Mode/Terms of Payment, Reference No., Buyer's Order No., Dispatch Doc No., Dispatched through, Destination, Bill of Lading, Motor Vehicle No., Terms of Delivery | **Party Details** (`Ctrl+I`) → the dispatch and order fields. Blank lines print blank.                                                                                                                                                  | Terms: 30 days                            |
| Item lines: Particulars, HSN/SAC, Quantity, Rate, per, Amount                                                                                                                   | The item lines of the voucher; HSN from the stock item.                                                                                                                                                                                 | Cotton Kurta, 6204, 100 Pcs, 1,000.00     |
| CGST / SGST or IGST lines, HSN summary                                                                                                                                          | Worked out from the GST rates and the states; see [GST](/tally/doc/gst).                                                                                                                                                                | CGST 2.5 %, SGST 2.5 %                    |
| Amount Chargeable (in words), Remarks                                                                                                                                           | The total in words, and the voucher's narration.                                                                                                                                                                                        | INR One Lakh Eighteen Thousand Only       |
| Company's Bank Details                                                                                                                                                          | Only on the **saved PDF** of a **Sales** invoice (`S`, `Ctrl+E`, Multi Voucher Printing), not in the on-screen preview: the first **bank ledger** (under Bank Accounts) that has an account number: A/c holder, A/c No., bank and IFSC. | HDFC Bank, 50200012345678                 |
| Scan to pay QR, UPI ID, Payee                                                                                                                                                   | **Alter Company** → _UPI ID (VPA) for payment QR_ and _Payee name_. The QR carries the invoice total; the customer scans it with any UPI app. Blank UPI ID = no QR.                                                                     | samplegarments@okhdfcbank                 |
| IRN and e-Invoice QR                                                                                                                                                            | When the invoice has e-Invoice details (see [GST](/tally/doc/gst)).                                                                                                                                                                     |                                           |
| LUT endorsement                                                                                                                                                                 | On an export invoice under LUT: "SUPPLY MEANT FOR EXPORT UNDER LUT NO. … WITHOUT PAYMENT OF INTEGRATED TAX". Export invoices get no UPI QR.                                                                                             |                                           |
| Declaration, for …, Authorised Signatory                                                                                                                                        | Fixed text with the company name.                                                                                                                                                                                                       |                                           |

The copy is marked **ORIGINAL FOR RECIPIENT**. Print it twice if you need an office copy.

## Voucher slip (Payment, Receipt, Journal…)

Payment and Receipt print in TallyPrime's **Account / Through / On Account of** style with the bank or cheque
details; the other types print a Dr/Cr table with the narration. All of them carry the company header and an
Authorised Signatory line.

## If something goes wrong

- The GST lines are missing — the sales ledger or the items have no GST rate, or GST is off in `F11`. See [GST](/tally/doc/gst).
- The customer's address is missing — fill it in the party ledger (Alter Ledger) and print again; the preview reads the ledger live.
- No QR on the invoice — check the UPI ID in Alter Company (it must look like `name@bank`); export invoices never show one.
- "Rs." instead of ₹ in the saved PDF — by design (standard PDF fonts). The on-screen preview and the browser print (`P`) show ₹.
- The preview is wider than a phone screen — scroll sideways; on a phone use `S` and open the PDF.

## Next steps

- [Print settings](/tally/doc/data/print-settings) — Everything you can change on the printed invoice.
- [Multi Voucher Printing](/tally/doc/data/multi-voucher-printing) — All invoices of a period in one PDF.
- [Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp) — Send the invoice PDF directly.
- [Vouchers (daily entries)](/tally/doc/vouchers) — Making the sales invoice itself.
