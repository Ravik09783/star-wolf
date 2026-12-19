---
title: Banking
description: Bank reconciliation, cheque printing, the cheque register, post-dated cheques and deposit slips, all from one Banking menu.
order: 0
keywords: [banking, bank, cheque, brs, reconciliation, deposit slip, pay in slip, post dated, pdc, cheque book, bank menu, N]
goto: [Banking]
screens: [utility.banking]
keys: [N, R, I, H, C, P, D]
---

Every rupee that goes through your bank is already in your books as a Payment, Receipt or Contra voucher. The
**Banking** menu holds the jobs that come after: checking those entries against the bank statement, printing the
cheques you wrote, and listing the cheques you still have to deposit.

> **Good to know:** Banking screens never create money entries of their own. They read your bank vouchers and add
> details to them (a bank date, a "cheque printed" mark). Record the payment or receipt first, then come here.

## Open the Banking menu

1. From the Gateway press `N` (Banking, under Utilities). Or press `Alt+G`, type "Banking" and press `Enter`.
2. The **Banking** menu opens with two groups. Press the highlighted letter of an item.

![Banking menu with Reconciliation and Banking Activities](/tally-doc/shots/banking-menu.webp)

| Letter | Item                  | What it does                                                                | Page                                                          |
| ------ | --------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `R`    | Bank Reconciliation   | Type the date the bank cleared each entry, so the books match the passbook. | [Bank reconciliation](/tally/doc/banking/bank-reconciliation) |
| `I`    | Import Bank Statement | Load the bank's CSV statement and let the app fill the bank dates.          | [Import a bank statement](/tally/doc/data/bank-statement-csv) |
| `H`    | Cheque Printing       | Print payment cheques straight onto your bank's cheque leaves.              | [Cheque printing](/tally/doc/banking/cheque-printing)         |
| `C`    | Cheque Register       | Every cheque and transfer issued or received, cleared or not.               | [Cheque register](/tally/doc/banking/cheque-register)         |
| `P`    | Post-Dated Summary    | Vouchers dated in the future (post-dated cheques).                          | [Post-dated summary](/tally/doc/banking/post-dated-summary)   |
| `D`    | Deposit Slip          | A pay-in slip of the cheques received that are not yet in the bank.         | [Deposit slip](/tally/doc/banking/deposit-slip)               |

Most of these first ask **Name of Bank** and show the **List of Bank Accounts** with each bank's balance. Type part
of the name (for example "HDFC") and press `Enter`. Cheque Register and Cheque Printing also offer **All Banks**.
`Alt+C` on that list creates a new bank ledger.

## Where the bank details come from

The details these screens show are typed in two places:

- **The bank ledger**: account number, IFS code, cheque books and cheque printing. See
  [Set up a bank ledger](/tally/doc/banking/bank-ledger-setup).
- **The voucher**: when you press `Enter` after a bank amount in a Payment, Receipt or Contra, the **Bank
  Allocations** box asks for the Transaction Type, cheque or UTR number and dates. See
  [Allocations in a voucher](/tally/doc/vouchers/allocations).

## Not available yet

- No live link to a bank (Connected Banking), no e-payments and no payment advice. Pay through your bank's own
  website, then record the Payment voucher here.
- Bank statements come in as CSV files only.

## Next steps

- [Set up a bank ledger](/tally/doc/banking/bank-ledger-setup) — Account details, cheque books and cheque printing.
- [Bank reconciliation](/tally/doc/banking/bank-reconciliation) — Match your books with the bank statement.
- [Payment (F5)](/tally/doc/vouchers/payment) — Record a cheque or transfer you paid.
- [Receipt (F6)](/tally/doc/vouchers/receipt) — Record money that came into the bank.
