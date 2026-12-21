-- CS 6326 course site: reading feed (roundtable bids, comments, discussion questions,
-- additional papers and roundtable notes).
-- Run this whole file once in the Supabase SQL editor, AFTER schema.sql has been run.
-- It reuses the roster, profiles and helper functions that schema.sql creates.

create table if not exists public.reading_posts (
  id         uuid primary key default gen_random_uuid(),
  author     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind       text not null check (kind in ('bid', 'comment', 'question', 'paper', 'notes')),
  topic      text not null check (topic in ('r1', 'r2')),   -- r1: electronics & fabrication, r2: AI
  seed       int  check (seed between 1 and 5),             -- which seed paper (comments and questions)
  title      text not null default '' check (char_length(title) <= 200),
  url        text not null default '' check (url = '' or (url ~* '^https?://' and char_length(url) <= 600)),
  authors    text not null default '' check (char_length(authors) <= 300),
  venue      text not null default '' check (char_length(venue) <= 80),
  body       text not null default '' check (char_length(body) <= 3000),
  created_at timestamptz not null default now(),
  check (kind = 'bid' or char_length(body) >= 1),
  check (kind not in ('comment', 'question') or seed is not null),
  check (kind <> 'paper' or (title <> '' and url <> ''))
);
create index if not exists reading_posts_created_idx on public.reading_posts (created_at desc);
create index if not exists reading_posts_author_idx  on public.reading_posts (author);

-- One roundtable bid per student (to change it, delete it and bid again).
create unique index if not exists reading_one_bid_per_author on public.reading_posts (author) where kind = 'bid';

-- Each student adds two additional papers per topic.
create or replace function public.limit_extra_papers() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'paper' and (
       select count(*) from public.reading_posts
       where author = new.author and kind = 'paper' and topic = new.topic
     ) >= 2 then
    raise exception 'Each student adds two additional papers per topic.';
  end if;
  return new;
end;
$$;
drop trigger if exists reading_limit_papers on public.reading_posts;
create trigger reading_limit_papers before insert on public.reading_posts
  for each row execute function public.limit_extra_papers();

-- ── Access rules (same as the Outlook posts) ─────────────────────
alter table public.reading_posts enable row level security;
revoke all on public.reading_posts from anon;
grant select, insert, delete on public.reading_posts to authenticated;

drop policy if exists reading_read on public.reading_posts;
create policy reading_read on public.reading_posts for select to authenticated using (public.is_member());
drop policy if exists reading_insert on public.reading_posts;
create policy reading_insert on public.reading_posts for insert to authenticated
  with check (author = auth.uid() and public.is_member());
drop policy if exists reading_delete on public.reading_posts;
create policy reading_delete on public.reading_posts for delete to authenticated
  using ((author = auth.uid() and public.is_member()) or public.is_staff());
