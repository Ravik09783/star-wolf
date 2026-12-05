# Module: Cart & checkout

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** retail and bulk carts (guest or signed in), coupons, GST-correct pricing, checkout with
Razorpay / bank transfer (UPI) / COD, order confirmation and public order tracking.

## Routes

| Route                                   | File                                                    |
| --------------------------------------- | ------------------------------------------------------- |
| `/cart`                                 | `app/[locale]/(public)/cart/page.tsx`                   |
| `/checkout`                             | `app/[locale]/(public)/checkout/page.tsx`               |
| `/checkout/pay/[orderId]` (pay / retry) | `app/[locale]/(public)/checkout/pay/[orderId]/page.tsx` |
| `/order/[orderNumber]` (confirmation)   | `app/[locale]/(public)/order/[orderNumber]/page.tsx`    |
| `/track` (order number + phone)         | `app/[locale]/(public)/track/page.tsx`                  |

## Code map

| Path                                                                     | Role                                                                                                                |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `lib/cart/server.ts`                                                     | Cart cookie/token, `resolveVisitor`, `ensureCart`, counts                                                           |
| `lib/cart/service.ts`                                                    | CONTRACT used by checkout: `buildCartView`, `getCartView`, `lineNeedsQuote`, `markCartConverted`                    |
| `lib/cart/actions.ts`                                                    | Add item, bulk size matrix, upload design file, qty, remove, coupon                                                 |
| `lib/cart/{customization,summary,events}.ts`                             | Bulk customization (print/embroidery), cart coupon check, header badge event                                        |
| `lib/checkout/actions.ts` (726L)                                         | `getCheckoutSummaryAction`, `placeOrderAction`, `startPaymentAction`, `confirmRazorpayPaymentAction`, bank transfer |
| `lib/checkout/calc.ts`                                                   | Checkout price calculation, PURE (unit-tested)                                                                      |
| `lib/checkout/pricing.ts`                                                | `priceCheckout` (state from PIN lookup for GST place of supply)                                                     |
| `lib/checkout/coupons.ts`                                                | `loadCouponForBuyer`, `redeemCoupon`, `releaseCoupon`                                                               |
| `lib/checkout/access.ts`                                                 | Who may open pay/confirmation pages: owner, staff, or signed link token                                             |
| `lib/checkout/{orders,methods,order-view,schema}.ts`, `track-action.tsx` | Amount due now, available methods, order view, Zod, `/track` action                                                 |
| `lib/pricing/{gst,coupons}.ts`                                           | `computeTotals()` (the only totals code), `evaluateCoupon`                                                          |
| `components/checkout/*`                                                  | `CheckoutForm`, `PayOnline` + `useRazorpay`, `BankTransferForm`, `CodConfirm`, `PaymentWatcher`                     |
| `components/catalog/cart/*`                                              | `CartLines`, `CouponForm`                                                                                           |

## Data

`carts` (`kind`: retail | bulk, guest token), `cart_items` (customization jsonb), `coupons`
(`percent | flat | free_shipping`), `coupon_redemptions`, then `orders` via SQL `create_order` (see
[orders-payments.md](orders-payments.md)). Settings used: `commerce`, `shipping`, `bank`, `customization`.

## Flow

cart → `/checkout` (contact, address, PIN → state) → `placeOrderAction` → `createOrder()` (atomic) →
payment: **Razorpay** (`startPaymentAction` → Razorpay order → popup → `confirmRazorpayPaymentAction`; the verified
webhook is the source of truth), **bank transfer / UPI** (proof upload, staff verifies), or **COD** (+ COD fee) →
`/order/[orderNumber]`. Bulk lines that need a quote go to the RFQ flow ([b2b-quotes.md](b2b-quotes.md)).

## Rules

- Never compute totals outside `computeTotals()` / `calc.ts`. Stored amounts are taxable values.
- Public actions: `rateLimit()` + `checkBot()` (honeypot, form time, optional Turnstile).
- Guests reach their order only with the signed token from `lib/checkout/access.ts`.

## Tests

`npx vitest run tests/unit/checkout-pricing.test.ts tests/unit/gst.test.ts tests/unit/coupons.test.ts` ·
e2e: `tests/e2e/backend/retail-purchase.spec.ts`, `bank-transfer.spec.ts`, `tests/e2e/demo/bulk-order.spec.ts` ·
manual: [PAYMENTS-TEST-CHECKLIST.md](../PAYMENTS-TEST-CHECKLIST.md).

Related: [orders-payments.md](orders-payments.md), [shipping.md](shipping.md), [catalog.md](catalog.md).
