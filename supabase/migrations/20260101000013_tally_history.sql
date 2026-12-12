-- =============================================================================
-- 0013 · Owner insights (/admin/insights) — history of the books, Tally events,
--        flag reviews and insights settings
--
-- The owner's read-only view of the accounts (permission 'insights'; admins have it
-- implicitly; the accountant gets only 'accounts' and never sees any of this).
--
--   · tally_record_history  Every version of every Tally record, written ONLY by a
--     trigger on tally_records (so nothing the Tally client does can skip it):
--       create   a new record (old_data null)
--       alter    a change (old_data = the version before)
--       delete   a tombstone (data '{}', old_data = the LAST CONTENT of the record)
--       restore  a deleted record brought back
--       purge    a row physically removed from tally_records (service-role cleanup)
--     Tombstones in tally_records keep no data on purpose (a deleted party leaves no
--     details in the books). The history DOES keep the last content (old_data): it is
--     the owner's audit trail of who deleted what. Append-only: no update, delete or
--     truncate for anyone (not even service_role; only the database owner by dropping
--     the guard triggers), and no retention limit.
--   · tally_events  Actions that are not record changes (opened Tally, printed,
--     exported, backup, restore, sync conflicts, device heartbeats, insights page
--     views …), written only through tally_log_event(). Append-only as well.
--   · insights_flag_reviews  The owner's "Checked – OK" / "Needs action" marks on red
--     flags (fingerprint = the version of the records reviewed; a changed record
--     makes the flag come back).
--   · insights_settings  Thresholds and switches for the red-flag rules ('flags') and
--     owner notifications ('notify', reserved).
--   · insights_people(ids)  Names of the people in the history (profiles RLS hides
--     other staff from an insights-only member).
--
-- Insights holders may also READ tally_records (an extra select policy); they still
-- cannot write them: tally_push() checks 'accounts'.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Shared guard: append-only tables
-- ---------------------------------------------------------------------------
create or replace function public.insights_append_only()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception '% is append-only', tg_table_name using errcode = '42501';
end;
$$;

revoke execute on function public.insights_append_only() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- tally_record_history
-- ---------------------------------------------------------------------------
create table if not exists public.tally_record_history (
  id bigint generated always as identity primary key,
  record_id uuid not null,
  company_id uuid not null,
  kind text not null,
  op text not null check (op in ('create', 'alter', 'delete', 'restore', 'purge')),
  seq bigint not null,
  -- The new version ('{}' for a delete, null for a purge).
  data jsonb,
  -- The version before (null for a create).
  old_data jsonb,
  changed_by uuid,
  changed_at timestamptz not null default now()
);

create index if not exists tally_record_history_company_at_idx
  on public.tally_record_history (company_id, changed_at desc);
create index if not exists tally_record_history_record_idx
  on public.tally_record_history (record_id, changed_at);
create index if not exists tally_record_history_by_idx
  on public.tally_record_history (changed_by, changed_at desc);
create index if not exists tally_record_history_company_kind_idx
  on public.tally_record_history (company_id, kind, changed_at desc);

create or replace function public.tally_record_history_capture()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_op text;
begin
  if tg_op = 'DELETE' then
    insert into public.tally_record_history (record_id, company_id, kind, op, seq, data, old_data, changed_by)
    values (old.id, old.company_id, old.kind, 'purge', old.seq, null, old.data, auth.uid());
    return old;
  end if;

  if tg_op = 'INSERT' then
    v_op := case when new.deleted then 'delete' else 'create' end;
    insert into public.tally_record_history (record_id, company_id, kind, op, seq, data, old_data, changed_by)
    values (new.id, new.company_id, new.kind, v_op, new.seq, new.data, null,
            coalesce(auth.uid(), new.updated_by));
    return new;
  end if;

  -- UPDATE
  if old.deleted and new.deleted then
    return new; -- a re-sent tombstone: nothing changed
  elsif not old.deleted and new.deleted then
    v_op := 'delete';
  elsif old.deleted and not new.deleted then
    v_op := 'restore';
  else
    v_op := 'alter';
  end if;

  insert into public.tally_record_history (record_id, company_id, kind, op, seq, data, old_data, changed_by)
  values (new.id, new.company_id, new.kind, v_op, new.seq, new.data, old.data,
          coalesce(auth.uid(), new.updated_by));
  return new;
end;
$$;

revoke execute on function public.tally_record_history_capture() from public, anon, authenticated;

