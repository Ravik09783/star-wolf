---
title: Bill-wise details
description: The Bill-wise Details box: New Ref, Agst Ref, Advance and On Account, the Pending Bills list, due dates and how to split an amount over bills.
order: 180
keywords: [bill-wise, bill wise details, new ref, agst ref, advance, on account, pending bills, due date, credit days, method of adjustment, outstanding]
screens: [voucher.entry]
keys: [Enter, Ctrl+A, Ctrl+D, Esc]
---

**Bill-wise details** tie every amount with a customer or supplier to a bill. That is how the app knows which
invoices are still unpaid, how old they are and when they are due. The box opens by itself for a party whose ledger
has **Maintain balances bill-by-bill** set to Yes.

> **Good to know:** In an invoice the box opens after the ledger lines; in a payment, receipt or journal it opens
> when you press `Enter` on the party's amount.

## The box

![Bill-wise Details box for Pune Retail Mart with New Ref, bill name, due date and amount](/tally-doc/shots/vouchers-bill-wise.webp)

The title says **Bill-wise Details for : Pune Retail Mart** and **Up to : ₹ 7,245.00 Dr**, the amount you must
allocate. Each row has:

| Field                    | What to enter                                                                                          | Example             |
| ------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------- |
| Type of Ref              | The **Method of Adj.**: Advance, Agst Ref, New Ref or On Account (see below).                          | New Ref             |
| Bill Name                | New Ref: a name for the bill (the voucher number is suggested). Agst Ref: pick from **Pending Bills**. | 64                  |
| Due Date, or Credit Days | A date, or a number of days such as `30 Days`; the party's credit period is suggested.                 | 30 Days → 17-Jan-27 |
| Amount                   | The part of the amount that belongs to this bill. The rest is suggested.                               | 7,245.00            |
| Dr/Cr                    | The side; filled for you.                                                                              | Dr                  |

Bottom buttons: **Q: Quit**, **A: Accept** (`Ctrl+A`), **D: Remove Line** (`Ctrl+D`).

## The four types of reference

| Type           | Meaning                                                                                 | Typical voucher                       |
| -------------- | --------------------------------------------------------------------------------------- | ------------------------------------- |
| **New Ref**    | This voucher creates a new bill to be settled later.                                    | Sales, Purchase, Credit/Debit Note    |
| **Agst Ref**   | This amount settles an existing bill. `Enter` on Bill Name lists the **Pending Bills**. | Receipt, Payment                      |
| **Advance**    | Money received or paid before any bill; a later invoice is adjusted against it.         | Receipt or Payment of an advance      |
| **On Account** | Settles the party's balance without naming a bill.                                      | A round-sum payment, small write-offs |

## Steps: settle two bills with one receipt

1. In the receipt, `Enter` on the amount (50,000). The box opens with **Agst Ref**. `Enter`.
2. **Pending Bills** shows Bill Name, Bill Date, Due Date, Balance and Final Balance. `Enter` on bill **42**
   (26,040.00). The amount is filled and "Pending: 23,960.00 Cr" shows under it.
3. `Enter` to the next row. It is **Agst Ref** again: pick bill **43**; type `23960` as the amount.
4. "Pending" is now 0. Press `Ctrl+A`.

![Pending Bills table inside the Bill-wise Details box](/tally-doc/shots/vouchers-receipt-agst-ref.webp)

## Rules the box enforces

- `Ctrl+A` is refused until the rows add up: "Amount not fully allocated: 23,960.00 Cr remaining of 50,000.00 Cr".
- A row that says Agst Ref with no bill: "Select a pending bill".
- A row with no amount: "Amount cannot be zero".
- `Esc` with changes asks **Quit ?**; Yes closes the box and keeps the voucher as it was.

## If you skip the box

If you press `Ctrl+A` in an invoice before the box has opened, the app still records one **New Ref** named after the
voucher number with the party's credit period. In a receipt or payment that skips the box, the amount is kept **On
Account**.

## Where it shows up

Bills Receivable and Bills Payable list every open New Ref with its due date and age; Agst Ref entries reduce them.
A party ledger's opening balance can also be split into bills (`Enter` on the Opening Balance field of the ledger).

## Next steps

- [Receipt (F6)](/tally/doc/vouchers/receipt) — Settling bills when money comes in.
- [Outstandings](/tally/doc/reports/outstandings) — Bills Receivable, Bills Payable and ageing.
- [Bill-wise basics](/tally/doc/masters/bill-wise) — Turn bill-by-bill on and set the credit period.
