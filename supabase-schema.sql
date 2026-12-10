create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    nickname text not null check (char_length(nickname) between 1 and 20),
    created_at timestamptz not null default now()
);

create unique index if not exists profiles_nickname_normalized_uidx
    on public.profiles (lower(btrim(nickname)));

create or replace function public.is_nickname_available(p_nickname text)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
    select char_length(btrim(coalesce(p_nickname, ''))) between 1 and 20
        and not exists (
            select 1
            from public.profiles
            where lower(btrim(nickname)) = lower(btrim(p_nickname))
        );
$$;

create table if not exists public.leaderboard_stats (
    user_id uuid primary key references public.profiles (id) on delete cascade,
    total_coins_earned bigint not null default 0 check (total_coins_earned >= 0),
    best_score bigint not null default 0 check (best_score >= 0),
    total_play_seconds bigint not null default 0 check (total_play_seconds >= 0),
    best_survival_easy integer not null default 0 check (best_survival_easy >= 0),
    best_survival_normal integer not null default 0 check (best_survival_normal >= 0),
    best_survival_hard integer not null default 0 check (best_survival_hard >= 0),
    local_imported boolean not null default false,
    legacy_stats_imported boolean not null default false,
    legacy_stats_import_version smallint not null default 0
);

alter table public.leaderboard_stats
    add column if not exists legacy_stats_imported boolean not null default false;

alter table public.leaderboard_stats
    add column if not exists legacy_stats_import_version smallint not null default 0;

alter table public.leaderboard_stats
    add column if not exists best_score bigint not null default 0 check (best_score >= 0);

create table if not exists public.game_run_submissions (
    user_id uuid not null references public.profiles (id) on delete cascade,
    run_id uuid not null,
    created_at timestamptz not null default now(),
    primary key (user_id, run_id)
);

alter table public.profiles enable row level security;
alter table public.leaderboard_stats enable row level security;
alter table public.game_run_submissions enable row level security;

drop policy if exists "Anyone can read public nicknames" on public.profiles;
create policy "Anyone can read public nicknames"
    on public.profiles for select
    using (true);

drop policy if exists "Anyone can read leaderboard stats" on public.leaderboard_stats;
create policy "Anyone can read leaderboard stats"
    on public.leaderboard_stats for select
    using (true);

revoke all on public.profiles from anon, authenticated;
grant select (id, nickname) on public.profiles to anon, authenticated;
revoke all on public.leaderboard_stats from anon, authenticated;
grant select (
    user_id,
    total_coins_earned,
    best_score,
    total_play_seconds,
    best_survival_easy,
    best_survival_normal,
    best_survival_hard
) on public.leaderboard_stats to anon, authenticated;
revoke all on public.game_run_submissions from anon, authenticated;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    requested_nickname text;
begin
    requested_nickname := left(trim(coalesce(new.raw_user_meta_data ->> 'nickname', '')), 20);
    if requested_nickname = '' then
        requested_nickname := 'プレイヤー';
    end if;

    insert into public.profiles (id, nickname)
    values (new.id, requested_nickname);

    return new;
end;
$$;

revoke all on function public.create_profile_for_new_user() from public;
revoke all on function public.is_nickname_available(text) from public;
grant execute on function public.is_nickname_available(text) to anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
    after insert on auth.users
    for each row execute function public.create_profile_for_new_user();

