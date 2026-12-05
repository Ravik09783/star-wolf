# Module: Shipping & dispatch

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** shipping charges and delivery estimates (global rules + state zones + PIN rules), PIN-code
lookup, courier integration (Shiprocket, Delhivery, or manual), shipment creation, labels, tracking updates.

## Routes

| Route                                                     | File                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| `/admin/dispatch` (ready queue, in transit, RTO)          | `app/[locale]/(admin)/admin/dispatch/page.tsx`                       |
| `/admin/settings/shipping` (zones, PIN rules, test quote) | `app/[locale]/(admin)/admin/settings/shipping/page.tsx`              |
| Courier tracking webhook                                  | `app/api/webhooks/shipping/route.ts`                                 |
| Product page PIN check                                    | `components/catalog/product/PincodeCheck.tsx` → `checkPincodeAction` |

## Code map

| Path                                            | Role                                                                                                                               |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `lib/shipping/rules.ts`                         | `findZone`, `quoteShipping`, `estimateDeliveryDates`; pure, unit-tested                                                            |
| `lib/shipping/config.ts`                        | `getShippingConfig()`: Settings → Shipping + active zones                                                                          |
| `lib/shipping/pincode.ts`                       | `lookupPincode`, `getPincodeRule`, state name normalisation (drives GST place of supply)                                           |
| `lib/shipping/provider.ts`                      | Courier contract + `getShippingProvider()` chosen by `SHIPPING_PROVIDER`                                                           |
| `lib/shipping/{shiprocket,delhivery,manual}.ts` | Courier adapters and status normalisation                                                                                          |
| `lib/shipping/service.ts` (751L)                | CONTRACT: `createShipmentForOrder`, `recordManualShipment`, `markDispatched`, `applyTrackingUpdate`, `syncTracking`, `batchLabels` |
| `lib/shipping/actions.ts`                       | `checkPincodeAction`                                                                                                               |
| `lib/admin/dispatch*.ts`                        | Dispatch screen reads and actions                                                                                                  |
| `lib/admin/settings/actions.ts`                 | Save zones / PIN rules, `testShippingQuote`                                                                                        |
| `lib/india/states.ts`                           | States with GST codes, `guessStateFromPincode`                                                                                     |

## Data

`shipments` (`shipment_status`: pending, label_created, pickup_scheduled, in_transit, out_for_delivery, delivered,
delivery_failed, rto_initiated, rto_delivered, cancelled), `shipping_zones`, `pincode_rules`; settings key `shipping`.

## Env

`SHIPPING_PROVIDER` (shiprocket | delhivery | manual), `SHIPROCKET_EMAIL/PASSWORD/PICKUP_LOCATION/WEBHOOK_TOKEN`,
`DELHIVERY_API_TOKEN/PICKUP_NAME/WEBHOOK_TOKEN`. `manual` needs no API.

## Rules

- Charges/ETAs come only from `quoteShipping()` via `getShippingConfig()`; after settings changes `invalidate(CACHE_TAGS.shipping)`.
- Tracking updates move orders through `transitionOrder()` (dispatched → out_for_delivery → delivered).

## Tests

`npx vitest run tests/unit/shipping-rules.test.ts`.

Related: [orders-payments.md](orders-payments.md), [cart-checkout.md](cart-checkout.md).
