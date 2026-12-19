---
title: Contra (F4)
description: Move money between cash and bank, or from one bank to another, with the cheque or transfer details.
order: 60
keywords: [contra, F4, cash deposit, cash withdrawal, bank transfer, bank to bank, deposit]
goto: [Contra Voucher]
screens: [voucher.entry]
keys: [F4, Enter, Ctrl+A]
---

A **contra voucher** moves money between your own cash and bank accounts: cash deposited into the bank, cash
withdrawn, or a transfer from one bank to another. Nothing is earned or spent; the money only changes place.

> **Good to know:** A contra keeps both balances right at once. Record a deposit as a Receipt and your income is
> overstated.

## Steps: deposit cash into the bank

Example: deposit ₹20,000 cash into HDFC Bank A/c.

1. From the Gateway press `V`, then `F4` (Contra). Or `Alt+G`, "Contra Voucher", `Enter`.
2. **Account**: the account the money **goes to**. Type "HDFC", `Enter`.
3. **Particulars**: the account it **comes from**. Type "Cash", `Enter`.
4. **Amount**: `20000`, `Enter`.
5. `Enter` on the blank line. **Bank Allocations** opens for the bank: Transaction Type (**Cheque/DD**,
   **e-Fund Transfer**, **Others**; **Cash** is offered when a cash account is involved), Inst No., Inst Date, Bank
   Date. `Ctrl+A`.
6. Narration, `Enter`, `Y`. "Contra No. 12 saved."

The Particulars line shows the transaction type and instrument date under the amount.

![Bank Allocations box in a contra voucher](/tally-doc/shots/vouchers-bank-allocations.webp)

| Field       | What to enter                        | Example       |
| ----------- | ------------------------------------ | ------------- |
| Account     | The account that receives the money. | HDFC Bank A/c |
| Particulars | The account that gives the money.    | Cash          |
| Amount      | The amount moved.                    | 20,000        |

## Withdraw cash or transfer between banks

- Withdrawal: **Account** = Cash, **Particulars** = the bank.
- Transfer: **Account** = the receiving bank, **Particulars** = the paying bank. Bank Allocations opens for the bank
  line; use **e-Fund Transfer** and type the UTR in **Inst No.**.

## Which accounts are allowed

Only ledgers under Cash-in-Hand, Bank Accounts and Bank OD A/c make sense here. If you pick a customer or an
expense, the entry is not a contra: press `F6` or `F5` instead (the app asks "Quit this voucher?" if you typed
something).

## If something goes wrong

- **Cash will go negative: … Accept anyway ?** — you are depositing more cash than you have (shown when `F12`
  "Warn on negative Cash balance" is on). `N` goes back.
- The deposit does not appear in the **Deposit Slip**: that report lists receipts by cheque into the bank that have
  no bank date yet; a cash deposit is not a cheque.

## Next steps

- [Bank reconciliation](/tally/doc/banking/bank-reconciliation) — Match the deposit with the bank statement.
- [Deposit slip](/tally/doc/banking/deposit-slip) — Pay-in slip for cheques you deposit.
- [Cash/Bank Books](/tally/doc/reports/cash-bank-book) — See both balances after the entry.
