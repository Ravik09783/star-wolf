---
title: Cash Flow and Funds Flow
description: Month by month, where money came from and went: cash and bank in Cash Flow, working capital in Funds Flow, with drill-down.
order: 100
keywords: [cash flow, funds flow, inflow, outflow, nett flow, paisa kahan gaya, monthly cash, working capital movement]
goto: [Cash Flow, Funds Flow]
screens: [report.cash-flow, report.funds-flow]
keys: [F2, Alt+F2, Alt+F1, Alt+F5, Shift+Enter, Ctrl+H, Enter]
---

Both reports show, for each month, how much money came **in** (Inflow), how much went **out** (Outflow) and the
difference (**Nett Flow**). They differ in what counts as "money":

- **Cash Flow** counts cash and bank: ledgers under Cash-in-Hand, Bank Accounts and Bank OD A/c. It answers "why
  is the bank balance lower although we made a profit?"
- **Funds Flow** counts working capital: every ledger under Current Assets and Current Liabilities (stock,
  debtors, creditors, bank, cash…). It shows how the money tied up in running the business moved.

> **Why:** Profit is not cash. A profitable month can empty the bank if customers have not paid yet. These
> reports show that gap.

## Open it

- Gateway → `D` (Display More Reports) → `C` (Cash Flow) or `F` (Funds Flow).
- `Alt+G`, type **Cash Flow** or **Funds Flow**, `Enter`.

## What you see

![Cash Flow of the sample company: one line per month with Inflow, Outflow and Nett Flow, and a Grand Total](/tally-doc/shots/reports-cash-flow.webp)

| Column          | Meaning                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| **Particulars** | The months of the period (April … March).                                                                      |
| **Inflow**      | Money that came into cash / bank (or into working capital) during the month.                                   |
| **Outflow**     | Money that went out.                                                                                           |
| **Nett Flow**   | Inflow − Outflow. **Dr** = more came in than went out (balance grew); **Cr** = the month cost you money.       |
| **Grand Total** | Totals of the period. In the sample year the cash Nett Flow is ₹16,89,655 Dr: cash and bank grew by that much. |

## Drill down

1. Highlight a month and press `Enter`. The **Cash Flow Summary** (or Funds Flow Summary) of that month opens:
   inflow and outflow by **group** (Sundry Debtors, Sundry Creditors, Direct Expenses, Indirect Expenses…), each
   opened to its **ledgers**. The heading shows the month's dates; **Nett Flow** is at the bottom.
2. `Alt+F1` switches to **Condensed** (groups only); `Shift+Enter` opens or closes one group.
3. Highlight a ledger and press `Enter`: its [Ledger Vouchers](/tally/doc/reports/ledger-vouchers) for that month
   open. `Esc` returns.

In the sample's April, Sundry Debtors brought in ₹2,00,500 (receipts from Nagpur Textile Traders and Surat Style
Hub) while Direct Expenses, Indirect Expenses and Sundry Creditors took out ₹4,99,195: a Nett Flow of ₹2,98,695
Cr.

## Keys

| Key                 | What it does                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `Enter`             | Month → its summary; ledger → its vouchers; group → open / close.                                     |
| `F2` / `Alt+F2`     | Change the period (months shown).                                                                     |
| `Alt+F1` / `Alt+F5` | Detailed / Condensed, on the month summary.                                                           |
| `Shift+Enter`       | Open or close the highlighted group, on the month summary.                                            |
| `Ctrl+H`            | **Change View**: Balance Sheet, P&L, Trial Balance, Ratio Analysis, the other flow report, Dashboard. |

## If something goes wrong

- **Every month is empty.** No cash or bank ledger has entries in the period, or the ledgers are not under the
  standard groups (Cash-in-Hand, Bank Accounts, Bank OD A/c). Check each bank ledger's _Under_.
- **Contra entries inflate both sides.** Moving money from cash to bank is an outflow from one and inflow to the
  other; the Nett Flow is unaffected.

## Next steps

- [Cash/Bank Book](/tally/doc/reports/cash-bank-book) — Cash and bank ledgers with opening, transactions and closing.
- [Ratio Analysis](/tally/doc/reports/ratio-analysis) — Liquidity, profitability and turnover ratios in one report.
- [Dashboard: the Cash In/Out Flow tile](/tally/doc/reports/dashboard) — Tiles with the key figures of the company at a glance.
