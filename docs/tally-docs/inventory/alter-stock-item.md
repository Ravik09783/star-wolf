---
title: Alter, display or delete a stock item
description: Change an item's rate, GST or opening stock, view it read-only, step through items, delete an unused one, and work from the List of Stock Items.
order: 70
keywords: [alter stock item, edit item, change item, display stock item, delete item, list of stock items, item list, item badlo, rate change, gst change]
goto: [Alter Stock Item, Display Stock Item, List of Stock Items]
screens: [stockItem.alter, stockItem.display, stockItem.list, master.pick]
keys: [Enter, Ctrl+A, Esc, Ctrl+Enter, PageUp, PageDown, Alt+D, Alt+C, Up, Down, Home, End, Backspace]
---

Items change: the selling price goes up, GST rates are revised, a design is dropped. **Alter** opens the same form
as creation with the saved values; **Display** shows it read-only so nothing changes by mistake.

## Steps: alter an item

Example: raise the selling price of **Women's Kurti** from ₹390 to ₹420.

1. `Alt+G`, type **Alter Stock Item**, `Enter` (or Gateway → `A` → `I`). **Name of Stock Item** opens with the
   **List of Stock Items**.
2. Type "Women", `Enter` on **Women's Kurti**. **Stock Item Alteration** opens.
3. Move to **Standard selling price** with `Enter` (or click it), type `420`, `Enter`.
4. Press `Ctrl+A`. "Stock Item "Women's Kurti" altered."

New invoices suggest ₹420; saved invoices keep their rates.

> **Good to know:** To change a GST rate from a date, type the new rate and fill **Applicable from**. Vouchers
> dated before it keep the old rate, and the old rate is listed under the fields. See
> [Stock item fields](/tally/doc/inventory/stock-item#gst-details).

## Display an item

1. `Alt+G`, **Display Stock Item**, pick the item. The form opens read-only.
2. `Ctrl+Enter` switches to alteration. `Esc` closes.

**Display Stock Item** shows the master. The Go To entry **Stock Item** (without "Display") is a report of the
item's monthly movement: see [Stock item reports](/tally/doc/reports/stock-item-reports).

## Keys in the alteration and display forms

| Key                   | What it does                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`               | Next field. On the last field it asks **Accept ?**.                                                                             |
| `Ctrl+A`              | Save.                                                                                                                           |
| `Esc`                 | Leave. With unsaved changes it asks **Quit ?** first.                                                                           |
| `PageUp` / `PageDown` | Previous / next stock item (alphabetical). "This is the first master." at the ends.                                             |
| `Ctrl+Enter`          | Display only: switch to alteration.                                                                                             |
| `Alt+D`               | Alteration only: delete the item. Asks **Delete ?** first.                                                                      |
| `F12`                 | Choose the optional fields (see [Create a stock item](/tally/doc/inventory/create-stock-item#choose-which-fields-to-show-f12)). |

## The List of Stock Items

`Alt+G`, **List of Stock Items** (or Gateway → `H` → Stock Items). Items are listed under their stock group with
**Units**, **Opening Qty** and **Opening Value**.

| Key           | What it does                                                                   |
| ------------- | ------------------------------------------------------------------------------ |
| Typing        | Finds the item as you type. `Backspace` edits the search, `Esc` clears it.     |
| `Up` / `Down` | Move the highlight. `PageUp` / `PageDown` a page; `Home` / `End` first / last. |
| `Enter`       | Alter the highlighted item.                                                    |
| `Alt+C`       | Create a new item.                                                             |
| `Alt+D`       | Delete the highlighted item.                                                   |

![List of Stock Items grouped as Fabric, Finished Goods and Trims with units and opening stock](/tally-doc/shots/inventory-stock-item-list.webp)

## Delete an item

An item can be deleted only if no voucher uses it. Open it in **Alter Stock Item** (or highlight it in the list)
and press `Alt+D`, then `Y` on **Delete ?**. "Stock Item "…" deleted."

## If something goes wrong

- **Cannot delete: this Stock Item is used in vouchers.** Every item of the sample company is used. Stop using it
  instead: rename it, for example "Men's Blazer (discontinued)".
- **Quit ?** when you press `Esc`: you changed something. `Y` throws the change away; `N` goes back to the form.
- The price changed but an old invoice still shows the old rate: correct. Alter the invoice itself if it was wrong.

## Next steps

- [Stock item fields](/tally/doc/inventory/stock-item) — What each field means.
- [GST Rate Setup](/tally/doc/gst/gst-rate-setup) — Change HSN and rates of many items in one screen.
- [Stock item reports](/tally/doc/reports/stock-item-reports) — Monthly movement and vouchers of one item.
