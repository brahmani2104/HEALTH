-- Run once in Supabase SQL editor. Public app, private data:
-- every row belongs to one auth user; RLS blocks everyone else.
create table if not exists public.health_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.health_state enable row level security;
create policy "own rows only" on public.health_state
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
