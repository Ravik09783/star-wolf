---
title: Excel and CSV templates
description: Every sheet and column the Excel and CSV imports understand, with a sample row for each.
order: 50
keywords: [template, columns, excel, csv, header, ledgers sheet, stock items sheet, vouchers sheet, groups, units, godowns, cost centres, sample row, format, layout]
screens: [data.import]
keys: [Alt+T]
---

Press `Alt+T` on the import screen to download the template. This page lists what each sheet and column means, so
you can also use your own sheet: a header is recognised by its template name **or** by the other names listed under
_What to enter_. Anything else can be mapped on screen (see [Import from Excel](/tally/doc/data/excel-import)).

> **Good to know:** Columns marked **Required** must have a value in every row. Everything else may be left blank.

## Workbook layout

- **Masters-Template.xlsx** has one sheet per type: Groups, Ledgers, Units, Godowns, Stock Groups, Stock Items,
  Cost Centres. Delete the sheets you do not need, or leave them empty.
- **Vouchers-Template.xlsx** has one sheet: Vouchers. You may add a Ledgers or Stock Items sheet to the same
  workbook; they are imported first.
- Each sheet has the title and a one-line hint above the header row; the import finds the header row by itself.
- Sheet names tell the import what a sheet holds: _Ledgers_ / _Parties_ / _Chart of Accounts_, _Stock Items_ /
  _Items_ / _Products_, _Vouchers_ / _Day Book_ / _Entries_, and so on. Otherwise the headers decide.

## Groups

| Field                      | What to enter                                                                             | Example        |
| -------------------------- | ----------------------------------------------------------------------------------------- | -------------- |
| Name                       | **Required.** Group name. Also accepted: Group Name, Group                                | Export Debtors |
| Under                      | Parent group, or `Primary`. Also: Parent, Under Group, Parent Group                       | Sundry Debtors |
| Nature                     | Assets / Liabilities / Income / Expenses — only for primary groups. Also: Nature of Group | Expenses       |
| Alias                      | Second name                                                                               |                |
| Affects Gross Profit       | Yes / No. Also: Gross Profit                                                              | Yes            |
| Behaves like a Sub-Ledger  | Yes / No. Also: Sub-Ledger                                                                | No             |
| Nett Debit/Credit Balances | Yes / No. Also: Nett Balances                                                             | No             |
| Used for Calculation       | Yes / No                                                                                  | No             |

```text filename="Groups sheet"
Name            | Under              | Nature
Export Debtors  | Sundry Debtors     |
Factory Costs   | Primary            | Expenses
```

## Ledgers

| Field                 | What to enter                                                                                     | Example              |
| --------------------- | ------------------------------------------------------------------------------------------------- | -------------------- |
| Name                  | **Required.** Ledger (account) name. Also: Ledger Name, Ledger, Account Name, Party Name          | Sharma Textiles      |
| Under                 | **Required.** An existing group. Also: Group, Parent, Group Name, Under Group                     | Sundry Debtors       |
| Opening Balance       | Balance on the books-beginning date; Indian grouping is fine. Also: Opening, Opening Bal, Balance | 25,000               |
| Dr/Cr                 | `Dr` or `Cr`; a negative amount also means Cr. Also: DrCr, Type, Side, Dr Cr                      | Dr                   |
| Alias                 | Second name                                                                                       |                      |
| Mailing Name          | Name printed on invoices                                                                          | Sharma Textiles      |
| Address               | Postal address (new lines allowed). Also: Address 1                                               | 12 MG Road, Surat    |
| State                 | State name                                                                                        | Gujarat              |
| Country               | Default India                                                                                     | India                |
| Pincode               | PIN code. Also: PIN, Pin Code, Postal Code                                                        | 395003               |
| Phone                 | Also: Mobile, Telephone, Contact Number                                                           | 9800000000           |
| E-mail                | Also: Email                                                                                       | accounts@example.com |
| PAN                   | 10-character PAN. Also: PAN/IT No, PAN No                                                         | ABCDE1234F           |
| GSTIN                 | 15-character GSTIN. Also: GSTIN/UIN, GST No, GST Number                                           | 24ABCDE1234F1Z5      |
| GST Registration Type | Regular / Composition / Unregistered / Consumer / SEZ / Overseas. Also: Registration Type         | Regular              |
| Maintain Bill-wise    | Yes to track each bill (parties). Also: Bill-wise, Billwise, Maintain balances bill-by-bill       | Yes                  |
| Credit Period (Days)  | Days allowed before a bill is overdue. Also: Credit Period, Credit Days                           | 30                   |
| Bank Account No.      | For bank ledgers. Also: Account No, A/c No, Account Number                                        | 50100012345678       |
| IFSC Code             | Also: IFSC                                                                                        | HDFC0001234          |
| Bank Name             |                                                                                                   | HDFC Bank            |

