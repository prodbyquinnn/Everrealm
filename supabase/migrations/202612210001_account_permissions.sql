-- Apply this migration in Supabase SQL Editor for the existing Everrealm project.
-- RLS policies remain the row-level security boundary; these grants provide the
-- table-level privileges needed before a policy can be evaluated.
grant usage on schema public to anon, authenticated;

grant select on public.profiles to authenticated;

grant select, insert, update, delete
  on public.cloud_saves to authenticated;

grant insert on public.feedback to anon, authenticated;
grant select, update on public.feedback to authenticated;
