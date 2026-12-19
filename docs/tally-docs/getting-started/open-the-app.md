---
title: Open the app for the first time
description: Open /admin/tally, meet the Welcome box, read the first screen, and know what the bottom bar is telling you.
order: 20
keywords: [open, first time, welcome, start, page, login, sign in, local mode, kholna]
screens: [gateway]
keys: [T, L, C, N, Esc, F1]
---

> **Why:** The first screen looks busy. Once you know its four parts, every other screen follows the same pattern.

## Steps

1. In your browser open `/admin/tally` on the Star Wolf site (for example `https://star-wolf.vercel.app/admin/tally`).
   You do not have to sign in; the page opens in **local mode**. Signed-in staff with the **accounts** permission
   get **cloud mode** ([What this app is](/tally/doc/getting-started/what-is-this-app)).
2. The first time, with no company yet, a **Welcome** box opens. It explains the four ideas (company, ledgers,
   vouchers, reports) and asks **What would you like to do?**

   | Key | Choice                          | What happens                                                                                                            |
   | --- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
   | `T` | Take the guided tour            | Lesson 1 opens at the bottom of the window. See [Guided lessons](/tally/doc/getting-started/guided-lessons).            |
   | `L` | Load sample company to practise | A ready garment business with a year of entries opens. See [Sample company](/tally/doc/getting-started/sample-company). |
   | `C` | Create my company               | The Company Creation form opens. See [Create your first company](/tally/doc/getting-started/create-first-company).      |
   | `N` | Not now (or `Esc`)              | The box closes. The message line says "Press F1 → Learn Tally any time for short lessons."                              |

   The box is shown once per browser. It never comes back on its own; `F1` → `L` opens the same lessons.

3. Behind the box is the **Gateway of Tally**, the home screen. With no company it offers **Create Company**,
   **Select Company**, **Restore Backup**, **Load Sample Company**, **Load 2-Year Sample** and **Quit**.

## What you see

![Gateway of Tally with the sample company open: period and date on the left, the menu on the right](/tally-doc/shots/getting-started-gateway.webp)

| Part of the screen                                                                                     | What it tells you                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Top left: brand and **LOCAL / CLOUD**                                                                  | The site's brand and the mode you are in.                                                                                                          |
| Top: **K Company · Y Data · Z Exchange · G Go To · O Import · E Export · M Share · P Print · F1 Help** | The top menu. `Alt` + the letter opens it (`F1` alone for Help).                                                                                   |
| Title strip                                                                                            | The name of the screen ("Gateway of Tally") and, on other screens, the company name on the right.                                                  |
| Left panel                                                                                             | **Current Period**, **Current Date**, the loaded companies with their **Date of Last Entry**, and a one-line hint about the highlighted menu item. |
| Right: the menu box                                                                                    | The Gateway menu. One letter in each line is highlighted: press it, or move with `Up`/`Down` and `Enter`.                                          |
| Right edge: button bar                                                                                 | The keys this screen offers (`F2: Date`, `F3: Company`).                                                                                           |
| Bottom bar                                                                                             | The message line, **S: Save** with a count of unsaved changes, the sync state (`Local mode` or `Synced …`) and today's date.                       |

Every part is explained in [The screen, part by part](/tally/doc/navigation/screen-anatomy).

## Signing in for cloud mode

If the owner has given you the **accounts** permission, sign in to the site first (the normal `/login` page), then
open `/admin/tally`. The badge turns to **CLOUD**, the Gateway marks each company with **(c) Connected for online
access**, and the bottom bar shows `Synced just now`. Your books appear on every computer where you sign in.

## If something goes wrong

- **The Welcome box does not appear.** It shows only when the browser has no company yet and has not shown it
  before. Use `F1` → `L` for the lessons instead.
- **You expected cloud mode but see `Local mode`.** You are not signed in, or your account lacks the **accounts**
  permission. Ask the owner (Admin → Team & roles → Accounts books (Tally)).
- **"No company has been created yet."** Normal on a fresh browser. Press `L` to practise or `C` to create one.

## Next steps

- [The Gateway of Tally](/tally/doc/getting-started/gateway) — Every menu line and its letter.
- [The guided lessons](/tally/doc/getting-started/guided-lessons) — Learn by doing, with tasks that tick themselves.
- [Where your data lives](/tally/doc/getting-started/where-your-data-lives) — What local and cloud mode mean for safety.
- [Help inside the app](/tally/doc/getting-started/help-inside-the-app) — F1, Ctrl+F1, the Feature Guide and the Glossary.
