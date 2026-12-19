---
title: CMP-08 and GSTR-4 (composition)
description: For a composition dealer: the quarterly CMP-08 statement with interest, the annual GSTR-4, the category rate, reverse charge marking and the JSON working files.
order: 190
keywords: [composition, cmp-08, cmp08, gstr-4, gstr4, quarterly, 1%, manufacturer, trader, restaurant, service, interest section 50, reverse charge, alt+r, f12 category, f4 quarter, due date]
goto: [CMP-08, GSTR-4]
screens: [report.cmp08, report.gstr4]
keys: [F4, F12, Alt+E, Alt+R, Ctrl+J, Ctrl+H]
---

A composition dealer does not charge GST on bills. Instead it pays a flat rate on its turnover every quarter
(CMP-08) and files one annual return (GSTR-4). The app computes both from the sales and purchase vouchers.

> **Good to know:** CMP-08 has no offline tool and no late fee, but interest at 18% a year runs from the day
> after the due date. The screen shows the due date, the days late and the interest.

## Set the company up

1. In Company Alteration (`Alt+K` → `A` → Statutory Details) set **Registration type** to **Composition**.
2. Open CMP-08 and press `F12` (Configure). Pick the **Composition Category**:

| Field                | What to enter                                                                                                                                                      | Example                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| Composition Category | `Manufacturer (other than notified goods)` 1%, `Trader (taxable supplies of goods)` 1%, `Restaurant service (no alcohol)` 5%, `Supplier of services (s.10(2A))` 6% | Manufacturer (other than notified goods) |

Until you pick one the app assumes 1% of the turnover in the State and lists an exception.

For a **Regular** company both screens show a message instead of numbers: "Sample Garments Pvt. Ltd. is not
registered under the composition scheme … A regular taxpayer files GSTR-1 and GSTR-3B instead." `Enter` opens
the company GST details.

![CMP-08 screen of the sample company, a regular dealer, explaining that only a composition dealer files it](/tally-doc/shots/gst-composition.webp)

## CMP-08 (quarterly)

Press `Alt+G`, type `CMP-08`, `Enter` (or Gateway → `D` → `G` → `8`). The top shows **Quarter** (Apr-Jun 2026),
**Due Date** (18-Jul-26: the 18th after the quarter), **Composition** (category and rate) and **Exceptions**.

| Row of Table 3                                                           | How it is computed                                                                                                                |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| 1 Outward supplies (including exempt supplies)                           | Sales minus credit notes of the quarter, taxed at the category rate (traders: taxable supplies only), split half CGST, half SGST. |
| 2 Inward supplies attracting reverse charge including import of services | Purchases marked reverse charge (`Alt+R`) and imports of services, at the normal GST rate of the goods or services.               |
| 3 Tax payable (1+2)                                                      | The sum.                                                                                                                          |
| 4 Interest payable, if any, as per section 50                            | 18% a year per head on tax paid after the due date and on tax still unpaid, up to the company's current date.                     |

Below it: **Tax paid**, **Interest paid**, **Late fee paid** (from Stat Payments made with `Ctrl+F`), **Balance
tax payable** and **Balance interest payable**. `Enter` on a row opens its vouchers or the payments list, which
shows Days Late and Interest per payment.

| Key      | Action                                                                                                                                                                                       |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `F4`     | Select Quarter (this year's and last year's, each with its due date).                                                                                                                        |
| `F12`    | Composition Category.                                                                                                                                                                        |
| `Ctrl+J` | Exceptions: category not set, invalid supplier GSTIN, HSN missing, and the like.                                                                                                             |
| `Alt+E`  | Export a **JSON working copy** of Table 3 (`CMP08_<GSTIN>_<MMYYYY>.json`). CMP-08 is filed online on the portal by typing the figures; this file is not uploaded.                            |
| `Alt+R`  | In a voucher list (`Enter` on a row): mark or unmark the highlighted purchase as **reverse charge**. Only purchases from Indian suppliers; the message confirms "reverse charge applicable". |
| `Ctrl+H` | Change View: CMP-08, GSTR-4, the other GST reports.                                                                                                                                          |

## GSTR-4 (annual)

Press `Alt+G`, type `GSTR-4`, `Enter` (or Gateway → `D` → `G` → `G`). The top shows the **Financial Year**, the
**Due Date** (30 June after the year; 30 April for years before 2024-25), the category and exceptions.

- **Table 4**: 4A inward from registered suppliers, 4B inward from registered suppliers under reverse charge,
  4C inward from unregistered suppliers, 4D import of services, plus debit/credit notes (CDNR, CDNUR). `Alt+R`
  on a 4A purchase moves it to 4B.
- **Table 5**: the four CMP-08 statements of the year added up.
- **Table 6**: outward supplies rate-wise (tax paid on turnover).
- **Table 8**: tax payable versus paid (from Stat Payments) with the balance.
- `Alt+E` exports `GSTR4_<GSTIN>_<FY>.json`.

> **Warning:** The GSTR-4 JSON layout is the app's best reconstruction of the portal's offline tool (marked
> ASSUMED in the code). Open it in the GSTR-4 offline tool and check it before uploading; if the tool refuses it,
> type the figures from the screen instead.

## Not available yet

- Reverse charge on a purchase can be set only from these two screens (`Alt+R`), not in the voucher editor, the
  ledger form or Tally XML import.
- Import of goods (IGST paid at customs) is not part of CMP-08 / GSTR-4 and is left out.

## If something goes wrong

- **"Composition category is not set: 1% of the turnover in the State is assumed (F12: Configure)"**: press `F12`.
- **"Reverse charge applies to purchases from Indian suppliers only."**: `Alt+R` was pressed on a sale or an import.
- **Interest keeps growing**: the tax is unpaid. Record the payment with `Ctrl+F` in a Payment voucher for the
  quarter ([GST payment](/tally/doc/gst/gst-payment)).

## Next steps

- [Enable GST in the company](/tally/doc/gst/enable-gst) — Set the registration type to Composition.
- [GST payment, set-off and challans](/tally/doc/gst/gst-payment) — Record the quarterly payment.
- [GST in 5 minutes](/tally/doc/gst/gst-basics) — What composition means and who may opt for it.
