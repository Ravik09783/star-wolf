---
title: Attendance and production types
description: Create Present, Absent and production types such as Pieces Stitched, so salaries can follow days worked or pieces made.
order: 30
keywords: [attendance type, production type, present, absent, leave, leave without pay, lop, pieces, piece rate, units, hajri, chutti, attendance production]
goto: [Create Attendance/Production Type, Alter Attendance/Production Type, Display Attendance/Production Type, List of Attendance/Production Types]
screens: [attendanceType.create, attendanceType.alter, attendanceType.display, attendanceType.list]
keys: [Alt+G, Enter, Ctrl+A, Alt+C, Alt+D, Ctrl+Enter, Ctrl+Q, Esc]
---

An **attendance type** is something you count for each employee every month: days present, days absent (leave
without pay), overtime hours. A **production type** counts work done, such as pieces stitched. Pay heads read these
counts: _Basic Pay_ can be cut for days absent, and a _piece rate_ pay head multiplies the pieces by a rate.

> **Why:** A garment unit often pays tailors partly by the day and partly by the piece. With one _Absent_ type and
> one _Pieces Stitched_ type, the month's attendance voucher has only a few lines, and the payroll works out the rest.

## The three kinds

| Attendance type             | Counts                                  | Used by a pay head as                                                     |
| --------------------------- | --------------------------------------- | ------------------------------------------------------------------------- |
| Attendance / Leave with Pay | Days present, paid leave (unit: Days)   | _Attendance/leave with pay_: pay = rate × these days ÷ days in the month  |
| Leave without Pay           | Days absent without pay (unit: Days)    | _Attendance/leave without pay_: pay = rate × (days − these) ÷ days        |
| Production                  | Pieces, hours, metres (unit you choose) | _Production type_ of an **On Production** pay head: pay = rate × quantity |

> **Good to know:** If Basic Pay counts **Present** days, you must enter attendance for every employee every month,
> or Basic Pay comes out as zero. If it counts **Absent** days instead, you enter only the people who were absent;
> everyone else gets the full month. Most small units choose _Absent_.

## Create a type

1. `Alt+G` → **Create Attendance/Production Type** (or Gateway → `C` → `A`).
2. **Name**: `Absent`, `Enter`. **(alias)**: `Enter`. **Under**: `Primary`, `Enter`.
3. **Attendance type**: a list opens with _Attendance / Leave with Pay_, _Leave without Pay_ and _Production_. Pick
   _Leave without Pay_ and press `Enter`. **Period type** shows _Days_.
4. Press `Ctrl+A`. The form clears for the next one.
5. Now a production type: **Name** `Pieces Stitched`, `Enter`, `Enter`, `Enter`. **Attendance type**: type `Prod`,
   `Enter`. **Unit**: the _List of Units_ opens (Days, Hrs, Nos, Pcs, Kgs, Mtrs …). Pick `Pcs` and press `Enter`.
   You can also type a unit that is not in the list.
6. `Ctrl+A`, then `Esc`.

![Attendance/Production Type Creation for Pieces Stitched with the list of units open](/tally-doc/shots/payroll-attendance-type-create.webp)

| Field           | What to enter                                                                    | Example           |
| --------------- | -------------------------------------------------------------------------------- | ----------------- |
| Name, (alias)   | What you count.                                                                  | `Pieces Stitched` |
| Under           | Primary, or another type to group them (for example _Leave_ above _Sick Leave_). | `Primary`         |
| Attendance type | Attendance / Leave with Pay, Leave without Pay, or Production.                   | `Production`      |
| Unit            | Production only: the unit shown in the voucher and the reports. Default `Nos`.   | `Pcs`             |
| Period type     | Attendance types only: always _Days_.                                            | `Days`            |

## Alter, display or list

`Alt+G` → **List of Attendance/Production Types** shows Name, Attendance Type and Unit. Type to search, `Enter`
alters, `Ctrl+Enter` displays, `Alt+C` creates, `Ctrl+Q` leaves. **Alter Attendance/Production Type** and **Display
Attendance/Production Type** ask for the name first.

## If something goes wrong

- **"Cannot delete: a pay head is calculated on this attendance type."** Change the pay head first.
- **"Cannot delete: this attendance type is used in attendance vouchers."** Keep it; it is part of past months.
- **"Cannot delete: other attendance types are under this one."** Move the sub-types first.

## Next steps

- [Pay heads](/tally/doc/payroll/pay-heads) — Make Basic Pay follow _Absent_ and a piece rate follow _Pieces Stitched_.
- [Attendance voucher](/tally/doc/payroll/attendance-voucher) — Enter the month's counts.
- [Employees and groups](/tally/doc/payroll/employees) — The people you count for.
