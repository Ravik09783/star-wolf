---
title: Mark ledgers for TDS
description: Set the supplier as a deductee with PAN and nature, mark the expense ledger, and create the TDS ledger under Duties & Taxes.
order: 40
keywords: [party ledger tds, deductee type, is tds deductable, is tds applicable, tds ledger, duties and taxes, pan, lower deduction certificate, 197, 395, supplier, expense]
screens: [ledger.create, ledger.alter]
keys: [Alt+G, Enter, Y, Ctrl+A, Alt+C]
---

Three ledgers take part in every TDS entry: the **supplier** (who is taxed), the **expense** (what kind of payment it
is) and the **TDS ledger** (where the deducted tax waits until you pay it). The voucher reads all three, so set them
up once and every bill after that works by itself.

> **Good to know:** The TDS fields appear on the ledger form only after
> [TDS is enabled](/tally/doc/tds-tcs/enable-tds). If you do not see a _TDS Details_ section, check `F11` first.

## 1. The supplier (deductee)

1. `Alt+G` → **Create Ledger** (or Gateway → `C` → `L`). Type the name, for example `Ravi Tailoring Works`, press
   `Enter` twice (name, alias).
2. **Under**: type `Sundry Creditors`, `Enter`. Press `Enter` past _Maintain balances bill-by-bill_ and _Default
   credit period_.
3. **Is TDS Deductable**: press `Y`, then `Enter`.
4. **Deductee type**: a list opens. Type `Individual` and press `Enter` for _Individual/HUF - Resident_. The other
   types are Individual/HUF - Non Resident, Company - Resident, Company - Non Resident, Partnership Firm,
   Association of Persons, Body of Individuals, Co-Operative Society, Local Authority, Artificial Juridical Person,
   Government.
5. **Nature of Payment**: type `Payment to Contractors`, `Enter`. Choose _Not Applicable_ if this party gets many
   kinds of payment; the expense ledger's nature is used then.
6. **Lower/Nil deduction (s.197)**: `Enter` for `No`. If the party has a certificate, press `Y` and fill
   Certificate No., Rate, Amount limit, Valid from, Valid to.
7. Press `Enter` through Mailing, Contact and Banking details to **Tax Registration Details → PAN/IT No.** and type
   the PAN, for example `ABCPR1234K`. Until a valid PAN is entered the form shows _PAN not entered: TDS at the higher
   rate_.
8. Press `Ctrl+A` to save.

With the fields filled, the **TDS Details** block of the form reads _Is TDS Deductable: Yes · Deductee type:
Individual/HUF - Resident · Nature of Payment: Payment to Contractors · Lower/Nil deduction (s.197): No_. Until the
PAN is typed, a hint under it says _PAN not entered: TDS at the higher rate (s.206AA; s.397(2) from 1-Apr-2026)_.

| Field                                                         | What to enter                                                               | Example                                                         |
| ------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Is TDS Deductable                                             | `Yes` for every party you deduct from.                                      | `Yes`                                                           |
| Deductee type                                                 | Decides the rate (1% vs 2% for contractors) and the code 01/02 in Form 26Q. | `Individual/HUF - Resident`                                     |
| Nature of Payment                                             | The usual section for this party, or Not Applicable.                        | `Payment to Contractors`                                        |
| Lower/Nil deduction (s.197)                                   | `Yes` only with a certificate from the Assessing Officer.                   | `No`                                                            |
| Certificate No. / Rate / Amount limit / Valid from / Valid to | From the certificate. Rate `0` means nil deduction.                         | `CERT/2026/17`, `0.5`, `10,00,000`, `1-Apr-2026`, `31-Mar-2027` |
| PAN/IT No.                                                    | 10 characters, 5 letters + 4 digits + 1 letter.                             | `ABCPR1234K`                                                    |

> **Warning:** A wrong or missing PAN makes the app deduct at 20% (5% for purchase of goods) and marks the row
> "PAN not available" in Form 26Q. The deductee cannot claim that credit easily, so always check the PAN card.

## 2. The expense ledger

1. **Create Ledger**: `Stitching Contract Charges`, `Enter`, `Enter`.
2. **Under**: `Direct Expenses` (or Indirect Expenses), `Enter`. `Enter` past _Type of Ledger_ and _GST applicability_.
3. **Is TDS Applicable**: `Y`, `Enter`. **Nature of Payment**: `Payment to Contractors`, `Enter`.
4. `Ctrl+A`.

Repeat for every kind of taxed payment: `Professional Fees` → Fees for Professional Services, `Shop Rent` → Rent -
Land, Building or Furniture, `Sales Commission` → Commission or Brokerage.

## 3. The TDS ledger (Duties & Taxes)

1. **Create Ledger**: `TDS on Contractors`, `Enter`, `Enter`.
2. **Under**: `Duties & Taxes`, `Enter`. **Type of duty/tax**: type `TDS`, `Enter`.
3. **Percentage of calculation**: leave blank, `Enter` (the rate comes from the nature).
4. **Nature of Payment**: `Payment to Contractors`, `Enter`; or `Any` for one ledger that serves every section.
5. `Ctrl+A`.

Most small businesses keep one TDS ledger per section (`TDS on Contractors`, `TDS on Professional Fees`, `TDS on
Rent`) because the challan is paid section-wise.

## Check it

`Alt+G` → **Alter Ledger**, type `Ravi`, `Enter`: the TDS Details section shows the deductee type and nature you
chose. `Esc` leaves without changes.

## If something goes wrong

- **The deductee type list does not open after `Y`.** Press `Enter` once after `Y`; the cursor is still on the
  Yes/No field. Do not type letters there (an `N` switches it back to No).
- **No "Type of duty/tax" field.** The ledger must be under _Duties & Taxes_.
- **Need a ledger while typing a voucher?** Press `Alt+C` on the party or ledger field: the same form opens as a
  dialog ("Ledger Creation (Secondary)").

## Next steps

- [Deduct TDS in a voucher](/tally/doc/tds-tcs/deduct-tds) — Book the bill and watch the tax appear.
- [TDS Nature of Payment](/tally/doc/tds-tcs/nature-of-payment) — The sections you can point a ledger to.
- [Create a ledger](/tally/doc/masters/create-ledger) — The rest of the ledger form.
