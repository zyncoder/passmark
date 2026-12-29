-- Several clients ("organizers") can run events side by side without seeing each
-- other's data. Everything belongs to an event, and an event to one organizer.
-- Applicant photos become private.

-- ── Organizers ─────────────────────────────────────────────────────────────

create table public.passmark_organizers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  created_at timestamptz not null default now()
);
alter table public.passmark_organizers enable row level security;
revoke all on public.passmark_organizers from anon;

alter table public.passmark_admins
  add column organizer_id uuid references public.passmark_organizers(id),
  -- May add organizers. Gives no access to other organizers' events.
  add column is_owner boolean not null default false;
alter table public.passmark_events
  add column organizer_id uuid references public.passmark_organizers(id);

-- Everything that exists today belongs to one organizer.
do $$
declare
  org uuid;
begin
  if exists (select 1 from public.passmark_admins) or exists (select 1 from public.passmark_events) then
    insert into public.passmark_organizers (name) values ('Zonepass') returning id into org;
    update public.passmark_admins set organizer_id = org;
    update public.passmark_events set organizer_id = org;
    update public.passmark_admins set is_owner = true
      where id = (select id from public.passmark_admins order by created_at, id limit 1);
  end if;
end;
$$;

alter table public.passmark_admins alter column organizer_id set not null;
alter table public.passmark_events
  alter column organizer_id set not null,
  alter column slug set default gen_random_uuid()::text,
  add constraint passmark_events_dates_check check (end_date >= start_date);
create index passmark_events_organizer_idx on public.passmark_events (organizer_id);

create unique index passmark_zones_event_name_idx on public.passmark_zones (event_id, lower(name));

-- Two clients may both have a card numbered 0001.
alter table public.passmark_credentials drop constraint passmark_credentials_serial_number_key;
create unique index passmark_credentials_event_serial_idx
  on public.passmark_credentials (event_id, serial_number);

-- ── Who belongs to which event ─────────────────────────────────────────────
-- Security definer, so policies can use them without recursing into each other.

create function public.passmark_admin_organizer() returns uuid
language sql stable security definer set search_path = '' as $$
  select organizer_id from public.passmark_admins where id = auth.uid();
$$;

create function public.passmark_admin_events() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select e.id from public.passmark_events e
  join public.passmark_admins a on a.organizer_id = e.organizer_id
  where a.id = auth.uid();
$$;

create function public.passmark_staff_events() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select event_id from public.passmark_printers where id = auth.uid() and is_active and event_id is not null
  union
  select event_id from public.passmark_guards where id = auth.uid() and is_active and event_id is not null;
$$;

create function public.passmark_vendor_events() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select event_id from public.passmark_vendor_profiles where id = auth.uid() and event_id is not null
  union
  select event_id from public.passmark_applications where user_id = auth.uid() and event_id is not null;
$$;

