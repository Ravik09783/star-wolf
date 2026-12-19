---
title: Menus and the highlighted letter
description: Every menu line has one highlighted letter; press it to open the line. Arrows, Enter, Esc, Home and End, and the hint line.
order: 20
keywords: [menu, letter, hotkey, highlighted, yellow, arrow, enter, esc, home, end, hint]
screens: [gateway, report.more]
keys: [Up, Down, Enter, Esc, Home, End, PageUp, PageDown]
---

Menus are lists of lines in a box: the Gateway, **Display More Reports**, the **List of Masters**, the top-menu
drop-downs, **Banking**. They all work the same way.

> **Why:** In TallyPrime you open a report with one or two letters without looking at the keyboard. The same works
> here, and the hint line tells you what a line does before you open it.

## Steps

1. Look at the line you want. One letter in it is **highlighted** (shown as a capital in the examples below:
   Day Boo**K**, Ba**N**king, C**H**art of Accounts). Press that letter. The line opens at once.
2. Or move the yellow highlight with `Up` / `Down` and press `Enter` on the line you want. `Home` / `PageUp` jump
   to the first line, `End` / `PageDown` to the last.
3. A click on a line opens it too.
4. `Esc` closes the menu and goes back one screen.

![Gateway menu with Day Book highlighted and its hint at the foot of the left panel](/tally-doc/shots/navigation-gateway-menu-hint.webp)

## What you see

- On the Gateway, the **hint line** under the companies explains the highlighted line in one sentence ("Day Book —
  Every entry of a day or a period; open one to change or delete it.").
- Menus with sections have small capital **headers** (MASTERS, TRANSACTIONS, UTILITIES, REPORTS). Headers cannot be
  selected; the highlight skips them.
- A line ending in `›` (for example **Account Books ›** in Display More Reports) opens another menu.
- Greyed lines are not available now, usually because no company is open.

## Letters on the Gateway

| Letter | Line (company open)  | Letter | Line (no company)   |
| ------ | -------------------- | ------ | ------------------- |
| `C`    | Create               | `C`    | Create Company      |
| `A`    | Alter                | `S`    | Select Company      |
| `H`    | Chart of Accounts    | `R`    | Restore Backup      |
| `V`    | Vouchers             | `L`    | Load Sample Company |
| `K`    | Day Book             | `2`    | Load 2-Year Sample  |
| `N`    | Banking              | `Q`    | Quit                |
| `B`    | Balance Sheet        |        |                     |
| `P`    | Profit & Loss A/c    |        |                     |
| `S`    | Stock Summary        |        |                     |
| `R`    | Ratio Analysis       |        |                     |
| `D`    | Display More Reports |        |                     |
| `O`    | Dashboard            |        |                     |
| `Q`    | Quit                 |        |                     |

> **Good to know:** In the **List of Masters** (Gateway → `C` or `A`) the letters work only before you start
> typing. Once you type, the typed text filters the list instead.

## If something goes wrong

- **The letter opened the wrong thing.** You are in a different menu than you thought; read the title strip.
  `Esc` and try again.
- **Nothing happens.** A dialog, list popup or the calculator is open on top. `Esc` closes it first.
- **A line is greyed.** Open a company (`F3`) or turn the feature on (`F11`).

## Next steps

- [Lists and the list popup](/tally/doc/navigation/lists-and-popups) — The list on the right of a form.
- [Go To and Switch To](/tally/doc/navigation/go-to) — When you do not know which menu a screen is in.
- [The Gateway of Tally](/tally/doc/getting-started/gateway) — What every Gateway line opens.
