---
title: 4. Groups and ledgers
description: Make your first customer, a supplier and an expense account, and see how the group you choose decides where each one shows in the reports.
order: 40
keywords: [ledger, group, customer, supplier, party, sundry debtors, sundry creditors, bank account, expense, opening balance, khata, account banana]
---

> **In this chapter:**
>
> - What a ledger and a group are, and why the group matters.
> - Create a customer under Sundry Debtors, with a credit period and an opening balance.
> - Create a supplier under Sundry Creditors and an expense under Indirect Expenses.
> - Find any ledger again and change it.

## Why this matters

A **ledger** is one account: one customer, one supplier, one bank, one kind of expense. Its **group** tells the
reports what the ledger is. Put a customer under Sundry Debtors and it appears in "who owes you" and in the Balance
Sheet as an asset. Put it under the wrong group and every report built on it is wrong. Choosing the group is the one
decision in this chapter that matters.

The sample company already has its ledgers: seven customers (Mumbai Fashion House, Pune Retail Mart …), seven
suppliers (Shah Fabrics, Bhiwandi Weaving Co. …), two banks, Cash, and expenses such as Rent and Factory Wages. You
will add one of each kind.

## Which group?

| You are creating     | Choose this group | Example in the sample           |
| -------------------- | ----------------- | ------------------------------- |
| A customer           | Sundry Debtors    | Mumbai Fashion House            |
| A supplier           | Sundry Creditors  | Shah Fabrics                    |
| A bank account       | Bank Accounts     | HDFC Bank A/c                   |
| Cash box             | Cash-in-Hand      | Cash                            |
| Rent, phone, courier | Indirect Expenses | Rent, Telephone & Internet      |
| Wages, job work      | Direct Expenses   | Factory Wages, Job Work Charges |
| GST ledgers          | Duties & Taxes    | Output CGST, Input IGST         |
| A loan you took      | Loans (Liability) | HDFC Term Loan                  |

> **Good to know:** Direct expenses are the costs of making the goods (wages, job work, freight on fabric); they
> reduce the **gross** profit. Indirect expenses are the costs of running the office and shop.

## Step 1: a customer

1. Press `Alt+G`, type `Create Ledger`, press `Enter`. (Or on the Gateway press `C`, then `L`.) **Ledger Creation**
   opens with the cursor on **Name**.
2. Type `Sharma Fashions` and press `Enter`. Press `Enter` again to skip **(alias)**.
3. **Under**: the **List of Groups** opens on the right. Type `Sundry Deb` and press `Enter`. "(Current Assets)"
   appears beside the group: the app knows this customer is something you own.
4. **Maintain balances bill-by-bill** already says **Yes**. Keep it: every invoice will be tracked on its own, so you
   can see which bill is unpaid. Press `Enter`.
5. **Default credit period**: type `30` and press `Enter`. Invoices to this customer will be due in 30 days.
6. **Mailing Details**: type the address, `Linking Road, Bandra`, and press `Enter` twice. **State** is already
   **Maharashtra**; press `Enter`. Press `Enter` through **Country** and **Pincode**.
7. Press `Enter` past **Provide contact details** and **Provide bank details** (both No) and **PAN/IT No.**
8. **Registration type**: a list opens. Choose **Unregistered/Consumer** for a shop without GST, or **Regular** and
   then type its **GSTIN/UIN**.
9. **Opening Balance (on 1-Apr-26)**: what the customer already owed you when the books began. Type `15000` and press
   `Enter`. Because the ledger is bill-by-bill, a **Bill-wise Details** box opens for the old bills; press `Ctrl+A`
   to keep the whole amount **On Account**.
10. Press `Ctrl+A`. The message says the ledger "Sharma Fashions" was created, and the form clears for the next one.

![Ledger Creation with Sharma Fashions typed and the List of Groups filtered to Sundry Debtors](/tally-doc/shots/learn-ledger-under.webp)

## Step 2: a supplier

The form is still open. Do the same with these changes:

1. **Name**: `Ravi Textiles`. **Under**: type `Sundry Cred`, `Enter` on **Sundry Creditors**.
2. **Default credit period**: `45`.
3. **State**: type `Guj` and pick **Gujarat** (a supplier from Surat). This tells the app that purchases from them
   carry IGST, not CGST + SGST.
4. Leave **Opening Balance** empty and press `Ctrl+A`.

## Step 3: an expense

1. **Name**: `Courier Charges`. **Under**: type `Indirect Exp`, `Enter` on **Indirect Expenses**.
2. An expense has no address and no bills. Press `Ctrl+A`.
3. Press `Esc` to close Ledger Creation.

## Step 4: find and change a ledger

1. Press `Alt+G`, type `Alter Ledger`, press `Enter`. The list of ledgers opens.
2. Type `sharma` and press `Enter`. **Ledger Alteration** opens with everything you typed.
3. Change the credit period to `45`, press `Ctrl+A`. To delete a ledger that has no entries, press `Alt+D` here.

To see all ledgers at once with their groups and opening balances: `Alt+G`, **List of Accounts**.

## In the app: lesson 3

Lesson **3. Groups and ledgers** of Learn Tally (`F1` → `L`) asks you to create a customer under Sundry Debtors and
ticks itself when you do.

## Checkpoint

**1. A new fabric supplier from Ludhiana. Which group?**

**Answer:** Sundry Creditors. You buy from them and will owe them money.

**2. You put the electricity bill ledger under Sundry Creditors by mistake. What goes wrong?**

**Answer:** The bills would show as money you owe a supplier, not as an expense, so Profit & Loss would show more
profit than you made. Alter the ledger and change **Under** to Indirect Expenses.

**3. Why give a customer's ledger the right State?**

**Answer:** The state decides the tax on each bill: same state as yours means CGST + SGST, another state means IGST.

## Next steps

- [Chapter 5: Stock items, units and godowns](/tally/doc/learn/05-stock-items) — The goods you buy, make and sell.
- [Create a ledger](/tally/doc/masters/create-ledger) — Every field of Ledger Creation.
- [Groups](/tally/doc/masters/groups) — The 28 built-in groups and when to make your own.
