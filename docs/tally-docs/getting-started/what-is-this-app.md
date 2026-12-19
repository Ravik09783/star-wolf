---
title: What this app is
description: A TallyPrime-style accounts app inside the Star Wolf site, with the same screens, keys and reports; local mode and cloud mode explained.
order: 10
keywords: [what is, tally, tallyprime, accounts, books, local mode, cloud mode, browser, kya hai]
screens: [gateway]
---

The accounts app at `/admin/tally` keeps the **books of accounts** of a business the way TallyPrime does: the same
screens (Gateway, vouchers, Day Book, Balance Sheet), the same keys (`F8` for a sales invoice, `Ctrl+A` to save,
`Alt+G` to find any screen) and the same reports. It runs in your web browser; there is nothing to install.

> **Why:** If you have used Tally, your hands already know the keys. If you have not, the app teaches you with short
> lessons, and every screen explains itself on `Ctrl+F1`.

## Four ideas are all you need

| Idea         | Meaning                                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| **Company**  | One business whose books you keep. You can keep several, for example the factory and the shop.        |
| **Ledgers**  | One account for each customer, supplier, bank, expense or income. "Mumbai Fashion House" is a ledger. |
| **Vouchers** | One entry for each sale, purchase, payment or receipt. A sales invoice is a voucher.                  |
| **Reports**  | Balance Sheet, Profit & Loss, Stock Summary, GST returns, made from your vouchers, never typed.       |

Read [Accounting basics](/tally/doc/getting-started/accounting-basics) if these words are new to you.

## Two ways the app can run

The app always keeps a copy of the books **in this browser** (a store called IndexedDB), so every key and report
is instant, even with tens of thousands of vouchers. What differs is whether a second copy lives in the cloud.

| Mode           | Who gets it                                                                                   | Where the books are                                                         | What the bottom bar says             |
| -------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------ |
| **Local mode** | Anyone who opens the page without signing in, or signs in without the **accounts** permission | Only in this browser on this computer. Nothing is sent anywhere.            | `Local mode`                         |
| **Cloud mode** | Admins, and staff given the **accounts** permission (Admin → Team & roles)                    | In this browser **and** in the site's database, shared with other computers | `Synced just now`, `Saving soon · 3` |

- In local mode, clearing the browser's site data deletes the books. Take backups
  ([Backup and restore](/tally/doc/company/backup-restore)).
- In cloud mode, every change is uploaded by itself a second or two after you make it, and other signed-in
  computers receive it within a minute ([Cloud sync](/tally/doc/company/cloud-sync)).
- The brand badge at the top left says **LOCAL** or **CLOUD**, so you always know which mode you are in.

## What it is not

- It is not made by Tally Solutions and does not read Tally's binary data files. It opens and writes **Tally XML**,
  the export format of TallyPrime and Tally.ERP 9, so moving books in or out is a two-minute job
  ([Import, export & printing](/tally/doc/data)).
- There is no live link to banks or the GST portal. Bank statements come in as CSV; GST returns go out as JSON
  files that you upload on the portal.

## Next steps

- [Open the app for the first time](/tally/doc/getting-started/open-the-app) — The Welcome box and what the first screen shows.
- [Where your data lives](/tally/doc/getting-started/where-your-data-lives) — Local mode, cloud mode, backups and passwords.
- [Accounting basics for non-accountants](/tally/doc/getting-started/accounting-basics) — The ten words you need.
- [Reference](/tally/doc/reference) — Every key, every screen, and the differences from TallyPrime.
