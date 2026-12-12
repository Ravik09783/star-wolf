# Module: Database (Supabase / Postgres, RLS, storage, scripts)

> For AI agents: read this, then open only the migration you need (grep it first; migrations are long).
> Find any file: `grep -n "<word>" docs/ai/FILE-INDEX.md`. Never read `types/database.ts` whole (generated).

## Migrations (`supabase/migrations/`)

| File (20260101…)          | Contents                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `000001_extensions_enums` | Extensions + every enum (roles, statuses, methods…)                                                                                                                                                                                                                                                                                                                                                                                                   |
| `000002_core`             | `profiles`, `addresses`, `internal_notes`; `has_permission`, `is_staff`, `is_admin`, `handle_new_user`, `protect_profile_columns`                                                                                                                                                                                                                                                                                                                     |
| `000003_catalog`          | `categories`, `size_charts`, `products`, `product_variants`, `price_tiers`, `collections`, `collection_products`, `product_reviews`                                                                                                                                                                                                                                                                                                                   |
| `000004_orders`           | `number_series`, `carts`, `cart_items`, `orders`, `order_items`, `order_events`, `payments`, `refunds`, `shipments`, `return_requests`, `order_otps`; `create_order`, payment-total triggers                                                                                                                                                                                                                                                          |
| `000005_b2b_enquiries`    | `quotes`, `quote_messages`, `samples`, `production_jobs`, `order_feedback`, `enquiries`, `enquiry_replies`                                                                                                                                                                                                                                                                                                                                            |
| `000006_cms`              | `pages`, `page_versions`, `page_drafts`, `blocks_library`, `media`, `navigation`, `site_settings`, `redirects`, `translations`, `faqs`, `blog_posts`, `testimonials`, `client_logos`                                                                                                                                                                                                                                                                  |
| `000007_commerce_ops`     | `coupons`, `coupon_redemptions`, `shipping_zones`, `pincode_rules`, `notifications`, `notification_reads`, `message_log`, `email_suppressions`, `audit_log`, `webhook_events`, `rate_limits`                                                                                                                                                                                                                                                          |
| `000008_rls`              | All RLS policies and grants                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `000009_storage`          | Buckets: `media` (public), `quote-files`, `payment-proofs`, `documents`, `returns` (private)                                                                                                                                                                                                                                                                                                                                                          |
| `000010_product_facets`   | Facets + `refresh_product_facets`                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `000011_hardening`        | Function / grant hardening (`next_number` …)                                                                                                                                                                                                                                                                                                                                                                                                          |
| `000012_tally_books`      | `tally_records` + `tally_push` RPC (Tally sync; see docs/TALLY.md)                                                                                                                                                                                                                                                                                                                                                                                    |
| `000013_tally_history`    | Owner insights: `tally_record_history` (every version of every Tally record, written only by the `tally_records_history` trigger: create / alter / delete / restore / purge, with `old_data` and `changed_by`), `tally_events` + `tally_log_event` RPC, `insights_flag_reviews`, `insights_settings`, `insights_people` RPC, an `insights` read policy on `tally_records` (see docs/modules/insights.md). **Applied on live Supabase on 2026-12-12.** |

SQL functions: `check_rate_limit claim_guest_records coupon_redemption_counter create_order handle_new_user
has_permission has_purchased is_admin is_approved_b2b is_staff next_number recompute_order_payment_totals
refresh_product_facets restock_order search_products set_updated_at tally_push tally_log_event insights_people` (+ triggers,
incl. `tally_record_history_capture`, `insights_append_only`, `insights_stamp_reviewer`).

## RLS model

- Public reads: published catalog / pages / blog / settings via the anon key (cacheable).
- Users read and write their own rows; staff access is checked with `has_permission('<area>')`.
- Service-only tables and functions are revoked from `anon` / `authenticated` (server code uses the service role
  after its own authorisation). Tests in `tests/rls/` prove this.
- Append-only: `tally_record_history` and `tally_events` have no insert / update / delete grants for anyone, and guard
  triggers refuse update, delete and truncate even for `service_role` (only the DB owner, by dropping the trigger).
  Read only with `has_permission('insights')`.

## Changing the schema

1. New file `supabase/migrations/2026010100001N_<name>.sql` — the next one is `20260101000014_*.sql`. Migrations 1–13
   are applied on live Supabase (13 on 2026-12-12); never edit them.
2. Add RLS policies + grants (and revokes for anon/authenticated where needed).
3. `npm run db:check` (applies all migrations to in-memory Postgres + RLS invariants).
4. `npm run db:types` (regenerates `types/database.ts`; never edit it by hand).
5. Add or extend a test in `tests/rls/`; run `npx vitest run tests/rls/<file>.test.ts`.
6. Apply to Supabase: new migrations are applied with `node scripts/db-migrate.mjs push` (or the SQL editor).
   Keep `types/database.ts` in step (`npm run db:types`). `create table if not exists` does not update an existing
   table's check constraints; changing them needs an explicit `alter table … drop/add constraint`.

## Scripts

`db:check`, `db:types`, `db:seed` (labelled demo data; `-- --remove` deletes it), `db:push`, `admin:promote`
(needs `SUPABASE_SERVICE_ROLE_KEY`). Local Supabase config: `supabase/config.toml`.

Related: [platform.md](platform.md), [auth-account.md](auth-account.md), [docs/SECURITY.md](../SECURITY.md).
