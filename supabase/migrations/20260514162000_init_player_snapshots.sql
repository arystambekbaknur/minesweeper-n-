create table if not exists public.player_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint player_snapshots_email_not_empty check (length(trim(email)) > 0),
  constraint player_snapshots_payload_is_object check (jsonb_typeof(payload) = 'object')
);

create or replace function public.touch_player_snapshot()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists player_snapshots_touch_updated_at on public.player_snapshots;

create trigger player_snapshots_touch_updated_at
before update on public.player_snapshots
for each row
execute function public.touch_player_snapshot();

alter table public.player_snapshots enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update on public.player_snapshots to authenticated;

drop policy if exists "player_snapshots_select_own" on public.player_snapshots;
create policy "player_snapshots_select_own"
on public.player_snapshots
for select
using (auth.uid() = user_id);

drop policy if exists "player_snapshots_insert_own" on public.player_snapshots;
create policy "player_snapshots_insert_own"
on public.player_snapshots
for insert
with check (auth.uid() = user_id);

drop policy if exists "player_snapshots_update_own" on public.player_snapshots;
create policy "player_snapshots_update_own"
on public.player_snapshots
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

notify pgrst, 'reload schema';
