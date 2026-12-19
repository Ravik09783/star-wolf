---
title: Import a bank statement
description: Load the bank's CSV statement so entries are matched and dated for bank reconciliation.
order: 60
keywords: [bank statement, csv, import, brs, reconcile, bank date, auto match, statement, passbook, hdfc, sbi, icici]
goto: [Import Bank Statement]
screens: [data.import]
keys: [Alt+O, Ctrl+A]
---

Your bank's statement, downloaded as CSV, can be matched against the bank ledger's vouchers. Matched entries get
the statement date as their **Bank Date**, which is what Bank Reconciliation needs.

> **Why:** Ticking 200 entries by hand takes an evening. The import matches them by amount and date and leaves only the odd ones for you.

## Steps

1. In net banking, download the statement for the period as **CSV** (or download Excel and save it as CSV).
   Columns like Date, Narration, Chq./Ref.No., Withdrawal, Deposit are recognised.
2. Press `Alt+O` (Import) → `B` (Bank Statement), or `Alt+G` → **Import Bank Statement**.
3. On **Bank** press `Enter` and pick the bank ledger (for example HDFC Bank Current A/c).
4. On **File to import** press `Enter` and pick the CSV. The preview shows **Statement** counts: lines read,
   matched and unmatched.
5. `Ctrl+A`, `Y`. The message says how many entries were matched; _Matched entries get the statement date as
   their Bank Date. Review them in Bank Reconciliation._

## If something goes wrong

- _"Select the bank ledger first."_ — pick the bank before the file.
- _"No transactions were found in the statement."_ — the file has no recognisable Date / amount columns. Open it
  in Excel, keep one header row with Date, Narration, Withdrawal, Deposit and save as CSV.
- _"No statement line matched an unreconciled entry."_ — the vouchers are already reconciled, or the amounts
  differ. Check the bank ledger's vouchers in Bank Reconciliation.
- _"Row 7: amount is not a number — skipped."_ — a line with text in the amount column; harmless.

## Next steps

- [Banking](/tally/doc/banking) — Bank Reconciliation, cheque printing and deposit slips.
- [Import problems and their fixes](/tally/doc/data/troubleshooting-import) — Every import message and what to do.
