---
title: The phone layout
description: What changes when the window is narrower than 760 px: one column, the top menu and button bar become rows, forms stack, wide reports scroll sideways.
order: 110
keywords: [phone, mobile, small screen, tablet, responsive, 390, narrow, touch]
keys: [Alt+G, Esc]
---

The app works on a phone (390 px wide) and on a tablet held upright. Below about 760 px the screen is rebuilt as
one column. Everything is still there; some of it moves.

> **Why:** A Day Book check or a quick receipt from the shop floor should not need a laptop.

![The Gateway on a phone: one column, the menu full width](/tally-doc/shots/navigation-phone-gateway.webp)

## What moves where

| Part                   | On a desktop                 | On a phone                                                                                                 |
| ---------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Brand and mode badge   | A block at the top left      | One short row at the top; the brand name shortens with "…" if needed.                                      |
| Top menu               | Items across the top         | A row of chips under the brand that scrolls sideways; swipe to reach `P: Print` and `F1: Help`.            |
| Title strip            | Under the menu               | The same, smaller.                                                                                         |
| Button bar             | A column down the right edge | A row **below the main area** that scrolls sideways. Greyed placeholder keys are hidden to save room.      |
| Bottom bar             | One line                     | Wraps onto two lines: message, then **S: Save**, sync state and date.                                      |
| Drop-down menus        | Under their top-menu item    | Full width, with 4 px margins, under the header.                                                           |
| Go To box              | Centred, fixed width         | Nearly full width (about 374 px) and height.                                                               |
| Forms (`F11`, company) | Two columns                  | One column; labels take 42% of the width.                                                                  |
| Voucher header         | One line                     | Wraps, so a long voucher type name such as "Reversing Journal" gets its full width.                        |
| Wide reports           | Fit the window               | Keep a readable first column (at least 110–120 px per column) and **scroll sideways**, like a spreadsheet. |
| Invoice print preview  | Toolbar in one line          | Toolbar wraps; the paper (wider than the screen) scrolls inside the preview.                               |
| Long labels            | Full text                    | End in "…"; the full text shows on a wider screen.                                                         |

## Working on a phone

1. Tap a menu line to open it, tap a button in the row below the screen to press its key. Keyboards with `Alt`
   are rare on phones, so use **G: Go To** in the top row instead of `Alt+G`.
2. Reports: drag sideways to see more columns; the first column stays readable.
3. Lists: tap an entry to pick it; tap the field to type and filter.
4. Printing: `P: Print` → Current opens the preview; use the browser's share sheet to save the PDF.

![The Day Book on a phone, scrolling sideways](/tally-doc/shots/navigation-phone-day-book.webp)

> **Good to know:** On a phone the page can be installed as an app from the browser menu and keeps working
> offline after one online visit. See [Working offline and installing as an app](/tally/doc/company/offline-and-install).

## If something goes wrong

- **A button is off the right edge.** The button row scrolls; swipe it left.
- **A report looks cut off.** It scrolls sideways; drag it. Turn the phone sideways for more width.
- **The keyboard covers the field.** Scroll the form; the app keeps the field in view when you move with the
  on-screen `Enter`.

## Next steps

- [The screen, part by part](/tally/doc/navigation/screen-anatomy) — The desktop frame these parts come from.
- [Working offline and installing as an app](/tally/doc/company/offline-and-install) — Use the app without a network.
- [Go To and Switch To](/tally/doc/navigation/go-to) — The best way to move around without `Alt`.
