---
title: Troubleshooting
description: Fixes for the common problems — saving, cloud sync, lost browser data, import, printing, the phone layout and a screen or key that will not open.
order: 80
keywords: [troubleshooting, problem, error, not working, fix, help, sync error, offline, conflict, not saving, print, rs., phone, slow, screen not opening, kaam nahi kar raha, galti]
keys: [Ctrl+A, Ctrl+S, Esc, Alt+F2, Alt+F3, Alt+Y, Alt+Z, Ctrl+P, F11, F12]
---

Find the problem in the list below. Each entry says why it happens and what to do. The other sections have their
own detailed lists, linked at the end of each group.

> **Good to know:** Most problems show a message in the line at the bottom of the screen or in a box. Read it first:
> it usually names the field or the setting to fix.

## Saving

| What you see                                                             | Why                                                                                                         | What to do                                                                                                              |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `Ctrl+A` jumps to a field and nothing saves.                             | That field is empty or wrong ("Company Name cannot be empty").                                              | Read the message, fix the field, press `Ctrl+A` again.                                                                  |
| A voucher will not save: "totals do not match", "Amount cannot be zero". | The entry is not complete.                                                                                  | See [Common mistakes and fixes](/tally/doc/vouchers/troubleshooting) for every voucher message.                         |
| "Negative stock: Hoodie Sweatshirt (-5 Pcs)".                            | You are selling more than the books show in that godown. A purchase or production entry is usually missing. | Press `N`, enter the missing purchase first. `Y` saves anyway. See [Negative Stock](/tally/doc/reports/negative-stock). |
| "Date cannot be before the books beginning date".                        | The voucher date is earlier than the start of the books.                                                    | Press `F2` and give a later date ([Date and voucher number](/tally/doc/vouchers/date-and-numbering)).                   |
| "Back-dated vouchers are allowed only up to … day(s) before today".      | Your user role limits back-dated entries.                                                                   | Ask the owner to change your role ([User roles](/tally/doc/company/user-roles)).                                        |
| "GSTR-1 for Nov-2026 is filed: this voucher changes a filed return."     | That month's return is already filed. There is no other period lock.                                        | Prefer a credit or debit note in the current month. `Y` only if you will amend the return.                              |
| `Esc` does not close the screen.                                         | The first `Esc` only put back the field you were changing.                                                  | Press `Esc` again.                                                                                                      |
| The name you type is not in the list ("ledger not found").               | The ledger, item or godown does not exist yet, or is under a group this field does not offer.               | Press `Alt+C` in the field to create it, or pick the right field.                                                       |

## Cloud sync

The sync state is at the bottom right. Hover it for a one-line explanation
([The screen, part by part](/tally/doc/navigation/screen-anatomy)).

| What you see                                             | Why                                                                             | What to do                                                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `Local mode` but you expected the cloud.                 | You are on a demo copy of the site, or not signed in as an admin.               | Sign in with an admin account. Ask the owner to make you an admin (Admin → Team & roles).                             |
| `Offline · 3 to save`                                    | No network. Your changes are safe in the browser.                               | Keep working. They upload by themselves when the network is back.                                                     |
| `Sync error · retrying`                                  | The last upload or download failed.                                             | Wait: the app retries by itself. `Ctrl+S` tries at once. If it never clears, see the next rows.                       |
| The **S: Save** count never reaches zero.                | A record waits for you in Sync Conflicts, or the cloud refused it as too large. | Open `Alt+Z` → `D` (Data Synchronisation) to see what is waiting.                                                     |
| A box says a record was **changed on another computer**. | You and someone else changed the same voucher or master.                        | `M` keeps yours, `T` keeps theirs (`Alt+M` / `Alt+T` for all) ([Yes / No boxes](/tally/doc/navigation/yes-no-boxes)). |
| Another person's entry does not appear.                  | Changes reach other computers within about a minute while the page is open.     | Wait a minute, or `Alt+Z` → `R` (Receive) to fetch now.                                                               |
| "Downloading your books… X of Y records".                | A new computer is downloading the whole company once.                           | Let it finish. If the tab closes, it carries on from where it stopped next time.                                      |
| The books on this computer look wrong or old.            | The local copy is out of step with the cloud.                                   | `Alt+Y` → `P` (Repair) downloads the books again. It stops if conflicts are waiting: settle them first.               |

More: [Cloud sync](/tally/doc/company/cloud-sync) and [Sync conflicts](/tally/doc/company/sync-conflicts).

## Lost or missing books

| What you see                                                  | Why                                                                                   | What to do                                                                                                            |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| "No company has been created yet" after clearing the browser. | Local mode keeps the books only in this browser. Clearing **site data** deleted them. | Restore the last backup: `Alt+Y` → `R`. In cloud mode, sign in and the books download again.                          |
| The company is not in the list on another computer.           | Local books do not travel.                                                            | Back up here (`Alt+Y` → `B`) and restore there, or use cloud mode.                                                    |
| A different browser on the same computer shows nothing.       | Each browser keeps its own store.                                                     | Use the same browser, or move the books with a backup.                                                                |
| The company asks for a TallyVault password nobody knows.      | TallyVault encryption cannot be opened without it.                                    | Nobody can recover it. Restore a backup taken before the vault was set ([TallyVault](/tally/doc/company/tallyvault)). |

> **Warning:** In local mode, the backup file is the only copy outside the browser. Take one at the end of every
> working day and keep it off this computer ([Backup and restore](/tally/doc/company/backup-restore)).

## Import

