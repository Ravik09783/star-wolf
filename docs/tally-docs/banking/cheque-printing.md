---
title: Cheque printing
description: Print the cheques of your payments on the bank's cheque leaves, with the payee, the amount in words and figures and the A/c Payee crossing.
order: 30
keywords: [cheque printing, print cheque, cheque leaf, cts 2010, a/c payee, amount in words, cheque book, unprinted cheques, chq, check]
goto: [Cheque Printing]
screens: [utility.cheque-printing]
keys: [Space, Enter, P, Ctrl+P, D, F8, F4, Ctrl+Enter, F2, Alt+F2, Esc, Ctrl+E]
---

Writing cheques by hand is slow and easy to get wrong, especially the amount in words. When you record a payment by
cheque, the app already knows the payee, the amount and the date. **Cheque Printing** puts them on the cheque leaf
for you.

> **Good to know:** Only payments from a bank ledger with **Enable cheque printing** set to Yes, and with the
> Transaction Type **Cheque/DD**, are listed here. See [Set up a bank ledger](/tally/doc/banking/bank-ledger-setup).

## Before you start

1. Alter the bank ledger: **Set cheque books** Yes with the range (for example 000101 to 000150), **Enable cheque
   printing** Yes, **Configure cheque printing** Yes and `Ctrl+A` on the layout.
2. Record the payment: `V`, `F5`, **Account** HDFC Bank A/c, **Particulars** Rent, `125000`, `Enter`, `Enter` on
   the blank line. **Bank Allocations** opens with **Cheque/DD** and **Inst No.** 000101 filled in. `Ctrl+A`, then
   save the voucher. See [Payment (F5)](/tally/doc/vouchers/payment).

## Print the cheques

1. From the Gateway press `N` (Banking), then `H` (Cheque Printing). Or `Alt+G`, "Cheque Printing", `Enter`.
2. **Name of Bank**: pick **HDFC Bank A/c**, or **All Banks**.
3. The list shows the cheques of the period that are **not printed** yet: Date, Particulars (Payee), Bank, Vch Type /
   No., Cheque No., Cheque Date, Amount and Printed on. The total and the count are at the bottom.
4. Press `Space` on each cheque you want to print. A marked cheque is highlighted. With nothing marked, the cheque
   under the cursor is printed.
5. Press `Enter` (or `P`, or `Ctrl+P`). The cheque preview opens: **Cheque Printing — 1 cheque(s), 1,25,000.00**.
6. Put the cheque leaf in the printer and press `P` (or `Enter`) to print, or `D` to save a PDF.
7. You see "1 cheque(s) marked printed." The cheque leaves the list. `Esc` closes the preview.

![Cheque Printing for HDFC Bank A/c before cheque printing is enabled on the ledger](/tally-doc/shots/banking-cheque-printing.webp)

## What prints on the cheque

| Item              | Where it comes from                                                                        | Example                            |
| ----------------- | ------------------------------------------------------------------------------------------ | ---------------------------------- |
| Date (8 boxes)    | The cheque date (Inst Date), else the voucher date, as DDMMYYYY.                           | 1 8 1 2 2 0 2 6                    |
| Pay               | The party's mailing name, else its ledger name. A favouring name imported from Tally wins. | Rent                               |
| Rupees (in words) | The amount in the Indian system, over two lines when it is long.                           | One Lakh Twenty Five Thousand Only |
| ₹ (in figures)    | The amount with two stars in front, so nothing can be added.                               | \*\*1,25,000.00                    |
| A/c Payee         | Two crossing lines in the corner, when the layout says so.                                 | A/c Payee                          |
| Signature block   | "For" and your company name, and "Authorised Signatory", when the layout says so.          | For Sample Garments Pvt. Ltd.      |

The bank name and the cheque number are shown on the preview for checking.

## Keys on this screen

| Key                    | What it does                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `Space`                | Mark or unmark the cheque and move to the next one.                                   |
| `Enter`, `P`, `Ctrl+P` | Open the preview of the marked cheques (or the current one).                          |
| `F8`                   | Switch the list: Unprinted → Printed → All Cheques. The button shows the next choice. |
| `Ctrl+Enter`           | Alter Vch: open the payment to correct the payee, amount or cheque number.            |
| `F4`                   | Choose another bank.                                                                  |
| `F2` / `Alt+F2`        | Change the date or the period of the list.                                            |
| `Ctrl+E`               | Export the list.                                                                      |

In the preview: `P`, `Enter` or `Ctrl+P` prints, `D` saves the PDF (named like Cheque-000101.pdf), `Up` / `Down`
scroll, `Esc` closes. Printing or saving the PDF marks the cheques printed with the current date (`F2`).

## Print a cheque from the payment itself

In a Payment voucher from a bank with cheque printing on, press `Ctrl+P`. A small list asks **Voucher** or
**Cheque**, with Cheque highlighted. `Enter` opens the same cheque preview.

## If something goes wrong

- **"Cheque printing is not enabled for HDFC Bank A/c: alter the ledger and set "Enable cheque printing" to Yes."**:
  do that on the bank ledger, then come back.
- **"No cheques (not printed) in this period."**: the payments are already printed (press `F8` to see them), are in
  another period (`Alt+F2`), or were entered as e-Fund Transfer instead of Cheque/DD.
- **The words or the date land in the wrong place**: adjust the distances in **Configure cheque printing** on the bank
  ledger, one or two millimetres at a time.
- **A cheque printed wrongly**: cancel that cheque leaf at the bank, open the payment with `Ctrl+Enter`, change the
  Inst No. to the next leaf and print again from the **Printed** list (`F8`).

## Next steps

- [Set up a bank ledger](/tally/doc/banking/bank-ledger-setup) — Cheque books and the cheque layout.
- [Cheque register](/tally/doc/banking/cheque-register) — Which cheques are issued, printed and cleared.
- [Bank reconciliation](/tally/doc/banking/bank-reconciliation) — Mark the cheque cleared when it reaches the bank.
