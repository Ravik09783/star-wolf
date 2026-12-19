---
title: The guided lessons (Learn Tally)
description: Eleven short lessons inside the app, each with a small task that ticks itself when you do it; what every lesson teaches.
order: 30
keywords: [learn, lessons, tour, tutorial, beginner, welcome, seekhna, practice, learn tally]
goto: [Learn Tally]
screens: [help.learn]
keys: [F1, Enter, Up, Down, Alt+L, Alt+R, Alt+X, Esc]
---

**Learn Tally** is a set of eleven lessons built into the app. Each one explains one idea in plain words, gives an
example from a garment business, lists the exact keys, and sets a small task. When you do the task, its tick
appears by itself. Progress is kept in this browser.

> **Why:** Reading about a sales invoice is one thing; making one on the sample company while the steps sit at the
> bottom of your screen is how it sticks.

## Open the lessons

1. Press `F1` (Help), then `L` (Learn Tally). Or press `Alt+G`, type `learn` and press `Enter`.
2. The list opens on the lesson to do next. A `○` means not done, `✓` means done; the top right says
   "0 of 11 done".
3. Move with `Up` / `Down`. The highlighted lesson shows what it teaches and **Your task**.
4. Press `Enter` (or click the lesson again) to start it. The list closes and the **lesson panel** opens at the
   bottom of the window. You go on working from where you were.

![Learn Tally list with lesson 1 highlighted and its task shown](/tally-doc/shots/getting-started-learn.webp)

## The lesson panel

![The lesson panel at the bottom of the Gateway with What it means, How to do it and Your task](/tally-doc/shots/getting-started-lesson-dock.webp)

The panel has three parts: **What it means**, **How to do it** (the steps with keys) and **Your task** with its
ticks. Buttons in its header: **‹ Back** and **Next ›** move between lessons, **☰ All lessons** reopens the list,
**▾** folds the panel to one line, **✕** closes the tour. Some lessons also offer **Open it for me**, which opens the
screen the task needs. When every tick is in, the message line says "Well done! Lesson 1 (Moving around) is
complete." and the panel offers **Next**.

Keys on the Learn Tally screen:

| Key           | Does                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------- |
| `Enter`       | Start the highlighted lesson.                                                                |
| `Up` / `Down` | Move the highlight. `Home` / `End` (also `PageUp` / `PageDown`) jump to the first / last.    |
| `Alt+L`       | Open the Glossary (the words in plain English).                                              |
| `Alt+R`       | Start again: asks "Clear the ticks and start again from lesson 1?", then clears every `✓`.   |
| `Alt+X`       | Close the lesson panel (shown only while a lesson is open; the panel's `✕` needs the mouse). |
| `Esc`         | Back to the screen you came from.                                                            |

After closing, `F1` → `L` → `Enter` brings the tour back where you left off.

## What each lesson teaches

| #   | Lesson                      | In plain words                                                                                                                                                                         | Your task (ticks itself)                                     |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1   | Moving around               | The Gateway is the front door; each menu line is a counter inside. Highlighted letters, `Enter`, `Esc`, the mouse, and `Alt+G` to find any screen.                                     | Open any screen from the Gateway; come back with `Esc`.      |
| 2   | Your company                | A company is one set of books. Give its name, state and financial year (1 April to 31 March). Not ready? Load the sample. `F3`, `Alt+F3`, `Ctrl+F3`.                                   | Open a company (the sample or your own).                     |
| 3   | Groups and ledgers          | A ledger is one account; its group tells reports what it is (Sundry Debtors = customers who owe you). Make "Sharma Fashions" under Sundry Debtors.                                     | Create a customer ledger under Sundry Debtors.               |
| 4   | Stock items and units       | A stock item is a thing you buy, make or sell; a unit is how you count it (Pcs, Mtr, Kg). Make the unit first. No Stock Item in the list? `F11` → Maintain Inventory.                  | Create a stock item.                                         |
| 5   | Sales invoice               | A Sales voucher (`F8`) is your invoice. Saving it makes the customer owe more, raises sales, lowers stock and works out GST. `Ctrl+H` switches item / accounting invoice.              | Save a sales invoice.                                        |
| 6   | Receiving money             | A Receipt (`F6`) records money in. The bill-wise box: Agst Ref (an invoice you made), New Ref, Advance, On Account.                                                                    | Save a receipt.                                              |
| 7   | Buying and paying           | A Purchase (`F9`) is a supplier's bill (supplier under Sundry Creditors). A Payment (`F5`) is money out: a supplier, rent, wages.                                                      | Save a purchase and a payment.                               |
| 8   | Day Book: check and correct | The Day Book (`K`) lists every voucher of a day or period. `Enter` opens one to fix it; `Alt+D` deletes; `Alt+X` cancels (number stays, amounts go).                                   | Open the Day Book; change and save a voucher, or delete one. |
| 9   | Reports                     | Reports are made from vouchers, never typed. Balance Sheet (`B`), Profit & Loss (`P`), Stock Summary (`S`). `Enter` drills down, `Alt+F2` period, `Alt+F1` detail, `Ctrl+P`, `Ctrl+E`. | Open the Balance Sheet, Profit & Loss and Stock Summary.     |
| 10  | GST basics                  | CGST + SGST inside your state, IGST to another state. Garments 5% up to ₹2,500 a piece, 18% above; fabric 5%. GSTR-1 (sales) and GSTR-3B (tax to pay).                                 | Open GSTR-1 and GSTR-3B.                                     |
| 11  | Saving, sync and backup     | Every entry is saved on this computer as you accept it. Cloud mode also sends it to the cloud; `Ctrl+S` sends now. Take backups (`Alt+Y` → Backup).                                    | Open Backup; open Synchronisation Status.                    |

> **Tip:** Do the lessons on the [sample company](/tally/doc/getting-started/sample-company). You cannot break
> anything, and you can delete it afterwards.

## If something goes wrong

- **A tick does not appear.** The task watches the open company and the screens you visit. For lesson 3 the new
  ledger must be under Sundry Debtors (or a group inside it); for lesson 5 the voucher must be a Sales voucher.
- **The panel is in the way.** Press `▾` to fold it, or `F1` → `L` → `Alt+X` to close it.
- **Progress is gone.** It lives in this browser (`localStorage`). Another browser or computer starts at lesson 1.

## Next steps

- [Learn Tally from scratch](/tally/doc/learn) — The full course in this manual, chapter by chapter with checkpoints.
- [Load the sample company](/tally/doc/getting-started/sample-company) — The safest place to do the lessons.
- [Accounting basics for non-accountants](/tally/doc/getting-started/accounting-basics) — The words the lessons use.
- [Help inside the app](/tally/doc/getting-started/help-inside-the-app) — Ctrl+F1, the Feature Guide and the Glossary.
