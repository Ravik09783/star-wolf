---
title: The screen, part by part
description: The brand badge, top menu, title strip, button bar, message line, Save slot, sync state and date, and what each one tells you.
order: 10
keywords: [screen, layout, title, button bar, status bar, bottom bar, message, save, sync, anatomy, parts]
screens: [gateway, report.daybook]
keys: [F2, F3, Ctrl+S, F12]
---

Every screen in the app sits inside the same frame. Once you can read the frame, you always know which company
and date you are working on, which keys the screen offers, and whether your work is saved.

![Day Book of the sample company showing the frame: top menu, title strip, button bar on the right, bottom bar](/tally-doc/shots/navigation-screen-anatomy.webp)

## From top to bottom

| Part                    | Where          | What it shows                                                                                                                                                                                    |
| ----------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Brand and mode badge    | Top left       | The site's brand and **LOCAL** or **CLOUD**: whether the books live only in this browser or are synchronised. See [Where your data lives](/tally/doc/getting-started/where-your-data-lives).     |
| Top menu (**MANAGE**)   | Top            | `K` Company, `Y` Data, `Z` Exchange, `G` Go To, `O` Import, `E` Export, `M` Share, `P` Print, `F1` Help. Press `Alt` + the letter, or click. See [The top menu](/tally/doc/navigation/top-menu). |
| Title strip             | Under the menu | The screen's name on the left ("Day Book", "Company Features") and the current company on the right. A `✕` closes the screen like `Esc`.                                                         |
| Main area               | Centre         | The form, report, menu or list. Reports show the company name and the period or "as at" date at their top.                                                                                       |
| Button bar              | Right edge     | The keys this screen offers, with their labels: `F2: Date`, `F3: Company`, `Alt+F1: Detailed`, `Ctrl+A: Accept`… Greyed buttons are not available here. Click a button or press its key.         |
| Bottom bar: screen keys | Bottom left    | Keys that belong to the bottom in TallyPrime style, such as `Q: Quit` and `Enter: Display` on the Edit Log reports.                                                                              |
| Bottom bar: message     | Bottom         | What just happened ("Receipt No. 33 altered.", "Backup saved as …") or what is wrong ("Company Name cannot be empty").                                                                           |
| Bottom bar: **S: Save** | Bottom right   | Saves all changes (`Ctrl+S`). The number on it is how many records are changed but not yet saved (local mode) or not yet in the cloud (cloud mode).                                              |
| Bottom bar: sync state  | Bottom right   | `Local mode`, `Synced just now`, `Saving soon · 3`, `Saving… 12`, `Downloading… 400 / 1,200`, `Offline · 3 to save`, `Sync error · retrying`. Hover it for a one-line explanation.               |
| Bottom bar: date        | Bottom right   | The current date (`18-Dec-26`). `F2` changes it.                                                                                                                                                 |

## Reading the button bar

- Buttons that start with a key name (`F2:`, `Alt+F1:`, `Ctrl+A:`) are pressed with that key.
- Buttons written as one letter (`A: Accept`, `D: Delete`, `R: Group Company`) are `Alt` + that letter. `A: Accept`
  is `Ctrl+A`.
- Function keys `F4` to `F10` are shown greyed on screens that do not use them, so the bar keeps the same shape as
  in TallyPrime.
- Some buttons change their label with their state: `Alt+F1` reads **Detailed** or **Condensed**; `Alt+C` on an
  Edit Log version reads **Compare with Current** or **Hide Changes**.

## Reading the bottom bar

| You see                  | It means                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S: Save` with no number | Everything is saved.                                                                                                                                                |
| `S: Save 497`            | 497 records changed since the last save. In local mode they are already written to this browser; Save only marks them. In cloud mode they are not in the cloud yet. |
| `Local mode`             | The books are kept in this browser only.                                                                                                                            |
| `Synced just now`        | Cloud mode; the cloud has everything.                                                                                                                               |
| `Saving soon · 3`        | Cloud mode; three changes will be uploaded in a moment (auto-save waits 1.5 s after your last edit).                                                                |
| `Offline · 3 to save`    | No network. You can keep working; the changes go up when it returns.                                                                                                |
| `Sync error · retrying`  | The last upload or download failed; the app tries again by itself.                                                                                                  |
| `Not synced yet`         | Cloud mode on a browser that has never completed a save.                                                                                                            |

> **Good to know:** The message line is the app's voice. When a key seems to do nothing, read the message first:
> it usually says why ("Select a conflict (marked "Conflict") first.", "Needs an open company").

## Next steps

- [Menus and the highlighted letter](/tally/doc/navigation/menus-and-letters) — Moving inside the main area.
- [Saving, going back and undoing](/tally/doc/navigation/saving-and-going-back) — What Save, Esc and Ctrl+A really do.
- [Cloud sync](/tally/doc/company/cloud-sync) — Every sync state in detail.
- [The phone layout](/tally/doc/navigation/phone-layout) — Where these parts move on a small screen.
