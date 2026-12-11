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
    character_levels jsonb not null default '{}'::jsonb,
    total_character_level integer not null default 0 check (total_character_level >= 0),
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

alter table public.leaderboard_stats
    add column if not exists character_levels jsonb not null default '{}'::jsonb;

alter table public.leaderboard_stats
    add column if not exists total_character_level integer not null default 0
    check (total_character_level >= 0);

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

    insert into public.leaderboard_stats (
        user_id,
        character_levels,
        total_character_level
    )
    values (
        new.id,
        jsonb_build_object(
            'strawberry', 1,
            'grape', 1,
            'watermelon', 1,
            'banana', 1,
            'melon', 1,
            'peach', 1,
            'pear', 1,
            'mango', 1,
            'blueberry', 1,
            'dragon', 1,
            'pineapple', 1
        ),
        11
    )
    on conflict (user_id) do nothing;

    return new;
end;
$$;

insert into public.leaderboard_stats (
    user_id,
    character_levels,
    total_character_level
)
select
    profiles.id,
    jsonb_build_object(
        'strawberry', 1,
        'grape', 1,
        'watermelon', 1,
        'banana', 1,
        'melon', 1,
        'peach', 1,
        'pear', 1,
        'mango', 1,
        'blueberry', 1,
        'dragon', 1,
        'pineapple', 1
    ),
    11
from public.profiles
left join public.leaderboard_stats
    on leaderboard_stats.user_id = profiles.id
where leaderboard_stats.user_id is null
on conflict (user_id) do nothing;

revoke all on function public.create_profile_for_new_user() from public;
revoke all on function public.is_nickname_available(text) from public;
grant execute on function public.is_nickname_available(text) to anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
    after insert on auth.users
    for each row execute function public.create_profile_for_new_user();

create or replace function public.get_character_level_leaderboard(
    p_character_key text
)
returns table(nickname text, character_level integer)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
    select
        profiles.nickname,
        coalesce(
            (leaderboard_stats.character_levels ->> p_character_key)::integer,
            0
        ) as character_level
    from public.leaderboard_stats
    join public.profiles on profiles.id = leaderboard_stats.user_id
    where p_character_key in (
        'strawberry', 'grape', 'watermelon', 'banana', 'melon',
        'peach', 'pear', 'mango', 'blueberry', 'dragon', 'pineapple'
    )
    and coalesce(
        (leaderboard_stats.character_levels ->> p_character_key)::integer,
        0
    ) > 0
    order by character_level desc, profiles.nickname asc
    limit 20;
$$;

create or replace function public.get_total_level_leaderboard()
returns table(nickname text, total_level integer)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
    select profiles.nickname, leaderboard_stats.total_character_level as total_level
    from public.leaderboard_stats
    join public.profiles on profiles.id = leaderboard_stats.user_id
    where leaderboard_stats.total_character_level > 0
    order by total_level desc, profiles.nickname asc
    limit 20;
$$;

create or replace function public.import_local_stats(
    p_total_coins_earned bigint,
    p_total_play_seconds bigint,
    p_best_survival_easy integer,
    p_best_survival_normal integer,
    p_best_survival_hard integer,
    p_best_score bigint,
    p_character_levels jsonb default '{}'::jsonb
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
    if p_character_levels is null
        or jsonb_typeof(p_character_levels) <> 'object' then
        raise exception 'Character levels must be an object';
    end if;
    if exists (
        select 1
        from jsonb_each_text(p_character_levels) as entry(key, value)
        where entry.key not in (
            'strawberry', 'grape', 'watermelon', 'banana', 'melon',
            'peach', 'pear', 'mango', 'blueberry', 'dragon', 'pineapple'
        )
        or case
            when entry.value ~ '^\d+$'
                then entry.value::bigint > 2147483647
            else true
        end
    ) then
        raise exception 'Invalid character levels';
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
        character_levels = p_character_levels,
        total_character_level = coalesce(
            (
                select sum(entry.value::integer)
                from jsonb_each_text(p_character_levels) as entry(key, value)
            ),
            0
        ),
        local_imported = true,
        legacy_stats_imported = true,
        legacy_stats_import_version = 3
    where user_id = current_user_id and legacy_stats_import_version < 3;
end;
$$;

create or replace function public.record_game_run(
    p_run_id uuid,
    p_play_seconds integer,
    p_coins_earned integer,
    p_difficulty text,
    p_survival_seconds integer,
    p_score bigint,
    p_character_key text default null,
    p_character_level integer default null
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
    if p_character_key is not null and p_character_key not in (
        'strawberry', 'grape', 'watermelon', 'banana', 'melon',
        'peach', 'pear', 'mango', 'blueberry', 'dragon', 'pineapple'
    ) then
        raise exception 'Invalid character';
    end if;
    if (p_character_key is null) <> (p_character_level is null)
        or (p_character_level is not null and p_character_level < 0) then
        raise exception 'Invalid character level';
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
            then greatest(best_survival_hard, p_survival_seconds) else best_survival_hard end,
        character_levels = case when p_character_key is null
            then character_levels
            else jsonb_set(
                character_levels,
                array[p_character_key],
                to_jsonb(p_character_level),
                true
            )
        end,
        total_character_level = case when p_character_key is null
            then total_character_level
            else total_character_level
                - coalesce((character_levels ->> p_character_key)::integer, 0)
                + p_character_level
        end
    where user_id = current_user_id;
end;
$$;

drop function if exists public.import_local_stats(bigint, bigint, integer, integer, integer);
drop function if exists public.import_local_stats(bigint, bigint, integer, integer, integer, bigint);
drop function if exists public.record_game_run(uuid, integer, integer, text, integer);
drop function if exists public.record_game_run(uuid, integer, integer, text, integer, bigint);

revoke all on function public.import_local_stats(bigint, bigint, integer, integer, integer, bigint, jsonb) from public;
revoke all on function public.record_game_run(uuid, integer, integer, text, integer, bigint, text, integer) from public;
revoke all on function public.get_character_level_leaderboard(text) from public;
revoke all on function public.get_total_level_leaderboard() from public;
grant execute on function public.import_local_stats(bigint, bigint, integer, integer, integer, bigint, jsonb) to authenticated;
grant execute on function public.record_game_run(uuid, integer, integer, text, integer, bigint, text, integer) to authenticated;
grant execute on function public.get_character_level_leaderboard(text) to anon, authenticated;
grant execute on function public.get_total_level_leaderboard() to anon, authenticated;
