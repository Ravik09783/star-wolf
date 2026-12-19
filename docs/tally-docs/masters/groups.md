---
title: Groups and the 28 default groups
description: What each ready-made group means in plain words, which group to pick for which account, and how to add your own sub-group.
order: 10
keywords: [group, sub-group, under, head, heading, Sundry Debtors, Sundry Creditors, nature, assets, liabilities, income, expenses, which group]
goto: [Create Group, Alter Group, Display Group, 'Chart of Accounts: Groups']
screens: [group.create, group.alter, group.display, group.list]
keys: [Alt+C, Enter, Alt+D, PageUp, PageDown]
---

A **group** is a heading that holds ledgers. "Sundry Debtors" holds your customers, "Indirect Expenses"
holds Rent, Salaries and Electricity. The Balance Sheet and Profit & Loss are built from groups, so the
group you choose decides where an account appears in every report.

> **Why:** Pick the wrong group and the report lies: a customer put under Sundry Creditors shows as someone
> you owe. Pick the right group and you never have to think about it again.

## The 28 groups every company starts with

You cannot delete or rename these. Fifteen are **primary** (top level); thirteen sit under a primary.

| Group                    | Under               | Nature      | In shopkeeper words                                   |
| ------------------------ | ------------------- | ----------- | ----------------------------------------------------- |
| Capital Account          | Primary             | Liabilities | Money the owner put in                                |
| Reserves & Surplus       | Capital Account     | Liabilities | Profits kept in the business                          |
| Loans (Liability)        | Primary             | Liabilities | Money borrowed                                        |
| Bank OD A/c              | Loans (Liability)   | Liabilities | Overdraft or cash-credit limit used                   |
| Secured Loans            | Loans (Liability)   | Liabilities | Bank loans against security (term loan, vehicle loan) |
| Unsecured Loans          | Loans (Liability)   | Liabilities | Loans from friends, family, directors                 |
| Current Liabilities      | Primary             | Liabilities | What you must pay soon                                |
| Duties & Taxes           | Current Liabilities | Liabilities | GST, TDS, TCS ledgers                                 |
| Provisions               | Current Liabilities | Liabilities | Amounts set aside (bonus, audit fee)                  |
| Sundry Creditors         | Current Liabilities | Liabilities | Suppliers and job workers you owe                     |
| Branch / Divisions       | Primary             | Liabilities | Your own branches' accounts                           |
| Suspense A/c             | Primary             | Liabilities | Parking place for an entry you cannot place yet       |
| Fixed Assets             | Primary             | Assets      | Machines, furniture, computers, building              |
| Investments              | Primary             | Assets      | Fixed deposits, shares, mutual funds                  |
| Current Assets           | Primary             | Assets      | What turns into cash soon                             |
| Bank Accounts            | Current Assets      | Assets      | Your current and savings accounts                     |
| Cash-in-Hand             | Current Assets      | Assets      | The Cash ledger (ready-made)                          |
| Deposits (Asset)         | Current Assets      | Assets      | Security deposits you paid (electricity, rent)        |
| Loans & Advances (Asset) | Current Assets      | Assets      | Advances to staff or suppliers                        |
| Stock-in-Hand            | Current Assets      | Assets      | Closing stock value                                   |
| Sundry Debtors           | Current Assets      | Assets      | Customers who owe you                                 |
| Misc. Expenses (ASSET)   | Primary             | Assets      | Big expenses spread over years (rare)                 |
| Sales Accounts           | Primary             | Income      | Sales A/c, Export Sales (affects gross profit)        |
| Direct Incomes           | Primary             | Income      | Job work income, other income from making goods       |
| Indirect Incomes         | Primary             | Income      | Discount received, interest received                  |
| Purchase Accounts        | Primary             | Expenses    | Purchase A/c (affects gross profit)                   |
| Direct Expenses          | Primary             | Expenses    | Factory wages, job work charges, freight inward       |
| Indirect Expenses        | Primary             | Expenses    | Rent, salaries, electricity, telephone, bank charges  |

## Which group for which account?

