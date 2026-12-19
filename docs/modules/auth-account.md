# Module: Auth & customer account

> For AI agents: read this, then open only the files you need. Global conventions: [ARCHITECTURE.md](../ARCHITECTURE.md).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`.

**What it does:** sign-in (e-mail + password, phone OTP, Google), sessions, roles and permissions, and the
customer account area (orders, invoices, addresses, profile, B2B application, quotes, samples, notifications).

## Routes

| Route                                                                                  | File                                                         |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `/login` `/signup` `/otp` `/forgot-password` `/reset-password`                         | `app/[locale]/(auth)/*/page.tsx`                             |
| `/auth/callback` (Google + e-mail links, PKCE code exchange)                           | `app/auth/callback/route.ts`                                 |
| `/auth/confirm` (token_hash links from Supabase e-mails), `/auth/signout`              | `app/auth/confirm/route.ts`, `app/auth/signout/route.ts`     |
| `/account` + `addresses business invoices notifications orders profile quotes samples` | `app/[locale]/(account)/account/**` (layout requires a user) |
| `/api/me` (who is signed in, for client widgets)                                       | `app/api/me/route.ts`                                        |

## Code map

| Path                            | Role                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `lib/auth/session.ts`           | `getSessionUser()` (verified with `auth.getUser()`), `requireUser/Staff/Permission`, `assert*`               |
| `lib/auth/permissions.ts`       | `PERMISSIONS`, `PERMISSION_LABELS`, `can(profile, area)`, `isStaffRole`                                      |
| `lib/auth/actions.ts`           | Server actions: password sign-in/up, phone OTP, `signInWithGoogleAction`, reset password                     |
| `lib/auth/schemas.ts`           | Zod + pure helpers (`normalizeIndianMobile`, `safeNextPath`, password rules)                                 |
| `lib/actions.ts`                | Action wrappers `staffAction` / `userAction` / `publicAction`, `parseInput`                                  |
| `lib/account/post-sign-in.ts`   | `afterSignIn()`: claims guest orders/quotes (`claim_guest_records`, service role) + profile tidy             |
| `lib/account/{actions,data}.ts` | Account mutations (addresses, profile, password, B2B application) and reads                                  |
| `lib/account/order-rules.ts`    | What a customer may do with an order (pay, cancel, return window), pure                                      |
| `components/auth/*`             | `LoginForm`, `SignupForm`, `OtpForm`, `GoogleButton`, `PasswordForms`, `Turnstile`                           |
| `components/account/*`          | `AccountNav`, `OrderList`, `OrderActions`, `AddressForm`, `BusinessForm`, `ProfileForms`                     |
| `proxy.ts`                      | Gate: `/account/*` needs a user, `/admin/*` (Tally and Insights included) needs role admin (`canEnterAdmin`) |
| `scripts/promote-admin.ts`      | `npm run admin:promote -- you@x.com [admin\|staff\|customer] [--permissions=a,b]`                            |

## Data

- `profiles` (1:1 with `auth.users`, created by trigger `handle_new_user`): `role` = `customer | b2b | staff | admin`,
  `staff_permissions text[]`, name, phone, business fields. `protect_profile_columns` stops users raising their own role.
- `addresses`. SQL helpers: `is_staff()`, `is_admin()`, `has_permission(perm)`, `is_approved_b2b()`.
- Permissions: `dashboard enquiries quotes orders production dispatch products customers content marketing reports accounts insights settings team audit`.
  `insights` = the owner view of the Tally books (/admin/insights: history, red flags); accountants never get it.
  Admins have all; staff have `profiles.staff_permissions`.

## Flows

1. **Google:** `signInWithGoogleAction` → Supabase consent URL (`skipBrowserRedirect`) → Google → Supabase
   `/auth/v1/callback` → `/auth/callback?code&next` → `exchangeCodeForSession` → `afterSignIn` → `next`, `/admin` or `/account`.
2. **Phone OTP:** `requestPhoneOtpAction` → SMS via the Supabase phone provider → `verifyPhoneOtpAction`.
   Local dev test number is in `supabase/config.toml`.
3. **Roles are read on the server** from `profiles.role`; nothing trusts the client.

## Setup facts (outside the code)

- Google needs: Supabase → Authentication → Providers → Google (client id + secret), Redirect URLs containing
  `http://localhost:3000/**` and the production domain; Google Cloud OAuth client redirect URI
  `https://<project-ref>.supabase.co/auth/v1/callback`. Check what is enabled: `GET <SUPABASE_URL>/auth/v1/settings` with the anon key.
- `SUPABASE_SERVICE_ROLE_KEY` is needed for `admin:promote` and for guest-record claiming.

## Rules

- Redirect targets go through `safeNextPath()` (no open redirects). Sign-in actions are rate limited (`LIMITS`).
- Account pages read as the user (`createClient()` from `lib/supabase/server`, RLS applies).

## Tests

`npx vitest run tests/unit/auth-schemas.test.ts tests/unit/auth-roles.test.ts tests/unit/auth-order-rules.test.ts` ·
RLS: `tests/rls/profiles.test.ts`, `customers.test.ts` · e2e: `tests/e2e/backend/hindi-account.spec.ts`.

Related: [admin.md](admin.md) (team and permissions UI), [platform.md](platform.md) (proxy, security), [docs/SECURITY.md](../SECURITY.md).
