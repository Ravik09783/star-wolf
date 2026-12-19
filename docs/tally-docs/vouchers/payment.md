---
title: Payment (F5)
description: Record money paid out by cash or bank: a supplier, rent, salaries, or a tax challan filled in by Stat Payment autofill.
order: 50
keywords: [payment, F5, paid, cheque, NEFT, supplier payment, expense, rent, stat payment, Ctrl+F, autofill, GST challan, TDS payment, PF, ESI, cheque number, bhugtan]
goto: [Payment Voucher]
screens: [voucher.entry]
keys: [F5, Ctrl+F, Ctrl+P, Enter, Ctrl+A, Ctrl+T]
---

A **payment voucher** records money going out: you paid a supplier, rent, electricity, salaries or a tax challan.
It reduces cash or bank and either reduces what you owe (a creditor) or records an expense.

> **Good to know:** Payments are also where cheques are born. The cheque number you type here is what Cheque
> Printing, the Cheque Register and the Bank Reconciliation use.

## Steps: pay a supplier by cheque

Example: pay Shah Fabrics ₹25,000 from HDFC Bank A/c.

1. From the Gateway press `V`, then `F5` (Payment). Or `Alt+G`, "Payment Voucher", `Enter`.
2. **Account**: "HDFC", `Enter`. **Current balance** of the bank shows.
3. **Particulars**: "Shah", `Enter` on **Shah Fabrics**.
4. **Amount**: `25000`, `Enter`.
5. **Bill-wise Details** opens with **Agst Ref**. `Enter` on Type of Ref shows the **Pending Bills** (SH/614,
   SH/1027, SH/2729 with their balances). Pick the bill this cheque pays, adjust the amount, `Ctrl+A`.
6. `Enter` on the blank Particulars line. **Bank Allocations** opens for HDFC Bank A/c: Transaction Type
   **Cheque/DD**, **Inst No.** (the next number of the bank's cheque book is filled in, for example 000101, when
   the ledger has "Set cheque books"), **Inst Date** (the voucher date), **Bank Date** (leave blank until the bank
   clears it). `Ctrl+A`.
7. Narration, `Enter`, `Y`. "Payment No. 89 saved."

| Field            | What to enter                                               | Example       |
| ---------------- | ----------------------------------------------------------- | ------------- |
| Account          | The cash or bank ledger the money leaves.                   | HDFC Bank A/c |
| Particulars      | Whom you paid: a supplier, an expense ledger, a tax ledger. | Shah Fabrics  |
| Amount           | The amount paid.                                            | 25,000        |
| Transaction Type | Cheque/DD, e-Fund Transfer or Others (in Bank Allocations). | Cheque/DD     |
| Inst No.         | Cheque number or UTR; the next cheque number is suggested.  | 000101        |

> **Tip:** Press `Ctrl+P` before or after saving. In a payment from a bank with cheque printing on, a **Print** box
> asks **Voucher** or **Cheque**; Cheque opens the cheque preview with the amount in words. See
> [Cheque printing](/tally/doc/banking/cheque-printing).

## Steps: pay an expense

The same, but **Particulars** is an expense ledger (Electricity Charges, Rent). If the ledger has "Cost centres are
applicable" and cost centres are on in `F11`, the **Cost Allocations** box opens after the amount. See
[Allocations](/tally/doc/vouchers/allocations).

## Steps: pay GST, TDS, PF or ESI with autofill (`Ctrl+F`)

1. In a new Payment press `Ctrl+F` (Autofill). The **Stat Payment** box opens.
2. **Tax Type** (GST, TDS, PF, ESI …), **Period From** / **To**, **Type of Payment**, then the **Challan Details**:
   CPIN, Challan Date, CIN, BRN, Bank Name.
3. `Ctrl+A`. The dues for that period are filled into the Particulars lines. Choose the bank in **Account** and save.

![Stat Payment box opened with Ctrl+F in a payment voucher](/tally-doc/shots/vouchers-stat-payment.webp)

The tax-specific steps are on [GST payment and challans](/tally/doc/gst/gst-payment),
[TDS and TCS](/tally/doc/tds-tcs) and [PF, ESI and PT payments](/tally/doc/payroll/statutory-payments).

## TDS on a payment

When **Particulars** is a TDS ledger (under Duties & Taxes, TDS), `Enter` on its amount opens **TDS Details** with the
calculation. A payment to a contractor or professional usually has the expense line, the party line and the TDS
line. The rules are on [TDS and TCS](/tally/doc/tds-tcs).

## Post-dated cheque

Press `Ctrl+T` before saving. The button changes to **Regular** and the voucher counts in the books only from its
date. It is listed in [Post-Dated Summary](/tally/doc/banking/post-dated-summary).

## If something goes wrong

- **Amount cannot be negative** / **Amount cannot be zero**: fix the amount.
- **Select a pending bill**: the bill-wise row is Agst Ref with no bill chosen.
- **Cost Centre cannot be empty**: fill the cost centre in the Cost Allocations box, or type a name and press
  `Alt+C` to create one.
- `Alt+C` in the Amount field opens the **calculator**, not a new ledger. `Esc` returns to the field.
- The cheque number is not filled in: the bank ledger has no cheque book. See
  [Bank ledger set-up](/tally/doc/banking/bank-ledger-setup).

## Next steps

- [Contra (F4)](/tally/doc/vouchers/contra) — Moving money between your own accounts.
- [Bank reconciliation](/tally/doc/banking/bank-reconciliation) — Tick the payment off when the bank clears it.
- [Cheque printing](/tally/doc/banking/cheque-printing) — Print the cheque for this payment.
- [Bills Payable](/tally/doc/reports/outstandings) — What you still owe after the payment.
