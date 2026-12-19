---
title: POS invoice and POS register
description: Quick counter billing with cash, card, UPI, cheque and gift vouchers, a printed receipt, and the register of all POS bills.
order: 170
keywords: [POS, point of sale, counter, retail invoice, cash tendered, balance to return, UPI, card, gift voucher, receipt print, POS register, dukaan]
goto: [POS Invoice, POS Register]
screens: [voucher.pos, report.pos-register]
keys: [Ctrl+A, Ctrl+D, Ctrl+P, Alt+D, F2, Enter]
---

A **POS invoice** is a sales invoice shaped for a shop counter: items with a discount column, then how the customer
paid (cash, card, UPI, cheque, gift voucher), the cash tendered and the change to return. Saving it posts a normal
sale with GST.

> **Good to know:** POS needs a Sales voucher type with **Use for POS invoicing** set to Yes. The first time you open
> POS Invoice the app offers to create one called **POS Sales** (prefix POS/).

## First time: create the POS voucher type

1. `Alt+G`, type "POS Invoice", `Enter`.
2. You see: "No Sales voucher type is set for POS invoicing yet. Press Enter to create "POS Sales" …". Press
   `Enter`. The message "Voucher type "POS Sales" created for POS invoicing." appears and the POS screen opens.

![POS Invoice first-run screen offering to create the POS Sales voucher type](/tally-doc/shots/vouchers-pos-first-run.webp)

## Steps: bill a counter sale

Example: a walk-in customer buys 2 Hoodie Sweatshirts and pays cash.

1. `Alt+G`, "POS Invoice", `Enter`. The title shows **POS Sales**, No. **POS/1**.
2. **Customer**: type a name or press `Enter` to leave it blank for a walk-in sale.
3. **Name of Item**: "Hoodie", `Enter`. **Quantity**: 1 is suggested; type `2`, `Enter`. **Rate** 690.00, `Enter`.
   **Disc %**: type a discount or `Enter`. The amount 1,380.00 shows.
4. `Enter` on the blank item line (it shows **♦ End of List**). **Output CGST 2.5 %** 34.50 and **Output SGST 2.5 %**
   34.50 are added; **Total** 1,449.00.
5. The **Payment** section lists **Gift Voucher**, **Credit/Debit Card**, **UPI**, **Cheque/DD** and **Cash**, each
   with **Amount**, **Ledger** and **Reference**. The whole total is already in **Cash**. Press `Enter` past the modes
   you do not need; for a card or UPI payment type the amount on that line, pick the bank ledger and type the card
   number or transaction ID in Reference. Cash adjusts itself.
6. **Cash Tendered**: type what the customer handed over, for example `1500`. **Balance to return** shows 51.00.
7. **Narration** (optional), then `Ctrl+A`. The bill is saved and a new POS/2 opens.
8. `Ctrl+P` prints the receipt of the bill you just saved. In the receipt preview `P` or `Enter` prints and `D` saves
   a PDF.

| Field               | What to enter                                                           | Example           |
| ------------------- | ----------------------------------------------------------------------- | ----------------- |
| Customer            | A name for the receipt, or blank.                                       | Walk-in           |
| Name of Item        | A stock item; quantity 1 is suggested.                                  | Hoodie Sweatshirt |
| Disc %              | Line discount in percent.                                               | 10                |
| Payment · Amount    | How much was paid by this mode; Cash takes the rest.                    | UPI 1,449.00      |
| Payment · Ledger    | The cash or bank ledger that receives it (any ledger for Gift Voucher). | HDFC Bank A/c     |
| Payment · Reference | Card No., Transaction ID, Cheque No. or Voucher No.                     | UPI 4532…         |
| Cash Tendered       | Notes handed over; the change is worked out.                            | 1,500             |

## Keys on the POS screen

| Key      | What it does                                                                 |
| -------- | ---------------------------------------------------------------------------- |
| `Ctrl+A` | Save the bill.                                                               |
| `Ctrl+D` | Remove the item line under the cursor ("Move to an item line to remove it"). |
| `Ctrl+P` | Print the receipt of the current or last saved bill.                         |
| `Alt+D`  | Delete the bill (only when you opened a saved bill from the POS Register).   |
| `F2`     | Change the date.                                                             |

## POS Register

`Alt+G`, "POS Register", `Enter` (Display More Reports → Account Books → I). It lists every POS bill of the period
with the amount by mode: **Cash**, **Card**, **UPI/Cheque**, **Gift Voucher** and **Total**, with a grand total.
`F2` changes the period; `Enter` on a bill opens it.

## If something goes wrong

- "Save a bill first: Ctrl+P prints the receipt of the last bill saved." — you pressed `Ctrl+P` on an unsaved bill.
- "Enter at least one item with a quantity." / "The bill amount must be more than zero." — fill the items first.
- "Select the ledger for UPI" — you typed an amount on a payment mode without a ledger.
- The receipt title or footer is wrong: set **POS title** and the two message lines in the voucher type.

## Next steps

- [Sales invoice (F8)](/tally/doc/vouchers/sales-invoice) — The full invoice for credit customers.
- [Voucher types](/tally/doc/masters/voucher-types) — Use for POS invoicing, title and footer messages.
- [Cash/Bank Books](/tally/doc/reports/cash-bank-book) — Where the counter cash lands.
