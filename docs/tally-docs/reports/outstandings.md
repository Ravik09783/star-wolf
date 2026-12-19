---
title: Outstandings (bills receivable and payable)
description: Who owes you and whom you owe, bill by bill with due dates and days overdue; for all parties, one party or one group; overdue only; the Outstandings menu.
order: 140
keywords: [outstanding, bills receivable, bills payable, pending bills, udhaar, baki, due date, overdue, debtors, creditors, ledger outstandings, group outstandings, party wise, bill wise]
goto: [Outstandings, Bills Receivable, Bills Payable, Ledger Outstandings, Group Outstandings]
screens: [report.outstandings, report.outstanding, report.pick-ledger, report.pick-group]
keys: [F2, F4, F6, F8, F9, Ctrl+P, Ctrl+J, Enter, Space, Ctrl+R, Ctrl+U]
---

Outstandings are the unpaid bills. **Bills Receivable** lists every sales bill a customer has not yet paid;
**Bills Payable** every purchase bill you have not yet paid. Each line is one bill, with its due date and how
many days it is overdue. This needs **bill-wise entry** (on by default), so that every receipt is matched to a
bill.

> **Why:** A customer's ledger balance tells you the total. Outstandings tell you _which_ bills, how old, and
> whom to call today.

## Open it

- Gateway → `D` → `S` (Statements of Accounts) → `O` (Outstandings). The **Outstandings** menu has
  Receivables, Payables, Ledger, Group, Credit Limits and Reminder Letters. It also has its own Go To label:
  `Alt+G` → **Outstandings**.
- `Alt+G` → **Bills Receivable** or **Bills Payable** opens the report directly.
- `Alt+G` → **Ledger Outstandings**: pick one party, see only his bills. `Alt+G` → **Group Outstandings**: pick a
  group (for example Sundry Debtors, or a sub-group of dealers) and see its parties' bills.
- Exception Reports → **Overdue Receivables** / **Overdue Payables** open the same report with only overdue bills.

## What you see

![Bills Receivable of the sample company as on today: Date, Ref. No., Party's Name, Pending Amount, Due on and Overdue by days, with a Total](/tally-doc/shots/reports-bills-receivable.webp)

| Column              | Meaning                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Date**            | Date of the bill.                                                                                                                   |
| **Ref. No.**        | The bill reference (invoice number, or the name given under _New Ref_). **Ledger balance** marks a party without bill-wise details. |
| **Party's Name**    | The customer or supplier (hidden when one ledger is shown).                                                                         |
| **Pending Amount**  | What is still unpaid: Debit for receivables, Credit for payables. A part-paid bill shows the remainder.                             |
| **Due on**          | Bill date + the party's credit period (or the due date typed on the bill).                                                          |
| **Overdue by days** | Days past the due date, as on the report date. Blank when not yet due.                                                              |
| **Total**           | All pending amounts.                                                                                                                |

The report is "As on" a **date** (today by default), not a period: it shows what was pending on that day. In the
sample, Nashik Uniform Centre has five bills 21 to 67 days overdue, ₹14,79,425 in all; the figures change daily.

## Keys

| Key                         | What it does                                                                                                                     |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`                     | Opens the bill's voucher (a sale, purchase or opening entry). On a **Ledger balance** line it opens the party's Ledger Vouchers. |
| `F2`                        | **Date**: the "as on" date.                                                                                                      |
| `F4`                        | Receivables ↔ **Payables**; on a ledger or group report, pick another **Ledger** / **Group**.                                    |
| `F6`                        | **Ageing**: the same bills sorted into age buckets. See [Ageing Analysis](/tally/doc/reports/ageing-analysis).                   |
| `F8`                        | **Overdue Bills** only ↔ **All Bills**. The heading shows "Overdue bills only".                                                  |
| `F9`                        | **Reminder Letter** for the selected parties (receivables). See [Reminder letters](/tally/doc/reports/reminder-letters).         |
| `Ctrl+P`                    | Print: choose **Current Report** or **Reminder Letters**.                                                                        |
| `Ctrl+J`                    | Exception reports (Negative Ledgers, Overdue Receivables / Payables…).                                                           |
| `Space`, `Ctrl+R`, `Ctrl+U` | Select lines, hide, restore.                                                                                                     |

## Reading it

- **Pending but not overdue**: fine; the customer is within his credit period.
- **Many small overdue bills from one party**: he pays on account without saying which bill. Match the receipts
  to bills (open the receipt, change _On Account_ to _Agst Ref_) and the list clears.
- **A negative pending amount** (Credit on receivables): an advance or an over-payment not yet adjusted against a
  bill.

## If something goes wrong

- **The report is empty although customers owe money.** The company runs without bill-wise entry, or the sales
  were saved _On Account_. Then the party shows as one **Ledger balance** line; use
  [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) for the detail.
- **A paid bill still shows.** The receipt was saved _On Account_ or against a new reference. Open the receipt
  from the party's ledger and set the bill under _Agst Ref_.
- **Due dates are all the same as the bill date.** The party ledger has no credit period. Set it in the ledger
  (Credit period, days); existing bills keep the date typed on them.

## Next steps

- [Ageing Analysis (Bills)](/tally/doc/reports/ageing-analysis) — Unpaid bills bucketed by how old they are.
- [Reminder letters](/tally/doc/reports/reminder-letters) — Print, PDF, e-mail or WhatsApp a payment reminder to a party.
- [Credit Limits](/tally/doc/reports/credit-limits) — Which parties have crossed the credit limit on their ledger.
- [Receipt voucher: settling bills](/tally/doc/vouchers/) — Settle a bill with a receipt voucher (Agst Ref).
