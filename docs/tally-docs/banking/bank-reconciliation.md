---
title: Bank reconciliation
description: Type the date the bank cleared each cheque or transfer, so the balance in your books matches the bank statement.
order: 20
keywords: [bank reconciliation, brs, bank date, reconcile, passbook, statement, uncleared cheque, not reflected in bank, balance as per bank, Alt+S, Alt+O, milan]
goto: [Bank Reconciliation, Import Bank Statement]
screens: [utility.brs]
keys: [Alt+S, Alt+O, Ctrl+Enter, Ctrl+A, F4, F12, F2, Alt+F2, Enter, Up, Down, Esc, Ctrl+E, Ctrl+P]
---

Your books and your bank statement rarely show the same balance on the same day. A cheque you deposited on the 30th
may reach the bank on the 2nd; a cheque you issued may be presented a week later. **Bank reconciliation** (BRS) is
how you explain the gap: for each entry you type the date it appeared in the bank statement. That date is the
**Bank Date**.

> **Why:** Once every entry has a bank date, "Balance as per Bank" on this screen equals the closing balance on
> your bank statement. If it does not, something is missing from your books (bank charges, interest, a direct
> deposit) or is in the books twice.

## Steps

1. From the Gateway press `N` (Banking), then `R`. Or `Alt+G`, "Bank Reconciliation", `Enter`.
2. **Name of Bank**: type "HDFC" and press `Enter` on **HDFC Bank A/c**.
3. The screen lists every entry of that bank that has **no bank date yet**, oldest first. The cursor is in the
   **Bank Date** of the first line.
4. Look for the entry in your bank statement. Type the date it shows there, for example `11-4-26`, and press
   `Enter`. The line is marked as changed and the cursor moves to the next one.
5. If the bank cleared it on the cheque date, press `Alt+S` instead of typing: it fills the cheque date (or the
   voucher date when there is no later cheque date) and moves on.
6. Skip an entry the bank has not cleared yet with `Down`. It stays on the list for next month.
7. Press `Ctrl+A` to save. You see "Bank dates saved for 2 entries." and the reconciled lines leave the list.

![Bank Reconciliation of HDFC Bank A/c with the Bank Date column and the three balance lines at the bottom](/tally-doc/shots/banking-brs.webp)

## What you see

The header shows **Ledger: HDFC Bank A/c · A/c 50200012345678**, the company and the period. Each line has:

| Column           | Meaning                                                                     | Example         |
| ---------------- | --------------------------------------------------------------------------- | --------------- |
| Date             | The voucher date.                                                           | 9-Apr-26        |
| Particulars      | The other side of the entry: the party or ledger.                           | Surat Style Hub |
| Vch Type         | Receipt, Payment, Contra…                                                   | Receipt         |
| Transaction Type | From the voucher's Bank Allocations: Cheque, e-Fund Transfer, Cash, Others. | e-Fund Transfer |
| Instrument No.   | Cheque number or UTR.                                                       | UTR100393870    |
| Instrument Date  | The cheque date.                                                            | 9-Apr-26        |
| Bank Date        | What you type here: the date in the bank statement.                         | 11-Apr-26       |
| Debit / Credit   | Money into the bank (Debit) or out of it (Credit).                          | 98,000.00       |

Three lines at the bottom do the reconciliation for you:

- **Balance as per Company Books**: the bank ledger's balance on the last day of the period.
- **Amounts not reflected in Bank**: the total of the lines still without a bank date (debits and credits).
- **Balance as per Bank**: books minus what the bank has not seen yet. Compare it with your statement.

## Keys on this screen

| Key                 | What it does                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typing a date       | Typing anywhere on the screen goes into the Bank Date of the current line.                                                                        |
| `Enter`             | Keeps the date and moves to the next line.                                                                                                        |
| `Up` / `Down`       | Moves between lines.                                                                                                                              |
| `Alt+S`             | Set Bank Date: copies the cheque date (or voucher date) and moves on.                                                                             |
| `Alt+O`             | Import Statement: opens Import Bank Statement for this bank. See below.                                                                           |
| `Ctrl+Enter`        | Opens the voucher of the current line, to correct the cheque number or amount.                                                                    |
| `Ctrl+A`            | Saves the bank dates you typed.                                                                                                                   |
| `F4`                | Choose another bank.                                                                                                                              |
| `F12`               | **Configuration**: **Show reconciled transactions**. `Y` also lists the entries already reconciled in the period, so you can correct a bank date. |
| `F2` / `Alt+F2`     | Change the date or the period. The balances are worked out on the last day of the period.                                                         |
| `Ctrl+E` / `Ctrl+P` | Export or print the statement as it is on screen.                                                                                                 |
| `Esc`               | Leaves. With unsaved dates it asks "Quit without saving the bank dates ?" (**No** highlighted).                                                   |

To remove a bank date, show reconciled transactions with `F12`, go to the line, clear the date with `Backspace`
and press `Ctrl+A`.

## Let the statement do it: Import Bank Statement

Typing dates is fine for twenty entries a month. For more, download the statement from your bank's website as CSV
and press `Alt+O` here (or `Alt+G`, "Import Bank Statement"). The app matches each statement line with an
entry that has no bank date yet: same amount and direction, a statement date on or up to 90 days after the voucher
date, the cheque or reference number preferred, then the nearest date. Matched entries get the statement date as
their bank date. The steps, the columns it understands and what happens
to lines it cannot match are on [Import a bank statement](/tally/doc/data/bank-statement-csv).

## If something goes wrong

- **"Bank Date cannot be earlier than the voucher date (9-Apr-26)."**: the bank cannot clear an entry before you
  made it. Check the date, or open the voucher with `Ctrl+Enter` and correct its date.
- **"Invalid date"**: type the date as day-month-year, for example `11-4-26` or `11-Apr-26`.
- **"No bank dates were changed."** after `Ctrl+A`: you have not typed any date since the last save.
- **"All entries are reconciled. (F12: show reconciled entries)"**: nothing is pending for this bank and period.
- **Balance as per Bank still differs from the statement**: an entry is missing in your books. Bank charges and
  interest are the usual ones: record them with a Payment or Receipt and reconcile them too.

## Next steps

- [Import a bank statement](/tally/doc/data/bank-statement-csv) — Fill the bank dates from a CSV file.
- [Cheque register](/tally/doc/banking/cheque-register) — See which cheques are cleared and which are not.
- [Cash and bank book](/tally/doc/reports/cash-bank-book) — Every entry of the bank account, day by day.
