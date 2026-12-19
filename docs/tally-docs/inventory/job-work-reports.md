---
title: Job work reports and ITC-04
description: Order books, material registers, pending orders, stock with job workers, consumption against the BoM, and the ITC-04 return with JSON and Excel export.
order: 130
keywords: [job work reports, order book, material register, job work outstandings, stock with job worker, stock of principal, job work analysis, wastage, itc-04, itc 04, job work return, challan, half yearly]
goto: [Job Work Out Order Book, Job Work In Order Book, Material Out Register, Material In Register, Job Work Out Order Outstandings, Job Work In Order Outstandings, Stock with Job Worker, Stock of Principal, Job Work Analysis, ITC-04]
screens: [report.jw-order-book, report.jw-material-register, report.jw-outstanding, report.jw-stock, report.jw-analysis, report.itc04]
keys: [F5, F8, Alt+F1, F2, Alt+F2, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Ctrl+L, Alt+E, Alt+X, Enter]
---

Once you send material out with [job work vouchers](/tally/doc/inventory/job-work), these reports answer the
questions a production manager asks every morning: what did we send, what came back, what is still pending, and did
the stitching unit waste fabric.

## Open them

- Gateway → `D` (Display More Reports) → `N` (Statements of Inventory) → `J` (Job Work Reports), then the letter of
  the report. The **Job Work Reports** entry shows only when `F11` → **Enable Job Order Processing** is on.
- Or `Alt+G` and the report name below.
- Inside any of them, `Ctrl+H` (Change View) lists the others.

The examples use one order: 200 Men's Formal Shirts to **Raj Stitching Works**, all material sent, 180 shirts back.

## The reports

| Report                              | What it shows                                                                                               | Its own keys                                  |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **Job Work Out Order Book**         | Every Job Work Out Order: date, party, Order No., Due on, quantity, rate, value.                            | `Alt+F1` condensed / detailed                 |
| **Job Work In Order Book**          | The same for orders you took as a job worker.                                                               | `Alt+F1`                                      |
| **Material Out Register**           | Every Material Out line: Vch No., Order No., **Type** (Sent…), **Godown**, quantity, value.                 | `F5` Material In, `Alt+F1`                    |
| **Material In Register**            | Every Material In line: **Received** shirts and **Consumed** components, with godowns.                      | `F5` Material Out, `Alt+F1`                   |
| **Job Work Out Order Outstandings** | Per job worker and order: **Ordered**, **Sent**, **Received**, **Consumed**, **Returned**, **Pending**.     | `F5` In / Out, `F8` all orders / pending only |
| **Job Work In Order Outstandings**  | The same from the job worker's side.                                                                        | `F5`, `F8`                                    |
| **Stock with Job Worker**           | Your material lying at each job worker's godown, with rate and value. It is in your closing stock.          | `F5` Stock of Principal                       |
| **Stock of Principal**              | A principal's material in your "Third party stock with us" godowns. Not in your closing stock.              | `F5` Stock with Job Worker                    |
| **Job Work Analysis**               | Consumption vs Bill of Materials per order: **As per BoM**, **Actual**, **Variance**, **Var %**, **Value**. | `F5` In / Out                                 |
| **ITC-04**                          | The GST return of goods sent to and received from job workers.                                              | `F5`, `Alt+E`, `Alt+X`                        |

In the example, the outstandings show the shirt line **Ordered** 200, **Received** 180, **Pending** 20, and the
fabric **Sent** 320 Mtr, **Consumed** 288 Mtr, **Pending** 32 Mtr. **Stock with Job Worker** shows those 32 Mtr of
fabric, 15 boxes of buttons and 20 labels at **Raj Stitching Works**, worth ₹3,202.20.

## Keys in every job work report

| Key                | What it does                                                  |
| ------------------ | ------------------------------------------------------------- |
| `F2` / `Alt+F2`    | Change the period or date.                                    |
| `Ctrl+H`           | Change View: jump to another job work report.                 |
| `Ctrl+J`           | Exception Reports: Negative Stock, Job Work Out Outstandings. |
| `Ctrl+F` / `Alt+F` | Filter the rows / change the filter.                          |
| `Ctrl+L`           | Save the view ("View saved.").                                |
| `Enter`            | Open the voucher or order under the line.                     |

## ITC-04

A manufacturer who sends inputs to a job worker files **ITC-04**: Table 4 lists what was sent, Table 5A what came
back. The app builds both from Material Out and Material In.

1. `Alt+G`, **ITC-04**, `Enter`. The heading shows **Return Period** (for example 1-Oct-26 to 31-Mar-27,
   Half-yearly) and your GSTIN.
2. **4. Inputs / capital goods sent to job worker**: one line per item sent, with **GSTIN of Job Worker**,
   **Challan No.**, **Challan Date**, **Quantity** and **Taxable Value**.
3. **5A. Goods received back from job worker**: the items received, with the job worker's challan (DC-77).
4. `F5` switches **Half-yearly** ↔ **Quarterly**; `F2` moves to another period.
5. `Alt+E` saves the JSON for the GST portal ("ITC-04 JSON saved (….json)."); `Alt+X` saves an Excel file.

> **Good to know:** The **GSTIN of Job Worker** column comes from the job worker's ledger. Check it there before
> you export.

> **Note:** The annual ITC-04 for businesses with turnover up to ₹5 crore is not a separate view yet. Use the two
> half-yearly periods of the year.

## If something goes wrong

- **Job Work Reports is missing from Statements of Inventory**: turn on `F11` → **Enable Job Order Processing**.
- **No pending job work orders.**: everything is received, or press `F8` to see all orders.
- **No principal's stock with us. Mark the godown "Third party stock with us".**: Stock of Principal is empty
  because no godown has that flag.
- Fabric shows with the job worker after the shirts came back: the Material In received fewer pieces than ordered,
  so the material for the rest is still pending. That is correct until the next Material In.

## Next steps

- [Job work](/tally/doc/inventory/job-work) — The entries behind these reports.
- [Stock Summary](/tally/doc/reports/stock-summary) — Stock with job workers is part of your closing stock.
- [GST returns – export JSON](/tally/doc/gst/export-json) — The other GST returns and their JSON files.
