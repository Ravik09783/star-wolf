---
title: Bill of Materials (BoM)
description: List the fabric and trims that go into one finished piece, so production and job work entries fill the consumption and cost by themselves.
order: 100
keywords: [bom, bill of materials, components, recipe, consumption, fabric per piece, costing, manufacturing, shirt bom, kitna kapda lagta hai, material list]
goto: [Bill of Materials]
screens: [stockItem.bom]
keys: [Enter, Ctrl+A, Ctrl+D, Alt+D, Esc]
---

A **Bill of Materials** (BoM) is the recipe of a finished item: what one piece (or one batch of pieces) uses. For a
**Men's Formal Shirt**: 1.6 Mtr of **Cotton Poplin Fabric**, three-quarters of a box of buttons, one woven label
and a little thread.

> **Why:** Once the BoM is saved, a production entry for 50 shirts fills 80 Mtr of fabric and 38 boxes of buttons
> by itself, and values the shirts at what the materials cost. A job work order fills the material to send the same
> way.

## Steps

1. `Alt+G`, type **Bill of Materials**, `Enter`. **Name of Stock Item** asks which item.
2. Type "Men's Formal", `Enter` on **Men's Formal Shirt**. The BoM screen opens with **Stock Item : Men's Formal
   Shirt**.
3. **Name of BoM**: the item name is filled. `Enter`.
4. **Unit of manufacture**: `1` (Pcs), `Enter`. The components below are for this quantity. Use `12` if you think
   in dozens.
5. **Components**, one line each:
   - **Name of Item**: "Cotton Poplin", `Enter`.
   - **Godown**: "Factory", `Enter`. Leave **♦ Any (voucher godown)** to take it from wherever the entry says.
   - **Quantity**: `1.6`, `Enter`. **Est. Cost** shows 137.60 (1.6 × ₹86).
6. Add **Shirt Buttons 14L** `0.75`, **Woven Labels** `1` and **Sewing Thread Cone** `0.02` the same way (`Enter`
   on **Godown** keeps **♦ Any (voucher godown)**). The footer shows **Estimated cost for 1 Pcs: 162.42**.
7. On the empty line (**♦ End of List**) press `Ctrl+A`. "Bill of Materials of Men's Formal Shirt saved."

![Bill of Materials of Men’s Formal Shirt with fabric and buttons lines](/tally-doc/shots/inventory-bom.webp)

| Field               | What to enter                                                            | Example              |
| ------------------- | ------------------------------------------------------------------------ | -------------------- |
| Name of BoM         | A name for the recipe. The item name is filled.                          | Men's Formal Shirt   |
| Unit of manufacture | The finished quantity the component quantities are for. More than zero.  | 1 Pcs                |
| Name of Item        | A material or trim that already exists as a stock item.                  | Cotton Poplin Fabric |
| Godown              | Where it is taken from, or **♦ Any (voucher godown)**.                   | Factory              |
| Quantity            | How much of it for the unit of manufacture, in the component's own unit. | 1.6 Mtr              |
| Est. Cost           | Shown, not typed: quantity × the component's current average cost.       | 137.60               |

## Keys

| Key      | What it does                                                                                    |
| -------- | ----------------------------------------------------------------------------------------------- |
| `Enter`  | Next field / next line.                                                                         |
| `Ctrl+D` | Remove the component line the cursor is on.                                                     |
| `Ctrl+A` | Save the BoM.                                                                                   |
| `Alt+D`  | Delete the whole BoM of this item ("This item has no Bill of Materials yet." if there is none). |
| `Esc`    | Leave; asks **Quit ?** when something changed.                                                  |

## Where the BoM is used

- **Production in your factory**: a Stock Journal with the shirt in **Destination (Production)**. Typing the
  quantity fills the components in **Source (Consumption)**; `Alt+V` shows the **Manufacturing Details**. See
  [Manufacturing](/tally/doc/inventory/manufacturing).
- **Job work**: a Job Work Out Order for 200 shirts fills **Components (to be sent)** with 320 Mtr fabric, 150 boxes
  of buttons and 200 labels. See [Job work](/tally/doc/inventory/job-work).
- **Job Work Analysis** compares what the job worker actually used with the BoM.

Quantities are scaled and then rounded to the decimals of each unit: 0.75 box × 50 shirts = 37.5, shown as 38
boxes because **Box of 12 Pcs** has no decimals.

## If something goes wrong

- **Unit of manufacture must be more than zero.** Type `1` or more.
- **"… has no Bill of Materials. Define one in the Stock Item (Set Components (BoM) = Yes)…"** in Manufacturing
  Details: the BoM is made here, with **Bill of Materials** in Go To, not inside the stock item form.
- The estimated cost is 0.00: the component has no purchase rate, opening rate or standard cost yet.
- Buttons come out in whole boxes: make a smaller unit (Pcs) for the buttons if you need exact counts.

## Next steps

- [Manufacturing](/tally/doc/inventory/manufacturing) — Use the BoM to record production.
- [Job work](/tally/doc/inventory/job-work) — Send the BoM materials to a stitching unit.
- [Stock journal](/tally/doc/vouchers/stock-journal) — The voucher behind production entries.