```text filename="Ledgers sheet"
Name                  | Under           | Opening Balance | Dr/Cr | State   | GSTIN           | GST Registration Type | Maintain Bill-wise | Credit Period (Days)
Sharma Textiles       | Sundry Debtors  | 25000           | Dr    | Gujarat | 24ABCDE1234F1Z5 | Regular               | Yes                | 30
HDFC Bank Current A/c | Bank Accounts   | 150000          | Dr    |         |                 |                       | No                 |
```

The CSV ledger template (Import Masters → **CSV — Ledgers**) has exactly these columns in this order.

## Units

| Field          | What to enter                                                               | Example |
| -------------- | --------------------------------------------------------------------------- | ------- |
| Symbol         | **Required.** Short name used in vouchers. Also: Unit, Unit Name, UOM, Name | Pcs     |
| Formal Name    | Full name. Also: Formal                                                     | Pieces  |
| Decimal Places | 0 to 4. Also: Decimals, Number of Decimal Places                            | 0       |
| UQC            | GST unit code. Also: Unit Quantity Code, GST UQC                            | PCS     |
| Type           | Simple or Compound. Also: Unit Type                                         | Simple  |
| First Unit     | Compound only                                                               | Box     |
| Conversion     | Compound only                                                               | 12      |
| Second Unit    | Compound only (Box of 12 Pcs)                                               | Pcs     |

```text filename="Units sheet"
Symbol | Formal Name | Decimal Places | UQC
Pcs    | Pieces      | 0              | PCS
Mtr    | Metres      | 2              | MTR
```

## Godowns

| Field   | What to enter                                                                | Example                 |
| ------- | ---------------------------------------------------------------------------- | ----------------------- |
| Name    | **Required.** Godown (store place) name. Also: Godown, Godown Name, Location | Bhiwandi Godown         |
| Under   | Parent godown or `Primary`. Also: Parent, Under Godown                       | Primary                 |
| Alias   | Second name                                                                  |                         |
| Address |                                                                              | Plot 14, MIDC, Bhiwandi |

## Stock Groups

| Field          | What to enter                                                                                  | Example |
| -------------- | ---------------------------------------------------------------------------------------------- | ------- |
| Name           | **Required.** Stock group name. Also: Stock Group, Group Name                                  | Shirts  |
| Under          | Parent stock group or `Primary`. Also: Parent                                                  | Primary |
| Alias          | Second name                                                                                    |         |
| Add Quantities | Yes if items in it share a unit and can be totalled. Also: Should quantities of items be added | Yes     |
| HSN/SAC        | HSN code for the whole group. Also: HSN                                                        | 6205    |
| GST Rate (%)   | GST rate for the whole group. Also: GST Rate                                                   | 5       |

## Stock Items

| Field            | What to enter                                                                            | Example               |
| ---------------- | ---------------------------------------------------------------------------------------- | --------------------- |
| Name             | **Required.** Item name. Also: Item Name, Stock Item, Item, Product                      | Cotton Shirt - Blue M |
| Under            | Stock group (created if missing). Also: Stock Group, Group                               | Shirts                |
| Category         | Stock category (created if missing). Also: Stock Category                                | Men                   |
| Units            | Unit symbol (created if missing). Also: Unit, UOM, Base Unit                             | Pcs                   |
| Alias            | Second name                                                                              |                       |
| Part No.         | Your code / SKU. Also: Part No, Part Number, SKU                                         | SH-BL-M               |
| Description      | Free text                                                                                | Blue cotton shirt, M  |
| HSN/SAC          | HSN code. Also: HSN, HSN Code, SAC                                                       | 6205                  |
| GST Rate (%)     | Also: GST Rate, GST %, Tax Rate, Rate of Tax                                             | 5                     |
| Taxability       | Taxable / Exempt / Nil Rated. Also: Taxability Type                                      | Taxable               |
| Opening Quantity | Stock on the books-beginning date. Also: Opening Qty, Qty, Quantity                      | 120                   |
| Opening Rate     | Cost per unit. Also: Rate                                                                | 350                   |
| Opening Value    | Quantity × Rate when left blank. Also: Value, Amount                                     | 42000                 |
| Reorder Level    | Warn when stock falls below this                                                         | 20                    |
| MRP              | Printed price                                                                            | 999                   |
| Godown           | Where the opening stock is (not in the template; map it). Also: Opening Godown, Location | Bhiwandi Godown       |

