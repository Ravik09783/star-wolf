---
title: Configuration (F12)
description: Company-wide options for how screens behave: single entry mode, Dr/Cr instead of To/By, narration per line, cash warnings, credit limits, vertical statements.
order: 80
keywords: [f12, configure, configuration, settings, single entry, dr cr, by to, narration, negative cash, credit limit, vertical balance sheet]
goto: [Configuration (F12)]
screens: [configure]
keys: [F12, F11, Ctrl+A, Enter, Esc]
---

**Configuration** holds the options that change how the app's screens behave for the whole company. Nothing here
changes your figures; it changes how you enter and view them.

> **Why:** A shopkeeper wants Payment and Receipt in simple single-entry form; an accountant wants Dr/Cr. Both are
> one `Y` or `N` away.

## Steps

1. Press `F12` on the Gateway or any screen that has no F12 options of its own (or `Alt+K` → `O`, or `F1` → `S`,
   or `Alt+G` → **Configuration (F12)**). The **Configuration** screen opens with the company name at the top.
2. Move with `Enter` from option to option. Type `Y` or `N` to change one.
3. Press `Ctrl+A`. The message line says "Configuration saved." and you are back where you were.

![The Configuration (F12) screen with its three sections](/tally-doc/shots/navigation-configuration-f12.webp)

## Every option

| Field                                                 | What to enter                                                                                                              | Example                              |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Use Single Entry mode for Payment, Receipt and Contra | `Y` (default): one **Account** at the top, then the particulars. `N`: the full double-entry list with Dr/Cr on every line. | Yes for a shop; No for an accountant |
| Use Cr/Dr instead of To/By during voucher entry       | `Y`: lines show **Dr** / **Cr**. `N` (default): the older **By** / **To** wording.                                         | Yes if you learned on TallyPrime     |
| Provide narrations for each ledger in voucher         | `Y`: a narration field under every ledger line. `N` (default): one narration for the voucher.                              | Yes for detailed journals            |
| Warn on negative Cash balance                         | `Y` (default): a warning when a payment would take Cash below zero. `N`: no warning.                                       | Yes                                  |
| Allow saving vouchers beyond credit limit             | `Y`: a sale above the customer's credit limit saves after a warning. `N` (default): it is refused.                         | No                                   |
| Use credit limits for Sundry Debtors                  | `Y`: a **Credit limit** field appears in debtor ledgers and is checked on sales. `N` (default): no limits.                 | Yes if you sell on credit            |
| Show inventory details in reports                     | `Y` (default): quantities with the amounts in Day Book and ledger reports. `N`: amounts only.                              | Yes                                  |
| Show Balance Sheet and Profit & Loss in vertical form | `Y`: liabilities above assets in one column. `N` (default): the T-shape with two columns.                                  | No                                   |

Buttons on the screen: `F2: Date`, `F3: Company`, `F11: Features` (jump to Company Features), `Ctrl+A: Accept`.

> **Good to know:** Reports have their own `F12` options. On the Day Book, Trial Balance, Balance Sheet, Ledger
> Vouchers, Stock Summary and others, `F12` opens that report's settings (for example which columns to show)
> instead of this screen. Bank Reconciliation's `F12` shows or hides reconciled entries; Backup's `F12` sets
> automatic backups.

## If something goes wrong

- **`F12` opened a small report box instead.** You are on a report with its own options. Go to the Gateway and
  press `F12` there.
- **"Needs an open company."** Configuration belongs to a company. Press `F3` and open one.
- **Dr/Cr still shows By/To.** The option is per company. Check you changed it in the company you are entering.

## Next steps

- [Company features (F11)](/tally/doc/company/features-f11) — The switches that add fields and reports, option by option.
- [Vouchers (daily entries)](/tally/doc/vouchers) — Single entry and double entry in practice.
- [Reports](/tally/doc/reports) — The per-report F12 options.
