---
title: Stock groups
description: Make headings like Fabric, Trims and Finished Goods for your items, decide if their quantities add up, and give a whole group one GST rate.
order: 10
keywords: [stock group, item group, fabric, trims, finished goods, heading, category, GST rate group, HSN group, quantities added, group banao]
goto: [Create Stock Group, Alter Stock Group, Display Stock Group, List of Stock Groups]
screens: [stockGroup.create, stockGroup.alter, stockGroup.display, stockGroup.list]
keys: [Ctrl+A, Esc, Enter, Alt+C, Alt+D, PageUp, PageDown, Ctrl+Enter]
---

A **stock group** is a heading for similar items, like a folder: **Fabric** holds all fabrics, **Trims** holds
buttons, labels and thread, **Finished Goods** holds shirts and kurtis. The Stock Summary shows one line per group
with its total, and you open a group to see its items.

> **Why:** With groups, "how much fabric do we have?" is one line on the Stock Summary instead of adding seven
> fabric items by hand.

## Steps

Example: add a group **Kurtis** under **Finished Goods**, with GST 5 % and HSN 6204.

1. `Alt+G`, type **Create Stock Group**, `Enter` (or Gateway → `C` → `K`). **Stock Group Creation** opens.
2. **Name**: `Kurtis`, `Enter`. **(alias)**: another name you may type to find it, or `Enter` to skip.
3. **Under**: the **List of Stock Groups** opens on the right. Type "Fin" and press `Enter` on **Finished Goods**.
   Keep **♦ Primary** for a top-level group.
4. **Should quantities of items be added**: `Y` if all items in it use the same unit (all Pcs). `Enter`.
5. **GST applicability** (only when GST is on): type "Appl", `Enter` on **♦ Applicable**. Two more fields appear.
6. **HSN/SAC**: `6204`, `Enter`. **GST rate (%)**: `5`, `Enter`.
7. **Slab-wise rates (value per unit)**: `N` for one rate. On the last field `Enter` asks **Accept ?**; press `Y`
   (or press `Ctrl+A` at any time). "Stock Group "Kurtis" created." The form clears for the next group.

![Stock Group Creation for Kurtis with the List of Stock Groups open on Under](/tally-doc/shots/inventory-stock-group-create.webp)

## Fields

| Field                               | What to enter                                                                                                                                          | Example        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| Name                                | The heading. Must be unique among stock groups.                                                                                                        | Kurtis         |
| (alias)                             | A second name or code you can type to find it.                                                                                                         | KRT            |
| Under                               | **♦ Primary** for a main group, or a parent group to make a sub-group.                                                                                 | Finished Goods |
| Should quantities of items be added | `Yes` when every item in the group uses one unit, so the group total in Pcs makes sense. `No` when units are mixed: the group then shows only a value. | Yes            |
| GST applicability                   | **♦ Undefined** (each item decides), **♦ Applicable** or **♦ Not Applicable**.                                                                         | ♦ Applicable   |
| HSN/SAC                             | The tariff code shared by the group's items (up to 10 characters).                                                                                     | 6204           |
| GST rate (%)                        | The rate for items that leave their own rate blank.                                                                                                    | 5              |
| Slab-wise rates (value per unit)    | `Yes` for a rate that depends on the price per piece: see [Stock item fields](/tally/doc/inventory/stock-item#gst-details).                            | No             |
| Applicable from                     | Alteration only: the date a changed rate starts. Vouchers dated earlier keep the old rate.                                                             | 22-Sep-2025    |

> **Good to know:** In the sample company **Trims** has "Should quantities of items be added" = No. Buttons are
> counted in boxes, thread in pieces and poly bags in kg; adding them would give a meaningless number.

## Alter, display, list or delete

- **Alter Stock Group** (`Alt+G`) or Gateway → `A` → `K`: pick the group, change it, `Ctrl+A`.
- **Display Stock Group**: the same form, read-only. `Ctrl+Enter` switches to alteration.
- `PageUp` / `PageDown` in alteration or display go to the previous / next group.
- **List of Stock Groups** (or Gateway → `H` → Stock Groups) shows each group with **Under** and the number of
  **Items**. Type to find, `Enter` alters, `Alt+C` creates, `Alt+D` deletes.
- `Alt+D` in the alteration form deletes the group. It asks **Delete ?** first.

![List of Stock Groups: Fabric, Finished Goods and Trims with their item counts](/tally-doc/shots/inventory-stock-group-list.webp)

## If something goes wrong

- **Stock Group "Kurtis" already exists (Duplicate Entry)**: the name or alias is taken. Pick another name.
- **Cannot delete: Stock Items exist under this Stock Group.** Move the items to another group first (alter each
  item's **Under**), then delete.
- **Cannot delete: this Stock Group has sub-groups under it.** Delete or move the sub-groups first.
- A group is missing from the **Under** list of its own sub-group: a group can never be put under itself or under
  one of its own sub-groups.

## Next steps

- [Stock categories](/tally/doc/inventory/stock-categories) — A second way to sort items, across groups.
- [Create a stock item](/tally/doc/inventory/create-stock-item) — Put items into the group.
- [GST Rate Setup](/tally/doc/gst/gst-rate-setup) — Set HSN and rates for many groups and items at once.
