---
title: Frequently asked questions
description: Short answers to the questions new users ask most — where the data is, how to undo, GST, printing, phones, working together and TallyPrime.
order: 60
keywords: [faq, questions, help, how do i, where is, why, kaise, kya, undo, data, phone, mobile, free, licence, accountant, gst not calculating, learn, whats new]
screens: [help.shortcuts]
keys: [F1, Ctrl+F1, Alt+G, Ctrl+A, Esc, F2, Alt+F2, Ctrl+P, Ctrl+E, Alt+D, Alt+X]
---

Short answers to the questions people ask in their first weeks with the app. Each answer links to the page with
the full steps. If your question is not here, type it in the search box at the top of this manual.

## Getting started

### I have never used Tally or done accounts. Where do I begin?

Take the free course [Learn Tally from scratch](/tally/doc/learn). It starts with what a ledger and a voucher are,
and each chapter ends with a small checkpoint. Inside the app, `F1` → `L` opens eleven short guided lessons that
tick themselves off as you do the task ([The guided lessons](/tally/doc/getting-started/guided-lessons)).

### Can I practise without touching my real books?

Yes. On the Gateway with no company open, press `L` to load **Sample Garments Pvt. Ltd.**, a garment business with
a year of entries (`2` loads two years). Try anything there, then delete it when you are done
([Load the sample company](/tally/doc/getting-started/sample-company)).

### Do I need TallyPrime installed, or a licence?

No. This app runs in your web browser and needs nothing from Tally Solutions. There is no licence key or
serial number to enter. It only reads and writes **Tally XML** files, so you can move books to and from TallyPrime
when you want ([What this app is](/tally/doc/getting-started/what-is-this-app)).

### Does it need an install?

No. Open `/admin/tally` in your browser (the app is tested in Microsoft Edge; Chrome works the same way). Chrome and Edge may offer to install it as an app (an
icon in the address bar); it works the same either way
([How updates reach you](/tally/doc/whats-new/how-updates-reach-you)).

### How do I make my own company?

From the Gateway press `Alt+K` → `C`, type the name, state and financial year, and press `Ctrl+A`
([Create your first company](/tally/doc/getting-started/create-first-company)).

### What do "ledger" and "voucher" mean?

A **ledger** is one account: a customer, a supplier, a bank, an expense. A **voucher** is one entry: a sale, a
purchase, a payment. The [Glossary](/tally/doc/reference/glossary) explains every other word in one line, and
[Accounting basics](/tally/doc/getting-started/accounting-basics) explains the ideas.

## Your data

### Where is my data kept?

Always in **this browser on this computer** (a browser database called IndexedDB). If you are signed in with the
**accounts** permission, a second copy is kept in the site's database and shared with your other computers. The
badge at the top left says **LOCAL** or **CLOUD** ([Where your data lives](/tally/doc/getting-started/where-your-data-lives)).

### Can anyone else see my books?

In local mode nothing is sent to the server, so only people who use this browser can open them. Add a password
with Security Control or encrypt the company with TallyVault
([Users and passwords](/tally/doc/company/users-and-passwords), [TallyVault](/tally/doc/company/tallyvault)).

### How do I take a backup?

Press `Alt+Y` → `B`. A file with every master and voucher of the company downloads. Keep it on another drive or in
e-mail. The app also keeps a daily automatic backup inside the browser
([Backups and exports](/tally/doc/data/backups-vs-exports)).

### I cleared my browser's history. Are my books gone?

In local mode, clearing **site data** (cookies and site data) for this site deletes the books; clearing only the
history does not. Restore your last backup with `Alt+Y` → `R`. In cloud mode, sign in again and the books download
from the cloud ([Troubleshooting](/tally/doc/reference/troubleshooting)).

### What happens when I sign out?

In cloud mode, signing out deletes this browser's copy of the cloud books, so nothing stays on a shared computer.
If something is not saved yet, the app asks first. The cloud copy is untouched
([Cloud sync](/tally/doc/company/cloud-sync)).

### How many vouchers can it handle?

Every report is worked out in the browser, so it stays quick with tens of thousands of vouchers. A very large
company is slower to download the first time on a new computer
([Company & data safety](/tally/doc/company)).

## Daily work

### How do I enter a sale?

