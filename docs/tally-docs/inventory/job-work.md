---
title: Job work (send out, get back)
description: Send fabric and trims to a stitching unit, get finished shirts back, and know what is still with the job worker — or do job work for a principal.
order: 120
keywords: [job work, job worker, fabricator, stitching unit, karigar, material out, material in, job work out order, job work in order, principal, challan, third party, F10, outsourcing]
screens: [voucher.entry, voucher.other]
keys: [F11, F10, Enter, Ctrl+A, Esc]
---

**Job work** is when another unit processes your material: you send cut fabric and trims to **Raj Stitching
Works**, they stitch, and shirts come back. The fabric never stops being yours, so the books must show it as
"your stock, lying with the job worker" until it returns as shirts.

The app follows TallyPrime's **Job Order Processing** with four voucher types:

| Voucher            | When                                                       | Stock effect                                                                         |
| ------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Job Work Out Order | You place the order: 200 shirts, due on a date.            | None (a promise, like a purchase order).                                             |
| Material Out       | You send the fabric and trims.                             | Moves them to the job worker's godown. Still yours.                                  |
| Material In        | Shirts come back.                                          | Shirts into your godown; the materials used are consumed at the job worker's godown. |
| Job Work In Order  | You are the job worker and take an order from a principal. | None.                                                                                |

> **Why:** At any time you can see how much fabric is with each stitching unit, how many shirts are pending, and
> whether they used more fabric than the Bill of Materials allows. ITC-04 for GST is built from the same entries.

## Before you start

1. `F11` → **Enable Job Order Processing**: `Y`, `Ctrl+A`. The four voucher types appear in `F10` under **Order
   Vouchers** and **Inventory Vouchers**.
2. The job worker's ledger exists (the sample has **Raj Stitching Works** under Sundry Creditors).
3. A godown with the **same name**, **Our stock with third party** = Yes. See [Godowns](/tally/doc/inventory/godowns).
4. A [Bill of Materials](/tally/doc/inventory/bill-of-materials) for the finished item (optional, but it fills the
   components for you).

![F11 Company Features with Enable Job Order Processing set to Yes](/tally-doc/shots/inventory-f11-job-work.webp)

## Step 1: Job Work Out Order

1. `V` (Vouchers), then `F10`. Type "Job Work Out", `Enter` on **Job Work Out Order**.
2. **Party A/c name**: "Raj Stitching", `Enter`. **Job worker's godown** fills with **Raj Stitching Works**. `Enter`.
3. **Nature of processing**: `Stitching`, `Enter`. **Reference no.**: `JW-101`, `Enter`.
4. **Finished Goods (to be received)**: **Name of Item** "Men's Formal", `Enter`; **Due on** `Enter` (or a date);
   **Quantity** `200`, `Enter`. **Rate** suggests the standard cost (226.00); `Enter` through **Amount**.
5. **Components (to be sent)** fills from the BoM: 320 Mtr **Cotton Poplin Fabric**, 150 **Shirt Buttons 14L**,
   200 **Woven Labels**. Add or change lines if this order differs.
6. `Ctrl+A`. "Job Work Out Order No. 1 saved."

## Step 2: Material Out (send the material)

1. In the voucher screen press `F10`, type "Material Out", `Enter`.
2. **Party A/c name**: "Raj Stitching", `Enter`.
3. **Order No.**: type `1` and press `Enter`. Only orders with something still to send are listed. The label of the
   next field becomes **Job worker's godown**, and **Material Sent** fills with what the order still needs.
4. `Enter` on **Job worker's godown**. **Challan / Reference no.**: your delivery challan number, `DC-45`, `Enter`.
5. Check the **Godown** of each line: it is where the goods leave from. The fabric is in the **Factory**, so change
   the first line from **Main Location** to **Factory**.
6. `Ctrl+A`. "Material Out No. 1 saved."

Without an order (**Order No.** = **♦ Not Applicable**) the field is called **Destination godown** and the voucher
simply moves the goods there.

## Step 3: Material In (shirts come back)

1. `F10`, "Material In", `Enter`. **Party A/c name**: "Raj Stitching", `Enter`. **Order No.**: `1`, `Enter`.
2. **Job worker's godown** and **Nature of processing** come from the order: `Enter` past both. **Challan /
   Reference no.**: the job worker's challan, `DC-77`, `Enter`.
3. **Received (finished goods, unused components, scrap)**: **Men's Formal Shirt** 200 Pcs into **Main Location**
   is filled. If only 180 came back, change **Quantity** to `180`. The **Rate** is the material cost per shirt
   (161.46).
4. **Components Consumed (at job worker's godown)** follows the quantity: 288 Mtr fabric, 135 boxes of buttons,
   180 labels. Add a line in the first grid for unused fabric they return, or for scrap.
5. `Ctrl+A`. "Material In No. 1 saved."

The rest (20 shirts, 32 Mtr fabric…) stays pending on the order until the next Material In.

> **Good to know:** These vouchers move stock only. The job worker's **bill for stitching** is a separate entry: a
> [Purchase](/tally/doc/vouchers/purchase) or [Journal](/tally/doc/vouchers/journal) to a ledger such as **Job Work
> Charges** (Direct Expenses), credit **Raj Stitching Works**.

## When you are the job worker (Job Work In)

Some units stitch for brands. The brand (the **principal**) sends you its fabric; it is not your stock.

1. Make a godown named like the principal with **Third party stock with us** = Yes (visible once job order
   processing is on). Its stock is left out of your stock totals and closing stock.
2. **Job Work In Order**: **Party A/c name** (the principal), **Principal's godown** (filled), **Reference no.**,
   then **Finished Goods (to be delivered)** and **Principal's Components (to be received)**.
3. **Material In** against the order: the principal's material received into that godown.
4. **Material Out** against the order: **Finished Goods (delivered to the principal)** and **Principal's Material
   Consumed**.

Your stitching charge is a [sales invoice](/tally/doc/vouchers/sales-invoice) for the service.

## If something goes wrong

- **No Job Work vouchers in F10**: `F11` → **Enable Job Order Processing** is off.
- **Job worker's godown** stays **♦ Not Applicable**: no godown has exactly the party's name. Pick one or create it
  with `Alt+C`.
- **Order No.** does not list the order: it has nothing pending, or it belongs to another party.
- **Enter at least one stock item.** / **Quantity of … cannot be zero.**: a grid line has no item or quantity.
- **Negative stock** on Material Out: the **Godown** column points to a place that does not hold the material.

## Next steps

- [Job work reports and ITC-04](/tally/doc/inventory/job-work-reports) — What is pending, what is with whom, and the GST return.
- [Bill of Materials](/tally/doc/inventory/bill-of-materials) — The recipe the order uses.
- [Other vouchers (F10)](/tally/doc/vouchers/other-vouchers) — Find and activate voucher types.
