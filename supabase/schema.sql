-- Everrealm guest-first cloud save schema.
-- Apply this in the Supabase SQL editor after creating a project and enabling
-- email OTP plus any optional OAuth providers.
-- Never put a service_role key in browser code or VITE_ environment variables.

create table if not exists public.cloud_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slot_name text not null check (char_length(slot_name) between 1 and 100),
  save_version integer not null check (save_version >= 1),
  save_data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cloud_saves_payload_object check (jsonb_typeof(save_data) = 'object')
);

create index if not exists cloud_saves_user_updated_idx
  on public.cloud_saves (user_id, updated_at desc);

alter table public.cloud_saves enable row level security;

drop policy if exists "Players can read their own cloud saves" on public.cloud_saves;
create policy "Players can read their own cloud saves"
  on public.cloud_saves for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Players can create their own cloud saves" on public.cloud_saves;
create policy "Players can create their own cloud saves"
  on public.cloud_saves for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Players can update their own cloud saves" on public.cloud_saves;
create policy "Players can update their own cloud saves"
  on public.cloud_saves for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Players can delete their own cloud saves" on public.cloud_saves;
create policy "Players can delete their own cloud saves"
  on public.cloud_saves for delete to authenticated
  using (auth.uid() = user_id);

-- The client uses updated_at as an optimistic concurrency token. Every update
-- changes it, so a stale client cannot silently overwrite a newer save.
create or replace function public.touch_cloud_save_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cloud_saves_touch_updated_at on public.cloud_saves;
create trigger cloud_saves_touch_updated_at
  before update on public.cloud_saves
  for each row execute function public.touch_cloud_save_updated_at();
