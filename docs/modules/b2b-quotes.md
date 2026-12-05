# Module: B2B — RFQ quotes, samples, enquiries, business accounts

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** wholesale buying: request-for-quote (RFQ) wizard → staff quotation → buyer accepts → B2B order
with proforma and advance payment; paid samples before bulk; enquiry inbox; B2B account approval and credit.

## Routes

| Route                                                                                                                           | File                                           |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| RFQ wizard (block `quote-form`, used on `/bulk-order` and CMS pages)                                                            | `components/blocks/quote-form/*` (lazy-loaded) |
| Enquiry / dealership / catalog form (block `contact-form`)                                                                      | `components/blocks/contact-form/*`             |
| `/quote/[token]` (guest view of a quotation)                                                                                    | `app/[locale]/(public)/quote/[token]/page.tsx` |
| Account: `/account/quotes` (+`[id]`), `/account/samples`, `/account/business`                                                   | `app/[locale]/(account)/account/**`            |
| Admin: `/admin/quotes` (+`[id]`), `/admin/samples` (+`[id]`), `/admin/enquiries` (+`[id]`), `/admin/customers` (+`b2b`, `[id]`) | `app/[locale]/(admin)/admin/**`                |

## Code map

| Path                                     | Role                                                                                                       |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `lib/quotes/schema.ts`                   | jsonb shapes on `quotes` + RFQ input (isomorphic), limits                                                  |
| `lib/quotes/actions.ts`                  | RFQ: product picker, file upload (`quote-files` bucket), `submitQuoteRequestAction`                        |
| `lib/quotes/service.ts` (512L)           | CONTRACT: `priceQuoteRequest`, `saveQuotation`, `sendQuotation`, `convertQuoteToOrder`, `expireQuoteIfDue` |
| `lib/quotes/buyer-actions.ts`            | Accept (→ B2B order + proforma → advance), reject, messages                                                |
| `lib/quotes/{access,totals}.ts`          | Guest access by token; `quotationTotals` (the only quote totals code)                                      |
| `lib/samples/{actions,service}.ts`       | Request / pay / respond to a sample; staff verification                                                    |
| `lib/enquiries/{actions,schema}.ts`      | Public enquiry form action                                                                                 |
| `lib/admin/quotes*.ts`                   | Admin pipeline: move, assign, price from tiers, save / send quotation, convert                             |
| `lib/admin/samples*.ts`, `enquiries*.ts` | Admin sample workflow; enquiry inbox (reply, assign, status, notes)                                        |
| `lib/admin/customers*.ts`                | Customer list, B2B approval, credit terms, GSTIN review                                                    |
| `lib/pricing/tiers.ts`                   | `buildQuoteLines`, `customizationCost`                                                                     |
| `components/b2b/*`                       | `QuoteDetail`, `QuoteActions`, `SampleCard`, `SampleForms`, `AddressFields`                                |

## Data and states

`quotes` (request items, lines, charges, files as jsonb), `quote_messages`, `samples`, `enquiries`,
`enquiry_replies`, `profiles` (role `b2b`, business fields, credit), `production_jobs`.

- `quote_status`: new, in_review, quoted, negotiating, accepted, rejected, expired, converted.
- `sample_status`: requested, paid, dispatched, approved, rejected.
- `enquiry_type`: general, bulk, custom, complaint, dealership, catalog · `enquiry_status`: new, replied, closed, spam.

## Rules

- B2B prices are GST-exclusive; quotation totals only via `quotationTotals()`.
- A converted quote becomes an order through `convertQuoteToOrder` (uses `createOrder`); advance amount comes from
  `amountRequiredToConfirm` ([orders-payments.md](orders-payments.md)).
- Public forms: rate limit + bot check. Every state change calls `notify` (`quote.*`, `sample.status`, `enquiry.*`, `b2b.*`).

## Tests

`npx vitest run tests/unit/tiers.test.ts` · e2e: `tests/e2e/backend/rfq-quote-order.spec.ts`, `tests/e2e/demo/bulk-order.spec.ts`.

Related: [orders-payments.md](orders-payments.md), [catalog.md](catalog.md), [notifications.md](notifications.md).