drop trigger if exists tally_records_history on public.tally_records;
create trigger tally_records_history
  after insert or update or delete on public.tally_records
  for each row execute function public.tally_record_history_capture();

drop trigger if exists tally_record_history_append_only on public.tally_record_history;
create trigger tally_record_history_append_only
  before update or delete on public.tally_record_history
  for each row execute function public.insights_append_only();

drop trigger if exists tally_record_history_no_truncate on public.tally_record_history;
create trigger tally_record_history_no_truncate
  before truncate on public.tally_record_history
  for each statement execute function public.insights_append_only();

alter table public.tally_record_history enable row level security;

drop policy if exists "tally_record_history: insights read" on public.tally_record_history;
create policy "tally_record_history: insights read" on public.tally_record_history
  for select using (public.has_permission('insights'));

revoke all on public.tally_record_history from public, anon, authenticated, service_role;
grant select on public.tally_record_history to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- tally_records: insights holders read the books (writes stay with tally_push)
-- ---------------------------------------------------------------------------
drop policy if exists "tally_records: insights read" on public.tally_records;
create policy "tally_records: insights read" on public.tally_records
  for select using (public.has_permission('insights'));

-- ---------------------------------------------------------------------------
-- tally_events + tally_log_event()
-- ---------------------------------------------------------------------------
create table if not exists public.tally_events (
  id bigint generated always as identity primary key,
  company_id uuid,
  user_id uuid default auth.uid(),
  event text not null check (event ~ '^[a-z][a-z0-9_.:-]{0,63}$'),
  detail jsonb not null default '{}'::jsonb
    check (jsonb_typeof(detail) = 'object' and octet_length(detail::text) <= 8192),
  user_agent text,
  ip text,
  at timestamptz not null default now()
);

create index if not exists tally_events_company_at_idx on public.tally_events (company_id, at desc);
create index if not exists tally_events_user_at_idx on public.tally_events (user_id, at desc);
create index if not exists tally_events_event_at_idx on public.tally_events (event, at desc);

drop trigger if exists tally_events_append_only on public.tally_events;
create trigger tally_events_append_only
  before update or delete on public.tally_events
  for each row execute function public.insights_append_only();

drop trigger if exists tally_events_no_truncate on public.tally_events;
create trigger tally_events_no_truncate
  before truncate on public.tally_events
  for each statement execute function public.insights_append_only();

alter table public.tally_events enable row level security;

drop policy if exists "tally_events: insights read" on public.tally_events;
create policy "tally_events: insights read" on public.tally_events
  for select using (public.has_permission('insights'));

revoke all on public.tally_events from public, anon, authenticated, service_role;
grant select on public.tally_events to authenticated, service_role;

-- tally_log_event(company, event, detail) → id of the new event.
-- Callable by 'accounts' (the Tally client) and 'insights' (insights page views).
create or replace function public.tally_log_event(p_company uuid, p_event text, p_detail jsonb default '{}'::jsonb)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_detail jsonb := coalesce(p_detail, '{}'::jsonb);
  v_headers json;
  v_ip text;
  v_ua text;
  v_id bigint;
begin
  if not (public.has_permission('accounts') or public.has_permission('insights')) then
    raise exception 'permission denied: accounts' using errcode = '42501';
  end if;
  if p_event is null or p_event !~ '^[a-z][a-z0-9_.:-]{0,63}$' then
    raise exception 'invalid event name' using errcode = '22023';
  end if;
  if jsonb_typeof(v_detail) <> 'object' then
    raise exception 'detail must be a JSON object' using errcode = '22023';
  end if;
  if octet_length(v_detail::text) > 8192 then
    raise exception 'detail too large (max 8 KB)' using errcode = '22023';
  end if;

  -- PostgREST puts the request headers in request.headers (JSON). Never fail on them.
  begin
    v_headers := nullif(current_setting('request.headers', true), '')::json;
    v_ip := nullif(trim(split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1)), '');
    v_ip := coalesce(v_ip, nullif(v_headers ->> 'x-real-ip', ''), nullif(v_headers ->> 'cf-connecting-ip', ''));
    v_ua := left(nullif(v_headers ->> 'user-agent', ''), 400);
  exception when others then
    v_ip := null;
    v_ua := null;
  end;

  insert into public.tally_events (company_id, user_id, event, detail, user_agent, ip)
  values (p_company, auth.uid(), p_event, v_detail, v_ua, left(v_ip, 100))
  returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function public.tally_log_event(uuid, text, jsonb) from public, anon;
