---
title: 8. Money in and money out
description: Record money a customer paid (F6), money you paid a supplier (F5) and cash taken to the bank (F4), and settle each against the right bill.
order: 80
keywords: [receipt, payment, contra, f6, f5, f4, bill-wise, agst ref, new ref, advance, on account, bank allocations, cheque, neft, paisa aaya, paisa gaya, jama, bhugtan]
---

> **In this chapter:**
>
> - Record a customer's payment with a **Receipt** (`F6`) and match it to the invoice.
> - Pay a supplier with a **Payment** (`F5`).
> - Move cash into the bank with a **Contra** (`F4`).
> - Know the four kinds of bill reference: Agst Ref, New Ref, Advance and On Account.

## Why this matters

An invoice says "they owe you"; only a receipt says "they paid". Until you record it, the customer still shows as unpaid
and your bank balance is wrong. Matching each payment to the bill it pays (**bill-wise settlement**) is what lets the
app tell you later exactly which bills are still open and how old they are (chapter 11).

## The three money vouchers

| Voucher | Key  | Use it when                                            | Sample example                               |
| ------- | ---- | ------------------------------------------------------ | -------------------------------------------- |
| Receipt | `F6` | Money comes **in** (from a customer, a refund, a loan) | Pune Retail Mart pays bill 42 into HDFC Bank |
| Payment | `F5` | Money goes **out** (supplier, rent, wages)             | You pay Shah Fabrics from HDFC Bank          |
| Contra  | `F4` | Money moves between **your own** cash and bank         | You deposit ₹20,000 cash into HDFC Bank      |

## Step 1: a receipt from a customer

Pune Retail Mart has sent ₹26,040 by NEFT for its bill 42.

1. On the Gateway press `V`, then `F6` (Receipt).
2. **Account**: where the money went. Type `HDFC`, press `Enter` on **HDFC Bank A/c**. Its current balance shows.
3. **Particulars**: who paid. Type `Pune`, press `Enter` on **Pune Retail Mart**. Its balance shows as **Cur Bal**.
4. **Amount**: `26040`, `Enter`.
5. The **Bill-wise Details** box opens with **Agst Ref** already chosen, because the customer has unpaid bills. Press
   `Enter`. The **Pending Bills** list shows each open bill with its date, due date and balance (for example **42**,
   25-Nov-26, 26,040.00 Dr; **43**; **45**).
6. Press `Enter` on bill **42**. The amount 26,040.00 fills in. Press `Ctrl+A` to accept the box.
7. Press `Enter` on the empty Particulars line. Because the account is a bank, **Bank Allocations** opens. Choose
   **Transaction Type** **e-Fund Transfer**, type the UTR number in **Inst No.**, and press `Ctrl+A`.
8. **Narration**: `NEFT received against bill 42`. Press `Ctrl+A`. The receipt is saved.

![Receipt from Pune Retail Mart with the Bill-wise Details box listing its pending bills](/tally-doc/shots/learn-receipt-billwise.webp)

## The four kinds of reference

| Type of Ref    | Choose it when                                                                   |
| -------------- | -------------------------------------------------------------------------------- |
| **Agst Ref**   | The money pays an existing bill. Pick the bill; part payments are fine.          |
| **New Ref**    | This entry starts a new bill (an invoice does this for you).                     |
| **Advance**    | The customer pays before you have billed them. Later invoices settle against it. |
| **On Account** | You do not know which bill it pays yet. Settle it later by altering the entry.   |

> **Good to know:** If a customer pays ₹30,000 against a ₹26,040 bill, add a second line in the box: **Agst Ref**
> bill 42 for 26,040 and **On Account** (or **Agst Ref** another bill) for the rest. The box will not close until the
> lines add up to the amount.

## Step 2: a payment to a supplier

1. `V`, then `F5` (Payment).
2. **Account**: `HDFC`, `Enter`.
3. **Particulars**: `Shah`, `Enter` on **Shah Fabrics**. **Amount**: `25200`, `Enter`.
4. **Bill-wise Details** opens with **Agst Ref**. Press `Enter` and choose the purchase bill you made in chapter 7
   (or any pending bill). Press `Ctrl+A`.
5. `Enter` on the empty line. In **Bank Allocations** choose **Cheque/DD**, type the cheque number in **Inst No.**,
   `Ctrl+A`.
6. Narration, then `Ctrl+A`. The payment is saved.

For an expense with no bill (rent, electricity), pick the expense ledger in **Particulars**: no bill-wise box opens.

## Step 3: a contra (cash to bank)

1. `V`, then `F4` (Contra).
2. **Account**: the account the money goes **to**: `HDFC`, `Enter`.
3. **Particulars**: where it comes **from**: `Cash`, `Enter`. **Amount**: `20000`, `Enter`.
4. `Enter` on the empty line. **Bank Allocations** opens; choose **Others** (a cash deposit) and press `Ctrl+A`.
5. Narration `Cash deposited`, `Ctrl+A`.

A contra changes nothing in profit or in what customers owe; it only moves money between your own pockets.

## Check it

Press `K` (Day Book). Your receipt, payment and contra are listed for today. `Alt+G`, **Bills Receivable**: bill 42
of Pune Retail Mart is gone from the list.

## In the app: lessons 6 and 7

Lesson **6. Receiving money** (save a receipt) and lesson **7. Buying and paying** (save a purchase and a payment) of
Learn Tally (`F1` → `L`) practise this chapter.

## Checkpoint

**1. A customer pays ₹50,000 before you have sent any bill. Which reference?**

**Answer:** **Advance**. When you invoice them later, settle the invoice against that advance.

**2. You took ₹10,000 out of the bank for petty cash. Which voucher?**

**Answer:** **Contra** (`F4`): Account **Cash**, Particulars **HDFC Bank A/c**. Both are your own accounts.

**3. Why choose Agst Ref and the exact bill, instead of On Account?**

**Answer:** So the bill shows as paid. With On Account the money is recorded, but every bill still looks unpaid in the
outstanding and ageing reports.

## Next steps

- [Chapter 9: Journals, notes and fixing mistakes](/tally/doc/learn/09-fixing-mistakes) — Adjustments, returns and corrections.
- [Receipt (F6)](/tally/doc/vouchers/receipt) — Every field, including bank allocations and advances.
- [Bill-wise details](/tally/doc/vouchers/bill-wise) — The bill box explained line by line.
