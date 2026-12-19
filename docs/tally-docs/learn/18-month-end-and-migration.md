---
title: 18. Month-end, year-end and moving from TallyPrime
description: A month-end checklist, the year-end steps and how the new year starts, and how to bring books from TallyPrime and send them back with Tally XML.
order: 180
keywords: [month end, year end, closing, checklist, new financial year, 31 march, tallyprime, tally xml, import, export, migration, data transfer, mahina band, saal band]
---

> **In this chapter:**
>
> - A month-end checklist you can follow in under an hour.
> - The extra steps at year-end, and how the new year starts.
> - Bring a company from TallyPrime into this app.
> - Send your books back to TallyPrime (or to your CA) as Tally XML.

## Why this matters

Daily entries keep the books moving; the month-end routine keeps them **right**. Small errors found every month take
minutes to fix; found at year-end they take days, and GST returns already filed may have to be corrected. And if your
CA works in TallyPrime, you need to move the books between the two without retyping anything.

## The month-end checklist

Do these in order, for the month just ended. Set the period first: `Alt+F2`, From `1-11-26`, To `30-11-26`.

| #   | Check                           | How                                                                         | Chapter |
| --- | ------------------------------- | --------------------------------------------------------------------------- | ------- |
| 1   | Every bill is in                | Count your paper bills against the Day Book (`K`) for the month.            | 6, 7    |
| 2   | Payments matched to bills       | **Bills Receivable** and **Bills Payable**: no paid bill still open.        | 8, 11   |
| 3   | Bank agrees                     | **Bank Reconciliation** for each bank; Balance as per Bank = statement.     | 16      |
| 4   | Stock agrees                    | Count the godown; compare with **Stock Summary**; check **Negative Stock**. | 12      |
| 5   | Salaries and their dues         | Payroll voucher; PF, ESI by the 15th, TDS by the 7th (Stat Payment).        | 14, 15  |
| 6   | GST filed and paid              | GSTR-1 (Uncertain = 0) by the 11th; GSTR-3B and payment by the 20th.        | 13      |
| 7   | Books balance and look sensible | **Trial Balance** and **Profit & Loss** for the month.                      | 10      |
| 8   | A safe copy                     | `Alt+Y` → `B`, and move the file off the computer.                          | 17      |

> **Good to know:** Tick the list on paper and keep it in the month's bill file. When your CA or a GST officer asks
> months later, you can show that the month was checked.

## Year-end: the extra steps (March)

1. Do the month-end checklist for March.
2. **Depreciation** on machines, furniture and computers: one journal each (chapter 9).
3. **Expenses due but not paid** (March electricity, audit fee): a journal debiting the expense and crediting a
   provision or the party, so the cost falls in the right year.
4. **Physical stock** on 31 March: count everything, and record differences with a **Physical Stock** voucher so the
   closing stock in the Balance Sheet is true.
5. GST year-end: reconcile the year's GSTR-1 and 3B with the books, plan GSTR-9, renew your LUT if you export.
6. Give your CA the year: open **Trial Balance**, **Profit & Loss A/c** and **Balance Sheet** for 1-Apr to 31-Mar and
   export each with `Ctrl+E` (Excel or PDF), or send the whole company as Tally XML (below).
7. Take a backup and keep it forever, named for the year.

## How the new year starts

There is no "closing" step. The books simply continue:

1. Press `Alt+F2` and set the new period, for example From `1-4-27`, To `31-3-28`.
2. Open the Balance Sheet (`B`). Every asset and liability carries its closing balance into the new year, and **Profit &
   Loss A/c → Opening Balance** now holds all profit up to 31 March. The Profit & Loss report starts again from zero.
3. Masters (ledgers, items, employees) carry on unchanged. New entries are simply dated in the new year.

## Moving from TallyPrime

**In TallyPrime:** open the company, press `Alt+E` (Export) → **Masters**, set **File Format: XML (Data Interchange)**
and export (`Master.xml`). Then `Alt+E` → **Transactions** for the whole period (`Daybook.xml`).

**In this app:**

1. Press `Alt+O` (Import), then `O` (Open Tally File). Or `Alt+G`, **Open Tally File (Import XML)**.
2. **File to import**: press `Enter` and choose `Master.xml`. **Import as**: **New company**. `Ctrl+A`, then `Y`. The
   new company opens.
3. Repeat with `Daybook.xml`, **Import as: Merge into current company**.
4. Compare the **Trial Balance** here with the one in TallyPrime. They must match line by line.

## Sending the books back

1. `Alt+G`, type `Export in Tally`, press `Enter` on **Export in Tally Format (XML)**.
2. The screen shows the company, **Format: Tally XML (Data Interchange) — opens in TallyPrime**, **Export: Masters and
   Transactions**, **Vouchers: All vouchers**, the counts (48 ledgers, 27 stock items, 300 vouchers in the sample) and
   the file name.
3. Press `Ctrl+A` (then `Y`). The file lands in your Downloads folder.
4. In TallyPrime: `Alt+O` (Import) → **Masters**, choose the file; then `Alt+O` → **Transactions**, the same file.

![Export in Tally Format (XML) screen with Masters and Transactions, all vouchers and the record counts](/tally-doc/shots/learn-export-xml.webp)

## Checkpoint

**1. Which check catches a customer's cheque that bounced but was never entered?**

**Answer:** Bank reconciliation: the bank statement shows the return and the charges, your books do not, so Balance
as per Bank does not match the statement.

**2. It is 1 April. What must you do before entering the new year's first bill?**

**Answer:** Nothing special: finish March's checklist and take a backup. Change the period with `Alt+F2` to see the new
year's reports; the balances carry forward by themselves.

**3. Your CA uses TallyPrime. How do you send the whole year?**

**Answer:** **Export in Tally Format (XML)** with Masters and Transactions; the CA imports the file in TallyPrime with
`Alt+O`.

## You have finished the course

You can now set up a business, record its daily work, check it every month and read what the books say. Keep the
[Reference](/tally/doc/reference) section open for keys and words, and come back to any chapter when a task feels new.

## Next steps

- [Course overview](/tally/doc/learn) — All 18 chapters, to revise any one.
- [Moving between TallyPrime and this app](/tally/doc/data/move-from-tallyprime) — All three routes, and moving computers.
- [GST year-end](/tally/doc/gst/year-end) — The March and April GST checklist.
- [Keyboard shortcuts](/tally/doc/reference/shortcuts) — Every key on one page.