create function public.passmark_can_view_photo(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  -- Both "<event>/<application>/photo.jpg" and "approved/<application>/<id>.jpg".
  select exists (
    select 1 from public.passmark_applications a
    where a.id::text = split_part(object_name, '/', 2)
      and (
        a.user_id = auth.uid()
        or a.event_id in (select public.passmark_admin_events())
        or a.event_id in (select public.passmark_staff_events())
      )
  );
$$;

-- What a print station may see: no contact details or ID numbers.
create function public.passmark_print_jobs()
returns table (
  id uuid, print_status public.passmark_print_status, is_active boolean,
  serial_number text, qr_data_url text, created_at timestamptz,
  printed_at timestamptz, printed_by uuid,
  first_name text, last_name text, designation text, photo_path text,
  org_name text, zone_names text[]
)
language sql stable security definer set search_path = '' as $$
  select c.id, c.print_status, c.is_active, c.serial_number, c.qr_data_url, c.created_at,
         c.printed_at, c.printed_by,
         a.first_name, a.last_name, a.designation, a.photo_path, v.org_name,
         array(select z.name from public.passmark_credential_zones cz
               join public.passmark_zones z on z.id = cz.zone_id
               where cz.credential_id = c.id order by z.name)
  from public.passmark_printers p
  join public.passmark_credentials c on c.event_id = p.event_id
  join public.passmark_applications a on a.id = c.application_id
  left join public.passmark_vendor_profiles v on v.id = a.user_id
  where p.id = auth.uid() and p.is_active;
$$;

-- ── Vendor write rules, now per event ──────────────────────────────────────

create function public.passmark_is_unrestricted_caller(target_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  -- No user id means the service role or a direct SQL session. Anonymous
  -- requests also have none, but RLS gives them no write access.
  -- Being an admin elsewhere gives no rights over this event.
  select auth.uid() is null
      or coalesce(target_event in (select public.passmark_admin_events()), false);
$$;

create or replace function public.passmark_protect_vendor_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  -- An allowlist, so columns added later are protected by default.
  editable constant text[] := array[
    'first_name', 'last_name', 'mobile', 'landline',
    'address_line1', 'address_line2', 'id_type', 'id_number',
    'tc_accepted', 'is_registered'
  ];
begin
  if public.passmark_is_unrestricted_caller(old.event_id) then
    return new;
  end if;
  if (to_jsonb(new) - editable) is distinct from (to_jsonb(old) - editable) then
    raise exception 'Only an organizer can change this account''s quota, status or organisation.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function public.passmark_protect_vendor_application() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  vendor record;
  used int;
begin
  if tg_op = 'INSERT' and auth.uid() is not null then
    -- Applications always go to the vendor's own event, whatever the client sent.
    select event_id into new.event_id from public.passmark_vendor_profiles where id = new.user_id;
    if new.event_id is null then
      raise exception 'Your account is not linked to an event. Contact your event organizer.'
        using errcode = '42501';
    end if;
  end if;

  if public.passmark_is_unrestricted_caller(case when tg_op = 'UPDATE' then old.event_id else new.event_id end) then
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
    if new.event_id is distinct from old.event_id then
      raise exception 'An application can not be moved to another event.' using errcode = '42501';
    end if;
    -- Reopening a decided application would hand the slot back while its pass
    -- stays valid, and would let the holder's details change after approval.
    if old.status::text not in ('DRAFT', 'SUBMITTED') then
      raise exception 'This application has been reviewed and can no longer be changed.'
        using errcode = '42501';
    end if;
    -- Saving always goes through DRAFT, so an edit after closing would withdraw
    -- the application with no way to submit it again.
    if old.status::text = 'SUBMITTED'
       and not exists (select 1 from public.passmark_events e where e.id = old.event_id and e.is_active) then
      raise exception 'This event is closed, so submitted applications can no longer be changed.'
        using errcode = '42501';
    end if;
    if (new.admin_remarks, new.decided_at, new.decided_by)
       is distinct from (old.admin_remarks, old.decided_at, old.decided_by) then
      raise exception 'Only an organizer can decide an application.' using errcode = '42501';
    end if;
  end if;

  if new.status::text = 'SUBMITTED' and (tg_op = 'INSERT' or old.status::text <> 'SUBMITTED') then
    -- Lock the profile so simultaneous submissions are counted one at a time.
    select quota, is_active, event_id into vendor
      from public.passmark_vendor_profiles where id = new.user_id for update;

    if vendor.is_active is not true then
      raise exception 'This account is deactivated. Contact your event organizer.'
        using errcode = '42501';
    end if;

    if vendor.event_id is distinct from new.event_id
       or not exists (select 1 from public.passmark_events e where e.id = new.event_id and e.is_active) then
      raise exception 'This event is closed to new applications.' using errcode = '42501';
    end if;

    select count(*) into used from public.passmark_applications
      where user_id = new.user_id and event_id = new.event_id
        and status::text <> 'DRAFT' and id <> new.id;

    if used >= coalesce(vendor.quota, 0) then
      raise exception 'You have used all your application slots. Ask your event organizer for a higher quota.'
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

-- photo_url held a permanent public link. Only the path is stored now.
drop view if exists public.passmark_print_queue;
alter table public.passmark_applications drop column photo_url;

create or replace function public.passmark_protect_application_photo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- On insert the event in the row is still whatever the client sent, so it
  -- can't be used to decide who the caller is.
  if auth.uid() is null
     or (tg_op = 'UPDATE' and public.passmark_is_unrestricted_caller(old.event_id)) then
    return new;
  end if;
  if new.photo_path is null
     or (tg_op = 'UPDATE' and new.photo_path is not distinct from old.photo_path) then
    return new;
  end if;
  if (
    new.photo_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/photo\.(jpg|jpeg|png|webp)$'
    and split_part(new.photo_path, '/', 2) = new.id::text
  ) is not true then
    raise exception 'The photo must be the one uploaded for this application.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop function public.passmark_is_unrestricted_caller();

-- Only signed-in users need these; anonymous visitors match no policy below.
revoke execute on function
  public.passmark_admin_organizer(), public.passmark_admin_events(), public.passmark_staff_events(),
  public.passmark_vendor_events(), public.passmark_can_view_photo(text), public.passmark_print_jobs(),
  public.passmark_is_unrestricted_caller(uuid)
  from public, anon;
grant execute on function
  public.passmark_admin_organizer(), public.passmark_admin_events(), public.passmark_staff_events(),
  public.passmark_vendor_events(), public.passmark_can_view_photo(text), public.passmark_print_jobs(),
  public.passmark_is_unrestricted_caller(uuid)
  to authenticated, service_role;

-- ── Row level security, rebuilt ────────────────────────────────────────────
-- Passes, staff accounts and scans are only written by the server.

do $$
declare
  p record;
begin
  for p in select tablename, policyname from pg_policies
           where schemaname = 'public' and tablename like 'passmark\_%' loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end;
$$;

create policy admin_reads_own_organizer on public.passmark_organizers for select to authenticated
  using (id = public.passmark_admin_organizer());

create policy admin_reads_self on public.passmark_admins for select to authenticated
  using (id = auth.uid());

create policy members_read_event on public.passmark_events for select to authenticated
  using (
    -- Compared by organizer so a new event is readable in the insert that makes it.
    organizer_id = public.passmark_admin_organizer()
    or id in (select public.passmark_staff_events())
    or id in (select public.passmark_vendor_events())
  );
create policy admin_creates_event on public.passmark_events for insert to authenticated
  with check (organizer_id = public.passmark_admin_organizer());
create policy admin_updates_event on public.passmark_events for update to authenticated
  using (organizer_id = public.passmark_admin_organizer())
  with check (organizer_id = public.passmark_admin_organizer());

create policy members_read_zones on public.passmark_zones for select to authenticated
  using (
    event_id in (select public.passmark_admin_events())
    or event_id in (select public.passmark_staff_events())
    or event_id in (select public.passmark_vendor_events())
  );
create policy admin_creates_zone on public.passmark_zones for insert to authenticated
  with check (event_id in (select public.passmark_admin_events()));
create policy admin_updates_zone on public.passmark_zones for update to authenticated
  using (event_id in (select public.passmark_admin_events()))
  with check (event_id in (select public.passmark_admin_events()));
-- Deleting a zone that is in use would silently change what a pass or guard covers.
create policy admin_deletes_unused_zone on public.passmark_zones for delete to authenticated
  using (
    event_id in (select public.passmark_admin_events())
    and not exists (select 1 from public.passmark_credential_zones cz where cz.zone_id = passmark_zones.id)
    and not exists (select 1 from public.passmark_scan_logs s where s.zone_id = passmark_zones.id)
    and not exists (select 1 from public.passmark_application_zones az where az.zone_id = passmark_zones.id)
    and not exists (select 1 from public.passmark_guard_zones gz where gz.zone_id = passmark_zones.id)
  );

create policy vendor_reads_self on public.passmark_vendor_profiles for select to authenticated
  using (id = auth.uid());
create policy vendor_updates_self on public.passmark_vendor_profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy admin_reads_vendors on public.passmark_vendor_profiles for select to authenticated
  using (event_id in (select public.passmark_admin_events()));
create policy admin_updates_vendors on public.passmark_vendor_profiles for update to authenticated
  using (event_id in (select public.passmark_admin_events()))
  with check (event_id in (select public.passmark_admin_events()));

create policy vendor_reads_own_applications on public.passmark_applications for select to authenticated
  using (user_id = auth.uid());
create policy vendor_creates_application on public.passmark_applications for insert to authenticated
  with check (user_id = auth.uid());
create policy vendor_updates_own_application on public.passmark_applications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy admin_reads_applications on public.passmark_applications for select to authenticated
  using (event_id in (select public.passmark_admin_events()));

create policy vendor_reads_own_application_zones on public.passmark_application_zones for select to authenticated
  using (exists (select 1 from public.passmark_applications a
                 where a.id = application_id and a.user_id = auth.uid()));
create policy vendor_adds_application_zone on public.passmark_application_zones for insert to authenticated
  with check (exists (select 1 from public.passmark_applications a
                      join public.passmark_zones z on z.event_id = a.event_id
                      where a.id = application_id and z.id = zone_id
                        and a.user_id = auth.uid() and a.status::text in ('DRAFT', 'SUBMITTED')));
create policy vendor_removes_application_zone on public.passmark_application_zones for delete to authenticated
  using (exists (select 1 from public.passmark_applications a
                 where a.id = application_id and a.user_id = auth.uid()
                   and a.status::text in ('DRAFT', 'SUBMITTED')));
create policy admin_reads_application_zones on public.passmark_application_zones for select to authenticated
  using (exists (select 1 from public.passmark_applications a
                 where a.id = application_id and a.event_id in (select public.passmark_admin_events())));

create policy admin_reads_credentials on public.passmark_credentials for select to authenticated
  using (event_id in (select public.passmark_admin_events()));
create policy admin_reads_credential_zones on public.passmark_credential_zones for select to authenticated
  using (exists (select 1 from public.passmark_credentials c
                 where c.id = credential_id and c.event_id in (select public.passmark_admin_events())));

create policy printer_reads_self on public.passmark_printers for select to authenticated
  using (id = auth.uid());
create policy admin_reads_printers on public.passmark_printers for select to authenticated
  using (event_id in (select public.passmark_admin_events()));

create policy guard_reads_self on public.passmark_guards for select to authenticated
  using (id = auth.uid());
create policy admin_reads_guards on public.passmark_guards for select to authenticated
  using (event_id in (select public.passmark_admin_events()));

create policy guard_reads_own_zones on public.passmark_guard_zones for select to authenticated
  using (guard_id = auth.uid());
create policy admin_reads_guard_zones on public.passmark_guard_zones for select to authenticated
  using (exists (select 1 from public.passmark_guards g
                 where g.id = guard_id and g.event_id in (select public.passmark_admin_events())));

create policy guard_reads_own_scans on public.passmark_scan_logs for select to authenticated
  using (guard_id = auth.uid());
create policy admin_reads_scans on public.passmark_scan_logs for select to authenticated
  using (event_id in (select public.passmark_admin_events()));

create policy admin_reads_activity on public.passmark_activity_events for select to authenticated
  using (event_id in (select public.passmark_admin_events()));
create policy vendor_logs_own_activity on public.passmark_activity_events for insert to authenticated
  with check (actor_id = auth.uid() and actor_role = 'vendor'
              and event_id in (select public.passmark_vendor_events()));

create policy own_push_subscriptions on public.passmark_push_subscriptions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ── Private photos ─────────────────────────────────────────────────────────

update storage.buckets set public = false where id = 'application-photos';
drop policy if exists passmark_public_read_photos on storage.objects;
create policy passmark_read_photos on storage.objects for select to authenticated
  using (bucket_id = 'application-photos' and public.passmark_can_view_photo(name));
