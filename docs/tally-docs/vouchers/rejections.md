---
title: Rejections in and out
description: Record goods that a customer rejected and sent back (Rejections In, Ctrl+F6) or that you rejected and returned to a supplier (Rejections Out, Ctrl+F5).
order: 110
keywords: [rejections in, rejections out, Ctrl+F6, Ctrl+F5, rejected goods, return challan, sales return stock, purchase return stock]
goto: [Rejections In Voucher, Rejections Out Voucher]
screens: [voucher.entry]
keys: [Ctrl+F6, Ctrl+F5, Enter, Ctrl+A]
---

**Rejections In** records goods a customer sent back after a delivery note: they come into your godown. **Rejections
Out** records goods you return to a supplier after a receipt note: they leave your godown. Only stock moves; the
money side is settled by a credit or debit note later.

> **Good to know:** Rejection vouchers need tracking numbers in `F11`, like delivery and receipt notes. They do not
> change any ledger balance.

## Steps: rejections in

Example: Pune Retail Mart sends back 2 Hoodie Sweatshirts from delivery note 5.

1. From the Gateway press `V`, then `Ctrl+F6` (Rejections In). Or `Alt+G`, "Rejections In Voucher", `Enter`.
2. **Party A/c name**: "Pune", `Enter`.
3. **Order no(s).**: the order these goods belonged to, or `Enter`.
4. **Reference no.**: the customer's return challan number, or `Enter`.
5. **Name of Item**: "Hoodie", `Enter`; **Godown** where the goods come back to, `Enter`; **Quantity** `2`;
   `Enter` through Rate and Amount.
6. `Enter` on the blank item line and on **Narration**; **Accept ?** → `Y`. "Rejections In No. 1 saved."

![Rejections In voucher screen](/tally-doc/shots/vouchers-rejections-in.webp)

## Rejections out

`Ctrl+F5` (Rejections Out) has the same fields for goods you return to a supplier, for example 30 Mtr of fabric with
a weaving fault going back to Shah Fabrics. Choose the godown the goods leave from.

| Field          | What to enter                                    | Example          |
| -------------- | ------------------------------------------------ | ---------------- |
| Party A/c name | The customer (in) or supplier (out).             | Pune Retail Mart |
| Order no(s).   | The original order, if any.                      | 6                |
| Reference no.  | The return challan number.                       | RET/12           |
| Items          | What came back or went out, quantity and godown. | Hoodie · 2       |

## Then settle the money

The rejection fixes stock only. To reduce what the party owes (or what you owe), raise a
[credit or debit note](/tally/doc/vouchers/credit-debit-note) against the original invoice.

## If something goes wrong

- You cannot find the voucher type: press `F10`, `Ctrl+I` (Show Inactive) and activate **Rejections In** or
  **Rejections Out**.
- The stock went the wrong way: Rejections In adds stock, Rejections Out removes it. Delete the wrong voucher
  (`Alt+D` from the Day Book) and enter the other type.

## Next steps

- [Credit and debit notes](/tally/doc/vouchers/credit-debit-note) — The money side of the return.
- [Delivery and receipt notes](/tally/doc/vouchers/delivery-receipt-notes) — The movement that came before.
- [Stock movement reports](/tally/doc/reports/movement-analysis) — See the rejections in the stock registers.
