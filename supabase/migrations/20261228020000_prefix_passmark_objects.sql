-- ============================================================
-- Migration: give everything Passmark owns a passmark_ prefix.
--
-- This Supabase project is shared by several apps. Each app keeps its tables,
-- types and functions in `public` under its own prefix, so names never clash.
-- Policies, foreign keys and triggers follow a renamed table by themselves;
-- function bodies are plain text, so those are written again below.
-- ============================================================

do $$
declare
  t text;
  r record;
begin
  foreach t in array array[
    'events', 'vendor_profiles', 'admins', 'applications', 'zones',
    'application_zones', 'printers', 'guards', 'guard_zones', 'credentials',
    'credential_zones', 'scan_logs', 'activity_events', 'push_subscriptions',
    'failed_logins', 'account_locks'
  ] loop
    if to_regclass('public.' || t) is null then
      continue; -- already renamed
    end if;
    execute format('alter table public.%I rename to %I', t, 'passmark_' || t);

    -- Index names are shared across the schema too. This also renames the
    -- primary key and unique constraints the indexes belong to.
    for r in
      select i.relname from pg_index x
      join pg_class i on i.oid = x.indexrelid
      where x.indrelid = to_regclass('public.passmark_' || t)
        and i.relname not like 'passmark\_%'
    loop
      execute format('alter index public.%I rename to %I', r.relname, left('passmark_' || r.relname, 63));
    end loop;
  end loop;

  foreach t in array array['application_status', 'print_status', 'scan_outcome'] loop
    if to_regtype('public.' || t) is not null then
      execute format('alter type public.%I rename to %I', t, 'passmark_' || t);
    end if;
  end loop;
end $$;

alter sequence if exists public.failed_logins_id_seq rename to passmark_failed_logins_id_seq;

-- A view runs as its owner by default, which skips row level security.
alter view if exists public.print_queue rename to passmark_print_queue;
alter view if exists public.passmark_print_queue set (security_invoker = on);

alter function public.is_unrestricted_caller() rename to passmark_is_unrestricted_caller;
alter function public.protect_vendor_profile() rename to passmark_protect_vendor_profile;
alter function public.protect_vendor_application() rename to passmark_protect_vendor_application;
alter function public.protect_application_photo() rename to passmark_protect_application_photo;
alter function public.set_credentials_updated_at() rename to passmark_set_credentials_updated_at;

create or replace function public.passmark_is_unrestricted_caller()
returns boolean
language sql stable security definer set search_path = ''
as $$
  -- No user id means the service role or a direct SQL session. Anonymous
  -- requests also have none, but RLS gives them no write access.
  select auth.uid() is null
      or exists (select 1 from public.passmark_admins where id = auth.uid());
$$;

create or replace function public.passmark_protect_vendor_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  -- An allowlist, so columns added later are protected by default.
  editable constant text[] := array[
    'first_name', 'last_name', 'mobile', 'landline',
    'address_line1', 'address_line2', 'id_type', 'id_number',
    'tc_accepted', 'is_registered'
  ];
begin
  if public.passmark_is_unrestricted_caller() then
    return new;
  end if;
  if (to_jsonb(new) - editable) is distinct from (to_jsonb(old) - editable) then
    raise exception 'Only an organizer can change this account''s quota, status or organisation.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function public.passmark_protect_vendor_application()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  vendor record;
  used int;
begin
  if public.passmark_is_unrestricted_caller() then
    return new;
  end if;

  if new.status is null or new.status::text not in ('DRAFT', 'SUBMITTED') then
    raise exception 'Only an organizer can decide an application.' using errcode = '42501';
  end if;

  if tg_op = 'INSERT' then
    if new.admin_remarks is not null or new.decided_at is not null or new.decided_by is not null then
      raise exception 'Only an organizer can decide an application.' using errcode = '42501';
    end if;
  else
    -- Reopening a decided application would hand the slot back while its pass
    -- stays valid, and would let the holder's details change after approval.
    if old.status::text not in ('DRAFT', 'SUBMITTED') then
      raise exception 'This application has been reviewed and can no longer be changed.'
        using errcode = '42501';
    end if;
    if (new.admin_remarks, new.decided_at, new.decided_by)
       is distinct from (old.admin_remarks, old.decided_at, old.decided_by) then
      raise exception 'Only an organizer can decide an application.' using errcode = '42501';
    end if;
  end if;

  if new.status::text = 'SUBMITTED' and (tg_op = 'INSERT' or old.status::text <> 'SUBMITTED') then
    -- Lock the profile so simultaneous submissions are counted one at a time.
    select quota, is_active into vendor
      from public.passmark_vendor_profiles where id = new.user_id for update;

    if vendor.is_active is not true then
      raise exception 'This account is deactivated. Contact your event organizer.'
        using errcode = '42501';
    end if;

    select count(*) into used from public.passmark_applications
      where user_id = new.user_id and status::text <> 'DRAFT' and id <> new.id;

    if used >= coalesce(vendor.quota, 0) then
      raise exception 'You have used all your application slots. Ask your event organizer for a higher quota.'
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.passmark_protect_application_photo()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if public.passmark_is_unrestricted_caller() then
    return new;
  end if;
  if tg_op = 'UPDATE'
     and new.photo_url is not distinct from old.photo_url
     and new.photo_path is not distinct from old.photo_path then
    return new;
  end if;
  if new.photo_url is null and new.photo_path is null then
    return new;
  end if;
  if (
    new.photo_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/photo\.(jpg|jpeg|png|webp)$'
    and split_part(new.photo_path, '/', 2) = new.id::text
    and regexp_replace(new.photo_url, '^https?://[^/?#]+/storage/v1/object/public/application-photos/', '') = new.photo_path
  ) is not true then
    raise exception 'The photo must be the one uploaded for this application.' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- ── Storage ─────────────────────────────────────────────────
-- Policies on storage.objects are shared by every app, so prefix those as well.
-- Hosted Supabase refuses "alter policy" here, so they are created again.
drop policy if exists "vendor_upload_own_photos" on storage.objects;
drop policy if exists "vendor_update_own_photos" on storage.objects;
drop policy if exists "public_read_photos" on storage.objects;

create policy "passmark_vendor_upload_own_photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'application-photos'
    and objects.name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/photo\.(jpg|jpeg|png|webp)$'
    and exists (
      select 1 from public.passmark_applications a
      where a.id::text = split_part(objects.name, '/', 2)
        and a.user_id = auth.uid()
        and a.status in ('DRAFT', 'SUBMITTED')
    )
  );

create policy "passmark_vendor_update_own_photos" on storage.objects
  for update to authenticated using (
    bucket_id = 'application-photos'
    and objects.name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/photo\.(jpg|jpeg|png|webp)$'
    and exists (
      select 1 from public.passmark_applications a
      where a.id::text = split_part(objects.name, '/', 2)
        and a.user_id = auth.uid()
        and a.status in ('DRAFT', 'SUBMITTED')
    )
  );

create policy "passmark_public_read_photos" on storage.objects
  for select using (bucket_id = 'application-photos');

-- ── Shared sign-ins ─────────────────────────────────────────
-- Accounts are shared by every app in this project, so being signed in no
-- longer means being a Passmark user.
drop policy if exists "all_activity_insert" on public.passmark_activity_events;
create policy "all_activity_insert" on public.passmark_activity_events
  for insert with check (
    actor_id = auth.uid()
    and exists (select 1 from public.passmark_vendor_profiles where id = auth.uid())
  );
