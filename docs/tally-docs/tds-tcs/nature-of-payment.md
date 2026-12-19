---
title: TDS Nature of Payment
description: The sections, rates and limits the app knows, how the law-by-date works, and how to create, alter or list a Nature of Payment.
order: 30
keywords: [nature of payment, section, rate, threshold, limit, 194c, 194j, 194h, 194i, 194q, 194t, payment code, no pan, 206aa, 397(2), create tds nature, alter tds nature]
goto: [Create TDS Nature of Payment, Alter TDS Nature of Payment, List of TDS Nature of Payments]
screens: [tdsNature.create, tdsNature.alter, tdsNature.display, tdsNature.list]
keys: [Alt+G, Alt+C, Alt+D, Enter, Ctrl+Enter, Ctrl+A, F10, PageUp, PageDown, Ctrl+Q]
---

A **Nature of Payment** is one row of the TDS rate table: a section, the rate for each kind of deductee, the rate
without PAN and the threshold. Every party and expense ledger points to one nature; the voucher reads the rate and
limit from it.

> **Good to know:** The 19 predefined natures are reserved: you can change their rates, but the app still knows
> the rates that applied in earlier years and uses them for older vouchers. A nature you edit keeps _your_ figures
> on every date.

## See the list

1. Press `Alt+G`, type **List of TDS Nature of Payments**, press `Enter`.
2. Type a few letters to filter. `Enter` alters the highlighted row, `Ctrl+Enter` displays it, `Alt+C` creates a new
   one, `Alt+D` deletes (refused when a ledger uses it), `Ctrl+Q` or `Esc` leaves.

The columns are **Name · Section · Rate (Ind / Others) · No PAN · Threshold**. This is what you see after enabling
TDS in FY 2026-27:

| Name                                              | Section | Rate (Ind / Others) | No PAN | Threshold                             |
| ------------------------------------------------- | ------- | ------------------- | ------ | ------------------------------------- |
| Dividend                                          | 194     | 10% / 10%           | 20%    | ₹10,000 a year                        |
| Interest other than Interest on Securities        | 194A    | 10% / 10%           | 20%    | ₹10,000 a year                        |
| Winnings from Lottery or Crossword Puzzle         | 194B    | 30% / 30%           | 30%    | ₹10,000 single                        |
| Payment to Contractors                            | 194C    | 1% / 2%             | 20%    | ₹30,000 single · ₹1,00,000 a year     |
| Insurance Commission                              | 194D    | 2% / 2% / Co 10%    | 20%    | ₹20,000 a year                        |
| Commission on Sale of Lottery Tickets             | 194G    | 2% / 2%             | 20%    | ₹20,000 a year                        |
| Commission or Brokerage                           | 194H    | 2% / 2%             | 20%    | ₹20,000 a year                        |
| Rent - Plant and Machinery                        | 194I(a) | 2% / 2%             | 20%    | ₹50,000 a month                       |
| Rent - Land, Building or Furniture                | 194I(b) | 10% / 10%           | 20%    | ₹50,000 a month                       |
| Fees for Professional Services                    | 194J    | 10% / 10%           | 20%    | ₹50,000 a year                        |
| Fees for Technical Services                       | 194J    | 2% / 2%             | 20%    | ₹50,000 a year                        |
| Remuneration or Commission to Directors           | 194J    | 10% / 10%           | 20%    | none                                  |
| Royalty                                           | 194J    | 10% / 10%           | 20%    | ₹50,000 a year                        |
| Compensation on Acquisition of Immovable Property | 194LA   | 10% / 10%           | 20%    | ₹5,00,000 a year                      |
| Payment by E-commerce Operator                    | 194O    | 0.1% / 0.1%         | 5%     | ₹5,00,000 a year                      |
| Purchase of Goods                                 | 194Q    | 0.1% / 0.1%         | 5%     | ₹50,00,000 a year (tax only above it) |
| Payments to Partners                              | 194T    | 10% / 10%           | 20%    | ₹20,000 a year                        |
| Fees for Technical Services - Non Resident        | 195     | 20% / 20%           | 20%    | none (Form 27Q)                       |
| Royalty - Non Resident                            | 195     | 20% / 20%           | 20%    | none (Form 27Q)                       |

