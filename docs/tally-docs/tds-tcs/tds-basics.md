---
title: TDS in 5 minutes
description: What TDS is, who must deduct it, when to pay it, and what TAN, PAN, challan and the quarterly return mean.
order: 10
keywords: [tds kya hai, deductor, deductee, tan, pan, challan 281, quarterly return, due date, threshold, limit, 194c, 194j, 194h, 194i, 194q]
---

TDS means **Tax Deducted at Source**. When you pay a contractor ₹40,000 and the law says "deduct 1%", you pay the
contractor ₹39,600, keep ₹400, and deposit that ₹400 with the Income-tax department in the contractor's name. The
contractor later gets credit for ₹400 in their own tax return.

> **Why:** It is the deductor's duty, not the supplier's. If you forget, you pay the tax plus interest from your own
> pocket, and part of the expense can be disallowed in your income-tax return.

## The words

| Word                | Meaning                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Deductor            | You, the one who pays and deducts. Needs a **TAN**.                                                                        |
| Deductee            | The person you pay (contractor, professional, landlord, commission agent). Needs a **PAN**.                                |
| TAN                 | Tax Deduction Account Number, 10 characters like `MUMS12345A`. Apply once on the TRACES / NSDL portal.                     |
| PAN                 | The deductee's Permanent Account Number, like `ABCPR1234K`. No PAN → TDS at the higher rate (usually 20%).                 |
| Nature of Payment   | The kind of payment and its section: contractor (194C), professional fee (194J), rent (194-I), commission (194H).          |
| Threshold           | The limit below which no TDS is due: a single bill limit, a yearly total, or a monthly limit for rent.                     |
| Challan 281         | The bank form (now an online payment) used to deposit TDS. The bank gives a **BSR code**, **challan serial no.** and date. |
| Quarterly statement | Form 26Q (payments to residents), 27Q (non-residents), filed every quarter with the deductee and challan details.          |
| Form 16A            | The certificate you give each deductee after the quarter's statement is filed.                                             |

## Who must deduct

A company or a firm deducts on every covered payment. An individual or HUF deducts only if their business was
audited last year. If you are reading this as a factory owner with a tax audit, you deduct.

## When

- **Deduct** on the day you credit the bill or pay, whichever is earlier.
- **Pay** by the **7th of the next month** (tax deducted in March: by **30 April**).
- **File** the quarterly statement by **31 July, 31 October, 31 January and 31 May**.
- **Give Form 16A** within 15 days of filing the statement.

Late deduction costs **1% a month**, late payment **1.5% a month**, for every month or part of a month. The app
works this out in TDS Outstandings.

## The main sections and today's rates (FY 2026-27)

| Payment                                    | Section (1961 Act → 2025 Act)           | Rate                         | No TDS up to                           |
| ------------------------------------------ | --------------------------------------- | ---------------------------- | -------------------------------------- |
| Contractor, job work, stitching, transport | 194C → 393(1) Sl. 6(i), codes 1023/1024 | 1% individual/HUF, 2% others | ₹30,000 a bill **or** ₹1,00,000 a year |
| Professional fee (CA, designer, lawyer)    | 194J → 393(1) Sl. 6(iii), code 1027     | 10%                          | ₹50,000 a year                         |
| Technical service fee, call centre         | 194J → code 1026                        | 2%                           | ₹50,000 a year                         |
| Commission or brokerage                    | 194H → 393(1) Sl. 1(ii), code 1006      | 2%                           | ₹20,000 a year                         |
| Rent of machinery                          | 194-I(a) → code 1008                    | 2%                           | ₹50,000 a month                        |
| Rent of building, shop, godown             | 194-I(b) → code 1009                    | 10%                          | ₹50,000 a month                        |
| Interest (not on securities)               | 194A → code 1022                        | 10%                          | ₹10,000 a year                         |
| Purchase of goods from one supplier        | 194Q → 393(1) Sl. 8(ii), code 1031      | 0.1% above the limit         | ₹50,00,000 a year                      |
| Salary / commission to partners            | 194T → 393(3) Sl. 7, code 1067          | 10%                          | ₹20,000 a year                         |
| Director's fee or commission               | 194J(1)(ba) → code 1028                 | 10%                          | none                                   |

> **Good to know:** The list above is what the app seeds as _Nature of Payment_ masters. Older vouchers use the
> older figures automatically (for example commission at 5% and a ₹15,000 limit before October 2024, rent at
> ₹2,40,000 a year before April 2025). You can see the full list with `Alt+G` → **List of TDS Nature of Payments**.

## What the app does for you

- Works out the amount on every bill, including the "the year's total just crossed the limit" case.
- Uses 20% (5% for 194Q and 194-O) when the party has no valid PAN, and a lower rate when a certificate is entered.
- Shows what is payable, by when, and the interest if you are late.
- Fills the Payment voucher for the challan and keeps the BSR code / challan number for the return.
- Prepares the Form 26Q / 27Q tables, the exception list and Form 16A.

## What you still do outside the app

- Pay the challan on the income-tax portal (the app does not connect to it).
- File the quarterly statement with the government's RPU/FVU utility or a TRACES-compatible service, using the
  figures exported from Form 26Q (`Ctrl+E` → Excel). The app does not create the `.fvu` file.
- Download Form 16A from TRACES. The app prints a Form 16A-style certificate for your records and for the supplier.

## Next steps

- [Enable TDS](/tally/doc/tds-tcs/enable-tds) — Switch the feature on and enter your TAN.
- [TDS Nature of Payment](/tally/doc/tds-tcs/nature-of-payment) — Every section the app knows, and how to add one.
- [Deduct TDS in a voucher](/tally/doc/tds-tcs/deduct-tds) — Your first TDS entry, step by step.
