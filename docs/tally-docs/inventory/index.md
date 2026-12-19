---
title: Stock & inventory
description: Set up what you buy, make and sell — stock groups, units, godowns, stock items — then batches, price lists, bills of materials, job work and orders.
order: 0
keywords: [inventory, stock, maal, item, product, godown, unit, stock group, stock item, garment, fabric, kurti, setup, inventory masters]
screens: [masters.create, masters.alter, masters.chart]
keys: [C, A, H, Alt+G, F11, Alt+C, Ctrl+A, Esc]
---

**Inventory** is the goods side of your books: the fabric and trims you buy, the shirts and kurtis you make, and
where each piece is kept. Accounts tell you how much money moved; inventory tells you how many metres, pieces and
boxes moved, and what they are worth.

> **Good to know:** Inventory masters are set up once, like ledgers. Every purchase, sale, production entry and
> stock report then picks from them. A garment unit typically needs 3 stock groups, 4–5 units, 2–3 godowns and a
> few dozen stock items to start.

## Which page do I need?

| I want to…                                             | Open                                                                           |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| See the whole setup of a garment business in one go    | [Example: stock setup for a garment unit](/tally/doc/inventory/garment-setup)  |
| Group items as Fabric, Trims, Finished Goods           | [Stock groups](/tally/doc/inventory/stock-groups)                              |
| Sort items a second way (season, brand)                | [Stock categories](/tally/doc/inventory/stock-categories)                      |
| Count in Pcs, Mtr, Kg, or "Box of 12 Pcs"              | [Units of measure](/tally/doc/inventory/units)                                 |
| Keep stock in a factory, a showroom or at a job worker | [Godowns](/tally/doc/inventory/godowns)                                        |
| Add a new item with its unit, GST and opening stock    | [Create a stock item](/tally/doc/inventory/create-stock-item)                  |
| Know what every stock item field means                 | [Stock item fields](/tally/doc/inventory/stock-item)                           |
| Change, view or delete an item, or see the full list   | [Alter, display or delete a stock item](/tally/doc/inventory/alter-stock-item) |
| Track fabric lots, dye lots or expiry dates            | [Batches and expiry dates](/tally/doc/inventory/batches)                       |
| Charge wholesale and retail buyers different rates     | [Price levels and price lists](/tally/doc/inventory/price-lists)               |
| List the fabric and trims that go into one shirt       | [Bill of Materials](/tally/doc/inventory/bill-of-materials)                    |
| Record cutting and stitching in your own factory       | [Manufacturing](/tally/doc/inventory/manufacturing)                            |
| Send fabric to a stitching unit and get shirts back    | [Job work](/tally/doc/inventory/job-work)                                      |
| See what is pending with job workers, file ITC-04      | [Job work reports and ITC-04](/tally/doc/inventory/job-work-reports)           |
| Take customer orders and follow them to the bill       | [Order processing](/tally/doc/inventory/order-processing)                      |
| Count the godown and correct the books                 | [Physical stock count](/tally/doc/inventory/physical-stock)                    |
| Know when to buy more                                  | [Reorder levels](/tally/doc/inventory/reorder-levels)                          |

## Where the inventory masters are

1. From the Gateway press `C` (Create), `A` (Alter) or `H` (Chart of Accounts). The **List of Masters** opens.
2. Under **Inventory Masters** press the highlighted letter: `K` Stock Group, `T` Stock Category, `I` Stock Item,
   `U` Unit, `O` Godown.
3. Or press `Alt+G` and type the label, for example **Create Stock Item** or **List of Godowns**.

![List of Masters with the Inventory Masters block: Stock Group, Stock Category, Stock Item, Unit, Godown](/tally-doc/shots/masters-list-of-masters.webp)

Inside any form, a field with a list ("Under", "Units", "Godown") takes `Alt+C` to create the missing master on the
spot. It opens as "… Creation (Secondary)"; `Ctrl+A` saves it and puts it into the field.

## Switches in F11 (Company Features)

Press `F11` on the Gateway. The **Inventory** block has these switches:

| F11 switch                        | What it gives you                                                        |
| --------------------------------- | ------------------------------------------------------------------------ |
| Maintain Inventory                | Stock groups, items, units, godowns and every stock voucher and report.  |
| Integrate Accounts with Inventory | Closing stock in the Balance Sheet comes from the stock items.           |
| Enable multiple Godowns           | A **Godown** column in vouchers and in the opening balance of each item. |
| Enable multiple Price Levels      | Price levels, price lists and party price levels.                        |
| Enable Batches                    | "Maintain in batches" in the item and a **Batch** field in vouchers.     |
| Enable Order Processing           | Sales and purchase orders, order books and outstandings.                 |
| Enable Job Order Processing       | Job Work Out / In Orders, Material Out / In and the job work reports.    |

> **Good to know:** A new company has Maintain Inventory, multiple Godowns and Order Processing on. Switching a
> feature off only hides its fields and reports; what you entered is kept.

## Next steps

- [Example: stock setup for a garment unit](/tally/doc/inventory/garment-setup) — The whole setup in the right order, with real names.
- [Create a stock item](/tally/doc/inventory/create-stock-item) — Add your first item with GST and opening stock.
- [Stock Summary](/tally/doc/reports/stock-summary) — See quantity and value of every item.
- [Stock journal](/tally/doc/vouchers/stock-journal) — Move stock between godowns or record production.
