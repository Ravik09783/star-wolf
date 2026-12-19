---
title: Yes / No boxes
description: Accept?, Quit?, Delete? and other question boxes: which button starts highlighted and the keys that answer them.
order: 90
keywords: [yes, no, accept, quit, delete, confirm, question box, dialog, haan, nahi]
keys: [Y, N, Enter, Space, Left, Right, Esc, Ctrl+A]
---

Many actions end with a small box asking a question: **Accept ?**, **Quit ?**, **Delete ?**, **Rewrite data ?**.
The box shows **Yes** or **No**, one of them highlighted.

> **Why:** One stray `Enter` should never delete a company. The box starts on **No** for anything destructive.

## Keys in a question box

| Key                | Does                                                                      |
| ------------------ | ------------------------------------------------------------------------- |
| `Y`                | Yes, at once.                                                             |
| `N` or `Esc`       | No, at once.                                                              |
| `Enter` or `Space` | Answers whichever button is **highlighted**.                              |
| `Left` / `Right`   | Move the highlight between Yes and No (`Up` / `Down` and `Tab` work too). |
| `Ctrl+A`           | Also means Yes.                                                           |

## Where the highlight starts

| Box                                                  | Starts on | Why                                                       |
| ---------------------------------------------------- | --------- | --------------------------------------------------------- |
| **Accept ?** (after the last field of a form)        | Yes       | Saving is what you came for.                              |
| **Quit ?** (leaving a form with changes, or the app) | Yes       | You pressed `Esc` on purpose; nothing is lost but typing. |
| **Delete ?** / "Delete company … and ALL its data ?" | No        | Destructive.                                              |
| "Cancel this voucher?" and warnings                  | No        | Destructive or risky.                                     |
| **Rewrite data ?**                                   | No        | Rebuilds indexes; harmless but deliberate.                |
| "Remove TallyVault? …", "Repair now? …"              | No        | Deliberate.                                               |

![The Quit? box on the Gateway](/tally-doc/shots/navigation-quit-box.webp)

> **Good to know:** A form that you leave with `Esc` asks **Quit ?** only if you changed something. A form you did
> not touch closes at once.

## Other small boxes

- **Access Denied!** (Security Control): one button, `Enter` or `Esc` closes it. The message says what the role may
  not do, for example "Access Denied! … Company Features (F11)".
- **Changed on another computer** (cloud sync conflicts): `M` keeps mine, `T` keeps theirs, `Alt+M` / `Alt+T` for
  all. See [Sync conflicts](/tally/doc/company/sync-conflicts).
- **Login** and **Change User**: Name of User, Password, `Enter`. See
  [Users and passwords](/tally/doc/company/users-and-passwords).
- **TallyVault**: the password of an encrypted company. See [TallyVault](/tally/doc/company/tallyvault).

## If something goes wrong

- **You answered Yes to Delete by mistake.** A voucher: the Edit Log keeps its versions if it is on; otherwise
  re-enter it. A company: restore it from a backup or an automatic backup (`Alt+Y` → `R` → `F6`).
- **The box will not close.** Press `Esc`; if a list popup sits behind it, `Esc` once more.

## Next steps

- [Saving, going back and undoing](/tally/doc/navigation/saving-and-going-back) — What Accept and Quit do to your work.
- [Backup and restore](/tally/doc/company/backup-restore) — The safety net after a wrong Yes.
- [Edit Log](/tally/doc/company/edit-log) — Earlier versions of a changed or deleted voucher.
