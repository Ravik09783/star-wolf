---
title: GST Rate Setup
description: Set HSN codes, rates, slabs and an "applicable from" date for many stock items, groups and ledgers on one screen.
order: 40
keywords: [gst rate setup, bulk, hsn, rate, slab, applicable from, alt+s, alt+w, f2, stock group, set for items of group]
goto: [GST Rate Setup]
screens: [report.gst-rate-setup]
keys: [Alt+S, Alt+W, F2, Ctrl+A, Ctrl+R, Ctrl+U]
---

GST Rate Setup lists every stock group, stock item, sales ledger and purchase ledger with its HSN/SAC,
taxability, rate and where the rate comes from. You edit in place and save once.

> **Good to know:** A rate change (such as 22-Sep-2025) touches dozens of items. Here it is one screen and one
> `Ctrl+A`.

## Open it

Press `Alt+G`, type `GST Rate Setup`, `Enter` (or Gateway → `D` → `G` → `R`).

![GST Rate Setup listing stock groups, items and ledgers with HSN, taxability, rate and rate source](/tally-doc/shots/gst-rate-setup.webp)

The top shows **Unsaved changes** and **Applicable From** ("All vouchers" until you set a date). Columns:

| Column     | Meaning                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------- |
| HSN/SAC    | The code on the master. Blank = inherited or missing.                                           |
| Taxability | Taxable, Exempt, Nil Rated, Non-GST.                                                            |
| GST Rate   | Flat rate, or `5 / 18 %` for a slab-wise item.                                                  |
| Rate from  | Where the figure comes from: `Stock Item`, `Stock Group: Fabric`, `Ledger` or `As per Company`. |

## Edit one line

1. Move to the item or ledger and press `Enter`. The HSN/SAC field opens on the line.
2. Type the HSN and press `Enter`; type the rate and press `Enter`. "Unsaved changes" goes up by one.
3. Repeat for other lines, then press `Ctrl+A`. The message says "Saved the GST details of 3 master(s)".

`Esc` with unsaved edits asks whether to quit; answer `N` to stay.

## Set a whole stock group at once (Alt+S)

1. Move to a stock group (for example **Fabric**) and press `Alt+S` (Set for Items of Group).
2. In **Set GST Details for Items** type the **HSN/SAC** and **GST Rate (%)**, press `Ctrl+A`.
3. Every item under the group gets the edit (pending). Press `Ctrl+A` on the screen to save.

## Slab-wise rate (Alt+W)

1. Move to an item or group and press `Alt+W` (Slab-wise Rate). The **Slab-wise GST Rate** box opens.
2. Fill **Value per unit up to (₹)** `2500`, **Rate up to that value (%)** `5`, **Rate above it (%)** `18`, press
   `Ctrl+A`. The line now reads `5 / 18 %`. Leave "Value up to" empty to remove the slabs.
3. Press `Ctrl+A` to save.

## Applicable from (F2)

Press `F2` (Applicable From). In **Rates Applicable From** type the date the new rates start and press
`Ctrl+A`. The top now reads "Applicable From: 22-Sep-25", and every edit you save keeps the old rate for
vouchers before that date. Leave it empty to apply the new rates to every voucher.

## Other keys

| Key      | Action                                                                           |
| -------- | -------------------------------------------------------------------------------- |
| `Space`  | Select lines.                                                                    |
| `Ctrl+R` | Hide a line from the list (Remove Line); `Ctrl+U` restores it.                   |
| `Ctrl+H` | Change View: jump to GSTR-1, GSTR-3B, GSTR-2A/2B, GSTR-9, e-Way Bill, e-Invoice. |
| `F3`     | Change company.                                                                  |
| `Ctrl+E` | Export the table; `Ctrl+P` prints it.                                            |

## If something goes wrong

- **"Select a stock group first."**: `Alt+S` needs the cursor on a group line.
- **"Select a stock item or stock group first."**: `Alt+W` works on stock masters, not ledgers.
- **"There are no changes to save."**: you pressed `Ctrl+A` without an edit.

## Next steps

- [GST rates and HSN on masters](/tally/doc/gst/gst-rates) — How the app picks a rate for a voucher.
- [HSN/SAC Summary](/tally/doc/gst/hsn-summary) — Check the codes you set, totalled by code.
- [Common GST errors](/tally/doc/gst/common-errors) — HSN and rate messages and their fixes.
