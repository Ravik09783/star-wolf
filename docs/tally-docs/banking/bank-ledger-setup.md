---
title: Set up a bank ledger
description: Give a bank ledger its account number and IFS code, a cheque book range for automatic cheque numbers, and the cheque printing layout.
order: 10
keywords: [bank ledger, bank account, ifsc, account number, cheque book, cheque range, cheque printing, cts 2010, a/c payee, bank od, overdraft, cc account]
screens: [ledger.create, ledger.alter]
keys: [Alt+C, Enter, Ctrl+A, Esc, y, n]
---

A **bank ledger** is the account in your books that stands for one bank account, for example **HDFC Bank A/c**.
Every payment and receipt through that account is posted to it. The ledger also holds the details the Banking
screens print: the account number on a deposit slip, the cheque numbers in a payment, the cheque layout.

> **Good to know:** Put a current or savings account under **Bank Accounts**. Put an overdraft or cash-credit
> account under **Bank OD A/c**. Both work in every Banking screen.

## Create the bank ledger

1. From the Gateway press `C` (Create), then `L` (Ledger). Or `Alt+G`, "Create Ledger", `Enter`.
2. **Name**: type the name you want to see in vouchers, for example "ICICI Bank A/c", `Enter`. Press `Enter`
   again on **(alias)**.
3. **Under**: type "Bank" and pick **Bank Accounts** (or **Bank OD A/c**), `Enter`.
4. The **Bank Account Details** block appears. Fill it in (table below).
5. **Opening Balance**: the balance in your books on the first day, `Enter`. Money in the bank is **Dr**.
6. Press `Ctrl+A` to save.

To change an existing bank, press `Alt+G`, type "Alter Ledger", `Enter`, then pick the bank. The sample company has
**HDFC Bank A/c** (A/c 50200012345678, IFSC HDFC0000543, branch Bhiwandi) and **State Bank of India A/c**.

## The fields

| Field                     | What to enter                                                                                         | Example                   |
| ------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------- |
| A/c holder's name         | The name the bank account is in, usually your company.                                                | Sample Garments Pvt. Ltd. |
| A/c no.                   | The account number. It prints on the deposit slip and shows in Bank Reconciliation.                   | 50200012345678            |
| IFS code                  | 11 characters, like SBIN0001234. A wrong pattern is refused with "IFS code must be like SBIN0001234". | HDFC0000543               |
| SWIFT code                | Only for foreign remittances.                                                                         | HDFCINBB                  |
| Bank name                 | The bank's name.                                                                                      | HDFC Bank                 |
| Branch                    | The branch.                                                                                           | Bhiwandi                  |
| Set cheque books          | `Y` if you write cheques from this account. Two more fields open.                                     | Yes                       |
| Cheque range from / to    | The first and last number of the cheque book. "Number of cheques : 50" shows the count.               | 000101 to 000150          |
| Enable cheque printing    | `Y` if you print cheques from the app. **Configure cheque printing** appears.                         | Yes                       |
| Configure cheque printing | `Y` and `Enter` opens the layout box below.                                                           | Yes                       |

![Ledger Alteration of HDFC Bank A/c with the cheque book range and cheque printing fields](/tally-doc/shots/banking-bank-ledger.webp)

## Cheque numbers in payments

With a cheque book set, the next unused number of the range is filled in as **Inst No.** when a Payment from this
bank opens **Bank Allocations**. The first payment after setting 000101 to 000150 gets 000101, the next 000102.
You can still type another number.

## Cheque printing layout

**Cheque Printing Configuration for : HDFC Bank A/c** opens when you answer `Y` to **Configure cheque printing**
and press `Enter`. It starts with the CTS-2010 standard cheque that Indian banks use (202 × 92 mm), so most people
only press `Ctrl+A`.

![Cheque Printing Configuration box with the cheque size and the position of each printed field](/tally-doc/shots/banking-cheque-config.webp)

| Field                         | What to enter                                                                                                                                                                                       | Example           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Cheque format                 | A name for the layout.                                                                                                                                                                              | CTS-2010 Standard |
| Cheque width / Cheque height  | The size of one cheque leaf, in mm.                                                                                                                                                                 | 202 / 92          |
| Date box width                | The width of each of the 8 date boxes (DDMMYYYY), in mm.                                                                                                                                            | 5                 |
| Distance (mm) of … Left / Top | Where each item prints, measured from the left and top edge of the leaf: Cheque date (first box), Party name (Pay), Amount in words line 1 and line 2, Amount in figures, Company name / signatory. | 32 / 30.5         |
| Width                         | How wide the payee, words, figures and signatory areas may be.                                                                                                                                      | 128               |
| Print "A/c Payee" crossing    | `Y` prints the two crossing lines with "A/c Payee" in the top-left corner.                                                                                                                          | Yes               |
| Print company name            | `Y` prints "For <company>" above the signature space.                                                                                                                                               | Yes               |

Back on the ledger, the field shows the format and size, for example **CTS-2010 Standard (202 × 92 mm)**.
Press `Ctrl+A` to save the ledger.

> **Tip:** Print one cheque on plain paper first and hold it against a real leaf. If the words sit too low, reduce
> their **Top** distance by a millimetre or two.

## If something goes wrong

- **The bank is not in the List of Bank Accounts**: the ledger is under another group. Alter it and set **Under**
  to Bank Accounts or Bank OD A/c.
- **Inst No. is empty in a payment**: **Set cheque books** is No, or every number in the range is used. Add a new
  range.
- **Cheque Printing says "Cheque printing is not enabled for HDFC Bank A/c"**: set **Enable cheque printing** to
  Yes on that ledger.
- The cheque book range and the cheque layout are not carried in Tally XML. After an import, set them again.

## Next steps

- [Cheque printing](/tally/doc/banking/cheque-printing) — Print the cheques of your payments.
- [Payment (F5)](/tally/doc/vouchers/payment) — Pay a supplier by cheque.
- [Ledger fields](/tally/doc/masters/ledger-fields) — Every other field of a ledger.