grant execute on function public.tally_log_event(uuid, text, jsonb) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Owner's review of red flags, and insights settings
-- ---------------------------------------------------------------------------
create or replace function public.insights_stamp_reviewer()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_table_name = 'insights_flag_reviews' then
    if auth.uid() is not null then
      new.reviewed_by := auth.uid();
    end if;
    new.reviewed_at := now();
  else
    if auth.uid() is not null then
      new.updated_by := auth.uid();
    end if;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

revoke execute on function public.insights_stamp_reviewer() from public, anon, authenticated;

create table if not exists public.insights_flag_reviews (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  flag_key text not null check (char_length(flag_key) between 1 and 300),
  rule_id text not null check (char_length(rule_id) between 1 and 100),
  status text not null check (status in ('ok', 'action')),
  note text not null default '' check (char_length(note) <= 2000),
  fingerprint text not null default '' check (char_length(fingerprint) <= 2000),
  reviewed_by uuid default auth.uid(),
  reviewed_at timestamptz not null default now(),
  unique (company_id, flag_key)
);

drop trigger if exists insights_flag_reviews_stamp on public.insights_flag_reviews;
create trigger insights_flag_reviews_stamp
  before insert or update on public.insights_flag_reviews
  for each row execute function public.insights_stamp_reviewer();

alter table public.insights_flag_reviews enable row level security;

drop policy if exists "insights_flag_reviews: insights read" on public.insights_flag_reviews;
create policy "insights_flag_reviews: insights read" on public.insights_flag_reviews
  for select using (public.has_permission('insights'));
drop policy if exists "insights_flag_reviews: insights insert" on public.insights_flag_reviews;
create policy "insights_flag_reviews: insights insert" on public.insights_flag_reviews
  for insert with check (public.has_permission('insights'));
drop policy if exists "insights_flag_reviews: insights update" on public.insights_flag_reviews;
create policy "insights_flag_reviews: insights update" on public.insights_flag_reviews
  for update using (public.has_permission('insights')) with check (public.has_permission('insights'));
drop policy if exists "insights_flag_reviews: insights delete" on public.insights_flag_reviews;
create policy "insights_flag_reviews: insights delete" on public.insights_flag_reviews
  for delete using (public.has_permission('insights'));

revoke all on public.insights_flag_reviews from public, anon, authenticated;
grant select, insert, update, delete on public.insights_flag_reviews to authenticated;
grant all on public.insights_flag_reviews to service_role;

create table if not exists public.insights_settings (
  key text primary key check (key ~ '^[a-z][a-z0-9_.-]{0,63}$'),
  value jsonb not null default '{}'::jsonb check (jsonb_typeof(value) = 'object'),
  updated_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

drop trigger if exists insights_settings_stamp on public.insights_settings;
create trigger insights_settings_stamp
  before insert or update on public.insights_settings
  for each row execute function public.insights_stamp_reviewer();

alter table public.insights_settings enable row level security;

drop policy if exists "insights_settings: insights read" on public.insights_settings;
create policy "insights_settings: insights read" on public.insights_settings
  for select using (public.has_permission('insights'));
drop policy if exists "insights_settings: insights insert" on public.insights_settings;
create policy "insights_settings: insights insert" on public.insights_settings
  for insert with check (public.has_permission('insights'));
drop policy if exists "insights_settings: insights update" on public.insights_settings;
create policy "insights_settings: insights update" on public.insights_settings
  for update using (public.has_permission('insights')) with check (public.has_permission('insights'));

revoke all on public.insights_settings from public, anon, authenticated;
grant select, insert, update on public.insights_settings to authenticated;
grant all on public.insights_settings to service_role;

-- ---------------------------------------------------------------------------
-- insights_people(ids): names of the people who appear in the history / events
-- ---------------------------------------------------------------------------
create or replace function public.insights_people(p_ids uuid[])
returns table (id uuid, full_name text, email text, role text)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_permission('insights') then
    raise exception 'permission denied: insights' using errcode = '42501';
  end if;
  if p_ids is null then
    return;
  end if;
  if cardinality(p_ids) > 500 then
    raise exception 'too many ids (max 500)' using errcode = '22023';
  end if;
  return query
    select p.id, p.full_name, p.email, p.role::text
    from public.profiles p
    where p.id = any (p_ids);
end;
$$;

revoke execute on function public.insights_people(uuid[]) from public, anon;
grant execute on function public.insights_people(uuid[]) to authenticated, service_role;
