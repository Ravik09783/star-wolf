---
title: Create your first company
description: Start your own books: name, state, financial year, GST, then switch on the features you need with F11.
order: 40
keywords: [create company, new company, first company, financial year, gstin, state, company banana]
goto: [Create Company]
screens: [company.create, features]
keys: [Alt+K, C, Enter, Ctrl+A, F11, Esc]
---

A **company** is one set of books: the business whose accounts you keep. Creating one takes a minute; only the
name is compulsory. Everything else can be filled in later with Alter Company.

> **Why:** Every ledger, voucher and report belongs to a company. Until one exists the Gateway offers only Create,
> Select, Restore and the sample.

## Steps

1. From the Gateway press `Alt+K` (Company menu), then `C` (Create). With no company open you can also press `C`
   on the Gateway itself, or use `Alt+G` → **Create Company**.
2. **Company Name**: type the business name, for example `Rahul Garments`, and press `Enter`. The **Mailing Name**
   (printed on invoices) copies it; change it if you like.
3. **Address**, **State**, **Country**, **Pincode**, **Telephone**, **Mobile**, **Fax**, **E-mail**, **Website**:
   fill what you have, `Enter` after each. For **State** a list opens on the right: type the first letters
   (`mah` for Maharashtra) and press `Enter`. The state decides CGST+SGST or IGST on every invoice.
4. **Financial year beginning from** is already set to 1 April of the current year, and **Books beginning from**
   to the same date. Change the second one only if you start keeping books mid-year.
5. **Enable Goods and Services Tax (GST)**: `Y` if you are registered. Then choose the **Registration type**
   (Regular, Composition, Unregistered/Consumer), type the **GSTIN/UIN**, and answer **e-Invoicing applicable**
   (Auto, Yes, No). **PAN/Income tax no.** and **UPI ID (VPA) for payment QR** are optional.
6. Leave the **Security** block at No for now (see [Users and passwords](/tally/doc/company/users-and-passwords)
   and [TallyVault](/tally/doc/company/tallyvault)). **Base Currency symbol** is ₹.
7. Press `Ctrl+A` to save. (Or keep pressing `Enter` to the last field; it then asks **Accept?**, answer `Y`.)
8. The screen **Company Features** opens with the heading "Company created successfully. (Enable the features as per
   your business needs.)". Inventory, bill-wise entry and GST are already on. Press `Ctrl+A` to accept; the Gateway
   opens with your company and the period `1-Apr-26 to 31-Mar-27`.

## What you see

![Company Creation with the name Rahul Garments typed in](/tally-doc/shots/company-create.webp)

![Company Features (F11) shown right after a company is created](/tally-doc/shots/company-features-f11.webp)

## The fields that matter most

| Field                         | What to enter                                                           | Example               |
| ----------------------------- | ----------------------------------------------------------------------- | --------------------- |
| Company Name                  | The legal or trading name. Must be unique in this browser or account.   | Rahul Garments        |
| State                         | Your GST state; pick from the list.                                     | Maharashtra           |
| Financial year beginning from | 1 April of the year your books start.                                   | 1-Apr-2026            |
| Books beginning from          | The first date you record in this app. Same as the year start, usually. | 1-Apr-2026            |
| Enable GST                    | Yes if registered; then Registration type and GSTIN/UIN.                | Yes · 27AABCS1234A1Z5 |

> **Good to know:** Inventory, bill-wise entry, GST, multiple godowns and order processing are on by default on the
> features screen; cost centres, payroll, TDS and TCS are off. You can change them any time with `F11`, and
> switching one off only hides its fields, the data stays.

| Feature                             | Keep it on if…                                                         |
| ----------------------------------- | ---------------------------------------------------------------------- |
| Maintain Inventory                  | you sell goods and want stock counted (garments, fabric).              |
| Enable Bill-wise entry              | customers pay invoice by invoice and you want to see which are unpaid. |
| Enable Goods and Services Tax (GST) | you are GST registered.                                                |
| Enable Tax Deducted at Source (TDS) | you deduct TDS on job work, rent or contractor payments.               |
| Maintain Payroll                    | you pay salaries through the books.                                    |

## If something goes wrong

- **"Company Name cannot be empty"** or **"A company named … already exists."**: type another name.
- **"Books beginning from must fall within the first financial year."**: the books date must lie between the
  financial year start and the following 31 March.
- **You skipped the features screen by pressing `Esc`.** Nothing is lost. Press `F11` on the Gateway to open it.
- **The company was created with the wrong year.** Open `Alt+K` → `A` (Alter) and change **Financial year beginning
  from** before you enter vouchers.

## Next steps

- [Create, alter and delete a company](/tally/doc/company/create-company) — Every field explained, including GST, LUT and UPI.
- [Company features (F11)](/tally/doc/company/features-f11) — What each switch turns on.
- [Load the sample company](/tally/doc/getting-started/sample-company) — Practise before you type real entries.
- [A ten-minute tour](/tally/doc/getting-started/ten-minute-tour) — Your first ledger and invoice.
