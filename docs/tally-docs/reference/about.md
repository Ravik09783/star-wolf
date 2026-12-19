---
title: About this app
description: What the accounts app is, its release and build, the browsers it is tested in, where your data is kept, privacy, and how to report a problem.
order: 90
keywords: [about, version, release, build, browser, browser support, privacy, data, report problem, bug, contact, trademark, tallyprime compatible, kaun sa version]
goto: [About]
screens: [help.about, tools.build-info]
keys: [F1, Ctrl+Alt+B]
---

The accounts app at `/admin/tally` is a TallyPrime-style accounting program that runs inside this website. It has
TallyPrime's screens, keys and reports, keeps your books in your browser (and in the cloud when you sign in), and
exchanges data with TallyPrime through Tally XML files.

> **Good to know:** This software is not made by or affiliated with Tally Solutions Pvt. Ltd. TallyPrime and
> Tally.ERP 9 are trademarks of Tally Solutions Pvt. Ltd.

## The About screen

Press `F1` → `B` (or `Alt+G`, type **About**, `Enter`). It shows:

| Line                     | What it tells you                                                                          | Example                                     |
| ------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------- |
| Product                  | The site's brand and "Accounts".                                                           | Star Wolf · Accounts                        |
| Style                    | What the app copies.                                                                       | TallyPrime-compatible keyboard accounting   |
| Mode                     | Where the books are kept.                                                                  | Local (this browser) / Cloud (synchronised) |
| User                     | Who is signed in ("Guest" in local mode without sign-in).                                  | Guest                                       |
| Companies                | Every company kept in this browser.                                                        | Sample Garments Pvt. Ltd.                   |
| Records on this computer | Masters and vouchers in the browser's store.                                               | 440                                         |
| Current date             | The date new vouchers take (`F2` changes it).                                              | Saturday, 19-Dec-2026                       |
| Tally data               | Opens XML from TallyPrime / Tally.ERP 9 (`Alt+O`) and exports back to Tally XML (`Alt+E`). |                                             |

`Esc` goes back.

## Release and build

The app has no version numbers to install. **Build Information** (`Ctrl+Alt+B`) shows what it is compatible with:

| Line          | Value                                                    | Meaning                                        |
| ------------- | -------------------------------------------------------- | ---------------------------------------------- |
| Release       | 6.2 (compatible)                                         | Screens, keys and names follow TallyPrime 6.2. |
| Build         | 2026.12                                                  | The month of the current build.                |
| Data exchange | Tally XML (TallyPrime 4.x–6.x, Tally.ERP 9), JSON backup | The files it reads and writes.                 |

The same screen lists the mode, the user, the number of records and companies, the language (English) and your
browser, and for the open company its period and the number of vouchers and ledgers. Quote it when you report a
problem ([Notifications, build and add-on details](/tally/doc/data/tools-info)).

Changes are dated, not numbered. A reload of the page always brings the newest build, and an update never changes
your books. Every change is listed, by date, in [What's new](/tally/doc/whats-new).

## Browsers and screens

- The app's automatic tests run in **Microsoft Edge** on Windows. **Chrome** uses the same engine and works the same
  way. Other browsers are not part of the regular tests: if something misbehaves there, try Edge or Chrome.
- The screens are designed and checked at three sizes: a laptop (1366 × 768), a large monitor (1920 × 1080) and a phone
  (390 × 844). Below 760 px wide the [phone layout](/tally/doc/navigation/phone-layout) takes over.
- After one online visit the app also opens without a network
  ([How updates reach you](/tally/doc/whats-new/how-updates-reach-you)).

## Where your data is kept

| Mode       | Where the books are                                                               | Who can open them                                                               |
| ---------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Local mode | Only in this browser on this computer (IndexedDB). Nothing is sent to the server. | Anyone who uses this browser, unless you add users and passwords or TallyVault. |
| Cloud mode | In this browser and in the site's database, shared with your other computers.     | People the site's owner gives the **accounts** permission.                      |

Full details: [Where your data lives, and is it safe](/tally/doc/getting-started/where-your-data-lives).

## Privacy

- **Local mode** sends nothing: not your books, not what you do in the app.
- **Cloud mode** stores the books in the site's database, which the site's owner runs. The database refuses anyone
  without the **accounts** permission.
- In cloud mode the app also notes _what was done_ for the owner's Insights view: the app was opened, a report was
  printed or exported, a file was imported, a backup ran, a security setting changed. These notes never carry
  party names or amounts ([What's new, 12-Dec-2026](/tally/doc/whats-new/2026-12)).
- **TallyVault** encrypts a company with your password, in the browser and in the cloud copy. Without the password
  nobody can read it, including the site's owner, and nobody can recover a lost password
  ([TallyVault](/tally/doc/company/tallyvault)).
- Signing out deletes this browser's copy of the cloud books, so nothing stays on a shared computer.
- Sharing by e-mail or WhatsApp happens on your device; nothing passes through the site's server
  ([Share by e-mail or WhatsApp](/tally/doc/data/share-email-whatsapp)).

## Report a problem

Tell the person who gave you access to the app (the site's owner or administrator). A good report has:

1. The **date** and the **screen title** (top left), for example _Day Book_ on 19-Dec-2026.
2. The **keys you pressed**, in order, and what you expected.
3. The exact **message** the app showed, if any.
4. The **Mode** and **Build** from `Ctrl+Alt+B` (Build Information).
5. A screenshot, and for a print problem the PDF (`S` in the print preview).

> **Warning:** Do not send a backup file or your passwords with a report. Describe the entry instead, or send a copy
> made from the sample company.

## Links

| Where                                        | What                                          |
| -------------------------------------------- | --------------------------------------------- |
| `/admin/tally`                               | The accounts app.                             |
| [This manual](/tally/doc)                    | Every task, step by step, with search.        |
| [Learn Tally from scratch](/tally/doc/learn) | The course, chapter by chapter.               |
| [What's new](/tally/doc/whats-new)           | Every change, newest first.                   |
| [FAQ](/tally/doc/reference/faq)              | Short answers to the questions new users ask. |

## Next steps

- [What this app is](/tally/doc/getting-started/what-is-this-app) — The four ideas you need, and local versus cloud mode.
- [Differences from TallyPrime](/tally/doc/reference/differences) — What is not built yet and what works differently.
- [Troubleshooting](/tally/doc/reference/troubleshooting) — Fixes for things that look wrong.
- [What's new](/tally/doc/whats-new) — Every change, newest first.
