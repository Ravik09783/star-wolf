---
title: Receipt (F6)
description: Record money received in cash or bank, and settle the customer's bills it pays.
order: 40
keywords: [receipt, F6, money received, collection, NEFT, cheque received, agst ref, advance, on account, single entry, paisa aaya]
goto: [Receipt Voucher]
screens: [voucher.entry]
keys: [F6, Enter, Ctrl+A, Ctrl+H]
---

A **receipt voucher** records money that came in: a customer paid, interest was credited, capital was introduced.
Until you record it the customer still shows as unpaid in Bills Receivable.

> **Good to know:** The receipt reduces what the customer owes and raises your cash or bank balance in the same
> entry.

## The screen (single entry mode)

In the default **single entry** mode the screen has an **Account** field (where the money went: Cash, HDFC Bank
A/c…) and then **Particulars / Amount** lines for who paid you. The **Current balance** of the account shows beside
it. `Ctrl+H` switches to **Double Entry** (Dr/Cr lines) if you prefer; `F12` → "Use Single Entry mode for
Payment, Receipt and Contra" sets the default.

| Field       | What to enter                                        | Example          |
| ----------- | ---------------------------------------------------- | ---------------- |
| Account     | The cash or bank ledger the money went into.         | HDFC Bank A/c    |
| Particulars | Who paid you: a customer ledger or an income ledger. | Pune Retail Mart |
| Amount      | The amount received.                                 | 50,000           |
| Narration   | How it came and against what.                        | NEFT against 42  |

## Steps

Example: Pune Retail Mart pays ₹50,000 into HDFC Bank by NEFT against bill 42.

1. From the Gateway press `V`, then `F6` (Receipt). Or `Alt+G`, "Receipt Voucher", `Enter`.
2. **Account**: type "HDFC", `Enter` on **HDFC Bank A/c**.
3. **Particulars**: type "Pune", `Enter` on **Pune Retail Mart**.
4. **Amount**: `50000`, `Enter`.
5. **Bill-wise Details** opens with **Agst Ref** already chosen (the party has pending bills). Press `Enter` on
   Type of Ref; the **Pending Bills** table lists bill name, bill date, due date and balance (42 · 25-Nov-26 ·
   26,040.00 Dr; 43 · 35,935.00 Dr; 45 · 1,58,303.00 Dr).
6. `Enter` on bill **42**. Its full balance 26,040.00 is filled and "Pending: 23,960.00 Cr" shows what is left to
   allocate. `Enter` to the next row, choose **Agst Ref** and bill **43** for the rest, or pick **On Account** if you
   do not know which bill it pays. When the rows add up to 50,000 press `Ctrl+A`.
7. Because the account is a bank, **Bank Allocations** opens: Transaction Type (**Cheque/DD**, **e-Fund Transfer**,
   **Others**), Inst No. (type the UTR or cheque number), Inst Date, Bank Date. `Ctrl+A`.
8. Narration ("Received by NEFT against bill 42"), `Enter`, `Y`.

![Bill-wise Details box in a receipt showing the Pending Bills table for Pune Retail Mart](/tally-doc/shots/vouchers-receipt-agst-ref.webp)

## Advance from a customer

Choose **Advance** as the Type of Ref and give it a name (for example "ADV-01"). When you raise the sales invoice
later, pick **Agst Ref** → that advance in the invoice's bill-wise box, and the advance is used up.

## Receipt in cash

Choose **Cash** in **Account**. No Bank Allocations box appears. If `F12` → "Warn on negative Cash balance" is on
and cash would go below zero, a warning asks **Accept anyway ?**.

## Receipt in a foreign currency

Type the amount as `$1000@83.25` when multiple currencies are on. See
[Foreign currency in a voucher](/tally/doc/vouchers/multi-currency).

## If something goes wrong

- **Select a pending bill** on `Ctrl+A`: a row says Agst Ref but no bill is chosen. Pick one, or change the row to
  New Ref / On Account.
- **Amount not fully allocated: … remaining**: the bill rows do not add up to the receipt. Add a row or fix an
  amount. `Ctrl+D` removes a row.
- **Amount cannot be zero**: a bill row has no amount.
- The customer is not in the list: `Alt+C` creates the ledger from the field.

## Next steps

- [Bill-wise details](/tally/doc/vouchers/bill-wise) — Every option of the Pending Bills box.
- [Allocations](/tally/doc/vouchers/allocations) — The Bank Allocations box and cheque details.
- [Payment (F5)](/tally/doc/vouchers/payment) — Money going the other way.
- [Bills Receivable](/tally/doc/reports/outstandings) — See who still owes you after the receipt.
