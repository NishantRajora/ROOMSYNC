-- ====================================================================
-- ROOMSYNC SUPABASE SCHEMA MIGRATION
-- Run this script in your Supabase SQL Editor (supabase.com -> SQL Editor)
-- ====================================================================

-- 1. PROFILES TABLE (User profiles & preferences)
create table if not exists public.profiles (
  id text primary key,
  email text unique not null,
  full_name text not null,
  profile jsonb not null default '{}'::jsonb,
  is_discoverable boolean not null default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles
  add column if not exists is_discoverable boolean not null default false;

-- Only the explicitly selected, non-contact fields are copied into this directory.
create table if not exists public.public_profiles (
  user_id text primary key references public.profiles(id) on delete cascade,
  profile jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. LISTINGS TABLE (User-submitted housing information; not verified)
create table if not exists public.listings (
  id text primary key,
  owner_id text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. PACTS TABLE (Access denied until participant ownership is implemented)
create table if not exists public.pacts (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. EXPENSES TABLE (Access denied until household ownership is implemented)
create table if not exists public.expenses (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. REVIEWS TABLE (Access denied until author/moderation ownership is implemented)
create table if not exists public.reviews (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. MESSAGES TABLE (Flatmate candidate chat messages)
create table if not exists public.messages (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. ROOMMATES TABLE (Access denied until server-side membership is implemented)
create table if not exists public.roommates (
  id text primary key,
  user1_id text not null,
  user2_id text not null,
  status text not null default 'confirmed',
  data jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ====================================================================
-- ROW LEVEL SECURITY
-- Private tables without reliable owner/participant columns are denied
-- until a follow-up migration adds those relationships.
-- ====================================================================
alter table public.profiles enable row level security;
alter table public.public_profiles enable row level security;
alter table public.listings enable row level security;
alter table public.pacts enable row level security;
alter table public.expenses enable row level security;
alter table public.reviews enable row level security;
alter table public.messages enable row level security;
alter table public.roommates enable row level security;

do $$
declare
  policy_row record;
begin
  for policy_row in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'public_profiles', 'listings', 'pacts', 'expenses', 'reviews', 'messages', 'roommates')
  loop
    execute format('drop policy if exists %I on %I.%I', policy_row.policyname, policy_row.schemaname, policy_row.tablename);
  end loop;
end;
$$;

drop policy if exists "Allow all on profiles" on public.profiles;
drop policy if exists "Allow all on listings" on public.listings;
drop policy if exists "Allow all on pacts" on public.pacts;
drop policy if exists "Allow all on expenses" on public.expenses;
drop policy if exists "Allow all on reviews" on public.reviews;
drop policy if exists "Allow all on messages" on public.messages;
drop policy if exists "Allow all on roommates" on public.roommates;
drop policy if exists "profiles_select_owner" on public.profiles;
drop policy if exists "profiles_insert_owner" on public.profiles;
drop policy if exists "profiles_update_owner" on public.profiles;
drop policy if exists "public_profiles_read_authenticated" on public.public_profiles;
drop policy if exists "listings_read_authenticated" on public.listings;
drop policy if exists "listings_insert_owner" on public.listings;
drop policy if exists "listings_update_owner" on public.listings;
drop policy if exists "listings_delete_owner" on public.listings;
drop policy if exists "messages_read_participants" on public.messages;
drop policy if exists "messages_insert_sender" on public.messages;
drop policy if exists "messages_update_participants" on public.messages;
drop policy if exists "deny_pacts_until_membership_schema" on public.pacts;
drop policy if exists "deny_expenses_until_membership_schema" on public.expenses;
drop policy if exists "deny_reviews_until_author_schema" on public.reviews;
drop policy if exists "deny_roommates_until_server_acceptance" on public.roommates;

create policy "profiles_select_owner" on public.profiles
  for select to authenticated using (id = auth.uid()::text);
create policy "profiles_insert_owner" on public.profiles
  for insert to authenticated with check (id = auth.uid()::text);
create policy "profiles_update_owner" on public.profiles
  for update to authenticated using (id = auth.uid()::text)
  with check (id = auth.uid()::text);

create policy "public_profiles_read_authenticated" on public.public_profiles
  for select to authenticated using (true);

revoke all on public.public_profiles from anon, authenticated;
grant select on public.public_profiles to authenticated;

create policy "listings_read_authenticated" on public.listings
  for select to authenticated using (true);
create policy "listings_insert_owner" on public.listings
  for insert to authenticated with check (owner_id = auth.uid()::text);
create policy "listings_update_owner" on public.listings
  for update to authenticated using (owner_id = auth.uid()::text)
  with check (owner_id = auth.uid()::text);
create policy "listings_delete_owner" on public.listings
  for delete to authenticated using (owner_id = auth.uid()::text);

create policy "messages_read_participants" on public.messages
  for select to authenticated using (
    data->>'senderId' = auth.uid()::text or data->>'recipientId' = auth.uid()::text
  );
create policy "messages_insert_sender" on public.messages
  for insert to authenticated with check (data->>'senderId' = auth.uid()::text);
create policy "messages_update_participants" on public.messages
  for update to authenticated
  using (data->>'senderId' = auth.uid()::text or data->>'recipientId' = auth.uid()::text)
  with check (data->>'senderId' = auth.uid()::text or data->>'recipientId' = auth.uid()::text);

create policy "deny_pacts_until_membership_schema" on public.pacts
  for all to authenticated using (false) with check (false);
create policy "deny_expenses_until_membership_schema" on public.expenses
  for all to authenticated using (false) with check (false);
create policy "deny_reviews_until_author_schema" on public.reviews
  for all to authenticated using (false) with check (false);
create policy "deny_roommates_until_server_acceptance" on public.roommates
  for all to authenticated using (false) with check (false);

create or replace function public.sync_discoverable_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_discoverable then
    insert into public.public_profiles (user_id, profile, updated_at)
    values (
      new.id,
      jsonb_build_object(
        'fullName', coalesce(nullif(new.profile->>'fullName', ''), new.full_name),
        'userType', new.profile->'userType',
        'college', new.profile->'college',
        'company', new.profile->'company',
        'courseYear', new.profile->'courseYear',
        'gender', new.profile->'gender',
        'budgetMin', new.profile->'budgetMin',
        'budgetMax', new.profile->'budgetMax',
        'sleepSchedule', new.profile->'sleepSchedule',
        'cleanliness', new.profile->'cleanliness',
        'socialHabits', new.profile->'socialHabits',
        'foodPreference', new.profile->'foodPreference',
        'studyHabits', new.profile->'studyHabits',
        'preferredLocalities',
          case
            when jsonb_typeof(new.profile->'preferredLocalities') = 'array'
              then new.profile->'preferredLocalities'
            else '[]'::jsonb
          end,
        'bio', new.profile->'bio',
        'avatarUrl', new.profile->'avatarUrl'
      ),
      now()
    )
    on conflict (user_id) do update
      set profile = excluded.profile,
          updated_at = excluded.updated_at;
  else
    delete from public.public_profiles where user_id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists sync_discoverable_profile on public.profiles;
create trigger sync_discoverable_profile
  after insert or update on public.profiles
  for each row execute function public.sync_discoverable_profile();

drop trigger if exists prevent_sender_accepting_roommate_request on public.messages;
drop function if exists public.prevent_sender_accepting_roommate_request();

create or replace function public.enforce_roommate_request_response()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if old.data->>'messageType' = 'roommate_request'
    and new.data is distinct from old.data then
    if old.data->>'requestStatus' <> 'pending'
      or new.data - 'requestStatus' is distinct from old.data - 'requestStatus'
      or auth.uid()::text is distinct from old.data->>'recipientId'
      or old.data->>'senderId' = old.data->>'recipientId'
      or new.data->>'requestStatus' is null
      or new.data->>'requestStatus' not in ('accepted', 'declined') then
      raise exception 'Only the recipient can respond to a pending roommate request';
    end if;
  elsif new.data is distinct from old.data then
    raise exception 'Messages cannot be edited';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_roommate_request_response on public.messages;
create trigger enforce_roommate_request_response
  before update on public.messages
  for each row execute function public.enforce_roommate_request_response();

-- ====================================================================
-- REALTIME REPLICATION (Instant cross-device updates on Vercel)
-- ====================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'public_profiles'
  ) then
    alter publication supabase_realtime add table public.public_profiles;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'roommates'
  ) then
    alter publication supabase_realtime add table public.roommates;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pacts'
  ) then
    alter publication supabase_realtime add table public.pacts;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'expenses'
  ) then
    alter publication supabase_realtime add table public.expenses;
  end if;
end;
$$;