## Law by date (what changes automatically)

- **1-Oct-2024**: commission (194H, 194G) 5% → 2%; e-commerce (194-O) 1% → 0.1%.
- **1-Apr-2025**: yearly limits raised — 194J ₹30,000 → ₹50,000; 194H/194G/194D ₹15,000 → ₹20,000; 194A and
  dividend ₹5,000 → ₹10,000; 194LA ₹2,50,000 → ₹5,00,000. Rent (194-I) changed from ₹2,40,000 a year to
  ₹50,000 **a month**. Insurance commission 5% → 2% for non-companies. Section 194T (payments to partners) starts.
- **1-Apr-2026**: the Income-tax Act 2025. Sections are renumbered (194C becomes 393(1) Sl. 6(i)) and every nature
  gets a **payment code** (1023 for an individual contractor, 1024 for others, 1027 professional fees…). Rates and
  limits are unchanged. The nature form shows the new section and code in a note at the bottom.

## Create or alter a nature

1. `Alt+G` → **Create TDS Nature of Payment** (or Gateway → `C` → `D`). To change one: **Alter TDS Nature of
   Payment**, type the name, `Enter`.
2. Fill the form (`Enter` moves on). `Ctrl+A` saves. `F10` opens Other Masters; in Alter, `PageUp` / `PageDown`
   move to the previous / next nature.

![TDS Nature of Payment Creation with the name, section and rates typed in](/tally-doc/shots/tds-nature-create.webp)

| Field                                  | What to enter                                                                                             | Example              |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------- |
| Name                                   | A short name you will pick in ledgers.                                                                    | `Stitching Job Work` |
| Section                                | The section of the Act.                                                                                   | `194C`               |
| Payment code                           | The code used in the statement (optional for your own natures).                                           | `94C`                |
| Individual / HUF (with PAN)            | Rate for individuals and HUFs.                                                                            | `1`                  |
| Other deductee types (with PAN)        | Rate for firms, companies and the rest.                                                                   | `2`                  |
| Company (if different)                 | Only when companies have their own rate (194D).                                                           | `10`                 |
| Without PAN (s.206AA / 397(2))         | Normally `20`; the app uses the higher of this and the normal rate.                                       | `20`                 |
| Single transaction / Limit for a month | A bill above this amount is taxed by itself. With _Limit is per month_ it becomes a monthly limit (rent). | `30000`              |
| Limit is per month (rent)              | `Yes` for 194-I.                                                                                          | `No`                 |
| Annual aggregate                       | When the party's total for the year crosses this, TDS is due on everything not yet taxed.                 | `100000`             |
| Tax only the amount above the limit    | `Yes` for 194Q and 194-O: only the excess over the yearly limit is taxed.                                 | `No`                 |
| Payments to non-residents (Form 27Q)   | `Yes` sends the deductions to Form 27Q instead of 26Q.                                                    | `No`                 |
| Inactive                               | Hide it from lists without deleting it.                                                                   | `No`                 |

## If something goes wrong

- **"Cannot delete: ledger … uses this TDS Nature of Payment."** Point the ledger to another nature first, or mark
  the nature _Inactive_.
- **A rate looks old.** Check the voucher date: a 2024 voucher shows 2024 rates on purpose.
- **You typed a wrong rate on a predefined nature.** Alter it and type the right figure; the predefined history
  only applies to natures you have not edited.

## Next steps

- [Mark ledgers for TDS](/tally/doc/tds-tcs/tds-ledgers) — Point the supplier and the expense to a nature.
- [TDS in 5 minutes](/tally/doc/tds-tcs/tds-basics) — The sections in plain words.
- [TCS Nature of Goods](/tally/doc/tds-tcs/tcs) — The same table for tax collected on sales.