```text filename="Stock Items sheet"
Name                  | Under  | Category | Units | Part No. | HSN/SAC | GST Rate (%) | Taxability | Opening Quantity | Opening Rate | Opening Value | Reorder Level | MRP
Cotton Shirt - Blue M | Shirts | Men      | Pcs   | SH-BL-M  | 6205    | 5            | Taxable    | 120              | 350          | 42000         | 20            | 999
Denim Fabric          | Fabric |          | Mtr   |          | 5209    | 5            | Taxable    | 500              | 180          |               |               |
```

The CSV item template (Import Masters → **CSV — Stock Items**) has these columns, without Godown.

## Cost Centres

| Field    | What to enter                                                      | Example      |
| -------- | ------------------------------------------------------------------ | ------------ |
| Name     | **Required.** Cost centre name. Also: Cost Centre, Cost Center     | Surat Branch |
| Under    | Parent cost centre or `Primary`. Also: Parent                      | Primary      |
| Category | Cost category (blank = Primary Cost Category). Also: Cost Category | Branches     |
| Alias    | Second name                                                        |              |

## Vouchers

One row per **ledger line** or **item line**. Rows with the same Voucher Type + Date + Voucher No. make one voucher;
a row with those three blank continues the voucher above.

| Field          | What to enter                                                                                                         | Example         |
| -------------- | --------------------------------------------------------------------------------------------------------------------- | --------------- |
| Voucher Type   | **Required.** An existing type: Sales, Purchase, Receipt, Payment, Journal, Contra… Also: Vch Type, Type              | Sales           |
| Date           | **Required.** dd-mm-yyyy. Also: Voucher Date, Vch Date                                                                | 01-04-2026      |
| Voucher No.    | Number; blank = next number of the type. Also: Voucher Number, Vch No., Number                                        | XL-1            |
| Reference      | Supplier invoice no. and the like. Also: Reference No., Ref No., Supplier Invoice No., Invoice No.                    | INV/22/104      |
| Party          | Party ledger of a Sales / Purchase invoice. Also: Party A/c Name, Party Name, Party Ledger                            | Rahul Garments  |
| Ledger         | Ledger of this line. Also: Ledger Name, Particulars, Account, Account Name                                            | Kurta Sales     |
| Dr/Cr          | `Dr` or `Cr`. Also: Dr Cr, DrCr, Side                                                                                 | Cr              |
| Amount         | Line amount (negative = Cr). Also: Ledger Amount                                                                      | 1,18,000.00     |
| Debit / Credit | Two columns instead of Dr/Cr + Amount (not in the template). Also: Debit Amount, Dr Amount / Credit Amount, Cr Amount | 1,18,000.00     |
| Stock Item     | Item of this line (inventory voucher). Also: Item, Item Name, Product                                                 | Cotton Kurta    |
| Quantity       | Also: Qty, Billed Qty                                                                                                 | 100             |
| Rate           | Also: Item Rate                                                                                                       | 1,000           |
| Value          | Quantity × Rate when blank. Also: Item Value, Item Amount                                                             | 1,00,000        |
| Godown         | Godown of the item line. Also: Location                                                                               | Bhiwandi Godown |
| Bill Type      | New Ref / Agst Ref / Advance / On Account (bill-wise parties). Also: Type of Ref, Bill Type of Ref, Ref Type          | New Ref         |
| Bill Name      | Bill reference name. Also: Bill Ref, Against Bill                                                                     | XL-1            |
| Narration      | Free text. Also: Remarks                                                                                              | Kurtas, 100 pcs |

```text filename="Vouchers sheet"
Voucher Type | Date       | Voucher No. | Ledger          | Dr/Cr | Amount      | Narration
Sales        | 01-04-2026 | XL-1        | Rahul Garments  | Dr    | 1,18,000.00 | Kurtas, 100 pcs
             |            |             | Kurta Sales     | Cr    | 1,18,000.00 |
Receipt      | 01-04-2026 | XL-R1       | Cash            | Dr    | 5000        |
             |            |             | Rahul Garments  | Cr    | 5000        |
```

An item line of a sales invoice: fill **Party** on the first row, then one row per item with **Stock Item**,
**Quantity**, **Rate** and the sales **Ledger**. The import needs a sales or purchase ledger on each item row
(_"no sales / purchase ledger for item … — fill Ledger on the row"_ otherwise).

## Next steps

- [Import from Excel](/tally/doc/data/excel-import) — The import screen, Map Columns and row errors.
- [CSV and JSON import](/tally/doc/data/csv-json-import) — The same ledger and item columns as CSV.
- [Import problems and their fixes](/tally/doc/data/troubleshooting-import) — Every row error and what to do.
