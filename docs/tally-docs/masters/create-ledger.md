---
title: Create a ledger
description: Add a customer, supplier, bank, tax or expense account so you can use it in vouchers, with the opening balance and GST details.
order: 20
keywords: [ledger, create ledger, party, customer, supplier, bank, account, khata, opening balance, GSTIN, Alt+L, Alt+C]
goto: [Create Ledger]
screens: [ledger.create]
keys: [Alt+C, Alt+L, Ctrl+A, F10, Enter]
---

A **ledger** is one account in your books: a customer like Rahul Garments, a supplier like Shah Fabrics, a
bank account, an expense head like Rent, or a tax ledger like Output CGST. Every voucher line names a ledger.

> **Why:** You cannot record a sale to a customer who has no ledger. Make the ledger once; the invoice,
> receipt and outstanding reports then all use the same name and GST details.

## Before you start

- Decide the **group** (see [Groups](/tally/doc/masters/groups)). Customers: Sundry Debtors. Suppliers:
  Sundry Creditors. Banks: Bank Accounts.
- Keep the customer's GSTIN handy if they are registered; it fills State and PAN for you.
- Ready-made ledgers: **Cash** and **Profit & Loss A/c**. The sample company also has Sales A/c, Purchase
  A/c and the six GST ledgers (Output / Input CGST, SGST, IGST).

## Steps: a customer ledger

1. Press `Alt+G`, type **Create Ledger**, press `Enter`. (Or Gateway `C`, then `L`.) Ledger Creation opens
   with the cursor in **Name**.
2. Type `Rahul Garments`, press `Enter`. **(alias)** is an optional second name (a short code); press `Enter`.
3. **Under**: the List of Groups opens on the right. Type `Sundry Deb`, press `Enter`. The hint
   "(Current Assets)" appears under the field and the party fields appear below it.
4. **Maintain balances bill-by-bill**: press `Y` for Yes so every invoice is tracked separately, then
   **Default credit period**: `30` Days, `Enter`. (See [Bill-wise basics](/tally/doc/masters/bill-wise).)
5. **Mailing Details**: Name, Address, State (List of States), Country, Pincode. The State decides whether
   GST on an invoice is CGST+SGST (same state) or IGST (other state).
6. **Provide contact details**: `Y` shows Phone / Mobile and E-mail.
7. **Provide bank details**: `Y` shows the party's bank account (for paying them). Usually No for customers.
8. **PAN/IT No.**, then **Registration type**: Regular, Composition, Consumer, Unregistered/Consumer,
   Regular - SEZ or Overseas. For Regular, **GSTIN/UIN** appears: type it. The first two digits set the
   State and the middle ten characters fill the PAN. Press `Alt+L` to validate the GSTIN.
9. **Opening Balance (on 1-Apr-26)**: what the customer owed you on the first day of the books, for example
   `1,25,000`. Press `Enter` and choose Dr (they owe you). With bill-wise on, `Enter` on this field opens the
   list of opening bills.
10. Press `Ctrl+A`. "Ledger "Rahul Garments" created." shows and the form clears for the next ledger.

![Ledger Creation for Rahul Garments under Sundry Debtors with the party fields visible](/tally-doc/shots/masters-ledger-create.webp)

## The fields of a party ledger

| Field                                          | What to enter                                                                   | Example             |
| ---------------------------------------------- | ------------------------------------------------------------------------------- | ------------------- |
| Name                                           | The party's name as it should print on invoices.                                | Rahul Garments      |
| (alias)                                        | Optional short code; typing it also finds the ledger.                           | RG                  |
| Under                                          | Sundry Debtors for customers, Sundry Creditors for suppliers.                   | Sundry Debtors      |
| Maintain balances bill-by-bill                 | Yes to track each invoice until paid.                                           | Yes                 |
| Default credit period                          | Days until a bill is due.                                                       | 30                  |
| Mailing Name, Address, State, Country, Pincode | Printed on the invoice; State sets CGST+SGST or IGST.                           | Maharashtra, 400069 |
| Provide contact details                        | Yes, then Phone / Mobile and E-mail.                                            | 98200 12345         |
| Provide bank details                           | Yes only if you pay this party by bank transfer and want the details on record. | No                  |
| PAN/IT No.                                     | Ten-character PAN; filled from the GSTIN.                                       | AAVFS1186Z          |
| Registration type                              | Regular, Composition, Consumer, Unregistered/Consumer, Regular - SEZ, Overseas. | Regular             |
| GSTIN/UIN                                      | Fifteen characters; `Alt+L` checks it.                                          | 27AAVFS1186Z1Z4     |
| Opening Balance                                | Balance on the first day of the books; Dr if they owe you, Cr if you owe them.  | 1,25,000 Dr         |

## What you see

- **Total Opening Balance** (top right) shows the Dr and Cr totals of all opening balances including the
  one you are typing. In a balanced set of books the two are equal.
- The form changes with the group: a bank ledger shows Bank Account Details, a Duties & Taxes ledger shows
  Type of duty/tax, an expense ledger has no opening balance at all. Every field is explained in
  [Ledger fields explained](/tally/doc/masters/ledger-fields).
- Bottom bar: `F10` Other Masters, `Ctrl+A` Accept. `Esc` asks "Quit?" if you typed anything.

> **Good to know:** Type a name in **Under** that is not in the list and press `Alt+C`: "Group Creation
> (Secondary)" opens on top of the ledger form, so you can make the group and carry on.

![Group Creation (Secondary) opened with Alt+C from the Under field of a ledger](/tally-doc/shots/masters-ledger-secondary-group.webp)

## Other common ledgers

| Ledger                      | Under             | Fill in                                                                  |
| --------------------------- | ----------------- | ------------------------------------------------------------------------ |
| Supplier (Shah Fabrics)     | Sundry Creditors  | Bill-wise Yes, credit period, GSTIN. Opening balance Cr (you owe them).  |
| Bank (ICICI Bank A/c)       | Bank Accounts     | A/c no., IFS code, bank name, branch; cheque books if you print cheques. |
| Expense (Courier Charges)   | Indirect Expenses | GST applicability if the bill carries GST. No opening balance.           |
| Sales series (Export Sales) | Sales Accounts    | Inventory values are affected Yes; GST applicability and rate.           |
| Tax (Output Cess)           | Duties & Taxes    | Type of duty/tax GST, Tax type Cess, Percentage of calculation.          |

## If something goes wrong

- **"Duplicate entry: Ledger "…" already exists"**: a ledger or alias with that name exists. Open it with
  Alter Ledger instead.
- **Nothing happens on `Ctrl+A`**: a required field (Name or Under) is empty; the cursor jumps to it.
- **GSTIN rejected by `Alt+L`**: check the 15 characters; the state code (first two digits) and PAN (middle
  ten) must be valid.
- **Wrong group**: open Alter Ledger and change Under. Fields that no longer apply are dropped on save.

## Next steps

- [Ledger fields explained](/tally/doc/masters/ledger-fields) — Every field, block by block, and when it appears.
- [Alter, display or delete a ledger](/tally/doc/masters/alter-ledger) — Fix a name, address or group later.
- [Bill-wise basics](/tally/doc/masters/bill-wise) — New Ref, Agst Ref, Advance and On Account explained.
- [Create a sales invoice](/tally/doc/vouchers/sales-invoice) — Use the new ledger in your first bill.