| What you see                                                                               | What to do                                                                                              |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| "Tally's company data and backup files (.900, .1800, .001, .tbk) … cannot be opened here." | In TallyPrime export the company as XML, then open that file with `Alt+O` → `O`.                        |
| "This is an old Excel 97–2003 (.xls) file."                                                | Open it in Excel, save it as **Excel Workbook (.xlsx)** and import that file.                           |
| "Open a company first (F3), then import into it."                                          | Masters, transactions and bank statements go into the open company. Press `F3` and pick it.             |
| `ledger "Kurta Sale" not found` on a row.                                                  | The spelling differs from the master. Copy the name from the Chart of Accounts, or add a Ledgers sheet. |
| `date "2026-04-01" is not a valid date (use dd-mm-yyyy)`                                   | Type `01-04-2026`, or format the column as a date in Excel.                                             |
| "… voucher(s) dated before the books beginning date … were not imported."                  | Import as a new company, or move **Books beginning from** back in Company Alteration.                   |

Every message, with its fix: [Import problems and their fixes](/tally/doc/data/troubleshooting-import).

## Printing and PDFs

| What you see                                 | Why                                                         | What to do                                                                                               |
| -------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Nothing happens on `P` in the print preview. | The browser blocked the print window.                       | Allow pop-ups for this site and press `P` again ([Print a report](/tally/doc/data/print-report)).        |
| The saved PDF shows "Rs." instead of ₹.      | Standard PDF fonts have no rupee sign. This is on purpose.  | Nothing. The screen and the browser print (`P`) show ₹.                                                  |
| No UPI QR on the invoice.                    | The company has no UPI ID, or it is an export invoice.      | Add the UPI ID in Company Alteration (`Alt+K` → `A`) ([Print settings](/tally/doc/data/print-settings)). |
| Wrong address or GSTIN on the invoice.       | The print takes them from the company and the party ledger. | Fix them in Company Alteration or in the party's ledger; print again.                                    |
| A wide report is cut off on paper.           | It is wider than portrait A4.                               | Choose **Landscape** in the browser's print box, or use `S` (the PDF turns landscape by itself).         |

## Phone and small screens

| What you see                    | What to do                                                                  |
| ------------------------------- | --------------------------------------------------------------------------- |
| A button is off the right edge. | The button row scrolls: swipe it left.                                      |
| A report looks cut off.         | It scrolls sideways: drag it. Turn the phone sideways for more width.       |
| The keyboard covers the field.  | Scroll the form. Moving with the on-screen `Enter` keeps the field in view. |
| Labels end in "…".              | The full text shows on a wider screen. Turn the phone sideways.             |

More: [The phone layout](/tally/doc/navigation/phone-layout).

## A screen or key does not open

| What you see                                    | Why                                                                          | What to do                                                                                                                |
| ----------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| The name is not in the Go To list (`Alt+G`).    | Most screens need an open company; their names are hidden until one is open. | Load a company with `Alt+F3`.                                                                                             |
| A Gateway letter (`K`, `B`, `V`…) does nothing. | Letters work only on the Gateway itself.                                     | Press `Esc` until you are there, or use `Alt+G`.                                                                          |
| A key is grey in the button bar on the right.   | It does nothing on this screen.                                              | Press `Ctrl+F1`: the top says what this screen is for, and the list shows every key.                                      |
| Payroll, TDS or TCS menus are missing.          | The feature is off for this company.                                         | Switch it on in `F11` ([Enable payroll](/tally/doc/payroll/enable-payroll), [Enable TDS](/tally/doc/tds-tcs/enable-tds)). |
| An F-key changes the volume or brightness.      | The laptop uses its F-keys for media first.                                  | Hold `Fn` with the key, or set the keyboard to "function keys first".                                                     |
| A report opens but is empty.                    | The period has no vouchers.                                                  | `Alt+F2` and choose the period your entries are in ([Date and period](/tally/doc/navigation/date-and-period)).            |
| "Sales Order vouchers are not active".          | The voucher type is switched off.                                            | Activate it from the `F10` list ([Other vouchers](/tally/doc/vouchers/other-vouchers)).                                   |

## The app itself

| What you see                                                   | Why                                                                      | What to do                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A "You are offline" page instead of the app.                   | This browser never opened the app while online, so nothing is saved yet. | Connect once and open the page; after that it opens offline too ([How updates reach you](/tally/doc/whats-new/how-updates-reach-you)).                                                                                                                               |
| No install icon in the address bar.                            | Only Chrome and Edge offer it, and not in every case.                    | Nothing is lost: the app in a normal tab works exactly the same, offline included.                                                                                                                                                                                   |
| A change from [What's new](/tally/doc/whats-new) is not there. | The page is still the old version.                                       | Reload the page with the browser's reload button (or pull down on a phone).                                                                                                                                                                                          |
| The app is slow with a very large company.                     | Reports are worked out in the browser from every voucher of the period.  | Shorten the period with `Alt+F2`, close other heavy tabs. For years of entries, Split Company Data (`Alt+Y` → `L`) starts a new company at a date with the balances carried forward; the old one stays as it is ([Split company](/tally/doc/company/split-company)). |

## Still stuck?

Open `F1` → `B` (About) and `Ctrl+Alt+B` (Build Information) and note what they show: the mode, the number of
records and the build. Then see [About this app](/tally/doc/reference/about) for what to send with your report.

## Next steps

- [FAQ](/tally/doc/reference/faq) — Short answers to the questions new users ask.
- [Common mistakes and fixes](/tally/doc/vouchers/troubleshooting) — Every message voucher entry can show.
- [Common GST errors and fixes](/tally/doc/gst/common-errors) — GSTIN, state, HSN and rate problems.
- [Import problems and their fixes](/tally/doc/data/troubleshooting-import) — Every import message.
