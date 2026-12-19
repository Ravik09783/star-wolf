---
title: Reminder letters
description: Make a polite payment reminder for one or many customers listing their overdue bills, then print it, save it as PDF, e-mail it or send it on WhatsApp.
order: 160
keywords: [reminder letter, payment reminder, dunning, overdue letter, tagada, send reminder, whatsapp reminder, email reminder, F9]
goto: [Reminder Letters]
screens: [report.outstanding]
keys: [F9, Ctrl+P, Space, Ctrl+Space, P, D, M, W, Ctrl+M, Ctrl+Alt+W, Up, Down, PageUp, PageDown, Esc]
---

A reminder letter is a one-page letter to a customer: "the following bills are overdue, total ₹…, please pay".
The app writes it from the Bills Receivable report, with your company's address and GSTIN at the top and the
customer's address below.

> **Why:** A letter with bill numbers and dates gets paid faster than a phone call, and you have a record of
> having asked.

## Open it

- Gateway → `D` → `S` (Statements of Accounts) → `O` (Outstandings) → `M` (Reminder Letters). This opens
  **Bills Receivable** with "Overdue bills only" already on.
- `Alt+G`, type **Reminder Letters**, `Enter` (the same screen).
- Or open [Bills Receivable](/tally/doc/reports/outstandings) normally and press `F8` for overdue bills.

## Steps

1. On the Bills Receivable report, highlight a bill of the customer and press `Space` to select it. Select bills
   of several customers to make one letter each; `Ctrl+Space` selects all. With nothing selected, a list
   **Parties with Overdue Bills** asks for whom (**All Parties** is first); when only one party has overdue bills,
   as in the sample company, the letter for that party opens straight away.
2. Press `F9` (Reminder Letter). The preview opens: **Reminder Letters — 1 party** (or more). `Ctrl+P` →
   **Reminder Letters** does the same.
3. Read the letter: your company block, "To," the customer's address, the subject "Reminder: payment overdue as
   on 18-Dec-26", a table of Bill No., Bill Date, Due Date, Overdue (days), Amount and the total, and a closing
   request.
4. Choose what to do with it:

| Key                                  | What it does                                  |
| ------------------------------------ | --------------------------------------------- |
| `P` (or `Enter`, `Ctrl+P`)           | Print through the browser's print box.        |
| `D`                                  | Save as PDF (one file, all letters).          |
| `M` (or `Ctrl+M`)                    | E-mail it (opens your e-mail with the PDF).   |
| `W` (or `Ctrl+Alt+W`)                | Send on WhatsApp to the party's phone number. |
| `Up` / `Down`, `PageUp` / `PageDown` | Scroll; move between parties.                 |
| `Esc`                                | Close the preview and return to the report.   |

![Reminder letter preview for the sample customer Nashik Uniform Centre with five overdue bills and their total](/tally-doc/shots/reports-reminder-letter.webp)

## If something goes wrong

- **`F9` is grey.** You are on Bills Payable (letters are for receivables only), or reminder letters are
  switched off for the company. Press `F4` to switch to receivables.
- **The address is missing in the letter.** Fill the customer's mailing address in the ledger (Alter →
  Ledger), and your own in Company Alteration (`Alt+K`).
- **WhatsApp / e-mail do nothing.** The party ledger has no phone number or e-mail. Add them in the ledger.
- **A customer who has paid gets a letter.** His receipt was saved _On Account_, so the bill still shows as
  pending. Fix the receipt (set _Agst Ref_) first.

## Next steps

- [Outstandings](/tally/doc/reports/outstandings) — Every unpaid bill, receivable and payable, with due dates.
- [Ageing Analysis (Bills)](/tally/doc/reports/ageing-analysis) — Unpaid bills bucketed by how old they are.
- [Credit Limits](/tally/doc/reports/credit-limits) — Which parties have crossed the credit limit on their ledger.
- [Print, e-mail and WhatsApp](/tally/doc/data/) — Set up e-mail and WhatsApp for sending from the app.
