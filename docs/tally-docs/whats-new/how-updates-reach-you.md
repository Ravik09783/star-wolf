---
title: How updates reach you
description: The app is a website, so a reload brings the new version. What the offline app does, and why your books are never lost on an update.
order: 10
keywords: [update, reload, refresh, new version, offline app, PWA, install, data safe, sync, cloud, devices]
goto: []
---

The accounts app is a **website**, not a program you install. That changes how updates work: there is nothing
to download, nothing to click "Install" on, and nothing to do before an update except keep working.

> **Why:** Knowing how an update arrives tells you two things you care about: why a screen suddenly looks
> different, and why your books are never at risk when it does.

## A reload is an update

Every time the page loads while you are online, you get the newest version of the app. That is the whole
mechanism.

1. Finish what you are typing and save it (`Ctrl+A` on a voucher or form).
2. Reload the page: press `F5`, or `Ctrl+R`, or pull down on a phone.
3. The app opens again on the Gateway. If something was changed since your last reload, you now have it.

The app shows no "Update available" message, so you will not be interrupted in the middle of a voucher. A new
version simply arrives the next time the page loads. If a screen looks different one morning, the entry with
that date in [December 2026](/tally/doc/whats-new/2026-12) tells you what changed.

> **Good to know:** In cloud mode, everything you typed is sent to the cloud a moment after you type it, and
> closing or hiding the tab sends anything still waiting. So a reload does not lose work either way.

## The offline app

After you have opened the app once while online, it also opens **without a network**: on a reload, in a new
tab, or after the browser is restarted. Chrome and Edge may offer to install it as an app (an install icon in
the address bar); installed or not, it works the same way. What it keeps on your computer:

| What                             | Kept where                         | Changed by an update?       |
| -------------------------------- | ---------------------------------- | --------------------------- |
| The page and its files (the app) | The browser's cache for this site  | Yes, replaced               |
| Your books (companies, vouchers) | The browser's database (IndexedDB) | No, never touched           |
| Brand images, icons, fonts       | The browser's cache for this site  | Refreshed in the background |

When a new version is published, this is what happens:

- **Online:** the page is always asked for from the network first, so a reload gets the newest page. Only if
  the network fails, or does not answer within 8 seconds, does the saved copy open instead.
- **The app's files** have unique names for every version, so an old file is never mixed with a new one. New
  files are fetched when needed; old ones age out of the cache by themselves.
- **The helper that keeps the offline copy** (the browser calls it a service worker) is checked for a new
  version when the page opens. A new one takes over at once, without waiting for other tabs to close, and
  throws away the caches of the old version.
- **Offline:** you keep working on the version you last had. The update arrives the next time you open the
  page with a network.

If you have never opened the app on this computer while online, there is nothing saved yet. You see a short
"You are offline" page asking you to connect once; after that, it opens offline too.

## What happens to your books

**Nothing.** Your books are not part of the app's files. They live in the browser's database, in a separate
place, and an update never reads, moves or deletes them. Entries you typed but had not yet sent to the cloud
stay on the device and are sent the first time the network is back.

The only things that remove the books from a computer are the ones you ask for:

- **Signing out of the site** deletes the cloud copy from that browser, because the next person at the
  computer should not see your books. (`Q` Quit on the Gateway only saves and leaves the app; it does not sign
  you out.) If some entries were not yet sent to the cloud, it asks
  first; **Cancel** keeps them here so you can save them later.
- **Delete company** (`Alt+K` Company → Alter, then `Alt+D`) deletes that company and all its data.

> **Tip:** In local mode (no sign-in), your books exist only in this browser. Take a backup at the end of the
> day with `Alt+Y` → **Backup**, which saves a file you can restore on any computer.

## Cloud users: the same books on every device

In cloud mode every device holds a full copy of the books and keeps it current by itself:

- **A new computer or phone** shows _Downloading your books… X of Y records_ and opens the books only when
  the full copy is there. A download cut off by a closed tab resumes where it stopped.
- **Back after more than 12 hours** shows _Bringing your books up to date…_ and fetches what others saved
  while you were away before the books open. **Open now** opens them at once and finishes in the background.
- **While you work**, other people's changes arrive when you return to the tab, when the network reconnects,
  and once a minute. Your own changes go up a moment after you type them. `Ctrl+S` sends them at once.
- The status bar at the bottom tells you where you stand: _Synced 2 min ago_, _Saving…_, _Offline · 3 to save_,
  or _Sync error · retrying_.

An update of the app on one device changes nothing on the others. Each device picks up the new version on
its own next reload; the books stay identical everywhere because they come from the cloud, not from the app's
files.

## If something goes wrong

| What you see                                             | What to do                                                                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| The screen still looks like the old version after reload | Make sure you are online, then reload once more with `Ctrl+Shift+R`. Close other tabs of the app if it persists.   |
| _Sync error · retrying_ in the status bar                | Check the connection. The app retries by itself; `Ctrl+S` tries at once.                                           |
| Books missing on a new computer                          | Wait for the download to finish; it resumes if interrupted. `Alt+Y` → **Repair** rebuilds the copy from the cloud. |
| "You are offline" page                                   | Connect once and open the app. From then on it also opens offline on this computer.                                |

## Next steps

- [What’s new](/tally/doc/whats-new) — How to read the release notes and how the app is "versioned".
- [December 2026](/tally/doc/whats-new/2026-12) — The entry for cloud sync, auto-save and the offline app.
- [Company & data safety](/tally/doc/company) — Backups, cloud sync, users and offline use in detail.
- [Open the app](/tally/doc/getting-started/open-the-app) — Local mode, cloud mode and the first screen.
