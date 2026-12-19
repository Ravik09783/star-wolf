---
title: TCS reports and Form 27EQ
description: TCS Outstandings, TCS Computation, the quarterly Form 27EQ (Form 143 from April 2026), TCS challans and Form 27D.
order: 130
keywords: [tcs outstandings, tcs computation, form 27eq, form 143, tcs return, tcs quarterly, collectee details, tcs challan, form 27d, form 133, tcs report]
goto: [TCS Outstandings, TCS Computation, Form 27EQ]
screens: [report.tds-outstanding, report.tds-computation, report.tds-return]
keys: [Alt+G, D, O, F2, F4, F5, F6, F7, Enter, Ctrl+E, Ctrl+Q, Esc]
---

The TCS reports are the same screens as the TDS ones, read from the sales side. Open them from Gateway → `D`
(Display More Reports) → **TCS Reports** (`O`), or with `Alt+G`. On any of them `F4` jumps to the TDS version.

> **Why:** TCS has the same duties as TDS: collect, deposit by the 7th, file the quarterly statement and give a
> certificate. These screens show where you stand on each.

## TCS Outstandings

`Alt+G` → **TCS Outstandings**. One line per nature of goods, with _Interest as on_ the current date:

| Particulars    | Collected | Paid | Payable  | Not Collected | Interest |
| -------------- | --------- | ---- | -------- | ------------- | -------- |
| Scrap (394(1)) | 2,000.00  |      | 2,000.00 |               |          |

`Enter` on a line shows each sale (date, voucher, party, assessable value, TCS, due date, paid, balance, months,
interest); `Enter` again opens the voucher.

## TCS Computation

`Alt+G` → **TCS Computation**. One line per buyer and nature: **Particulars, PAN, Nature of Goods, Assessable,
Collectable, Collected, Difference**. A difference means a sale where TCS was due but not added. `Enter` opens the
buyer's ledger vouchers.

## Form 27EQ (Form 143)

`Alt+G` → **Form 27EQ**. The current quarter opens. From the April–June 2026 quarter the form is **Form 143** and is
due on the same dates as the TDS statements: **31 July, 31 October, 31 January, 31 May**. Up to the January–March
2026 quarter Form 27EQ was due on the 15th of those months.

The heading reads, for example, _Form 143 — Collectee Details · TAN: MUMT12345A · Q3 (Oct-Dec) 2026-27 · Due on
31-Jan-27 · 1 collectee record(s) · TCS 2,000.00 · Deposited 0.00_.

| Sl  | Collectee Name | PAN        | Code | Section | Debited   | Amount      | Rate | TCS      | Chln | Rmk |
| --- | -------------- | ---------- | ---- | ------- | --------- | ----------- | ---- | -------- | ---- | --- |
| 1   | Kabadi Traders | AAFFK1234M | 02   | 1073    | 19-Dec-26 | 1,00,000.00 | 2%   | 2,000.00 |      |     |

`F5` Collectees, `F6` Challans, `F7` Exceptions work as in [Form 26Q](/tally/doc/tds-tcs/form-26q). An unpaid row
shows up in Exceptions as _TCS not paid: …_. `Ctrl+E` exports the view; file it with the government utility as for
Form 26Q (the app does not make the `.fvu` file).

## TCS challans and Form 27D

- **Challan Reconciliation (TCS)**: the TCS payments with BSR code and challan number. Same keys as the
  [TDS version](/tally/doc/tds-tcs/challan-reconciliation).
- **Form 27D** (Form 133 from April 2026): the certificate for each buyer. Same screen as
  [Form 16A](/tally/doc/tds-tcs/form-16a): `Enter` on a buyer, `Ctrl+P` to print. With no collection in the
  period it says _No TCS collected in this period._

## If something goes wrong

- **TCS Reports is not in Display More Reports.** TCS is off in `F11`.
- **A sale is missing from Form 27EQ.** Check the quarter (`F2`) and that the buyer is marked _Is TCS Applicable_.
- **"TAN of the collector is not set"** in Exceptions. Enter the TAN in `F11` → _Set/alter TCS details_.

## Next steps

- [TCS on a sale](/tally/doc/tds-tcs/tcs-sales) — Collect TCS and pay it with Stat Payment.
- [Common mistakes](/tally/doc/tds-tcs/common-mistakes) — Missing PAN, wrong rate, late payment.
- [TDS & TCS overview](/tally/doc/tds-tcs) — Back to the start of this section.
