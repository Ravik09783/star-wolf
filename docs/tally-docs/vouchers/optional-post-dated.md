---
title: Optional and post-dated vouchers
description: Keep a draft out of the books with Ctrl+L (Optional), or date a cheque in the future with Ctrl+T (Post-Dated).
order: 160
keywords: [optional voucher, Ctrl+L, post-dated, Ctrl+T, PDC, draft, estimate, regular, future cheque]
screens: [voucher.entry]
keys: [Ctrl+L, Ctrl+T]
---

An **optional** voucher is saved but does not change any balance: a draft, an estimate, something to confirm later.
A **post-dated** voucher counts in the books only from its date: a cheque written today for the 5th of next month.

> **Good to know:** Both are real vouchers in the Day Book. The only difference is when (or whether) they post.

## Make a voucher optional (`Ctrl+L`)

1. While entering the voucher press `Ctrl+L`. The button bar label changes from **Optional** to **Regular**.
2. Save as usual. The voucher appears in the Day Book marked optional and in **Display More Reports → Exception
   Reports → Optional Vouchers**, but no ledger or stock changes.
3. To make it real, open it from either list and press `Ctrl+L` again (the button says **Regular**), then `Ctrl+A`.

A voucher type can be optional by default ("Make this voucher type Optional by default" in the voucher type). Use
that for quotations.

## Make a voucher post-dated (`Ctrl+T`)

1. In an accounting voucher (Payment, Receipt, Contra, Journal, Sales, Purchase …) set the future date with `F2`.
2. Press `Ctrl+T`. The button bar label changes from **Post-Dated** to **Regular**.
3. Save. Until that date the voucher is left out of balances and reports as at an earlier date. It is listed in
   [Post-Dated Summary](/tally/doc/banking/post-dated-summary) and in Exception Reports → Post-Dated Vouchers.
4. Press `Ctrl+T` again in the voucher to make it regular at once.

> **Note:** Post-dated vouchers are not converted when the date arrives; the books simply start counting them from
> that date. Nothing to do on the day.

## Where to see them

| List                | Open                                                                    |
| ------------------- | ----------------------------------------------------------------------- |
| Optional Vouchers   | `Alt+G`, "Optional Vouchers" (Display More Reports → Exception Reports) |
| Post-Dated Vouchers | `Alt+G`, "Post-Dated Vouchers"                                          |
| Post-Dated Summary  | Gateway → `N` (Banking) → `P`                                           |
| Cancelled Vouchers  | `Alt+G`, "Cancelled Vouchers"                                           |

## If something goes wrong

- The optional voucher's amounts are missing from reports: that is expected. Make it regular with `Ctrl+L`.
- `Ctrl+T` is greyed: the voucher is an inventory voucher (delivery note, stock journal …). Only accounting vouchers
  can be post-dated.
- A warning did not appear for an optional voucher: negative stock and cash warnings are skipped for optional and
  cancelled vouchers.

## Next steps

- [Memorandum and reversing journal](/tally/doc/vouchers/memorandum-reversing) — Other entries that stay out of the books.
- [Post-Dated Summary](/tally/doc/banking/post-dated-summary) — Every future-dated cheque in one list.
- [Exception reports](/tally/doc/reports/exception-reports) — Optional, cancelled and post-dated lists.
