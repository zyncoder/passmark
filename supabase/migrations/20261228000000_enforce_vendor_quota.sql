-- ============================================================
-- Migration: stop vendors changing their own limits, and enforce the
-- application quota in the database.
--
-- RLS decides which rows a vendor may update, not which columns. Before this,
-- a vendor could set their own quota, re-activate their account, or mark their
-- own application APPROVED, and nothing checked the quota on submit.
--
-- Admins and server-side code (service role, SQL editor) are not restricted.
-- ============================================================

create or replace function public.is_unrestricted_caller()
returns boolean
language sql stable security definer set search_path = ''
as $$
  -- No user id means the service role or a direct SQL session. Anonymous
  -- requests also have none, but RLS gives them no write access.
  select auth.uid() is null
      or exists (select 1 from public.admins where id = auth.uid());
$$;

-- ── vendor_profiles: vendors may only edit their contact details ──
create or replace function public.protect_vendor_profile()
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
  if public.is_unrestricted_caller() then
    return new;
  end if;
  if (to_jsonb(new) - editable) is distinct from (to_jsonb(old) - editable) then
    raise exception 'Only an organizer can change this account''s quota, status or organisation.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_vendor_profile on public.vendor_profiles;
create trigger protect_vendor_profile
  before update on public.vendor_profiles
  for each row execute function public.protect_vendor_profile();

-- ── applications: vendors draft and submit, within their quota ──
create or replace function public.protect_vendor_application()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  vendor record;
  used int;
begin
  if public.is_unrestricted_caller() then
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
      from public.vendor_profiles where id = new.user_id for update;

    if vendor.is_active is not true then
      raise exception 'This account is deactivated. Contact your event organizer.'
        using errcode = '42501';
    end if;

    select count(*) into used from public.applications
      where user_id = new.user_id and status::text <> 'DRAFT' and id <> new.id;

    if used >= coalesce(vendor.quota, 0) then
      raise exception 'You have used all your application slots. Ask your event organizer for a higher quota.'
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_vendor_application on public.applications;
create trigger protect_vendor_application
  before insert or update on public.applications
  for each row execute function public.protect_vendor_application();
