---
title: Stock categories
description: Sort items a second way, across stock groups — by season, brand or collection — and see stock by category.
order: 20
keywords: [stock category, category, season, brand, collection, summer, winter, school uniform, second grouping, parallel group]
goto: [Create Stock Category, Alter Stock Category, Display Stock Category, List of Stock Categories]
screens: [stockCategory.create, stockCategory.alter, stockCategory.display, stockCategory.list]
keys: [Ctrl+A, Esc, Alt+C, Alt+D, F12]
---

A **stock category** is a second label on an item, independent of its stock group. Groups say _what_ the item is
(Fabric, Finished Goods); categories say something else about it, such as the season (**Summer 2026**), the brand
or the customer range (**School Uniforms**). A kurti and a shirt in different groups can share a category.

> **Why:** The Stock Category Summary then answers "how much of the Summer 2026 collection is still unsold?" in one
> line, whatever groups the items sit in.

## Steps

1. `Alt+G`, type **Create Stock Category**, `Enter` (or Gateway → `C` → `T`).
2. **Name**: `Summer 2026`, `Enter`. **(alias)**: `Enter` to skip.
3. **Under**: `Enter` on **♦ Primary**, or pick a parent category to nest it (for example **Summer 2026** under
   **Seasonal**).
4. Press `Ctrl+A`. "Stock Category "Summer 2026" created."

![Stock Category Creation with the name Summer 2026](/tally-doc/shots/inventory-stock-category-create.webp)

| Field   | What to enter                               | Example     |
| ------- | ------------------------------------------- | ----------- |
| Name    | The category name. Unique among categories. | Summer 2026 |
| (alias) | Another name to find it by.                 | SS26        |
| Under   | **♦ Primary**, or a parent category.        | ♦ Primary   |

## Use it in a stock item

The **Category** field appears in the stock item form only when both are true:

- at least one stock category exists, and
- `F12` in the stock item form has **Use Stock Category for Stock Items** = Yes (the default).

Then open the item (**Alter Stock Item**), go to **Category**, pick **Summer 2026** and press `Ctrl+A`.

## Alter, display, list or delete

- **Alter Stock Category** / **Display Stock Category**: pick the category from the list. In display,
  `Ctrl+Enter` switches to alteration.
- **List of Stock Categories** shows each category and what it is **Under**. A new company shows "No stock
  categories yet. Press Alt+C to create one." `Alt+C` creates, `Enter` alters, `Alt+D` deletes.

## If something goes wrong

- **The Category field is not in the item form.** Create a category first, then check `F12` in the item form.
- **Cannot delete: Stock Items use this Stock Category.** Set those items' **Category** to **♦ Not Applicable**
  first.
- **Cannot delete: this Stock Category has sub-categories under it.** Delete or move the sub-categories first.

## Next steps

- [Godown and category summaries](/tally/doc/reports/godown-category-summary) — Stock by category.
- [Stock item fields](/tally/doc/inventory/stock-item) — Where Category sits among the other fields.
- [Stock groups](/tally/doc/inventory/stock-groups) — The main way to group items.