From the Gateway press `V`, then `F8`. Pick the customer, the items and quantities, and press `Ctrl+A`
([Sales invoice](/tally/doc/vouchers/sales-invoice)). Payments are `F5`, receipts `F6`, purchases `F9`.

### How do I find a screen?

Press `Alt+G` on any screen and type a few letters of what you want ("day book", "gst", "stock"). `Enter` opens
it ([Go To and Switch To](/tally/doc/navigation/go-to), [Every screen](/tally/doc/reference/screens)).

### How do I change the date of an entry, or the period of a report?

`F2` changes the date. `Alt+F2` changes the period (From – To) that reports show
([Date and period](/tally/doc/navigation/date-and-period)).

### How do I save?

`Ctrl+A` saves the form or voucher you are on. `Ctrl+S` saves everything (in cloud mode it uploads at once)
([Saving, going back and undoing](/tally/doc/navigation/saving-and-going-back)).

### Can I use the mouse?

Yes. Every menu line, button and list entry can be clicked. The keys are simply faster once you know them.

### My laptop's F-keys change the volume instead.

Hold `Fn` with the F-key, or switch the keyboard to "function keys first" in its settings
([Keyboard shortcuts](/tally/doc/reference/shortcuts)).

### How do I see what a key does on this screen?

Press `Ctrl+F1` (or `F1` → `K`). The **Keyboard Shortcuts** screen opens with a search field: type a key such as
`Ctrl+E` or a word such as "delete".

![Keyboard Shortcuts help screen with the search field and the first key groups](/tally-doc/shots/reference-help-f1.webp)

## Mistakes

### How do I undo?

Before saving, `Esc` throws the change away (the app asks first). After saving there is no undo button: open the
voucher from the Day Book (`K`, `Enter` on the line), correct it and press `Ctrl+A`
([Saving, going back and undoing](/tally/doc/navigation/saving-and-going-back)).

### How do I delete or cancel a voucher?

Open it, then `Alt+D` deletes it and `Alt+X` cancels it (the number stays in the books with zero amounts)
([Change, copy, cancel or delete a voucher](/tally/doc/vouchers/alter-voucher)).

### I typed a party name and it is not in the list.

The ledger does not exist yet. Press `Alt+C` in the field, fill **Under** and press `Ctrl+A`
([Common mistakes and fixes](/tally/doc/vouchers/troubleshooting)).

### Who changed this entry?

Switch on the Edit Log; every earlier version of a voucher or master is then kept and can be compared
([Edit log](/tally/doc/company/edit-log)).

## GST and tax

### Why is GST not calculating on my invoice?

Check three things: GST is on for the company (`F11`), the stock item or the sales ledger has a GST rate, and the
party's state is filled. An invoice without items takes the rate from the sales ledger; if that ledger has none,
the tax is 0 ([GST rates and HSN](/tally/doc/gst/gst-rates), [Common GST errors](/tally/doc/gst/common-errors)).

### Why do I get CGST and SGST instead of IGST (or the other way)?

The app compares the party's state with your company's state. Same state: CGST + SGST. Different state: IGST. Fix
the party's state or GSTIN in its ledger ([GST on a sales invoice](/tally/doc/gst/sales-invoice)).

### Can it file my GST return?

It prepares the return and the JSON file; you upload that file on the GST portal yourself and type the ARN back
in ([Export return JSON](/tally/doc/gst/export-json)). There is no live link to the portal.

### What about e-invoice and e-way bill?

The app makes the JSON for the e-invoice and e-way bill portals and prints the IRN and e-way bill number once you
enter them ([e-Invoice](/tally/doc/gst/e-invoice), [e-Way Bill](/tally/doc/gst/e-way-bill)).

### Does it do TDS and payroll?

Yes. Switch them on in `F11` (**Maintain Payroll**, **Enable Tax Deducted at Source (TDS)**). See [TDS & TCS](/tally/doc/tds-tcs) and [Payroll](/tally/doc/payroll).

## Reports

### Who owes me money?

Open **Bills Receivable** (`Alt+G`, "bills receivable"). It lists every unpaid bill with its due date and days overdue
([Outstandings](/tally/doc/reports/outstandings)).

### How much stock do I have?

