---
title: Stock Ageing Analysis
description: How long the closing stock has been lying: quantity and value of each group or item in age buckets you can change.
order: 300
keywords: [stock ageing, ageing analysis stock, old stock, slow moving, dead stock, non moving, purana maal, inventory age, ageing periods]
goto: [Stock Ageing Analysis]
screens: [report.stock-ageing, report.ageing-periods]
keys: [F2, Alt+F2, F4, Alt+C, Ctrl+H, Ctrl+J, Ctrl+F, Alt+F, Ctrl+L, Enter]
---

Stock Ageing Analysis splits the closing stock by **how long ago it came in**. Fresh stock sits in the 0–45 days
bucket; stock that has not moved for half a year sits in "> 180 days". The older the bucket, the more likely the
stock needs a discount sale or a write-down.

> **Why:** Last season's prints do not sell at this season's price. The value in the oldest bucket is money
> waiting to be lost.

## Open it

- Gateway → `D` → `N` (Statements of Inventory) → `A` (Stock Ageing Analysis).
- `Alt+G`, type **Stock Ageing Analysis**, `Enter`.

## What you see

![Stock Ageing Analysis of the sample company: stock groups with total closing quantity and value split into 0-45, 45-90, 90-180 and over 180 days buckets](/tally-doc/shots/reports-stock-ageing.webp)

| Column                                                                | Meaning                                                                       |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Particulars**                                                       | Stock groups; `Enter` opens a group to its items.                             |
| **Total Closing** Quantity / Value                                    | The closing stock as on the To date (same as the Stock Summary).              |
| **0–45 days**, **45–90**, **90–180**, **> 180 days** Quantity / Value | The part of the closing stock that came in that many days before the To date. |

Age is counted from the inward date of the stock still in hand (first in, first out: the oldest receipts are
treated as used first). Opening stock counts as older than the period start.

## Steps: change the buckets

1. Press `Alt+C` (**Ageing Periods**). A box opens: "Each period ends after the days given (blank ends the
   list)".
2. Type the end day of each period: **Period 1 up to (days)** 30, **Period 2** 60, **Period 3** 90, **Period 4** 180. Leave a period blank to have fewer buckets.
3. Press `Ctrl+A`. The columns change; the setting stays while the report is open.

| Field                     | What to enter                                  | Example |
| ------------------------- | ---------------------------------------------- | ------- |
| **Period 1 up to (days)** | End of the newest bucket.                      | 30      |
| **Period 2 up to (days)** | End of the next bucket (larger than period 1). | 60      |
| **Period 3 up to (days)** | Next.                                          | 90      |
| **Period 4 up to (days)** | Last; everything older goes to "> days".       | 180     |

## Keys

| Key                | What it does                                    |
| ------------------ | ----------------------------------------------- |
| `Enter`            | Group → its items.                              |
| `F4`               | **Stock Group**: one group (♦ Primary for all). |
| `Alt+C`            | **Ageing Periods** box (above).                 |
| `F2` / `Alt+F2`    | The To date is the day the age is counted to.   |
| `Ctrl+F` / `Alt+F` | Filter.                                         |
| `Ctrl+H`, `Ctrl+J` | Change View; Exception Reports.                 |
| `Ctrl+L`           | Save View.                                      |

> **Good to know:** This is about stock. The ageing of unpaid customer bills is a different report:
> [Ageing Analysis (Bills)](/tally/doc/reports/ageing-analysis).

## If something goes wrong

- **Everything is in the oldest bucket.** The company was created with opening stock and few purchases since;
  opening stock has no inward date, so it is treated as oldest.
- **A fast-selling item shows old stock.** Sales were booked from a different godown or batch than the receipts,
  so the old lot was never "used". Check the godown on the vouchers.

## Next steps

- [Stock Summary](/tally/doc/reports/stock-summary) — The total closing stock these buckets add up to.
- [Movement Analysis](/tally/doc/reports/movement-analysis) — Which items move and which do not.
- [Batch Summary](/tally/doc/reports/batch-summary) — Lots with expiry dates.
