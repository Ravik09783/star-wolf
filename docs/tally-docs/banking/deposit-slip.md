---
title: Deposit slip
description: Print a pay-in slip of the cheques you received that are not yet in the bank, with the drawer, cheque number and amount.
order: 60
keywords: [deposit slip, pay in slip, pay-in slip, cheque deposit, bank deposit, cheques to deposit, challan, jama parchi]
goto: [Deposit Slip]
screens: [utility.deposit-slip]
keys: [Ctrl+P, Enter, F4, F2, Alt+F2, Esc, Ctrl+E]
---

When customers pay you by cheque, you collect the cheques and take them to the bank with a **deposit slip** (pay-in
slip). The app makes the slip from your Receipt vouchers: every cheque received into the bank that has no bank date
yet.

## Steps

1. Record each cheque as a Receipt into the bank, with **Cheque/DD** and the cheque number in **Bank Allocations**.
   See [Receipt (F6)](/tally/doc/vouchers/receipt).
2. From the Gateway press `N` (Banking), then `D`. Or `Alt+G`, "Deposit Slip", `Enter`.
3. **Name of Bank**: type "State" and pick **State Bank of India A/c**.
4. The slip opens: **Deposit Slip · State Bank of India A/c**, with **A/c No. 38765432109 · IFSC SBIN0001234**, your
   company and **Date:** the current date.
5. Press `Ctrl+P`. The **Print** box shows the report name, the number of lines and the paper (A4 Landscape). Press
   `P` to print or `S` to save it as a PDF.

![Deposit Slip for State Bank of India A/c with two cheques waiting to be deposited](/tally-doc/shots/banking-deposit-slip.webp)

## What you see

| Column           | Meaning                         | Example              |
| ---------------- | ------------------------------- | -------------------- |
| Sl.              | Serial number on the slip.      | 1                    |
| Date             | The receipt voucher date.       | 6-Oct-26             |
| Drawn by (Party) | Who gave you the cheque.        | Mumbai Fashion House |
| Cheque / DD No.  | The cheque number.              | 583426               |
| Cheque Date      | The date written on the cheque. | 6-Oct-26             |
| Amount           | The cheque amount.              | 6,65,974.00          |

The last line reads **Total (2)** with the total amount.

Keys: `Enter` opens the receipt of the line, `F4` picks another bank, `F2` / `Alt+F2` change the date or period,
`Ctrl+E` exports, `Esc` goes back.

## After the bank credits the cheques

A cheque stays on the slip until it has a bank date. When the cheques show in your bank statement, give them their
bank date in [Bank reconciliation](/tally/doc/banking/bank-reconciliation) (or import the statement). They then
leave the slip.

> **Good to know:** The slip lists cheques up to the end of the period, so a receipt dated after today (a
> post-dated cheque) can appear on it. Leave such a cheque out of the bank deposit until its date.

## If something goes wrong

- **"No cheques waiting to be deposited."**: every cheque already has a bank date, or the receipts were entered as
  e-Fund Transfer without a cheque number.
- **A cash deposit is missing**: cash is deposited with a Contra voucher and is not a cheque, so it is not on the
  slip. See [Contra (F4)](/tally/doc/vouchers/contra).
- **No account number on the slip**: fill **A/c no.** and **IFS code** in the bank ledger. See
  [Set up a bank ledger](/tally/doc/banking/bank-ledger-setup).

## Next steps

- [Bank reconciliation](/tally/doc/banking/bank-reconciliation) — Mark the deposited cheques as cleared.
- [Receipt (F6)](/tally/doc/vouchers/receipt) — Record a cheque you received.
- [Cheque register](/tally/doc/banking/cheque-register) — Every cheque of the period.