Gateway → `S` opens the Stock Summary: quantity and value of every item
([Stock Summary](/tally/doc/reports/stock-summary)).

### Am I making a profit?

Gateway → `P` opens the Profit & Loss A/c for the period
([Reading the three main reports](/tally/doc/learn/10-reading-reports)).

### Why does a report show nothing?

Look at the period at the top. Press `Alt+F2` and pick the period your vouchers are in
([How reports work](/tally/doc/reports/how-reports-work)).

## Printing and sharing

### How do I print an invoice?

Open the invoice and press `Ctrl+P`. The print preview opens; `P` prints, `S` saves a PDF
([Print a voucher or invoice](/tally/doc/data/print-voucher)).

### Why does the PDF say "Rs." and not ₹?

The saved PDF uses the standard PDF fonts, which have no rupee sign. The screen and the browser print (`P`) show ₹
([Print settings](/tally/doc/data/print-settings)).

### How do I put my UPI QR code on invoices?

Enter your UPI ID in Company Alteration (`Alt+K` → `A`). A QR with the bill amount then prints on every sales invoice and POS bill
([Print settings](/tally/doc/data/print-settings)).

### Can I send an invoice on WhatsApp?

Yes. `Ctrl+Alt+W` makes a PDF and opens your device's share sheet; `Ctrl+M` does the same for e-mail
([Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp)).

### How do I get a report into Excel?

Press `Ctrl+E` on the report and choose Excel ([Export a report](/tally/doc/data/export-report)).

## Working together and devices

### Can my accountant and I work on the same books?

Yes, in cloud mode. The site owner gives each person the **accounts** permission (Admin → Team & roles). Every
change reaches the other computers within a minute. If you both change the same entry, the app asks which one to
keep ([Cloud sync](/tally/doc/company/cloud-sync)).

### Can I use it on my phone?

Yes. Below 760 px wide the screen turns into one column; the menus and buttons become rows and wide reports
scroll sideways. Turn the phone sideways for more room ([The phone layout](/tally/doc/navigation/phone-layout)).

### Does it work without internet?

Yes, after you have opened it once while online. Your books are always in the browser; in cloud mode the changes
upload when the network is back ([How updates reach you](/tally/doc/whats-new/how-updates-reach-you)).

### Can I keep more than one company?

Yes. `Alt+F3` loads another company and `F3` switches between the open ones
([F3, Alt+F3 and Ctrl+F3](/tally/doc/navigation/change-company-keys)).

### Is it in Hindi?

Not yet. The app's screens are in English only; the language keys (`Ctrl+K`, `Ctrl+W`) say so
([Calculator and other tools](/tally/doc/navigation/tools)).

## TallyPrime

### How is this different from TallyPrime?

The screens, keys and reports follow TallyPrime. It runs in a browser, keeps a cloud copy when signed in, and has
no live bank or GST portal link. The full list is in
[Differences from TallyPrime](/tally/doc/reference/differences).

### Can I bring my TallyPrime company here, and take it back?

Yes, through Tally XML. In TallyPrime export masters and vouchers as XML, then here press `Alt+O` → `O`. To go back,
`Alt+E` → `X` writes a file TallyPrime imports
([Moving between TallyPrime and this app](/tally/doc/data/move-from-tallyprime)).

### Can I import from Excel?

Yes, masters and vouchers, with a ready template or your own columns
([Import from Excel](/tally/doc/data/excel-import)).

## Learning and updates

### Where is the course?

In this manual: [Learn Tally from scratch](/tally/doc/learn), a chapter-by-chapter course with checkpoints. Inside
the app, `F1` → `L` opens the shorter guided lessons.

### Where do I see what changed in the app?

[What's new](/tally/doc/whats-new) lists every change, newest first, with what it means for your work. A reload
of the page brings the new version; your books are never touched by an update.

### Where do I report a problem?

See [About this app](/tally/doc/reference/about): it lists what to include so the problem can be found quickly.

## Next steps

- [Troubleshooting](/tally/doc/reference/troubleshooting) — Fixes for things that look wrong.
- [Learn Tally from scratch](/tally/doc/learn) — The course, chapter by chapter.
- [Every screen, and how to open it](/tally/doc/reference/screens) — The map of the app.
- [What's new](/tally/doc/whats-new) — Every change, newest first.
