---
title: 17. Keep your data safe
description: Take a backup and restore it, understand local and cloud mode and the sync state, protect the books with users and passwords, and keep working offline.
order: 170
keywords: [backup, restore, data safety, cloud sync, sync, save, ctrl+s, users, password, tallyvault, offline, install, data loss, surakshit, alt+y]
keys: [Ctrl+S, Alt+Y]
---

> **In this chapter:**
>
> - Where your books are kept in local and cloud mode.
> - Take a backup file and know how to restore it.
> - Read the sync state and save to the cloud with `Ctrl+S`.
> - Protect the books with a user name and password, and work offline.

## Why this matters

Months of entries can vanish in a second: a cleared browser, a stolen laptop, a wrong "delete company". The fix takes
two minutes a week. In this app the books are saved the moment you accept each entry, but **saved** is not the same as
**safe**: safe means a copy somewhere else.

## Where the books are

| Mode      | When                                   | Where the books are                                                                |
| --------- | -------------------------------------- | ---------------------------------------------------------------------------------- |
| **Local** | You are not signed in to the site      | In this browser on this computer only                                              |
| **Cloud** | Signed in with the Accounts permission | In this browser **and** in the site's database; other computers see the same books |

In local mode, clearing the browser's site data deletes the books. Backups are your only protection.

## Step 1: take a backup

1. Press `Alt+Y` (Data), then `B` (Backup). Or `Alt+G`, type `Backup`, `Enter`.
2. The **Backup** screen shows: **Back up** (**Current company** or **All companies**), **Format** (JSON file),
   **Records** (440 for the sample), the **File name** with today's date, and **Saved to**: your browser's Downloads
   folder.
3. Press `Ctrl+A`. The message says the backup was saved as "Sample-Garments-Pvt-Ltd-Backup-2026-12-19.json" (440
   records), and the file appears in your Downloads folder.
4. Copy it somewhere else: a pen drive, your e-mail, Google Drive. A backup on the same computer does not survive a
   lost laptop.

![The Backup screen with the current company, JSON format, record count and file name](/tally-doc/shots/learn-backup.webp)

> **Good to know:** The app also takes an **automatic backup** inside the browser on the first save (`Ctrl+S`) of each
> day and keeps the last 7 days (`Alt+G` → **Automatic Backups**). It is handy for undoing a bad day, but it lives in
> the same browser, so it is not a replacement for a downloaded file.

## Step 2: restore (only when you need it)

1. `Alt+Y`, then `R` (Restore). Choose the backup file.
2. Choose **New company** to bring it in next to the existing one (safe for checking), or **Replace the existing
   company** to go back to the backup.

Try a restore once on a second browser, so you know it works before the day you need it.

## Step 3: cloud mode and the sync state

1. `Alt+G`, **Data Synchronisation**. In local mode it says **Local — the books are kept in this browser only** and
   tells you to sign in as an admin with the Accounts permission to sync.
2. In cloud mode, the bottom bar shows the sync state: **Synced just now**, **Saving soon · 3**, or **Offline · 3 to
   save** when the network is down. Changes go up by themselves; `Ctrl+S` sends them at once.
3. Two people changing the same entry at the same moment produce a **conflict**. `Ctrl+S` tells you about it and
   **Data Synchronisation** counts it under **Conflicts**, so you can choose which copy to keep.

## Step 4: users and passwords

1. `Alt+G`, **Users and Passwords**. Set **Control User Access to Company Data** to `Y`.
2. Type the administrator's **Username** and **Password** twice. `Ctrl+A`.
3. From now on, opening the company asks for a user name and password. Add users for your accountant or data-entry
   staff with a **User Role** that allows only what they need (for example vouchers but not deleting).
4. For extra protection **TallyVault** encrypts the company with a password. If you lose that password, nobody can
   open the books, not even the site's owner.

## Step 5: work offline

After one visit with the network on, the app keeps working without it: entries are saved in the browser and, in cloud
mode, go up when the network returns. On a phone or computer you can also install the page as an app from the
browser's menu ("Install app" or "Add to Home screen").

## A simple weekly routine

1. Friday evening: `Alt+Y` → `B`, download a backup of all companies.
2. Move the file off the computer (e-mail it to yourself or copy it to a drive).
3. Keep the last four weekly files and the one from 31 March of each year.

## In the app: lesson 11

Lesson **11. Saving, sync and backup** of Learn Tally (`F1` → `L`) ticks itself when you open Backup and Data
Synchronisation.

## Checkpoint

**1. You work in local mode. Your browser's data is cleared. What is left?**

**Answer:** Only the backup files you downloaded and kept elsewhere. The books and the automatic backups in the browser
are gone.

**2. What does "Offline · 3 to save" mean?**

**Answer:** You are in cloud mode with no network; three changes are saved in the browser and will go to the cloud when
the network returns.

**3. Your data-entry operator should not delete vouchers. Where do you stop that?**

**Answer:** Switch on **Control User Access** in Users and Passwords, and give the operator a **User Role** without
delete rights.

## Next steps

- [Chapter 18: Month-end, year-end and moving from TallyPrime](/tally/doc/learn/18-month-end-and-migration) — The routine and Tally XML.
- [Where your data lives, and is it safe](/tally/doc/getting-started/where-your-data-lives) — Local and cloud mode in detail.
- [Backups and exports](/tally/doc/data/backups-vs-exports) — Which file keeps your books safe and which goes to others.
- [Company & data safety](/tally/doc/company) — Users, roles, TallyVault, cloud sync and offline use.
