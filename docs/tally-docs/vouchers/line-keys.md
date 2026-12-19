---
title: Keys on the item and ledger lines
description: Move through item and ledger lines fast, end a list, set Dr or Cr, remove a line, repeat a narration and open a master from the field you are in.
order: 220
keywords: [voucher keys, item lines, ledger lines, end of list, remove line, Ctrl+D, narration, Ctrl+R, Alt+R, Dr Cr, By To, Ctrl+Enter, Alt+S, stock query, Alt+C, shortcut]
screens: [voucher.entry]
keys: [Enter, Up, Down, Ctrl+D, Ctrl+R, Alt+R, Ctrl+Enter, Alt+C, Alt+S, d, c, Space, Esc, Ctrl+A]
---

Most of a voucher is lines: item lines (Name of Item, Godown, Quantity, Rate, Amount) and ledger lines
(Particulars and Amount). This page lists the keys that make those lines quick. The basics of moving between fields
are on [Voucher screen basics](/tally/doc/vouchers/voucher-basics).

## The rhythm of a line

1. Type a few letters of the item or ledger, `Enter` on the highlighted name.
2. `Enter` through Godown, Quantity, Rate (pre-filled from the item's standard price) and Amount. Quantity × Rate
   gives Amount; type an Amount instead and the Rate is worked out.
3. After the Amount the cursor drops to a new blank line.
4. When you have no more lines, press `Enter` on the blank line (or pick **♦ End of List** from the list).

> **Good to know:** After the last item line the GST lines (for example **Output CGST** and **Output SGST**) are
> added for you and the cursor moves to the ledger lines. After the last ledger line the bill-wise box opens (when
> the party keeps bills) and then the cursor goes to **Narration**.

## Keys on a line

| Key           | What it does                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Enter`       | Next field. On an amount it first opens what that ledger needs (see below). On a blank line it ends the list.                                          |
| `Up` / `Down` | In a name field with the list open: move the highlight. Elsewhere: previous / next field.                                                              |
| `Ctrl+D`      | Removes the line the cursor is on. A blank line always stays for the next entry.                                                                       |
| `Alt+C`       | Creates the missing master (ledger, item, godown) from the field. What you typed becomes its name; save it with `Ctrl+A` and you are back on the line. |
| `Ctrl+Enter`  | Alters the master in the current field (the party, a ledger, the item or the godown). Save it with `Ctrl+A` and you return.                            |
| `Alt+S`       | **Stock Query** of the item on the line (or it asks **Name of Stock Item**): stock in each godown, rates, recent vouchers.                             |

### `Enter` on an amount opens what the ledger needs

Only when that ledger needs it, `Enter` on an amount opens, in this order:

- the foreign-currency bill settlement (a party in another currency),
- **Bill-wise Details** (a party that keeps bills), see [Bill-wise details](/tally/doc/vouchers/bill-wise),
- **Cost Allocation** (a ledger with cost centres on),
- **Bank Allocations** (a bank ledger: cheque or UTR details), see [Allocations](/tally/doc/vouchers/allocations),
- **TDS / TCS Details** (a ledger with TDS or TCS on).

In double entry mode, once the debits equal the credits, `Enter` jumps straight to **Narration**.

## Dr and Cr in double entry

In Journal, and in Payment, Receipt or Contra when single entry is off (`Ctrl+H`), each line starts with **By**
(debit) or **To** (credit), or **Dr** / **Cr** if F12 says so.

| Key        | What it does in the By/To (Dr/Cr) column |
| ---------- | ---------------------------------------- |
| `d` or `b` | Sets Dr (By).                            |
| `c` or `t` | Sets Cr (To).                            |
| `Space`    | Switches between the two.                |

Other letters are ignored. The next line takes the side that balances the voucher, and its amount is pre-filled
with the difference.

## Narration

| Key      | What it does                                                                                                                                        |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Ctrl+R` | Copies the narration of the last voucher of this type and moves to Narration. In a new Payment it fills, for example, "Being bank charges debited." |
| `Alt+R`  | Copies the last narration used with this party. Pick the party first, or you see "Select the party first (Alt+R retrieves its last narration)."     |

With nothing to copy you see "No previous narration found." A voucher type can switch narration off; then you see
"Narration is not allowed in …".

## Amounts in another currency

When multiple currencies are on (F11), type an amount like `$1,000@83.25`: the currency symbol, the amount, `@`
and the rate. The rupee value is worked out. See [Foreign currency in a voucher](/tally/doc/vouchers/multi-currency).

## If something goes wrong

- **"Move to an item line to remove it (Ctrl+D)."** or **"Move the cursor to a line to remove it (Ctrl+D)."**: put
  the cursor on the line first.
- **The name you want is not in the list**: press `Alt+C` to create it, or check you are in the right field (a
  Sales ledger is not offered as a party).
- **"The Account ledger cannot be used again in Particulars"** and **"The party ledger cannot be used again below"**:
  a ledger cannot be on both sides of the same voucher.

## Next steps

- [Voucher screen basics](/tally/doc/vouchers/voucher-basics) — Fields, saving and switching type.
- [Bill-wise details](/tally/doc/vouchers/bill-wise) — The box that opens after a party amount.
- [Common mistakes and fixes](/tally/doc/vouchers/troubleshooting) — Messages you may see and what to do.