create or replace function public.import_local_stats(
    p_total_coins_earned bigint,
    p_total_play_seconds bigint,
    p_best_survival_easy integer,
    p_best_survival_normal integer,
    p_best_survival_hard integer
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    current_user_id uuid := auth.uid();
begin
    if current_user_id is null then
        raise exception 'Authentication required';
    end if;
    if p_total_coins_earned < 0 or p_total_play_seconds < 0
        or p_best_survival_easy < 0 or p_best_survival_normal < 0
        or p_best_survival_hard < 0 then
        raise exception 'Stats must not be negative';
    end if;

    insert into public.leaderboard_stats (user_id)
    values (current_user_id)
    on conflict (user_id) do nothing;

    update public.leaderboard_stats
    set total_coins_earned = greatest(total_coins_earned, p_total_coins_earned),
        total_play_seconds = greatest(total_play_seconds, p_total_play_seconds),
        best_survival_easy = greatest(best_survival_easy, p_best_survival_easy),
        best_survival_normal = greatest(best_survival_normal, p_best_survival_normal),
        best_survival_hard = greatest(best_survival_hard, p_best_survival_hard),
        local_imported = true,
        legacy_stats_imported = true,
        legacy_stats_import_version = 1
    where user_id = current_user_id and legacy_stats_import_version < 1;
end;
$$;

create or replace function public.record_game_run(
    p_run_id uuid,
    p_play_seconds integer,
    p_coins_earned integer,
    p_difficulty text,
    p_survival_seconds integer
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    current_user_id uuid := auth.uid();
begin
    if current_user_id is null then
        raise exception 'Authentication required';
    end if;
    if p_play_seconds < 0 or p_play_seconds > 86400
        or p_coins_earned < 0 or p_survival_seconds < 0 or p_survival_seconds > 86400
        or p_difficulty not in ('easy', 'normal', 'hard') then
        raise exception 'Invalid game run';
    end if;

    insert into public.game_run_submissions (user_id, run_id)
    values (current_user_id, p_run_id)
    on conflict do nothing;
    if not found then
        return;
    end if;

    insert into public.leaderboard_stats (user_id)
    values (current_user_id)
    on conflict (user_id) do nothing;

    update public.leaderboard_stats
    set total_coins_earned = total_coins_earned + p_coins_earned,
        total_play_seconds = total_play_seconds + p_play_seconds,
        best_survival_easy = case when p_difficulty = 'easy'
            then greatest(best_survival_easy, p_survival_seconds) else best_survival_easy end,
        best_survival_normal = case when p_difficulty = 'normal'
            then greatest(best_survival_normal, p_survival_seconds) else best_survival_normal end,
        best_survival_hard = case when p_difficulty = 'hard'
            then greatest(best_survival_hard, p_survival_seconds) else best_survival_hard end
    where user_id = current_user_id;
end;
$$;

create or replace function public.import_local_stats(
    p_total_coins_earned bigint,
    p_total_play_seconds bigint,
    p_best_survival_easy integer,
    p_best_survival_normal integer,
    p_best_survival_hard integer,
    p_best_score bigint
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    current_user_id uuid := auth.uid();
begin
    if current_user_id is null then
        raise exception 'Authentication required';
    end if;
    if p_total_coins_earned < 0 or p_total_play_seconds < 0 or p_best_score < 0
        or p_best_survival_easy < 0 or p_best_survival_normal < 0
        or p_best_survival_hard < 0 then
        raise exception 'Stats must not be negative';
    end if;

    insert into public.leaderboard_stats (user_id)
    values (current_user_id)
    on conflict (user_id) do nothing;

    update public.leaderboard_stats
    set total_coins_earned = greatest(total_coins_earned, p_total_coins_earned),
        best_score = greatest(best_score, p_best_score),
        total_play_seconds = greatest(total_play_seconds, p_total_play_seconds),
        best_survival_easy = greatest(best_survival_easy, p_best_survival_easy),
        best_survival_normal = greatest(best_survival_normal, p_best_survival_normal),
        best_survival_hard = greatest(best_survival_hard, p_best_survival_hard),
        local_imported = true,
        legacy_stats_imported = true,
        legacy_stats_import_version = 2
    where user_id = current_user_id and legacy_stats_import_version < 2;
end;
$$;

create or replace function public.record_game_run(
    p_run_id uuid,
    p_play_seconds integer,
    p_coins_earned integer,
    p_difficulty text,
    p_survival_seconds integer,
    p_score bigint
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    current_user_id uuid := auth.uid();
begin
    if current_user_id is null then
        raise exception 'Authentication required';
    end if;
    if p_play_seconds < 0 or p_play_seconds > 86400
        or p_coins_earned < 0 or p_survival_seconds < 0 or p_survival_seconds > 86400
        or p_difficulty not in ('easy', 'normal', 'hard') or p_score < 0 then
        raise exception 'Invalid game run';
    end if;

    insert into public.game_run_submissions (user_id, run_id)
    values (current_user_id, p_run_id)
    on conflict do nothing;
    if not found then
        return;
    end if;

    insert into public.leaderboard_stats (user_id)
    values (current_user_id)
    on conflict (user_id) do nothing;

    update public.leaderboard_stats
    set total_coins_earned = total_coins_earned + p_coins_earned,
        best_score = greatest(best_score, p_score),
        total_play_seconds = total_play_seconds + p_play_seconds,
        best_survival_easy = case when p_difficulty = 'easy'
            then greatest(best_survival_easy, p_survival_seconds) else best_survival_easy end,
        best_survival_normal = case when p_difficulty = 'normal'
            then greatest(best_survival_normal, p_survival_seconds) else best_survival_normal end,
        best_survival_hard = case when p_difficulty = 'hard'
            then greatest(best_survival_hard, p_survival_seconds) else best_survival_hard end
    where user_id = current_user_id;
end;
$$;

revoke all on function public.import_local_stats(bigint, bigint, integer, integer, integer) from public;
revoke all on function public.record_game_run(uuid, integer, integer, text, integer) from public;
revoke all on function public.import_local_stats(bigint, bigint, integer, integer, integer, bigint) from public;
revoke all on function public.record_game_run(uuid, integer, integer, text, integer, bigint) from public;
grant execute on function public.import_local_stats(bigint, bigint, integer, integer, integer) to authenticated;
grant execute on function public.record_game_run(uuid, integer, integer, text, integer) to authenticated;
grant execute on function public.import_local_stats(bigint, bigint, integer, integer, integer, bigint) to authenticated;
grant execute on function public.record_game_run(uuid, integer, integer, text, integer, bigint) to authenticated;
