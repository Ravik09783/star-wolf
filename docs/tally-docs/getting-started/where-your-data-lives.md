---
title: Where your data lives, and is it safe
description: Local mode keeps the books in this browser; cloud mode also keeps them in the site's database. What that means for safety, backups and privacy.
order: 100
keywords: [data, safe, safety, where, storage, browser, indexeddb, cloud, supabase, privacy, backup, encryption, data kahan]
screens: [data.backup, security.vault]
---

> **Why:** Books are the one thing a business cannot lose. Knowing where yours are stored tells you what to back up
> and what to protect.

## Local mode: this browser only

When you open `/admin/tally` without signing in (or signed in without the **accounts** permission), the books are
stored in **this browser on this computer**, in a browser database called IndexedDB. Nothing is sent to the
server. Other tabs of the same browser see the same books live.

What follows from that:

| Fact                                                  | What to do                                                                                                                   |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Another browser or computer does not see these books. | Take a backup and restore it there, or sign in for cloud mode.                                                               |
| Clearing the browser's site data deletes the books.   | Back up first: `Alt+Y` → `B`. Automatic daily snapshots also run (see below), but they live in the same browser.             |
| Anyone who can use this computer can open the books.  | Turn on Security Control (user names and passwords) or TallyVault (encryption).                                              |
| Local books of different users are kept apart.        | Each signed-in user, and the anonymous visitor, has a separate local store. One person's books are never listed for another. |

> **Good to know:** The app asks the browser to **persist** its storage, so the books are not thrown away when the
> disk is low. Anonymous local books are never deleted by the app itself.

## Cloud mode: this browser and the site's database

Admins and staff with the **accounts** permission get a second copy in the site's database (Supabase). Every
change is uploaded by itself within seconds, and every other signed-in computer downloads it within a minute.
The local copy stays, so the app is just as fast and keeps working offline.

- The database refuses anyone without the permission, whatever the page does (row-level security plus a check
  inside the save function).
- **Signing out deletes this browser's cached copy** of the cloud books, so nothing stays on a shared computer.
  If unsaved changes exist the app asks first.
- If your permission is removed, the cached copy is deleted the next time you open the page.

Details: [Cloud sync](/tally/doc/company/cloud-sync) and [Working offline](/tally/doc/company/offline-and-install).

## Backups

- **Backup** (`Alt+Y` → `B`) downloads one JSON (or .zip) file with every master and voucher of a company. Keep it
  on another drive, in e-mail or in cloud storage.
- **Automatic backups**: on the first save of each day a snapshot of each company is kept in the browser (7 days
  by default). `Alt+Y` → `R` → `F6` lists them.
- **Restore** (`Alt+Y` → `R`) loads a backup file, replacing the company or adding it as a new one.

See [Backup and restore](/tally/doc/company/backup-restore).

## Passwords and encryption

- **Security Control** (`Alt+K` → `U`): a user name and password to open the company, and a **role** that decides
  what each person may do (for example "Data Entry" cannot delete vouchers or see the Balance Sheet). Passwords are
  stored only as salted hashes.
- **TallyVault** (`Alt+K` → `V`): real encryption (AES-256-GCM) of the company's records in the browser and in the
  cloud copy. Without the password nobody can read them, including the site's administrators.
- **Edit Log** (`F11` → Enable Edit Log): a history of every change to vouchers and masters, who made it and when.

> **Warning:** A forgotten TallyVault password cannot be recovered by anyone. The books stay locked for ever.

See [Users and passwords](/tally/doc/company/users-and-passwords), [TallyVault](/tally/doc/company/tallyvault) and
[Edit Log](/tally/doc/company/edit-log).

## What the app never does

- It never sends your books anywhere in local mode.
- It never shows Tally's logo or pretends to be Tally; the page carries the site's own brand.
- It never deletes local books on its own. Only you (Alter Company → `Alt+D`), Restore with "Replace", or clearing
  the browser can remove them.

## A simple safety routine

1. Local mode: take a backup every week and after any big entry session. Keep two copies.
2. Cloud mode: watch the bottom bar. `Synced just now` means everything is in the cloud; `Saving soon · 3` means
   three changes are on their way; `Offline · 3 to save` means they will go when the network is back.
3. Turn on Security Control if more than one person uses the computer.
4. Think twice before TallyVault: it is strong, and so is the risk of a forgotten password.

## Next steps

- [Backup and restore](/tally/doc/company/backup-restore) — The backup file, automatic snapshots and Restore.
- [Cloud sync](/tally/doc/company/cloud-sync) — How changes travel between computers.
- [Users and passwords](/tally/doc/company/users-and-passwords) — Logins and roles for a shared computer.
- [Data limits and performance](/tally/doc/company/data-limits-and-performance) — How big the books can grow.
