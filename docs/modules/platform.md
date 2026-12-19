# Module: Platform (cross-cutting infrastructure)

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it covers:** Supabase clients, env, `proxy.ts`, security helpers, caching, i18n, monitoring, analytics,
motion layer, design system and layout, brand assets, demo mode, deployment and crons.

## Code map

| Path                                                                                       | Role                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/supabase/{server,public,admin,client}.ts`                                             | As user (RLS) · anon cacheable · service role (server-only, bypasses RLS) · browser                                                                                                               |
| `lib/env.ts`                                                                               | Typed env (`publicEnv`, `serverEnv()`, `SITE_URL`, `isSupabaseConfigured`); dependency-free                                                                                                       |
| `proxy.ts`                                                                                 | Admin redirects (`redirects` table, 60 s cache) → locale → auth gates (`/account`, `/admin`; Tally exemption via `TALLY_PUBLIC`)                                                                  |
| `lib/security/rate-limit.ts`                                                               | Postgres-backed fixed window (`check_rate_limit`), `LIMITS`, `getClientIp`                                                                                                                        |
| `lib/security/bot.ts`                                                                      | Honeypot + form time + optional Turnstile (`checkBot`)                                                                                                                                            |
| `lib/security/tokens.ts`                                                                   | HMAC tokens (preview, unsubscribe, guest access), OTP hashing (`APP_SECRET`)                                                                                                                      |
| `lib/security/cron.ts`                                                                     | `rejectIfNotCron` (Bearer `CRON_SECRET`)                                                                                                                                                          |
| `lib/cache.ts`                                                                             | `CACHE_TAGS` (settings navigation translations pages page:<slug> products product:<slug> categories collections faqs blog testimonials reviews shipping redirects) + `invalidate()`               |
| `lib/i18n/{routing,messages,request,actions}.ts`, `navigation.tsx`                         | `/` English, `/hi` Hindi; message namespaces; locale-aware `Link`                                                                                                                                 |
| `messages/{en,hi}/*.json`                                                                  | Namespaces: account auth b2b cart catalog checkout common forms howto nav tracking                                                                                                                |
| `lib/monitoring/{index,sentry}.ts`                                                         | `reportError` / `captureException`, Sentry forwarder without SDK (`SENTRY_DSN`)                                                                                                                   |
| `components/analytics/*`                                                                   | Consent banner; GA / Meta Pixel load only after consent                                                                                                                                           |
| `components/motion/*`                                                                      | Desktop-only GSAP/Lenis layer (see its README); never import gsap/lenis/three elsewhere                                                                                                           |
| `components/ui/*`, `components/layout/*`                                                   | Design-system primitives; `ui/RouteProgress` (top loading bar on link clicks / Back, mounted in `app/[locale]/layout.tsx`); `Header`, `Footer`, `Logo` (emblem badge), `MobileMenu`, `SiteChrome` |
| `lib/brand.ts`, `public/brand/star-wolf-emblem.png`                                        | Star Wolf emblem (orange + white, needs a dark backing); an uploaded `brand.logo_url` wins                                                                                                        |
| `lib/utils.ts`, `lib/csv.ts`, `lib/sanitize.ts`, `lib/validation/*`, `lib/india/states.ts` | Shared helpers                                                                                                                                                                                    |
| `app/globals.css`, `tailwind.config.ts`                                                    | Tokens `ink`, `paper`, `brand`; `section-ink`, `section-brand`                                                                                                                                    |

## Demo mode

Without Supabase keys the site renders the labelled demo catalog (`lib/demo/catalog.ts`) and write actions return
a friendly message. Guard with `isSupabaseConfigured` / `isAdminClientConfigured()`; never crash.

## Env (see `.env.example`; never commit `.env`)

Site `NEXT_PUBLIC_SITE_URL` · Supabase `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` ·
Razorpay `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` · shipping / e-mail / WhatsApp (see
those modules) · `ANTHROPIC_API_KEY`, `AI_TRANSLATE_MODEL` · `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_META_PIXEL_ID` ·
`APP_SECRET`, `CRON_SECRET`, `REVALIDATE_SECRET` · `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` · `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`.

## Deployment

Vercel (Hobby plan): one cron `/api/cron/run-all` daily (see [notifications.md](notifications.md)). GitHub remotes:
`star-wolf` (`Ravik09783/star-wolf`, deployed, `main`) and `origin` (`vermavishu457-sketch/garments`).
Full guide: [DEPLOYMENT.md](../DEPLOYMENT.md). Performance budgets: [PERFORMANCE.md](../PERFORMANCE.md).

Related: [database.md](database.md), [auth-account.md](auth-account.md), [docs/SECURITY.md](../SECURITY.md).
