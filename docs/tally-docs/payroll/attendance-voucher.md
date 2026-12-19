---
title: Attendance voucher
description: Record each month's days absent, days present, overtime or pieces stitched per employee, by hand or with Attendance Auto Fill.
order: 60
keywords: [attendance voucher, attendance entry, absent, present, leave, pieces, production, hajri, attendance auto fill, ctrl+f, f10]
goto: [Attendance Voucher]
screens: [voucher.entry]
keys: [Alt+G, F10, F2, Ctrl+F, Enter, Ctrl+D, Alt+C, Ctrl+Enter, Ctrl+A, Esc]
---

An **attendance voucher** stores the month's counts for each employee: 2 days _Absent_, 640 _Pieces Stitched_,
26 days _Present_. It posts nothing to your accounts; the payroll voucher reads it when it works out pay heads that
are _On Attendance_ or _On Production_.

> **Why:** Without it, Basic Pay cannot be cut for days absent and piece-rate workers get nothing for their pieces.
> Enter it **before** the payroll voucher of the same month.

## Enter attendance by hand

1. Press `Alt+G`, type **Attendance Voucher**, press `Enter`. (In voucher entry it is in `F10` Other Vouchers.)
   The screen title is _Attendance Voucher Creation_.
2. Press `F2` and type the date, for example `30-11-2026`, `Enter`. The voucher counts for the month of this date.
3. **Name of Employee**: type `Sunita` and press `Enter`.
4. **Attendance Type**: type `Absent`, `Enter`. **Value**: `2`, `Enter`. The **Unit** column shows _Days_.
5. Next line for the same employee: `Pieces`, `Enter`, `640`, `Enter` (unit _Pcs_).
6. On the empty line pick `♦ End of List` (just press `Enter`): the cursor goes to the next employee.
7. When all employees are done, press `Enter` on the empty employee line. The cursor goes to **Narration**.
8. Type a note such as `November absences and pieces` and press `Enter`. Press `Y` at **Accept ?**.

| Name of Employee / Attendance Type | Value | Unit |
| ---------------------------------- | ----: | ---- |
| **Sunita Devi** (Tailor)           |       |      |
| Absent                             |     2 | Days |
| Pieces Stitched                    |   640 | Pcs  |

## Fill everyone at once (Attendance Auto Fill)

1. In a new attendance voucher press `Ctrl+F`. The **Attendance Auto Fill** box opens.
2. **Attendance/Production type**: pick one, for example `Present`. `Enter`.
3. **Employee group**: `♦ All Items` or one group, `Enter`.
4. **Value**: it starts with the days in the month (30 for November). Change it if needed and press `Enter`.
5. Every employee of the group gets one line with that value, and the cursor jumps to Narration. Change the value of
   anyone who was different (click it and type), then save as above.

> **Good to know:** Auto fill is most useful when Basic Pay counts **Present** days: fill 30 for everyone, then
> lower the few who were absent. If Basic Pay counts **Absent** days, skip auto fill and type only the absentees.

## Other keys

| Key          | What it does                                                               |
| ------------ | -------------------------------------------------------------------------- |
| `Ctrl+D`     | Removes the highlighted line (or the whole employee on the employee line). |
| `Alt+C`      | On the employee or attendance-type field: create one in a small window.    |
| `Ctrl+Enter` | Alter the employee or attendance type under the cursor.                    |
| `F2`         | Change the date.                                                           |
| `Esc`        | Leave; asks **Quit ?** when something was typed.                           |

To change a saved attendance voucher, open it from the **Day Book** or from Gateway → `D` → `P` Payroll Reports
→ `G` **Attendance Register**, then press `Enter` on it.

## If something goes wrong

- **"Voucher type not found."** Payroll is not enabled. See [Enable payroll](/tally/doc/payroll/enable-payroll).
- **The payroll still pays the full month.** The attendance voucher is dated in another month, or Basic Pay is
  not _On Attendance_ with _Absent_ as its "without pay" type. Check the date and the [pay head](/tally/doc/payroll/pay-heads).
- **Basic Pay is zero.** Basic Pay counts _Present_ days and no attendance was entered for that employee.

## Next steps

- [Payroll voucher](/tally/doc/payroll/payroll-voucher) — Work out the month's salaries.
- [Payroll reports](/tally/doc/payroll/payroll-reports) — Check the Attendance Sheet.
- [Attendance and production types](/tally/doc/payroll/attendance-types) — Add Overtime Hours or another count.
