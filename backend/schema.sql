-- CS 6326 course site: accounts, personal pages, and Outlook posts.
-- Run this whole file once in the Supabase SQL editor (Dashboard > SQL Editor > New query).
-- Only people on the roster can register, and only they can read or write anything.

-- ── Who may register ─────────────────────────────────────────────
create table if not exists public.roster (
  email text primary key check (email = lower(email)),
  role  text not null default 'student' check (role in ('student', 'staff'))
);

-- One row: the class code students type when they register.
create table if not exists public.course_settings (
  id        boolean primary key default true check (id),
  join_code text not null
);

-- ── Personal pages ───────────────────────────────────────────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  bio          text not null default '' check (char_length(bio) <= 600),
  link         text not null default '' check (link = '' or link ~* '^https?://'),
  updated_at   timestamptz not null default now()
);

-- ── Outlook posts ────────────────────────────────────────────────
create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  author     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  type       text not null check (type in ('find', 'paper')),
  week       int  not null check (week between 1 and 16),
  title      text not null check (char_length(title) between 1 and 160),
  url        text not null check (url ~* '^https?://' and char_length(url) <= 600),
  authors    text not null default '' check (char_length(authors) <= 200),
  venue      text not null default '' check (char_length(venue) <= 80),
  body       text not null check (char_length(body) between 1 and 1500),
  tags       text[] not null default '{}' check (cardinality(tags) <= 6),
  created_at timestamptz not null default now()
);
create index if not exists posts_created_idx on public.posts (created_at desc);
create index if not exists posts_author_idx on public.posts (author);

-- ── Helpers ──────────────────────────────────────────────────────
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.roster where email = lower(auth.jwt() ->> 'email'));
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.roster where email = lower(auth.jwt() ->> 'email') and role = 'staff');
$$;

-- Registration gate: the email must be on the roster and the class code must match.
-- On success the person's page is created with the name they typed.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  code text := coalesce(new.raw_user_meta_data ->> 'join_code', '');
  name text := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
begin
  if not exists (select 1 from public.roster where email = lower(new.email)) then
    raise exception 'This email is not on the CS 6326 roster.';
  end if;
  if not exists (select 1 from public.course_settings where join_code = code) then
    raise exception 'The class code is not correct.';
  end if;
  if name = '' then name := split_part(new.email, '@', 1); end if;
  insert into public.profiles (id, display_name) values (new.id, left(name, 80));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Access rules ─────────────────────────────────────────────────
alter table public.roster          enable row level security;
alter table public.course_settings enable row level security;
alter table public.profiles        enable row level security;
alter table public.posts           enable row level security;

-- The roster and the class code are never readable from the website.
revoke all on public.roster, public.course_settings from anon, authenticated;
revoke all on public.profiles, public.posts from anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.posts to authenticated;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (public.is_member());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() and public.is_member()) with check (id = auth.uid());

drop policy if exists posts_read on public.posts;
create policy posts_read on public.posts for select to authenticated using (public.is_member());
drop policy if exists posts_insert on public.posts;
create policy posts_insert on public.posts for insert to authenticated
  with check (author = auth.uid() and public.is_member());
drop policy if exists posts_update on public.posts;
create policy posts_update on public.posts for update to authenticated
  using (author = auth.uid() and public.is_member()) with check (author = auth.uid());
drop policy if exists posts_delete on public.posts;
create policy posts_delete on public.posts for delete to authenticated
  using ((author = auth.uid() and public.is_member()) or public.is_staff());
