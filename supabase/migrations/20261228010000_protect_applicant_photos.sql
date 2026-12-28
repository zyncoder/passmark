-- ============================================================
-- Migration: only the vendor who owns an application may write its photo,
-- and only until the application is reviewed.
--
-- The old policies let any signed-in user overwrite any file in the bucket,
-- including the photo a guard compares with the person at the gate.
--
-- Vendors write to <event id>/<application id>/photo.<ext>. On approval the
-- server copies the photo to approved/, which no policy lets vendors write to.
-- ============================================================

drop policy if exists "vendor_upload_own_photos" on storage.objects;
drop policy if exists "vendor_update_own_photos" on storage.objects;

create policy "vendor_upload_own_photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'application-photos'
    and objects.name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/photo\.(jpg|jpeg|png|webp)$'
    and exists (
      select 1 from public.applications a
      where a.id::text = split_part(objects.name, '/', 2)
        and a.user_id = auth.uid()
        and a.status in ('DRAFT', 'SUBMITTED')
    )
  );

-- Without a separate check, the same condition also covers the new name, so a
-- file cannot be renamed into someone else's folder.
create policy "vendor_update_own_photos" on storage.objects
  for update to authenticated using (
    bucket_id = 'application-photos'
    and objects.name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/photo\.(jpg|jpeg|png|webp)$'
    and exists (
      select 1 from public.applications a
      where a.id::text = split_part(objects.name, '/', 2)
        and a.user_id = auth.uid()
        and a.status in ('DRAFT', 'SUBMITTED')
    )
  );

-- An application must point at its own photo. Otherwise a vendor could link one
-- application to another's file and change that file after approval.
create or replace function public.protect_application_photo()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if public.is_unrestricted_caller() then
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

drop trigger if exists protect_application_photo on public.applications;
create trigger protect_application_photo
  before insert or update on public.applications
  for each row execute function public.protect_application_photo();
