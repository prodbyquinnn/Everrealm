-- Everrealm guest-first cloud saves.
-- Apply this migration in the Supabase SQL editor after creating the project.
create table if not exists public.cloud_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slot_name text not null check (char_length(slot_name) between 1 and 120),
  save_version integer not null check (save_version > 0),
  save_data jsonb not null check (jsonb_typeof(save_data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cloud_saves_user_updated_idx
  on public.cloud_saves (user_id, updated_at desc);

alter table public.cloud_saves enable row level security;

drop policy if exists "Players read their own saves" on public.cloud_saves;
create policy "Players read their own saves"
  on public.cloud_saves for select
  using (auth.uid() = user_id);

drop policy if exists "Players create their own saves" on public.cloud_saves;
create policy "Players create their own saves"
  on public.cloud_saves for insert
  with check (auth.uid() = user_id);

drop policy if exists "Players update their own saves" on public.cloud_saves;
create policy "Players update their own saves"
  on public.cloud_saves for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Players delete their own saves" on public.cloud_saves;
create policy "Players delete their own saves"
  on public.cloud_saves for delete
  using (auth.uid() = user_id);

-- The client cannot assign user_id for another player because of the insert policy.
-- Account deletion is handled by the authentication provider and cascades cloud saves.