| Account you are making                                        | Put it under             |
| ------------------------------------------------------------- | ------------------------ |
| A customer who buys on credit (Rahul Garments)                | Sundry Debtors           |
| A supplier (Shah Fabrics) or job worker (Raj Stitching Works) | Sundry Creditors         |
| A bank current or savings account                             | Bank Accounts            |
| A bank overdraft or cash-credit account                       | Bank OD A/c              |
| Output CGST, Input IGST, TDS payable                          | Duties & Taxes           |
| Sales A/c, Export Sales, Sales – Online                       | Sales Accounts           |
| Purchase A/c, Purchase – Fabric                               | Purchase Accounts        |
| Factory Wages, Job Work Charges, Freight Inward               | Direct Expenses          |
| Rent, Salaries, Electricity, Printing & Stationery            | Indirect Expenses        |
| Discount Received, Interest Received                          | Indirect Incomes         |
| Plant & Machinery, Computers, Furniture                       | Fixed Assets             |
| Owner's capital, Share Capital                                | Capital Account          |
| HDFC Term Loan                                                | Secured Loans            |
| Loan from a relative                                          | Unsecured Loans          |
| Electricity deposit, shop deposit                             | Deposits (Asset)         |
| Advance to Staff                                              | Loans & Advances (Asset) |

## Create a sub-group

You add a sub-group when one heading is not enough: for example "Wholesale Buyers" and "Retail Buyers"
under Sundry Debtors, so the outstanding reports split the two.

1. Press `Alt+G`, type **Create Group**, press `Enter` (or Gateway `C`, then `G`).
2. **Name**: type `Wholesale Buyers`, press `Enter`. **(alias)** is a second name; leave it blank with `Enter`.
3. **Under**: the List of Groups opens. Type `Sundry` and press `Enter` on Sundry Debtors. A grey hint
   below shows the parent chain, for example "(Current Assets)".
4. The rest is for special cases (table below). Press `Enter` through them.
5. Press `Ctrl+A`. The message "Group … created." appears and the form clears for the next group.

![Group Creation with the name typed and the List of Groups open on Under](/tally-doc/shots/masters-group-create.webp)

| Field                                                | What to enter                                                                                                                     | Example          |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Name                                                 | The heading as it should read in reports. Must be unique.                                                                         | Wholesale Buyers |
| (alias)                                              | Optional second name or code.                                                                                                     | WB               |
| Under                                                | The parent group, or ♦ Primary for a new top-level heading.                                                                       | Sundry Debtors   |
| Nature of Group                                      | Only when Under is ♦ Primary: Assets, Liabilities, Income or Expenses. Sub-groups inherit it.                                     | Assets           |
| Does it affect gross profits                         | Only for a primary Income or Expense group: Yes puts it in the Trading account, like Sales Accounts.                              | No               |
| Group behaves like a sub-ledger                      | Yes shows one total for the group in reports instead of each ledger.                                                              | No               |
| Nett Debit/Credit Balances for Reporting             | Yes shows one net figure for the group instead of separate Dr and Cr totals.                                                      | No               |
| Used for calculation (for example: taxes, discounts) | Yes marks ledgers under it as tax or discount lines in sales invoices.                                                            | No               |
| Method to allocate when used in purchase invoice     | How an expense under this group spreads over the items of a purchase: Not Applicable, Appropriate by Qty or Appropriate by Value. | Not Applicable   |

> **Good to know:** Nature of Group opens in the side list, not in a small pop-up as in TallyPrime.

## See, change or delete a group

- **Chart of Accounts: Groups** (`Alt+G`) lists all groups with Under and Nature, and "28 masters" at the
  bottom. Type to find a name, `Enter` alters it, `Alt+C` creates a new one.
- **Alter Group** asks for the name first (type and `Enter`), then opens the form. `PageUp` / `PageDown`
  move to the previous / next group. **Display Group** opens the same form read-only.
- `Alt+D` on the alteration form deletes the group after "Delete?".

![List of Groups from Chart of Accounts with Particulars, Under and Nature columns](/tally-doc/shots/masters-group-list.webp)

## If something goes wrong

- **"Cannot delete! Group … has 2 ledger(s) under it."** Move or delete the ledgers first.
- **"… is a predefined group."** The 28 default groups cannot be deleted or renamed.
- **"Duplicate entry: Group … already exists."** Group names must be unique; aliases count too.
- A new ledger lands in the wrong report: open it with Alter Ledger and change **Under**.

## Next steps

- [Create a ledger](/tally/doc/masters/create-ledger) — Put your first customer under Sundry Debtors.
- [Lists of masters and Chart of Accounts](/tally/doc/masters/chart-of-accounts) — Every group and ledger in one list.
- [Balance Sheet](/tally/doc/reports/balance-sheet) — See how the groups become the two sides of the sheet.
