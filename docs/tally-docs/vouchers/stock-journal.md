---
title: Stock journal (Alt+F7)
description: Move stock between godowns or record production: consumed items in Source, finished goods in Destination; Alt+V fills the consumption from a BoM.
order: 120
keywords: [stock journal, Alt+F7, transfer, godown transfer, manufacturing journal, production, consumption, source, destination, BoM, bill of materials, Alt+V]
goto: [Stock Journal Voucher]
screens: [voucher.entry]
keys: [Alt+F7, Alt+V, Enter, Ctrl+A, Alt+S]
---

A **stock journal** changes stock without a party: fabric moves from the Factory godown to the Showroom, or fabric
and trims are consumed to produce finished garments. There is no money entry; only quantities and values move.

> **Good to know:** The screen has two halves. **Source (Consumption)** lists what goes out; **Destination
> (Production)** lists what comes in. For a plain transfer the same item appears in both halves with different
> godowns.

## Steps: transfer between godowns

Example: move 100 Mtr of Cotton Poplin Fabric from Factory to Showroom.

1. From the Gateway press `V`, then `Alt+F7` (Stock Journal). Or `Alt+G`, "Stock Journal Voucher", `Enter`.
2. In **Source (Consumption)**, **Name of Item**: "Cotton Poplin", `Enter`. **Godown**: Factory, `Enter`.
   **Quantity** `100`, `Enter`; the **Rate** suggests the item's cost; `Enter` through Amount.
3. `Enter` on the blank Source line. The cursor moves to **Destination (Production)**.
4. **Name of Item**: "Cotton Poplin", `Enter`. **Godown**: Showroom, `Enter`. **Quantity** `100`, `Enter`, `Enter`.
5. `Enter` on the blank Destination line, type a **Narration**, `Enter`, `Y`. "Stock Journal No. 19 saved."

![Stock Journal voucher with Source (Consumption) and Destination (Production) halves](/tally-doc/shots/vouchers-stock-journal.webp)

## Steps: record production (manufacturing journal)

Example: produce 10 Kids T-Shirts.

1. Open a Stock Journal and press `Enter` on the blank Source line to jump to **Destination (Production)**.
2. **Name of Item**: "Kids T", `Enter`. **Godown** `Enter`. **Quantity**: `10`.
3. Press `Alt+V` while the cursor is still on this line. **Manufacturing Details** opens with the item, "Quantity to
   produce: 10 Pcs" and the **Bill of Materials**.
4. If the item has a Bill of Materials, `Enter` fills the Source lines with the fabric, thread and trims needed for
   10 pieces, scaled from the BoM. Check the quantities and godowns.
5. `Enter` through to Narration and save with `Y`.

![Manufacturing Details box opened with Alt+V for Kids T-Shirt](/tally-doc/shots/vouchers-manufacturing-details.webp)

> **Warning:** `Alt+V` reads the line the cursor is on. Press it after typing the quantity, before leaving the
> line. On a blank line you see "Enter the item and quantity in Destination (Production), then press Alt+V."

| Field                      | What to enter                                        | Example              |
| -------------------------- | ---------------------------------------------------- | -------------------- |
| Source · Name of Item      | The item consumed or moved out.                      | Cotton Poplin Fabric |
| Source · Godown            | Where it leaves from.                                | Factory              |
| Destination · Name of Item | The item produced or moved in.                       | Kids T-Shirt         |
| Destination · Godown       | Where it goes.                                       | Main Location        |
| Quantity / Rate            | Quantity in the item's unit; rate suggests the cost. | 10 Pcs · 81.00       |

The Destination rate is the cost of the finished item. With a BoM the consumed value is what you spent on it.

## Other keys

`Alt+S` shows the Stock Query of the item on the line. `Ctrl+D` removes a line. `Ctrl+L` makes the journal
optional (a draft that does not change stock). `Ctrl+R` repeats the last narration.

## If something goes wrong

- **Kids T-Shirt has no Bill of Materials. Define one in the Stock Item (Set Components (BoM) = Yes)**: open the
  stock item and add the components. See [Bill of Materials](/tally/doc/inventory/bill-of-materials).
- Negative stock warning on save: the Source godown has less than you are consuming.
- The halves are stacked, not side by side: that is how this app shows them.

## Next steps

- [Physical stock](/tally/doc/vouchers/physical-stock) — Set stock to what you counted.
- [Godowns](/tally/doc/inventory/godowns) — Create the locations you transfer between.
- [Stock Summary](/tally/doc/reports/stock-summary) — Stock per godown after the journal.
