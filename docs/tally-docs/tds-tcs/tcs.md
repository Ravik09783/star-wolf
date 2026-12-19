---
title: 'TCS: enable and natures'
description: Switch TCS on in F11, enter the collector details, see the TCS Nature of Goods with today's rates, and set up the buyer, sales and TCS ledgers.
order: 110
keywords: [tcs, tax collected at source, enable tcs, f11, nature of goods, 206c, 394, scrap, katran, waste, tcs rate, collector details, buyer lessee type, tcs ledger, create tcs nature, alter tcs nature]
goto: [Create TCS Nature of Goods, Alter TCS Nature of Goods, List of TCS Nature of Goods]
screens: [features, tcsNature.create, tcsNature.alter, tcsNature.display, tcsNature.list, ledger.create]
keys: [F11, Y, Alt+G, Enter, Ctrl+A, Alt+C, Alt+D, Ctrl+Enter, F10, Esc]
---

**TCS** (Tax Collected at Source) is the opposite of TDS. When you _sell_ certain goods, such as scrap, you add a
small tax to the bill, collect it from the buyer and deposit it with the government in the buyer's name. A garment
unit meets it most often when it sells **katran** (fabric cutting waste) or other factory scrap to a scrap dealer.

> **Good to know:** Whether your waste is "scrap" under the law depends on what it is and how it is sold. Ask your
> CA once, then let the app do the rest.

## Enable TCS

1. From the Gateway press `F11`. Under **Taxation** set **Enable Tax Collected at Source (TCS)** to `Yes` (`Y`).
2. **Set/alter TCS details** appears below it. Press `Y`. The **TCS Collector Details** box opens.
3. Fill it like the TDS box: **TAN**, TAN registration number, **Collector type** (`Others` or `Government`),
   branch, and the person responsible (Name, Son/Daughter of, Designation, PAN, Mobile, E-mail). `Ctrl+A`.
4. `Ctrl+A` again saves the features.

![TCS Collector Details dialog opened from F11 after Enable TCS](/tally-doc/shots/tds-tcs-f11-enable.webp)

Afterwards Gateway → `C` (Create) shows **TCS Nature of Goods** under _Statutory Masters_, and Gateway → `D`
(Display More Reports) shows **TCS Reports** (`O`). The app creates 13 Nature of Goods masters.

## The Nature of Goods list

`Alt+G` → **List of TCS Nature of Goods**. This is the list in tax year 2026-27:

| Name                                                  | Section  | Rate | No PAN | Threshold  |
| ----------------------------------------------------- | -------- | ---- | ------ | ---------- |
| Alcoholic Liquor for Human Consumption                | 206C(1)  | 2%   | 5%     |            |
| Any other Forest Produce (not Timber or Tendu Leaves) | 206C(1)  | 2%   | 5%     |            |
| Minerals, being Coal or Lignite or Iron Ore           | 206C(1)  | 2%   | 5%     |            |
| Scrap                                                 | 206C(1)  | 2%   | 5%     |            |
| Tendu Leaves                                          | 206C(1)  | 2%   | 5%     |            |
| Timber obtained by any mode other than a Forest Lease | 206C(1)  | 2%   | 5%     |            |
| Timber obtained under a Forest Lease                  | 206C(1)  | 2%   | 5%     |            |
| Mining and Quarrying                                  | 206C(1C) | 2%   | 5%     |            |
| Parking Lot                                           | 206C(1C) | 2%   | 5%     |            |
| Toll Plaza                                            | 206C(1C) | 2%   | 5%     |            |
| Sale of Motor Vehicle                                 | 206C(1F) | 1%   | 5%     | ₹10,00,000 |
| Sale of Notified Luxury Goods                         | 206C(1F) | 1%   | 5%     | ₹10,00,000 |
| Sale of Goods (inactive)                              | 206C(1H) | 0.1% | 1%     | ₹50,00,000 |

- The list shows the old (1961 Act) section. On a voucher dated from 1-Apr-2026 the TCS Details show the new
  section and payment code instead, for example _Scrap (394(1), code 1073)_.
- **Rates by date.** The app uses the rate in force on the voucher date. Scrap, liquor and coal/lignite/iron ore
  were 1% up to 31-Mar-2026 and are 2% from 1-Apr-2026 (Finance Act 2026). Tendu leaves went from 5% to 2% on the
  same day. Timber and other forest produce went from 2.5% to 2% on 1-Apr-2025.
- **Sale of Goods (206C(1H))**, 0.1% above ₹50 lakh a year, was removed from 1-Apr-2025. It is kept _inactive_ for
  older vouchers.
- **No PAN** (s.206CC; s.397(2) from 1-Apr-2026): twice the rate or 5%, whichever is higher, but not above 20%.

## Create or alter a nature

1. `Alt+G` → **Create TCS Nature of Goods** (or Gateway → `C` → `S`). To change one: **Alter TCS Nature of Goods**.
2. Fill the fields and press `Ctrl+A`. In the list, `Enter` alters, `Ctrl+Enter` displays, `Alt+C` creates and
   `Alt+D` deletes (refused while a ledger uses the nature).

![TCS Nature of Goods Creation with a name, code and rate typed in](/tally-doc/shots/tds-tcs-nature-create.webp)

| Field                                  | What to enter                                                  | Example        |
| -------------------------------------- | -------------------------------------------------------------- | -------------- |
| Name                                   | A name you will pick in ledgers                                | `Cotton Waste` |
| Section                                | Section of the Act (starts as `206C(1)`)                       | `206C(1)`      |
| Collection code                        | The Form 27EQ code                                             | `6CE`          |
| Rate of TCS (with PAN)                 | Rate in percent                                                | `2`            |
| Without PAN (s.206CC / 397(2))         | No-PAN rate (starts at 5)                                      | `5`            |
| Threshold / exemption limit            | Sale value up to which no TCS is due; 0 = from the first rupee | `0`            |
| Year's total; tax only above the limit | `Yes` taxes only the part of the year's sales above the limit  | `No`           |
| Inactive                               | Hide it from lists                                             | `No`           |

## Set up the ledgers

Three ledgers, as for TDS. All TCS fields appear only after TCS is enabled.

| Ledger                       | Under          | TCS fields                                                                                                                                  |
| ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Buyer, e.g. `Kabadi Traders` | Sundry Debtors | **Is TCS Applicable** `Yes` → **Buyer/Lessee type** (Partnership Firm) → **Nature of Goods** (or _Not Applicable_). Type the **PAN/IT No.** |
| Sale, e.g. `Scrap Sales`     | Sales Accounts | **Nature of Goods (TCS)**: `Scrap`                                                                                                          |
| Tax, e.g. `TCS on Scrap`     | Duties & Taxes | **Type of duty/tax** `TCS` → **Nature of Goods** `Scrap` (or _Any_)                                                                         |

## If something goes wrong

- **No TCS fields on the ledger.** TCS is off in `F11`, or the ledger is under the wrong group.
- **"Cannot delete: ledger … uses this TCS Nature of Goods."** Change the ledger first, or mark the nature _Inactive_.

## Next steps

- [TCS on a sale](/tally/doc/tds-tcs/tcs-sales) — Bill the buyer and collect TCS.
- [TCS reports and Form 27EQ](/tally/doc/tds-tcs/tcs-reports) — Pay it and file the quarterly statement.
- [TDS Nature of Payment](/tally/doc/tds-tcs/nature-of-payment) — The TDS version of this table.
