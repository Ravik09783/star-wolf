# Module: Notifications (e-mail, WhatsApp, in-app) and scheduled jobs

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** one call, `notify(event)`, fans out to e-mail (Resend + React Email), WhatsApp (Cloud API
templates or click-to-chat links), in-app bells (customer and staff) and staff alerts. Also unsubscribe and cron jobs.

## Code map

| Path                                                                      | Role                                                                                                      |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `lib/notifications/index.ts`                                              | `notify(event)`: fire and forget, never throws                                                            |
| `lib/notifications/events.ts`                                             | The event contract (types)                                                                                |
| `lib/notifications/dispatch.ts`                                           | Event → handler                                                                                           |
| `lib/notifications/handlers-orders.ts` (731L)                             | order / payment / refund / return / review / OTP handlers                                                 |
| `lib/notifications/handlers-b2b.ts` (654L)                                | quote / sample / enquiry / B2B account / abandoned cart handlers                                          |
| `lib/notifications/routing.ts`                                            | Pure rules: language, preferences, marketing vs transactional, staff recipients                           |
| `lib/notifications/deliver.tsx`                                           | `mail(Template, props)`, `wa(...)`, `deliverToCustomer`, `alertStaff`                                     |
| `lib/notifications/context.ts`                                            | Loads settings/order/quote once per event; e-mail brand context (logo = Star Wolf emblem unless uploaded) |
| `lib/notifications/{email,whatsapp,whatsapp-templates,whatsapp-links}.ts` | Resend sender; WhatsApp API + template names; wa.me links                                                 |
| `lib/notifications/{links,suppression,log,paths}.ts`                      | Signed unsubscribe links, marketing suppression, `message_log`, site paths                                |
| `lib/notifications/actions.ts`                                            | Customer bell data, notification preferences                                                              |
| `emails/*.tsx`                                                            | React Email templates; `emails/components.tsx` = shared layout (ink header, logo)                         |
| `components/notifications/*`, `components/admin/NotificationBell.tsx`     | Customer bell + preferences form; staff bell                                                              |
| `app/api/unsubscribe`, `app/[locale]/(public)/unsubscribe`                | Unsubscribe endpoint and page                                                                             |

## Events

`order.placed order.status order.dispatched order.production order.otp payment.received payment.submitted
payment.rejected payment.overdue refund.processed return.requested return.status review.request quote.received
quote.sent quote.accepted quote.rejected quote.message sample.status enquiry.received enquiry.reply b2b.applied
b2b.approved b2b.rejected cart.abandoned`. Add one: type in `events.ts` → handler → route in `dispatch.ts` → template.

## Data

`notifications`, `notification_reads`, `message_log`, `email_suppressions`; settings key `notifications`.

## Scheduled jobs (Vercel Hobby: one cron)

`vercel.json` runs **only** `/api/cron/run-all` daily at 03:30 UTC; it calls `reconcile-payments`, `abandoned-carts`,
`daily-summary`, `overdue-reminders` and `/api/preview/publish-scheduled` in parallel. Each still checks
`Authorization: Bearer $CRON_SECRET` (`lib/security/cron.ts`). Details: [DEPLOYMENT.md §8](../DEPLOYMENT.md).

## Env

`RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `STAFF_ALERT_EMAILS`, `WHATSAPP_CLOUD_API_TOKEN`,
`WHATSAPP_PHONE_NUMBER_ID`, `CRON_SECRET`. Without them, sending is skipped quietly.

## Known issue

`@react-email/components` is deprecated; React Email 6 moved everything into the `react-email` package (5 files
import it). Migration needs the owner's OK (package.json change).

## Tests

`npx vitest run tests/unit/notifications-routing.test.ts tests/unit/notifications-dispatch.test.ts tests/unit/notifications-emails.test.ts`.

Related: [orders-payments.md](orders-payments.md), [b2b-quotes.md](b2b-quotes.md).
