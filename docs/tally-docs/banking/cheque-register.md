---
title: Cheque register
description: Every cheque and bank transfer issued or received in the period, with its number, the date it was printed and whether the bank has cleared it.
order: 40
keywords: [cheque register, cheque list, cheques issued, cheques received, uncleared cheques, not cleared, utr, instrument number, cheque status]
goto: [Cheque Register]
screens: [utility.cheque-register]
keys: [Enter, F4, F2, Alt+F2, Up, Down, Esc, Ctrl+E, Ctrl+P]
---

The **Cheque Register** answers "which cheques are still out there?". It lists every bank entry of the period that
has a cheque or reference number: cheques you issued, cheques you received, and transfers with a UTR. For each one
it shows whether the bank has cleared it (a bank date from [Bank reconciliation](/tally/doc/banking/bank-reconciliation))
and whether the cheque was printed.

## Steps

1. From the Gateway press `N` (Banking), then `C`. Or `Alt+G`, "Cheque Register", `Enter`.
2. **Name of Bank**: press `Enter` on **All Banks**, or type "HDFC" and pick **HDFC Bank A/c**.
3. The register opens for the current period, in date order.
4. Press `Enter` on a line to open its voucher. `Esc` brings you back.

![Cheque Register for all banks with issued and received cheques and their bank dates](/tally-doc/shots/banking-cheque-register.webp)

## What you see

| Column            | Meaning                                                                                     | Example         |
| ----------------- | ------------------------------------------------------------------------------------------- | --------------- |
| Date              | The voucher date.                                                                           | 9-Apr-26        |
| Particulars       | The party or ledger on the other side.                                                      | Surat Style Hub |
| Bank              | The bank ledger (useful with All Banks).                                                    | HDFC Bank A/c   |
| Vch Type / No.    | The voucher.                                                                                | Receipt 1       |
| Instrument No.    | The cheque number or UTR.                                                                   | UTR100393870    |
| Instrument Date   | The cheque date.                                                                            | 9-Apr-26        |
| Bank Date         | The date the bank cleared it, or **Not cleared**.                                           | 11-Apr-26       |
| Printed           | The date the cheque was printed from [Cheque printing](/tally/doc/banking/cheque-printing). | 18-Dec-26       |
| Issued / Received | Money paid out by the cheque, or received by it.                                            | 98,000.00       |

The total line reads, for example, "Total · 120 cheque(s), 102 cleared, 18 not cleared", with the totals issued and
received.

## Keys

| Key                 | What it does                        |
| ------------------- | ----------------------------------- |
| `Enter`             | Open the voucher of the line.       |
| `F4`                | Choose another bank (or All Banks). |
| `F2` / `Alt+F2`     | Change the date or the period.      |
| `Ctrl+E` / `Ctrl+P` | Export or print the register.       |
| `Esc`               | Back to the Banking menu.           |

> **Good to know:** A cash deposit or withdrawal without a cheque or reference number is not a cheque, so it is not
> listed here. It still appears in [Bank reconciliation](/tally/doc/banking/bank-reconciliation).

## If something goes wrong

- **"No cheques in this period."**: change the period with `Alt+F2`, or check that the vouchers have a cheque or UTR
  number in **Bank Allocations**.
- **A cheque shows Not cleared but the bank has paid it**: give it a bank date in Bank Reconciliation.

## Next steps

- [Bank reconciliation](/tally/doc/banking/bank-reconciliation) — Clear the cheques the bank has paid.
- [Post-dated summary](/tally/doc/banking/post-dated-summary) — Cheques dated in the future.
- [Deposit slip](/tally/doc/banking/deposit-slip) — Cheques received that still need to go to the bank.
