-- Everrealm guest-first cloud saves.
-- This is the full one-time schema for a new Supabase project. The identical
-- versioned migration is stored in supabase/migrations/ for repeatable setup.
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

drop policy if exists "Players can read their own cloud saves" on public.cloud_saves;
drop policy if exists "Players can create their own cloud saves" on public.cloud_saves;
drop policy if exists "Players can update their own cloud saves" on public.cloud_saves;
drop policy if exists "Players can delete their own cloud saves" on public.cloud_saves;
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

-- Keep the five most recent prior versions for each cloud slot.
create table if not exists public.cloud_save_backups (
  id uuid primary key default gen_random_uuid(),
  cloud_save_id uuid not null references public.cloud_saves(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  save_version integer not null check (save_version > 0),
  save_data jsonb not null check (jsonb_typeof(save_data) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists cloud_save_backups_slot_created_idx
  on public.cloud_save_backups (cloud_save_id, created_at desc);

alter table public.cloud_save_backups enable row level security;

drop policy if exists "Players read their own save backups" on public.cloud_save_backups;
create policy "Players read their own save backups"
  on public.cloud_save_backups for select
  using (auth.uid() = user_id);

drop policy if exists "Players delete their own save backups" on public.cloud_save_backups;
create policy "Players delete their own save backups"
  on public.cloud_save_backups for delete
  using (auth.uid() = user_id);

create or replace function public.backup_cloud_save_before_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.cloud_save_backups (cloud_save_id, user_id, save_version, save_data)
  values (old.id, old.user_id, old.save_version, old.save_data);

  delete from public.cloud_save_backups
  where id in (
    select id from public.cloud_save_backups
    where cloud_save_id = old.id
    order by created_at desc, id desc
    offset 5
  );

  return new;
end;
$$;

revoke all on function public.backup_cloud_save_before_update() from public, anon, authenticated;

drop trigger if exists cloud_save_backup_before_update on public.cloud_saves;
create trigger cloud_save_backup_before_update
before update on public.cloud_saves
for each row execute function public.backup_cloud_save_before_update();

-- The database owns updated_at so every client observes a reliable concurrency token.
create or replace function public.touch_cloud_save_updated_at()
returns trigger
language plpgsql
set search_path = public
as $
begin
  new.updated_at = now();
  return new;
end;
$;

revoke all on function public.touch_cloud_save_updated_at() from public, anon, authenticated;

drop trigger if exists cloud_saves_touch_updated_at on public.cloud_saves;
create trigger cloud_saves_touch_updated_at
before update on public.cloud_saves
for each row execute function public.touch_cloud_save_updated_at();
