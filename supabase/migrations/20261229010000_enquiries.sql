-- Quote requests from the landing page. Only the server reads or writes them:
-- row level security is on with no policies, so the public API key gets nothing.
create table public.passmark_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120),
  contact text not null check (length(contact) between 1 and 200),
  event text not null default '' check (length(event) <= 1000),
  passes integer check (passes > 0),
  -- Limits how many requests one address can send in an hour.
  ip text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create index passmark_enquiries_ip_idx on public.passmark_enquiries (ip, created_at);
alter table public.passmark_enquiries enable row level security;
revoke all on public.passmark_enquiries from anon, authenticated;
grant select, insert, update, delete on public.passmark_enquiries to service_role;
