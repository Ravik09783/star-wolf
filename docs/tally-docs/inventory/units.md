---
title: Units of measure
description: Create simple units like Pcs, Mtr and Kg with their GST UQC and decimals, and compound units like Box of 12 Pcs.
order: 30
keywords: [unit, uom, unit of measure, pcs, mtr, metre, kg, box, dozen, compound unit, simple unit, UQC, decimal places, naap]
goto: [Create Unit, Alter Unit, Display Unit, List of Units]
screens: [unit.create, unit.alter, unit.display, unit.list]
keys: [Ctrl+A, Esc, Enter, Alt+C, Alt+D]
---

A **unit** is how you count an item: **Pcs** for shirts, **Mtr** for fabric, **Kg** for knitted fabric. Every
quantity in a voucher shows its unit, and the unit decides how many decimals the quantity may have.

There are two kinds:

- **Simple**: one unit, like `Pcs` or `Mtr`.
- **Compound**: a bigger unit made of a smaller one, like **Box of 12 Pcs**. The sample company buys buttons this
  way.

> **Why:** GST returns ask for a **UQC** (Unit Quantity Code) next to each HSN line. Set it once in the unit and the
> HSN summary fills it for every item that uses the unit.

## Steps: a simple unit

Example: **Dzn** (dozen) for socks sold by the dozen.

1. `Alt+G`, type **Create Unit**, `Enter` (or Gateway → `C` → `U`). **Unit Creation** opens on **Type**, with a
   small list beside it: **Simple**, **Compound**.
2. **Type**: `Enter` on **Simple**.
3. **Symbol**: `Dzn`, `Enter`. This is what vouchers and reports show.
4. **Formal name**: `Dozen`, `Enter`.
5. **Unit Quantity Code (UQC)**: the **List of UQCs** opens. Type "DOZ", `Enter` on **DOZ-DOZENS**.
6. **Number of decimal places**: `0`. Press `Ctrl+A`. "Unit "Dzn" created."

![Unit Creation of Dzn with the List of UQCs open](/tally-doc/shots/inventory-unit-create.webp)

| Field                    | What to enter                                        | Example    |
| ------------------------ | ---------------------------------------------------- | ---------- |
| Type                     | **Simple** or **Compound**.                          | Simple     |
| Symbol                   | Short name, up to 30 characters. Unique among units. | Mtr        |
| Formal name              | The full name.                                       | Metres     |
| Unit Quantity Code (UQC) | The GST code from the list, or **♦ Not Applicable**. | MTR-METERS |
| Number of decimal places | 0 to 4. Pieces need 0; fabric in metres 2; kg 3.     | 2          |

## Steps: a compound unit

Example: buttons come in boxes of 12. The sample already has **Box of 12 Pcs**; here is **Box of 10 Pcs**.

1. **Create Unit**. **Type**: type "Comp", `Enter` on **Compound**.
2. **First unit**: `Box`, `Enter` (the bigger unit; the list offers simple units only).
3. **Conversion**: `10`, `Enter`.
4. **Second unit**: `Pcs`, `Enter`. **Symbol** shows **Box of 10 Pcs** by itself.
5. `Enter` on the last field asks **Accept ?**; press `Y`.

![Unit Alteration of the compound unit Box of 12 Pcs: first unit Box, conversion 12, second unit Pcs](/tally-doc/shots/inventory-unit-compound.webp)

| Field       | What to enter                                   | Example |
| ----------- | ----------------------------------------------- | ------- |
| First unit  | The bigger simple unit.                         | Box     |
| Conversion  | How many second units make one first unit.      | 12      |
| Second unit | The smaller simple unit. Not the same as first. | Pcs     |

A compound unit takes its decimal places from the first unit. Its symbol is built for you and cannot be typed.

> **Good to know:** A compound unit fixes the ratio for every item. If one supplier packs 10 and another 12, use a
> simple unit with an **alternate unit** in the item instead: see
> [Stock item fields](/tally/doc/inventory/stock-item#units-and-alternate-units).

## Alter, display, list or delete

- **Alter Unit** / **Display Unit**: pick the unit by its symbol.
- **List of Units** shows **Symbol**, **Formal Name**, **Type** and **UQC** for each unit. `Alt+C` creates,
  `Enter` alters, `Alt+D` deletes.

## If something goes wrong

- **Select the first and the second unit** / **First and second unit cannot be the same** / **Conversion must be
  more than zero**: fill the compound fields properly.
- **Cannot delete: Stock Item "Cotton Poplin Fabric" uses this Unit.** Change the item's unit first.
- **Cannot delete: compound unit "Box of 12 Pcs" is made from this Unit.** Delete the compound unit first.
- **Cannot delete: this Unit is used in vouchers.** A unit that has been used stays.
- Quantity "2.5" becomes "3": the unit has 0 decimal places. Alter the unit or pick a unit with decimals.

## Next steps

- [Create a stock item](/tally/doc/inventory/create-stock-item) — Pick the unit for each item.
- [HSN/SAC Summary](/tally/doc/gst/hsn-summary) — Where the UQC shows up in GST returns.
- [Godowns](/tally/doc/inventory/godowns) — The next master: where stock is kept.
