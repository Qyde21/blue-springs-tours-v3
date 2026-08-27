-- Blue Springs Tours — run this in Supabase SQL Editor

create table if not exists public.tours (
  id integer primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Public read
alter table public.tours enable row level security;

drop policy if exists "Public can read tours" on public.tours;
create policy "Public can read tours"
  on public.tours for select
  using (true);

-- Writes only via service role (API routes), not anon
-- (service role bypasses RLS)

-- Optional: seed flag
comment on table public.tours is 'Tour catalogue for Blue Springs Tours. Full tour object stored in data jsonb.';
