---
title: Enable TDS
description: Switch TDS on in F11, enter the TAN and the person responsible, and get the Nature of Payment masters created for you.
order: 20
keywords: [enable tds, f11, tan, deductor details, person responsible, company features, tds on karna]
screens: [features]
keys: [F11, Ctrl+A, Esc]
---

TDS is off in a new company. Switching it on in **F11 (Company Features)** does three things: it shows the TDS
fields on ledgers and vouchers, it adds the TDS reports to the menus, and it creates the 19 predefined
_Nature of Payment_ masters with their sections, rates and limits.

> **Why:** The TAN and the "person responsible" you enter here are printed on Form 26Q, Form 16A and the challan
> screens. Without a TAN the Form 26Q exceptions list says so and the statement is not ready.

## Before you start

- Keep your TAN (10 characters, for example `MUMS12345A`) and the name, designation and PAN of the person who
  signs the TDS returns.
- Open the company (Gateway shows its name).

## Steps

1. From the Gateway press `F11`. The Company Features screen opens.
2. Go to the **Taxation** section and set **Enable Tax Deducted at Source (TDS)** to `Yes` (press `Y`).
3. A new line **Set/alter TDS details** appears below it. Press `Y`. The **TDS Deductor Details** dialog opens.
4. Fill the dialog (table below), pressing `Enter` after each field. Press `Ctrl+A` to save the dialog.
5. Press `Ctrl+A` again to save the features. You are back on the Gateway; the bottom bar confirms the save.

![F11 Company Features with Enable TDS set to Yes](/tally-doc/shots/tds-f11-enable.webp)

### The TDS Deductor Details dialog

| Field                     | What to enter                                                                                                               | Example         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------- |
| TAN                       | Your Tax Deduction Account Number, 4 letters + 5 digits + 1 letter.                                                         | `MUMS12345A`    |
| TAN registration number   | The TRACES registration number, if you have one. Optional.                                                                  | `1234567`       |
| Deductor type             | `Others` for a company, firm or proprietor; `Government` for a government office.                                           | `Others`        |
| Deductor branch/division  | Only if you deduct from more than one branch. Optional.                                                                     | `Bhiwandi unit` |
| Name                      | Person responsible for deduction (owner, director or accountant).                                                           | `Ravi Verma`    |
| Son/Daughter of           | As on the PAN card.                                                                                                         | `Suresh Verma`  |
| Designation               | Printed on the forms.                                                                                                       | `Director`      |
| PAN                       | The responsible person's own PAN.                                                                                           | `ABCPV1234R`    |
| Mobile, E-mail            | Contact details for the statements.                                                                                         | `98200 00000`   |
| Ignore IT exemption limit | `Yes` deducts from the first rupee on every bill, ignoring the single and yearly limits. Leave `No` unless your CA says so. | `No`            |

![TDS Deductor Details dialog with the TAN typed in](/tally-doc/shots/tds-deductor-details.webp)

## What you see afterwards

- Gateway → `C` (Create) now has **D: TDS Nature of Payment** under _Statutory Masters_.
- Gateway → `D` (Display More Reports) has **R: TDS Reports**.
- `Alt+G` → **List of TDS Nature of Payments** shows 19 masters, from _Dividend (194)_ to _Royalty – Non Resident (195)_.
- Ledger forms show a **TDS Details** section for parties, expenses and Duties & Taxes ledgers.

## Change the details later

Press `F11`, move to **Set/alter TDS details**, press `Y`, change the fields, `Ctrl+A`, `Ctrl+A`.

## If something goes wrong

- **The dialog does not open.** The cursor must be on _Set/alter TDS details_ and the feature above it must be
  `Yes`. Click the field, then press `Y`.
- **"TAN of the deductor is not set"** in Form 26Q → Exceptions. Enter the TAN as above.
- **You switched TDS off by mistake.** Switching it on again does not duplicate the natures; your ledger settings
  are kept.
- Switching TDS off hides the TDS fields but does not delete any voucher. Reports simply disappear from the menu.

## Next steps

- [TDS Nature of Payment](/tally/doc/tds-tcs/nature-of-payment) — Check the seeded sections and add your own.
- [Mark ledgers for TDS](/tally/doc/tds-tcs/tds-ledgers) — The supplier, the expense and the TDS ledger.
- [TCS: enable and natures](/tally/doc/tds-tcs/tcs) — The same switch for tax collected on sales.
