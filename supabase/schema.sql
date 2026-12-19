-- Everrealm guest-first cloud save schema.
-- Apply this in the Supabase SQL editor after creating a project and enabling
-- the desired Auth providers. Never put the service-role key in the browser.

create table if not exists public.player_saves (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot_id text not null check (char_length(slot_id) between 1 and 100),
  label text not null default 'Everrealm save' check (char_length(label) between 1 and 80),
  save_version integer not null check (save_version >= 1),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, slot_id)
);

alter table public.player_saves enable row level security;

drop policy if exists "Players can read their own saves" on public.player_saves;
create policy "Players can read their own saves"
  on public.player_saves for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Players can create their own saves" on public.player_saves;
create policy "Players can create their own saves"
  on public.player_saves for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Players can update their own saves" on public.player_saves;
create policy "Players can update their own saves"
  on public.player_saves for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Players can delete their own saves" on public.player_saves;
create policy "Players can delete their own saves"
  on public.player_saves for delete to authenticated
  using (auth.uid() = user_id);

create index if not exists player_saves_updated_at_idx
  on public.player_saves (user_id, updated_at desc);
