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

create table if not exists public.leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  city text not null,
  difficulty_id text not null,
  game_mode text not null default 'daily',
  challenge_date date not null,
  duration_seconds integer not null,
  moves integer not null,
  board_footprint text not null,
  replay_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leaderboard_entries_name_length check (
    char_length(trim(display_name)) between 2 and 24
  ),
  constraint leaderboard_entries_city_length check (
    char_length(trim(city)) between 2 and 40
  ),
  constraint leaderboard_entries_difficulty check (
    difficulty_id in ('quick', 'classic', 'expert')
  ),
  constraint leaderboard_entries_daily_only check (game_mode = 'daily'),
  constraint leaderboard_entries_duration_check check (
    duration_seconds between 1 and 86400
  ),
  constraint leaderboard_entries_moves_check check (moves between 1 and 10000),
  constraint leaderboard_entries_replay_hash_not_empty check (
    char_length(trim(replay_hash)) > 0
  ),
  constraint leaderboard_entries_one_score_per_day unique (
    user_id,
    difficulty_id,
    game_mode,
    challenge_date
  )
);

create index if not exists leaderboard_entries_city_daily_idx
on public.leaderboard_entries (
  city,
  difficulty_id,
  game_mode,
  challenge_date,
  duration_seconds,
  moves
);

create or replace function public.touch_leaderboard_entry()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists leaderboard_entries_touch_updated_at on public.leaderboard_entries;

create trigger leaderboard_entries_touch_updated_at
before update on public.leaderboard_entries
for each row
execute function public.touch_leaderboard_entry();

alter table public.leaderboard_entries enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.leaderboard_entries to anon, authenticated;
grant insert, update on public.leaderboard_entries to authenticated;

drop policy if exists "leaderboard_entries_public_select" on public.leaderboard_entries;
create policy "leaderboard_entries_public_select"
on public.leaderboard_entries
for select
using (true);

drop policy if exists "leaderboard_entries_insert_own" on public.leaderboard_entries;
create policy "leaderboard_entries_insert_own"
on public.leaderboard_entries
for insert
with check (auth.uid() = user_id);

drop policy if exists "leaderboard_entries_update_own" on public.leaderboard_entries;
create policy "leaderboard_entries_update_own"
on public.leaderboard_entries
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

notify pgrst, 'reload schema';
