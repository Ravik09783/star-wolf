---
title: Accounting basics for non-accountants
description: Ledgers, groups, vouchers, debit and credit, the books of account and the financial year, in plain words with garment examples.
order: 80
keywords: [basics, accounting, ledger, group, voucher, debit, credit, dr, cr, financial year, books, hisab, khata]
screens: [help.glossary]
---

You do not need an accounting course to keep books in this app. You need about ten words. Here they are, with
examples from a garment business. Every word is also in the app's Glossary (`F1` → `G`).

## Company

One business, one set of books. Your factory is a company; a shop with its own books could be a second one. Each
company has its own ledgers, vouchers and financial year.

## Ledger

One account for one person or thing you deal with. "Mumbai Fashion House" (a customer), "HDFC Bank A/c", "Rent",
"Sales", "CGST". Every rupee you record goes **to a ledger**. Making a ledger is called creating a **master**:
something you set up once and use again and again.

## Group

A heading that holds ledgers of one kind so that reports can add them up. The important ones:

| Group                       | Holds                                                       |
| --------------------------- | ----------------------------------------------------------- |
| Sundry Debtors              | Customers who owe you money (they bought on credit).        |
| Sundry Creditors            | Suppliers you owe money to.                                 |
| Sales Accounts              | Your sales ledgers: income from what you sell.              |
| Purchase Accounts           | Your purchase ledgers: the cost of goods you buy.           |
| Cash-in-Hand, Bank Accounts | Your money: the cash drawer and each bank account.          |
| Direct Expenses             | Costs of making goods: job work, factory wages, freight in. |
| Indirect Expenses           | Running costs: office rent, electricity, phone.             |
| Duties & Taxes              | GST and TDS ledgers.                                        |
| Capital Account             | Money the owners put in (and take out as drawings).         |

The groups are ready when a company is created. You choose one when you create a ledger ("Under").

## Voucher

One entry for one transaction. The kind of voucher says what happened:

| Voucher (key)          | What happened                                 | Example                                     |
| ---------------------- | --------------------------------------------- | ------------------------------------------- |
| Sales (`F8`)           | You sold something; this is your invoice.     | 20 kurtas at ₹450 to Sharma Fashions.       |
| Purchase (`F9`)        | You received a supplier's bill.               | 200 metres of denim from Ravi Textiles.     |
| Receipt (`F6`)         | Money came in.                                | Sharma Fashions paid ₹9,450 into HDFC Bank. |
| Payment (`F5`)         | Money went out.                               | Rent ₹25,000 by cheque.                     |
| Contra (`F4`)          | Money moved between cash and bank.            | ₹10,000 cash deposited in the bank.         |
| Journal (`F7`)         | An adjustment with no cash or goods.          | Depreciation; a correction.                 |
| Credit Note (`Alt+F6`) | A customer returned goods or got a price cut. | 2 kurtas returned.                          |
| Debit Note (`Alt+F5`)  | You returned goods to a supplier.             | 10 metres of faulty fabric sent back.       |

Saving a voucher (`Ctrl+A`) is all the bookkeeping. The app posts it to every ledger it touches.

## Debit and credit (Dr and Cr)

Every entry has two sides with the same amount, so the books always balance. One ledger is **debited**, another is
**credited**. A cash sale of ₹1,000: Cash is debited ₹1,000 (money came in), Sales is credited ₹1,000 (income).

The rules, if you want them: **people** (customers, suppliers): debit the one who receives, credit the one who
gives. **Things** (cash, stock): debit what comes in, credit what goes out. **Income and expenses**: debit expenses
and losses, credit income and gains.

> **Good to know:** The app applies these rules for you in Sales, Purchase, Receipt and Payment vouchers. You only
> see Dr/Cr in a Journal, and even there it shows "By/To" unless you switch on **Use Cr/Dr instead of To/By** in
> [Configuration (F12)](/tally/doc/navigation/configuration-f12).

## The books of account

The books are not separate things you write; they are **views** of your vouchers:

- **Day Book**: every voucher in date order. The diary.
- **Ledger** (Ledger Vouchers): one ledger's entries and running balance. Mumbai Fashion House's statement.
- **Trial Balance**: every ledger's balance in one list; total debits equal total credits if all is well.
- **Profit & Loss A/c**: income minus expenses for the period. Did you make a profit?
- **Balance Sheet**: what the business owns (assets: cash, stock, money owed to you) and owes (liabilities:
  suppliers, loans, capital) on a date.
- **Stock Summary**: how many of each item you have and what they are worth.

## Financial year

The 12-month accounting year. In India it runs from **1 April to 31 March**; the Gateway shows it as the **Current
Period** (`1-Apr-26 to 31-Mar-27`). **Books beginning from** is the date you start keeping books in this app;
balances from before come in as **opening balances** on each ledger. See
[Financial year and books beginning](/tally/doc/company/financial-year).

## Bill-wise details

When a customer buys on credit, each invoice is a **bill**. When money comes in you say which bill it settles:
**Agst Ref** (against an invoice), **New Ref** (a new bill), **Advance** (money before the invoice), **On Account**
(not for any one bill). The reports **Bills Receivable** and **Bills Payable** then show what is still unpaid, bill
by bill.

## GST in one paragraph

GST is tax you collect on sales and pay to the government, minus the GST you paid on purchases (**input tax
credit**). A sale inside your state has **CGST + SGST** (half the rate each); a sale to another state has **IGST**
(the full rate). The app picks the right one from the customer's state. Each month or quarter you file **GSTR-1**
(your sales) and **GSTR-3B** (tax to pay). See [GST](/tally/doc/gst).

## Next steps

- [The guided lessons](/tally/doc/getting-started/guided-lessons) — Lessons 3 to 10 practise each of these words.
- [A ten-minute tour](/tally/doc/getting-started/ten-minute-tour) — See a ledger, a voucher and a report connect.
- [Learn Tally from scratch](/tally/doc/learn) — The full course with checkpoints.
- [Reference](/tally/doc/reference) — The glossary and every key.
