---
title: 3. The keyboard way of working
description: The ten keys that run the whole app — Enter, Esc, Ctrl+A, Alt+G, F2, Alt+F2, F11, F12, Ctrl+F1 — plus lists, menus and creating a master from a list with Alt+C.
order: 30
keywords: [keyboard, keys, shortcuts, enter, esc, ctrl+a, alt+g, go to, f2, list, alt+c, menu, highlighted letter, mouse]
keys: [Enter, Esc, Ctrl+A, Alt+G, F2, Alt+F2, Alt+C, Ctrl+F1]
---

> **In this chapter:**
>
> - Move through any form with `Enter` and step back with `Esc`.
> - Save with `Ctrl+A` and find any screen with `Alt+G`.
> - Pick from a list by typing a few letters.
> - Create a missing ledger from inside a list with `Alt+C`.

## Why this matters

Accountants using Tally rarely touch the mouse. Once your fingers know these few keys, a sales bill takes under a
minute. The mouse works everywhere too, so use it whenever you are unsure.

## The ten keys

| Key         | What it does                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `Enter`     | Accept this field and move to the next. In a menu or report: open the highlighted line.                                  |
| `Esc`       | First press: undo what you just typed in the field. Next press: close the screen (asks **Quit ?** if there are changes). |
| `Ctrl+A`    | Save (accept) the whole form: a voucher, a ledger, a settings screen or a dialog box.                                    |
| `Alt+G`     | **Go To**: type part of any screen's name and press `Enter` to jump there.                                               |
| `F2`        | Change the date (in a voucher: that voucher's date; in a report: the "as on" date).                                      |
| `Alt+F2`    | Change the period of the reports, From and To.                                                                           |
| `F11`       | Company Features: switch on GST, TDS, payroll, godowns and more.                                                         |
| `F12`       | Configure the screen you are on (which fields and columns show).                                                         |
| `Ctrl+F1`   | Keyboard Shortcuts for the screen you are on ("What is this screen?").                                                   |
| `Up`/`Down` | Move the highlight in menus, lists and reports.                                                                          |

## Step 1: menus and highlighted letters

1. On the Gateway press `V`. The voucher screen opens (Sales the first time).
2. Press `Esc`. You are back on the Gateway.
3. Press `Down` a few times and watch the yellow highlight move. Press `Enter` to open the highlighted line, then
   `Esc` to return.

## Step 2: Go To finds any screen

1. Press `Alt+G`. The **Go To** box opens with a search line.
2. Type `ledger`. The list shrinks to the screens with "ledger" in their name: Create Ledger, Ledger Vouchers,
   Ledger Outstandings and more.
3. Press `Down` to pick one and `Enter` to open it. `Esc` goes back.

![Go To box with "ledger" typed and the matching screens listed](/tally-doc/shots/learn-goto-ledger.webp)

> **Good to know:** You do not need to remember menu paths. When this course says "open Trial Balance", the fastest way
> is always `Alt+G`, type `trial`, `Enter`.

## Step 3: pick from a list

Most fields that need a name (a party, an item, a group) open a **list** on the right side of the screen.

1. Press `V`, then `F8` (Sales). The cursor is in **Party A/c name** and the **List of Ledger Accounts** opens.
2. Type `pune`. The list keeps only **Pune Retail Mart**, with its balance beside it.
3. Press `Enter` to choose it. The cursor moves to the next field.
4. Press `Esc` until the app asks **Quit ?** (the voucher now has a change), then `Y` to leave without saving.

## Step 4: create a missing ledger without leaving (`Alt+C`)

A new customer walks in, and their ledger does not exist yet. You do not have to stop the bill.

1. Press `V`, then `F8` (Sales).
2. In **Party A/c name** type `Sharma Fashions`. The list says nothing matches.
3. Press `Alt+C`. A small **Ledger Creation (Secondary)** window opens with the name already typed and **Under**
   already set to **Sundry Debtors**.
4. You could fill the rest and press `Ctrl+A` to save it and go straight back to the bill. For now press `Esc` until
   you are back on the Gateway, answering `Y` to any **Quit ?**; you will create this customer properly in chapter 4.

## Step 5: saving, leaving and the date

- `Ctrl+A` saves a form at once. Pressing `Enter` on the last field asks **Accept ?** instead; press `Y`.
- `Esc` on a form with changes asks **Quit ?**. `Y` leaves and throws the changes away; `N` stays.
- Press `F2` on the Gateway, type `1-12-26`, press `Enter`. New entries now get 1-Dec-2026 until you change it back.

## In the app

Press `Ctrl+F1` on any screen: the Keyboard Shortcuts list opens at "What is this screen?" with the keys of the
screen you came from. Lesson **1. Moving around** of Learn Tally (`F1` → `L`) practises Steps 1 and 2.

## Checkpoint

**1. You typed the wrong name in a field. What does the first `Esc` do?**

**Answer:** It puts back what the field held before you typed. Only the next `Esc` closes the screen.

**2. You are in the middle of a sales bill and the customer has no ledger. What do you press?**

**Answer:** `Alt+C` in the party list. It opens Ledger Creation in a small window; `Ctrl+A` saves it and returns you
to the bill.

**3. What is the quickest way to open GSTR-3B from anywhere?**

**Answer:** `Alt+G`, type `3b`, press `Enter`.

## Next steps

- [Chapter 4: Groups and ledgers](/tally/doc/learn/04-groups-and-ledgers) — Set up customers, suppliers, bank and expenses.
- [Keys that work everywhere](/tally/doc/navigation/keys-everywhere) — The full list, screen by screen.
- [Lists and the list popup](/tally/doc/navigation/lists-and-popups) — Filtering, End of List and Alt+C in detail.
