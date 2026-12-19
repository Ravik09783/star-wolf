---
title: Differences from TallyPrime
description: An honest list of what this app does not have yet and what works differently from TallyPrime, with what to do instead.
order: 70
keywords: [differences, tallyprime, tally prime, compare, missing, not available, gaps, limitations, kya nahi hai, vs tally, erp 9, what is different]
---

The app copies TallyPrime's screens, keys, names and reports, so what you learn here works there and the other way
round. It is not a copy in every detail. This page lists every known gap, so nothing surprises you in the middle
of month-end.

> **Good to know:** This app is not made by or connected with Tally Solutions. TallyPrime and Tally.ERP 9 are their
> trademarks. The two exchange books through **Tally XML** files.

## How it runs

| TallyPrime                                  | This app                                                                                                                                                                          |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A program installed on a Windows computer.  | A web page at `/admin/tally`. Nothing to install; it also works offline after one online visit.                                                                                   |
| Books in a data folder on the disk.         | Books in the browser's database, plus a cloud copy when you sign in with the **accounts** permission ([Where your data lives](/tally/doc/getting-started/where-your-data-lives)). |
| Numbered releases you download and install. | No version numbers. A reload brings the newest version; changes are listed by date in [What's new](/tally/doc/whats-new).                                                         |
| Licences, Tally.NET and remote access.      | No licence. Several people share the same books through cloud mode ([Cloud sync](/tally/doc/company/cloud-sync)).                                                                 |
| TDL and TCP add-ons.                        | No add-ons. **TDL & Add-On Details** says "Not supported"; the features are built in ([Notifications, build and add-on details](/tally/doc/data/tools-info)).                     |
| Several display languages.                  | English only. `Ctrl+K` and `Ctrl+W` say "not available".                                                                                                                          |

## Not available yet

### Data and connected services

- **Tally's own data and backup files** cannot be opened. Export XML from TallyPrime instead
  ([Moving between TallyPrime and this app](/tally/doc/data/move-from-tallyprime)).
- **No live link to banks** (Connected Banking), no e-payments and no payment advice. Pay on your bank's website,
  record the Payment voucher here, and bring statements in as CSV files
  ([Import a bank statement](/tally/doc/data/bank-statement-csv)).
- **No live link to the GST portal** (Connected GST). The app makes the JSON file; you upload it on the portal
  and type the ARN back ([Export return JSON](/tally/doc/gst/export-json)).
- **Tally XML does not carry** a ledger's credit limit or the cheque-printing settings. Set them again after an
  import.

### Excel import

- No `.xls` files: save the workbook as `.xlsx` first.
- A formula cell brings in the value Excel last saved, not the formula.
- No cost-centre allocations and no batch details on voucher lines.
- Dates written month first (`mm/dd`) are read day first (`dd/mm`) unless the day is over 12.

See [Import from Excel](/tally/doc/data/excel-import).

### Masters

- **Multi-ledger creation or alteration** (one grid for many ledgers). Create ledgers one at a time; after `Ctrl+A`
  the form clears for the next name ([Alter, display or delete a ledger](/tally/doc/masters/alter-ledger)).
- **Voucher classes** (preset ledger lines for a voucher type)
  ([Voucher types and numbering](/tally/doc/masters/voucher-types)).

### Vouchers

- **Discount column on invoice lines.** The `F11` switch _Use Discount column in invoices_ exists, but item lines
  have no discount column yet. Add a "Discount Allowed" ledger line below the items
  ([Settings that change the voucher screen](/tally/doc/vouchers/configure)).
- **Reverse charge** cannot be marked in the voucher editor, the ledger form or a Tally XML import. It is set only
  from the CMP-08 and GSTR-4 screens (`Alt+R`), and a sales invoice has no reverse charge field
  ([Purchases and input credit](/tally/doc/gst/purchases-itc)).
- **Credit limits** are checked on Sales and other vouchers that raise what a customer owes, not on Delivery Notes
  or Sales Orders ([Credit Limits](/tally/doc/reports/credit-limits)).

### Printing

- No company **logo** on invoices or reports.
- No choice of copies or copy titles: every print says _ORIGINAL FOR RECIPIENT_.
- No custom invoice layouts, extra fields or other paper sizes.

See [Print settings](/tally/doc/data/print-settings).

### GST and payroll

- **Composition (CMP-08, GSTR-4)**: the JSON layouts are the app's best reconstruction. Check them in the GST
  offline tool before you upload. Import of goods (IGST paid at customs) is left out
  ([CMP-08 and GSTR-4](/tally/doc/gst/composition)).
- **Labour Welfare Fund** has no ready pay head. Use a _Deductions from Employees_ head
  ([Pay heads](/tally/doc/payroll/pay-heads)).

### Reports

- The Day Book has no `F7` **Show Profit** and no `F8` **Columnar** view; both are greyed out
  ([Day Book](/tally/doc/reports/day-book)).

## Works differently

| Where                        | What is different                                                                                                                                                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Selecting lines in reports   | `Ctrl+B` and `Space` line selection work only in the Day Book and the Stock Summary, not in the Trial Balance, Balance Sheet or P&L ([How reports work](/tally/doc/reports/how-reports-work)).                          |
| Day Book, detailed view      | No blank line between vouchers.                                                                                                                                                                                         |
| Choosing Nature or Type      | _Nature of Group_ and _Type of Unit_ open in the list on the right, not in a small popup.                                                                                                                               |
| GST on an accounting invoice | An invoice without stock items takes the rate from the sales or purchase ledger. If that ledger has no GST rate, the tax is 0 ([GST rates and HSN](/tally/doc/gst/gst-rates)).                                          |
| Stock Journal                | The Source and Destination halves are one above the other, not side by side ([Stock journal](/tally/doc/vouchers/stock-journal)).                                                                                       |
| Journal                      | Shows By / To unless _Use Dr/Cr_ is on in `F12` ([Journal](/tally/doc/vouchers/journal)).                                                                                                                               |
| Payroll from Tally XML       | A payroll voucher brought in from TallyPrime has no breakdown by employee and opens read-only.                                                                                                                          |
| Export and SEZ invoices      | Treated as under LUT when the company's LUT is valid on the invoice date, unless the invoice says "With payment of IGST". Export invoices get no UPI QR ([Exports and SEZ under LUT](/tally/doc/gst/exports-lut)).      |
| Post-dated vouchers          | Stay out of the books until their date, which the app checks every time it builds the reports. They are not turned into regular vouchers ([Optional and post-dated vouchers](/tally/doc/vouchers/optional-post-dated)). |
| Bottom bar                   | The Gateway and master forms keep this app's bottom bar with **S: Save** and the sync state ([The screen, part by part](/tally/doc/navigation/screen-anatomy)).                                                         |
| Saved PDFs                   | Show "Rs." instead of ₹, because standard PDF fonts have no rupee sign. The screen and the browser print show ₹.                                                                                                        |
| Phone screens                | Wide reports, lists and the invoice preview scroll sideways instead of shrinking; long labels end in "…" ([The phone layout](/tally/doc/navigation/phone-layout)).                                                      |

## What this app adds

- **Cloud copy and offline use**: the same books on several computers, and the app opens without a network.
- **Phone layout**: the screens rearrange themselves for a phone (390 px wide).
- **Help built in**: guided lessons (`F1` → `L`), the [Feature Guide](/tally/doc/reference/features), a plain-English
  [Glossary](/tally/doc/reference/glossary) and "What is this screen?" on `Ctrl+F1`.

## If something here is no longer true

The list follows the app on the date at the top of [What's new](/tally/doc/whats-new). When a gap is closed, it is
removed from this page and announced there.

## Next steps

- [Moving between TallyPrime and this app](/tally/doc/data/move-from-tallyprime) — Bring a company here and take it back.
- [FAQ](/tally/doc/reference/faq) — Short answers to the questions new users ask.
- [Troubleshooting](/tally/doc/reference/troubleshooting) — Fixes for things that look wrong.
- [What's new](/tally/doc/whats-new) — Every change, newest first.
