-- Run once in Supabase SQL editor. Public app, private data:
-- every row belongs to one auth user; RLS blocks everyone else.
create table if not exists public.health_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.health_state enable row level security;
drop policy if exists "own rows only" on public.health_state;
create policy "own rows only" on public.health_state
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Wearable OAuth tokens: server-side only. RLS enabled with NO client
-- policies, so browsers (anon/authenticated roles) can never read/write
-- this table. Only the wearables Edge Function (service role) touches it,
-- always filtered by the signed-in user's id. Tokens are never shared
-- between users and never returned to the browser.
create table if not exists public.wearable_connections (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('fitbit','whoop')),
  access_token text not null,
  refresh_token text,
  expires_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, provider)
);
alter table public.wearable_connections enable row level security;
revoke all on public.wearable_connections from anon, authenticated;
