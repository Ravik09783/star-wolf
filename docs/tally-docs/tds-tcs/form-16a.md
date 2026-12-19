---
title: Form 16A and 27D
description: See and print the TDS certificate (Form 131 from April 2026) for a supplier, or the TCS certificate (Form 133) for a buyer.
order: 100
keywords: [form 16a, form 27d, form 131, form 133, tds certificate, tcs certificate, deductee certificate, print certificate, traces, ctrl+p, tds certificate dena]
goto: [Form 16A, Form 27D]
screens: [report.tds-certificate]
keys: [Alt+G, Enter, F2, Ctrl+P, Ctrl+Q, Esc]
---

After the quarterly statement is filed, each supplier you deducted from should get a certificate that says how
much you deducted and deposited for them. For TDS it is **Form 16A** (**Form 131** from April 2026); for TCS it is
**Form 27D** (**Form 133**). This screen shows the same figures and prints a certificate-style page.

> **Why:** The supplier claims your TDS as tax already paid. The certificate lets them match it with their
> Form 26AS before they file their return.

## Open it

1. `Alt+G` → **Form 16A** (or **Form 27D** for TCS), `Enter`. Or Gateway → `D` → **TDS Reports** → **Form 16A**.
2. The current quarter opens with one line per party. Press `F2` to choose another period.

| Deductee             | PAN           | Amount      | TDS      | Deposited |
| -------------------- | ------------- | ----------- | -------- | --------- |
| Ravi Tailoring Works | ABCPR1234K    | 1,08,000.00 | 1,080.00 | 1,080.00  |
| Sonu Embroidery      | Not available | 40,000.00   | 8,000.00 | 8,000.00  |

3. Move to a party and press `Enter`. The certificate view opens, titled for example _Form 131 — Ravi Tailoring
   Works_, with _Deductee PAN · Deductor TAN · quarter_ under it.

## What the certificate shows

| Section         | Nature of Payment      | Date      | Vch No. | Amount Paid/Credited | Tax Deducted |
| --------------- | ---------------------- | --------- | ------- | -------------------- | ------------ |
| 393(1) Sl. 6(i) | Payment to Contractors | 19-Dec-26 | 36      | 1,08,000.00          | 1,080.00     |

Below the bills, **Tax deposited (challans)** lists each challan that paid this TDS, for example _Challan 00077 —
BSR 0510308_, 19-Dec-26, Vch 89, 1,080.00.

## Print it

On the certificate view press `Ctrl+P`. The browser's print window opens with the certificate; choose a printer
or **Save as PDF** and send it to the supplier.

> **Good to know:** The legally valid certificate is the one you download from the TRACES portal after filing the
> statement. Use the printed page as a covering statement and for your own records, or when the supplier wants the
> details before TRACES has them.

## If something goes wrong

- **A party is missing.** No TDS was deducted from them in the period. Check the quarter with `F2`.
- **Deposited is blank or lower than TDS.** That TDS is not yet paid. See [Pay TDS](/tally/doc/tds-tcs/pay-tds).
- **The challan line has no BSR code.** Fill it in [Challan Reconciliation](/tally/doc/tds-tcs/challan-reconciliation).
- **`Ctrl+P` does nothing.** It works on the certificate of one party, not on the list. Press `Enter` on a party first.

## Next steps

- [Form 26Q and 27Q](/tally/doc/tds-tcs/form-26q) — File the statement first.
- [TCS reports and Form 27EQ](/tally/doc/tds-tcs/tcs-reports) — Form 27D comes from the same TCS data.
- [Common mistakes](/tally/doc/tds-tcs/common-mistakes) — Fix PAN and challan problems before you print.
