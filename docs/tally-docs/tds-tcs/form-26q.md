---
title: Form 26Q and 27Q
description: Prepare the quarterly TDS statement (Form 140 / 144 from April 2026), check deductees, challans and exceptions, and export it for filing.
order: 90
keywords: [form 26q, form 27q, form 140, form 144, quarterly return, tds return, tds statement, deductee details, challan details, exceptions, pannotavbl, rpu, fvu, traces, non resident, tds return file karna]
goto: [Form 26Q, Form 27Q]
screens: [report.tds-return]
keys: [Alt+G, F2, Alt+F2, F5, F6, F7, Enter, Ctrl+E, Ctrl+Q, Esc]
---

Every quarter you tell the Income-tax department whom you paid, how much TDS you cut and which challan carried it.
That statement is **Form 26Q** for payments to residents and **Form 27Q** for non-residents. From the April–June
2026 quarter the Income-tax Rules 2026 renamed them **Form 140** and **Form 144**; the screen uses the right name
for the quarter you open.

> **Why:** The statement is what puts the TDS into your supplier's tax account (Form 26AS). A late statement
> attracts a late fee for every day, and a wrong PAN means the supplier asks you for the money again.

## When to file

| Quarter | Months  | Due date   |
| ------- | ------- | ---------- |
| Q1      | Apr–Jun | 31 July    |
| Q2      | Jul–Sep | 31 October |
| Q3      | Oct–Dec | 31 January |
| Q4      | Jan–Mar | 31 May     |

## Open the statement

1. `Alt+G` → **Form 26Q** (or **Form 27Q**), `Enter`. Or Gateway → `D` → **TDS Reports** → **Form 26Q**.
2. The quarter around the current date opens. Press `F2` to pick another period; `+` and `-` move one quarter
   forward or back.

The line under the title sums up the quarter, for example: _TAN: MUMT12345A · Q3 (Oct-Dec) 2026-27 · Due on
31-Jan-27 · 2 deductee record(s) · TDS 9,080.00 · Deposited 9,080.00_.

## Three views

### F5 Deductees

One row per deduction:

| Sl  | Deductee Name        | PAN        | Code | Section | Credited  | Amount      | Rate | TDS      | Chln | Rmk |
| --- | -------------------- | ---------- | ---- | ------- | --------- | ----------- | ---- | -------- | ---- | --- |
| 1   | Ravi Tailoring Works | ABCPR1234K | 02   | 1023    | 19-Dec-26 | 1,08,000.00 | 1%   | 1,080.00 | 1    |     |
| 2   | Sonu Embroidery      | PANNOTAVBL | 02   | 1023    | 19-Dec-26 | 40,000.00   | 20%  | 8,000.00 | 1    | C   |

- **Code**: `01` for a company, `02` for everyone else.
- **Section**: the payment code from April 2026 (1023 = contractor, individual); the old section code (94C) for
  earlier quarters.
- **PANNOTAVBL**: the party has no valid PAN. **Rmk C** means TDS at the higher no-PAN rate; **Rmk A** means a lower
  deduction certificate was used.
- **Chln**: the serial number of the challan in the `F6` view that paid this TDS. Blank means not yet paid.
- `Enter` opens the voucher.

### F6 Challans

| Sl  | Vch Date  | Vch No. | Section | Tax      | Interest | Total    | BSR Code | Challan No. | Challan Date |
| --- | --------- | ------- | ------- | -------- | -------- | -------- | -------- | ----------- | ------------ |
| 1   | 19-Dec-26 | 89      | 1023    | 9,080.00 |          | 9,080.00 | 0510308  | 00077       | 19-Dec-26    |

`Enter` opens the Challan Details box, the same as in [Challan Reconciliation](/tally/doc/tds-tcs/challan-reconciliation).

### F7 Exceptions

Everything that would make the statement wrong. The `F7` button shows the count, for example _Exceptions (1)_.

![Form 26Q (Form 140) Exceptions view listing what blocks the statement](/tally-doc/shots/tds-form-26q-exceptions.webp)

| Exception                                                            | Fix (press `Enter` on the line)                                    |
| -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| TAN of the deductor is not set (F11: Company Features → TDS details) | Opens `F11`. Enter the TAN.                                        |
| PAN not available: _party_ (higher rate u/s 397(2))                  | Opens the party ledger. Type the PAN.                              |
| TDS not paid: _party_ Vch _no._ — _amount_                           | Opens the voucher. Then [pay the TDS](/tally/doc/tds-tcs/pay-tds). |
| Challan details not entered: Payment Vch _no._                       | Opens the Challan Details box.                                     |
| TDS deductible but not deducted: _party_ Vch _no._ — _amount_        | Opens the bill. Add the TDS line.                                  |

When nothing is wrong the view says _No exceptions_.

## Form 27Q (non-residents)

Form 27Q (Form 144) lists only deductions from parties whose deductee type is _Non Resident_, or under a nature
marked _Payments to non-residents (Form 27Q)_ (for example _Fees for Technical Services - Non Resident_, 20%). For
non-residents the app adds 4% health and education cess to the rate, so 20% becomes 20.8%. Surcharge is not worked
out. With no such payments the screen says _No TDS deducted in this quarter._

## Export and file

Press `Ctrl+E` on any view to save it as Excel, CSV, PDF or JSON (see [Export a report](/tally/doc/data/export-report)).

> **Good to know:** The app does not create the `.txt` / `.fvu` file the department accepts. Type or import the
> exported figures into the government's free Return Preparation Utility (RPU), validate it with the File
> Validation Utility (FVU), and upload it on the income-tax e-filing portal. Or give the Excel file to your CA or
> a TDS filing service.

## If something goes wrong

- **The deductee count is 0.** Check the quarter in the heading. TDS on salary is not here: it goes in Form 24Q,
  see [Income tax on salary](/tally/doc/payroll/income-tax).
- **The heading says TAN: Not set (F11).** Enter the TAN in [Enable TDS](/tally/doc/tds-tcs/enable-tds).
- **Deposited is less than TDS.** Some TDS of the quarter is still unpaid; those rows have no **Chln** number.
  See [TDS Outstandings](/tally/doc/tds-tcs/tds-reports).

## Next steps

- [Form 16A and 27D](/tally/doc/tds-tcs/form-16a) — Give each supplier a certificate after filing.
- [Challan Reconciliation](/tally/doc/tds-tcs/challan-reconciliation) — Clear the "challan details not entered" exceptions.
- [Common mistakes](/tally/doc/tds-tcs/common-mistakes) — Wrong PAN, missed deduction, late payment.
