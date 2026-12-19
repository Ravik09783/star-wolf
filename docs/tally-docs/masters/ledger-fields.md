---
title: Ledger fields explained
description: Every field of the ledger form, what it means in plain words, and which group or F11 switch makes it appear.
order: 25
keywords: [ledger fields, bill-wise, credit period, credit limit, mailing details, GST details, HSN, bank details, cheque, TDS, TCS, interest, cost centre, currency of ledger, type of ledger]
screens: [ledger.create, ledger.alter]
keys: [Alt+L, Enter]
---

The ledger form shows only the fields that make sense for the group you chose in **Under**. This page lists
them all, block by block, with the condition that makes each one appear.

> **Good to know:** Knowing why a field is missing saves a lot of searching. A Sales ledger has no opening
> balance because income starts at zero every year; a tax ledger has no address because you never post it a
> letter.

## Always shown

| Field                 | What to enter                                                                           | Example         |
| --------------------- | --------------------------------------------------------------------------------------- | --------------- |
| Name                  | The account name for lists and reports. Must be unique.                                 | Rahul Garments  |
| (alias)               | A second name or short code. Typing either finds the ledger.                            | RG              |
| Under                 | The group. The grey hint below shows its parents, for example "(Current Assets)".       | Sundry Debtors  |
| Total Opening Balance | Nothing: top right, the Dr and Cr totals of all opening balances, including this one.   | 80,82,450.00 Dr |
| Opening Balance       | Balance on the first day of the books, Dr or Cr. Hidden for income and expense ledgers. | 1,25,000 Dr     |
| Closing balance       | Nothing: shown in alteration, the balance as on the current date.                       | 1,82,500.00 Dr  |

## Party ledgers (Sundry Debtors, Sundry Creditors)

| Field                                               | What to enter                                                                                               | Example         |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------- |
| Maintain balances bill-by-bill                      | Yes to track each invoice (needs F11 Enable Bill-wise entry).                                               | Yes             |
| Default credit period                               | Days after the invoice date when it falls due; filled into each new bill.                                   | 30              |
| Credit limit                                        | Sundry Debtors, when F12 "Use credit limits for Sundry Debtors" is Yes: a sale above it is stopped on save. | 5,00,000        |
| Opening bills                                       | `Enter` on Opening Balance: the pending invoices that make up the balance.                                  | INV/091 ₹95,000 |
| Registration type                                   | Regular, Composition, Consumer, Unregistered/Consumer, Regular - SEZ, Overseas (F11 GST).                   | Regular         |
| GSTIN/UIN                                           | Fifteen characters for registered parties; `Alt+L` validates.                                               | 27AAVFS1186Z1Z4 |
| Is TDS Deductable, Deductee type, Nature of Payment | The party is someone you deduct TDS from (F11 TDS). See [TDS & TCS](/tally/doc/tds-tcs).                    | Yes, Company    |
| Is TCS Applicable, Collectee type, Nature of Goods  | You collect TCS from this party (F11 TCS).                                                                  | No              |

## Mailing, contact, banking and tax registration (right column)

Shown for parties, banks, capital, loans, assets and expense ledgers; hidden for Duties & Taxes, Sales,
Purchase, Cash and Stock-in-Hand ledgers.

| Field                                  | What to enter                                                                    | Example             |
| -------------------------------------- | -------------------------------------------------------------------------------- | ------------------- |
| Name, Address, State, Country, Pincode | As printed on invoices. State decides CGST+SGST (same state) or IGST.            | Maharashtra, 400069 |
| Provide contact details                | Yes shows Phone / Mobile and E-mail.                                             | Yes                 |
| Provide bank details                   | Yes shows the party's bank account (Bank Accounts ledgers have their own block). | No                  |
| PAN/IT No.                             | Ten-character PAN; filled from the GSTIN when you type one.                      | AAVFS1186Z          |

## Bank ledgers (Bank Accounts, Bank OD A/c)

| Field                                                               | What to enter                                                                                                       | Example              |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------- |
| A/c holder's name, A/c no., IFS code, SWIFT code, Bank name, Branch | From the cheque book; printed on invoices and used in bank reports.                                                 | HDFC0000123, Andheri |
| Set cheque books                                                    | Yes, then Cheque range from / to. The next unused number fills "Inst No." in payments.                              | 100001–100100        |
| Enable cheque printing                                              | Yes, then Configure cheque printing lays out the cheque. See [Cheque printing](/tally/doc/banking/cheque-printing). | Yes                  |

## Sales and Purchase ledgers

| Field                         | What to enter                                                                                                   | Example          |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------- |
| Inventory values are affected | Yes: an item invoice using this ledger moves stock. Keep Yes for Sales A/c and Purchase A/c.                    | Yes              |
| GST applicability             | ♦ Applicable or Not Applicable (F11 GST on).                                                                    | Applicable       |
| HSN/SAC, Taxability, GST rate | Used when the items on the invoice carry no rate of their own. Taxability: Taxable, Exempt, Nil Rated, Non-GST. | 6105, Taxable, 5 |
| Rate applicable from          | Alteration only: a new rate from a date; earlier vouchers keep the old rate.                                    | 22-Sep-25        |

## Other income and expense ledgers

| Field                                            | What to enter                                                                                                | Example          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ---------------- |
| Type of Ledger                                   | ♦ Not Applicable, **Discount** (a discount line in invoices) or **Invoice Rounding** (the Round Off ledger). | Invoice Rounding |
| GST applicability, HSN/SAC, Taxability, GST rate | For expenses whose bills carry GST you can claim.                                                            | 18               |
| Is TDS Applicable, Nature of Payment             | Expense on which you deduct TDS: rent, job work, professional fees (F11 TDS).                                | Yes, 194C        |

## Duties & Taxes ledgers

| Field                     | What to enter                                                                      | Example     |
| ------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| Type of duty/tax          | GST, TDS, TCS or Others.                                                           | GST         |
| Tax type                  | GST: Integrated Tax (IGST), Central Tax (CGST), State Tax (SGST) or Cess.          | Central Tax |
| Percentage of calculation | For example 9 for CGST 9%. Leave 0 to take the rate from the items on the invoice. | 0           |

## Switch-controlled fields (any group)

| Field                         | What to enter                                                                                                                                 | Example |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Cost centres are applicable   | Yes: vouchers ask how to split this ledger's amount between cost centres (F11 Enable Cost Centres).                                           | Yes     |
| Activate interest calculation | Yes: the ledger earns or owes interest; set the rate in [Interest parameters](/tally/doc/masters/interest) (F11 Enable Interest Calculation). | Yes     |
| Currency of ledger            | ₹ (INR) or a currency master; the opening balance is then typed like `1000 @ 80` (F11 Enable multiple Currencies and a currency exists).      | $       |

## If something goes wrong

- A field you expect is missing: check **Under** first, then the F11 switch in the tables above.
- You changed Under and some fields vanished: that is by design; values that no longer apply are dropped on save.

## Next steps

- [Create a ledger](/tally/doc/masters/create-ledger) — The step-by-step for a customer.
- [Bill-wise basics](/tally/doc/masters/bill-wise) — What the bill-by-bill switch does in vouchers.
- [Cost categories and cost centres](/tally/doc/masters/cost-centres) — Make a ledger ask for a cost centre.
- [Currencies and rates of exchange](/tally/doc/masters/currencies) — Give an export customer a dollar ledger.
