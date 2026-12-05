# Module: Orders, payments, documents, returns, production

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** the order lifecycle after checkout: status machine, payment ledger (Razorpay, manual, refunds),
PDF documents (proforma, invoice, packing slip, credit note, quote), returns / exchanges / defect claims, and the
factory production board.

## Routes

| Route                                                                                                                  | File                                             |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Admin: `/admin/orders` (+`[id]`, `export`, `file`), `/admin/payments`, `/admin/returns` (+`[id]`), `/admin/production` | `app/[locale]/(admin)/admin/**`                  |
| Account: `/account/orders`, `/account/orders/[id]`, `/account/invoices`                                                | `app/[locale]/(account)/account/**`              |
| PDFs: `/api/documents/{invoice/[orderId], packing-slip/[orderId], credit-note/[refundId], quote/[quoteId]}`            | `app/api/documents/**`                           |
| Razorpay webhook                                                                                                       | `app/api/webhooks/razorpay/route.ts`             |
| Reconcile missed payments (cron, daily on Hobby)                                                                       | `app/api/cron/reconcile-payments/route.ts`       |
| Print, report exports                                                                                                  | `app/api/admin/print`, `app/api/admin/export/**` |

## Code map

| Path                                              | Role                                                                                                                               |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `lib/orders/state-machine.ts`                     | `ORDER_STATUSES`, `canTransition`, `nextStatuses`, labels; pure, unit-tested                                                       |
| `lib/orders/service.ts`                           | `createOrder` (SQL `create_order`), `transitionOrder`, `addOrderEvent`, `amountRequiredToConfirm`                                  |
| `lib/orders/customer-actions.ts`                  | Customer cancel, return request, feedback                                                                                          |
| `lib/payments/service.ts`                         | Ledger: `settleOrder`, `recordCapturedPayment`, `submitBankTransfer`, `verifyManualPayment`, `recordManualPayment`, `recordRefund` |
| `lib/payments/razorpay.ts`                        | Minimal REST client (no SDK), signature checks                                                                                     |
| `lib/payments/{reconcile,webhook-events,upi}.ts`  | Razorpay entity → ledger rows, webhook idempotency, UPI link/QR                                                                    |
| `lib/documents/{numbers,urls}.ts`                 | Gap-free number series (PI / INV / CN per year), document URLs                                                                     |
| `lib/pdf/{generate,documents,layout,access}.ts`   | pdf-lib builders (`documents.ts` 814L), layout engine, download authorisation                                                      |
| `lib/admin/orders.ts`, `orders-actions.ts` (543L) | Admin order reads and mutations (status, hold, cancel, COD confirm, payments, refunds)                                             |
| `lib/admin/returns*.ts`, `production*.ts`         | Returns workflow; production board (drag across stages)                                                                            |
| `components/orders/*`                             | `OrderTimeline`, `StatusBadge`, `OrderParts`                                                                                       |

## Data and states

Tables: `orders`, `order_items`, `order_events`, `payments`, `refunds`, `return_requests`, `production_jobs`,
`order_feedback`, `number_series`, `order_otps`, `webhook_events` (+ `shipments`, see [shipping.md](shipping.md)).
Private buckets: `payment-proofs`, `documents`, `returns`.

- `order_status`: pending_payment, payment_verification, confirmed, in_production, qc, packed, dispatched,
  out_for_delivery, delivered, cancelled, returned, refunded, on_hold.
- `payment_status`: created, pending, captured, failed, rejected, refunded · `payment_kind`: full, advance, balance, sample, other ·
  `payment_method`: razorpay, upi, bank_transfer, cod, cheque, cash, credit.
- `return_type`: return, exchange, defect_claim · `return_status`: requested, approved, rejected, received, refunded, exchanged, closed.
- `production_status`: queued, cutting, stitching, finishing, qc, packing, ready.

## Rules

- Status changes only through `transitionOrder()` (checks `canTransition`, writes `order_events`).
- `orders.amount_paid / balance_due` are derived by trigger from `payments` (`recompute_order_payment_totals`).
- An order becomes paid **only** via the verified Razorpay webhook or a staff-verified manual payment.
- Webhooks are idempotent on `(provider, event_id)`. Every change calls `notify(...)` (never throws).

## Tests

`npx vitest run tests/unit/state-machine.test.ts tests/unit/pdf.test.ts` · RLS: `tests/rls/functions.test.ts` ·
e2e: `tests/e2e/backend/retail-purchase.spec.ts`, `rfq-quote-order.spec.ts`.

Related: [cart-checkout.md](cart-checkout.md), [shipping.md](shipping.md), [notifications.md](notifications.md), [b2b-quotes.md](b2b-quotes.md).
