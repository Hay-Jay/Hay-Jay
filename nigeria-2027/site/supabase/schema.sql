-- Naija Decides debate hall: comments, replies, likes and reports for each debate topic (MOTIONS in src/app.js).
-- Run once on the Supabase project (SQL editor or management API). Safe to re-run: it drops and recreates only its own functions.
-- Who can do what:
--   anyone          reads visible comments (through get_thread / motion_counts)
--   signed in       picks a username once, posts (10 an hour), replies, likes, reports, deletes their own comments
--   admin           sees hidden comments, hides / restores them, bans usernames (profiles.is_admin, set by hand)
-- A comment with 3 reports from different people is hidden until an admin reviews it.

create extension if not exists citext;

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username citext not null unique check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created_at timestamptz not null default now(),
  is_admin boolean not null default false,
  banned boolean not null default false
);

create table if not exists public.reserved_names (name citext primary key);
insert into public.reserved_names(name) values
  ('admin'),('administrator'),('moderator'),('mod'),('mods'),('staff'),('support'),('help'),('official'),('system'),('anonymous'),('deleted'),
  ('naijadecides'),('naija_decides'),('inec'),('inecnigeria'),('police'),('presidency'),('statehouse'),
  ('tinubu'),('bolatinubu'),('bola_tinubu'),('atiku'),('atikuabubakar'),('atiku_abubakar'),('peterobi'),('peter_obi'),('obi'),
  ('makinde'),('seyimakinde'),('seyi_makinde'),('sowore'),('omoyelesowore'),('adebayo'),('adewoleadebayo'),('donaldduke'),('donald_duke'),
  ('shettima'),('kashimshettima'),('kwankwaso'),('rabiukwankwaso'),('amaechi'),('rotimiamaechi')
on conflict do nothing;

-- words that block a comment (whole-word, case-insensitive). Add with: insert into public.banned_words values ('word');
create table if not exists public.banned_words (word citext primary key);

create table if not exists public.comments (
  id bigint generated always as identity primary key,
  motion text not null check (motion ~ '^[a-z0-9-]{1,40}$'),
  parent_id bigint references public.comments(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 2 and 1000),
  stance text check (stance in ('for','against','undecided')),
  created_at timestamptz not null default now(),
  hidden boolean not null default false,
  deleted boolean not null default false
);
create index if not exists comments_motion_idx on public.comments(motion, created_at desc);
create index if not exists comments_parent_idx on public.comments(parent_id);
create index if not exists comments_user_idx on public.comments(user_id, created_at desc);

create table if not exists public.likes (
  comment_id bigint not null references public.comments(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create table if not exists public.reports (
  comment_id bigint not null references public.comments(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('insult','false','spam','threat','private')),
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

-- ---------- access: nothing directly, except the writes below; reads go through the functions ----------
alter table public.profiles enable row level security;
alter table public.reserved_names enable row level security;
alter table public.banned_words enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;

revoke all on public.profiles, public.reserved_names, public.banned_words, public.comments, public.likes, public.reports from anon, authenticated;
grant insert (motion, parent_id, body, stance) on public.comments to authenticated;
grant update (deleted) on public.comments to authenticated;
grant insert (comment_id) on public.likes to authenticated;
grant delete on public.likes to authenticated;
grant insert (comment_id, reason) on public.reports to authenticated;
-- the policies below need to see the rows they check
grant select (id, user_id) on public.comments to authenticated;
grant select (comment_id, user_id) on public.likes to authenticated;

create or replace function public.can_post() returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from profiles where id = auth.uid() and not banned)
$$;
revoke all on function public.can_post() from public;
grant execute on function public.can_post() to authenticated;

drop policy if exists comments_insert on public.comments;
create policy comments_insert on public.comments for insert to authenticated with check (user_id = auth.uid() and public.can_post());
drop policy if exists comments_select_own on public.comments;
create policy comments_select_own on public.comments for select to authenticated using (user_id = auth.uid());
drop policy if exists comments_delete_own on public.comments;
create policy comments_delete_own on public.comments for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists likes_insert on public.likes;
create policy likes_insert on public.likes for insert to authenticated with check (user_id = auth.uid() and public.can_post());
drop policy if exists likes_select_own on public.likes;
create policy likes_select_own on public.likes for select to authenticated using (user_id = auth.uid());
drop policy if exists likes_delete on public.likes;
create policy likes_delete on public.likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports for insert to authenticated with check (user_id = auth.uid() and public.can_post());

-- ---------- checks on new comments ----------
create or replace function public.comments_before_insert() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare p record; n int; w text;
begin
  new.user_id := auth.uid();
  new.created_at := now(); new.hidden := false; new.deleted := false;
  new.body := btrim(regexp_replace(new.body, '\n{3,}', E'\n\n', 'g'));
  if char_length(new.body) < 2 then raise exception 'Write a little more before you post.' using errcode = 'P0001'; end if;
  if char_length(new.body) > 1000 then raise exception 'Keep it under 1,000 characters.' using errcode = 'P0001'; end if;
  if new.user_id is null or not exists (select 1 from profiles where id = new.user_id and not banned) then
    raise exception 'Choose a username before you post.' using errcode = 'P0001';
  end if;
  if new.parent_id is not null then
    select * into p from comments where id = new.parent_id;
    if not found or p.motion <> new.motion or p.hidden or p.deleted then
      raise exception 'That comment is no longer available to reply to.' using errcode = 'P0001';
    end if;
    if p.parent_id is not null then new.parent_id := p.parent_id; end if; -- keep replies one level deep
  end if;
  select count(*) into n from comments where user_id = new.user_id and created_at > now() - interval '1 hour';
  if n >= 10 then
    raise exception 'Slow down: you can post 10 comments an hour.' using errcode = 'P0001';
  end if;
  if new.body ~ '(\+?234|\m0)[\s-]*[789][01]([\s-]*\d){8}' then
    raise exception 'Please remove the phone number: personal details are not allowed.' using errcode = 'P0001';
  end if;
  if new.body ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' then
    raise exception 'Please remove the email address: personal details are not allowed.' using errcode = 'P0001';
  end if;
  select word into w from banned_words where new.body ~* ('\m' || regexp_replace(word::text, '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') || '\M') limit 1;
  if found then
    raise exception 'Your comment has language that breaks the house rules. Please rephrase it.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists comments_before_insert on public.comments;
create trigger comments_before_insert before insert on public.comments for each row execute function public.comments_before_insert();

-- three reports from different people hide a comment until an admin reviews it
create or replace function public.reports_after_insert() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if (select count(*) from reports where comment_id = new.comment_id) >= 3 then
    update comments set hidden = true where id = new.comment_id;
  end if;
  return new;
end $$;
drop trigger if exists reports_after_insert on public.reports;
create trigger reports_after_insert after insert on public.reports for each row execute function public.reports_after_insert();

-- ---------- functions the page calls ----------
drop function if exists public.my_profile();
create function public.my_profile() returns table (username text, is_admin boolean, banned boolean)
language sql stable security definer set search_path = public, pg_temp as $$
  select username::text, is_admin, banned from profiles where id = auth.uid()
$$;

drop function if exists public.set_username(text);
create function public.set_username(p_username text) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := btrim(p_username); low text := lower(btrim(p_username));
begin
  if auth.uid() is null then raise exception 'Sign in first.' using errcode = 'P0001'; end if;
  if exists (select 1 from profiles where id = auth.uid()) then raise exception 'You already have a username.' using errcode = 'P0001'; end if;
  if u !~ '^[A-Za-z0-9_]{3,20}$' then raise exception 'Use 3 to 20 letters, numbers or underscores.' using errcode = 'P0001'; end if;
  if exists (select 1 from reserved_names where name = low::citext) or low ~ '(naijadecides|naija_decides|admin|moderator|official|inec)' then
    raise exception 'That username is reserved. Please pick another.' using errcode = 'P0001';
  end if;
  if exists (select 1 from profiles where username = u::citext) then raise exception 'That username is taken. Please pick another.' using errcode = 'P0001'; end if;
  insert into profiles(id, username) values (auth.uid(), u);
  return u;
end $$;

drop function if exists public.get_thread(text);
create function public.get_thread(p_motion text)
returns table (id bigint, parent_id bigint, body text, stance text, created_at timestamptz, username text, likes int, liked boolean, mine boolean, hidden boolean, reports int)
language sql stable security definer set search_path = public, pg_temp as $$
  with me as (select coalesce((select is_admin from profiles where id = auth.uid()), false) as admin)
  select c.id, c.parent_id,
         case when c.deleted then null else c.body end,
         case when c.deleted then null else c.stance end,
         c.created_at,
         case when c.deleted then null else p.username::text end,
         (select count(*)::int from likes l where l.comment_id = c.id),
         exists (select 1 from likes l where l.comment_id = c.id and l.user_id = auth.uid()),
         c.user_id = auth.uid(),
         c.hidden,
         case when (select admin from me) then (select count(*)::int from reports r where r.comment_id = c.id) else 0 end
  from comments c join profiles p on p.id = c.user_id
  where c.motion = p_motion
    and (not c.hidden or c.user_id = auth.uid() or (select admin from me))
    and (not c.deleted or exists (select 1 from comments r where r.parent_id = c.id and not r.deleted and not r.hidden))
  order by c.created_at desc
  limit 1000
$$;

drop function if exists public.motion_counts();
create function public.motion_counts() returns table (motion text, n int)
language sql stable security definer set search_path = public, pg_temp as $$
  select motion, count(*)::int from comments where not hidden and not deleted group by motion
$$;

drop function if exists public.mod_queue();
create function public.mod_queue()
returns table (id bigint, motion text, parent_id bigint, body text, stance text, created_at timestamptz, username text, hidden boolean, reports int, reasons text[], banned boolean)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from profiles pr where pr.id = auth.uid() and pr.is_admin) then raise exception 'Admins only.' using errcode = 'P0001'; end if;
  return query
    select c.id, c.motion, c.parent_id, c.body, c.stance, c.created_at, p.username::text, c.hidden,
           (select count(*)::int from reports r where r.comment_id = c.id),
           (select array_agg(distinct r.reason) from reports r where r.comment_id = c.id),
           p.banned
    from comments c join profiles p on p.id = c.user_id
    where not c.deleted and (c.hidden or exists (select 1 from reports r where r.comment_id = c.id))
    order by c.hidden desc, c.created_at desc
    limit 200;
end $$;

drop function if exists public.mod_hide(bigint, boolean);
create function public.mod_hide(p_id bigint, p_hidden boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then raise exception 'Admins only.' using errcode = 'P0001'; end if;
  update comments set hidden = p_hidden where id = p_id;
  if not p_hidden then delete from reports where comment_id = p_id; end if; -- restoring clears its reports
end $$;

drop function if exists public.mod_ban(text, boolean);
create function public.mod_ban(p_username text, p_banned boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then raise exception 'Admins only.' using errcode = 'P0001'; end if;
  update profiles set banned = p_banned where username = p_username::citext and not is_admin;
  if not found then raise exception 'No such username, or it belongs to an admin.' using errcode = 'P0001'; end if;
  if p_banned then update comments set hidden = true where user_id = (select pr.id from profiles pr where pr.username = p_username::citext); end if;
end $$;

revoke all on function public.my_profile(), public.set_username(text), public.get_thread(text), public.motion_counts(),
  public.mod_queue(), public.mod_hide(bigint, boolean), public.mod_ban(text, boolean) from public;
grant execute on function public.get_thread(text), public.motion_counts() to anon, authenticated;
grant execute on function public.my_profile(), public.set_username(text), public.mod_queue(), public.mod_hide(bigint, boolean), public.mod_ban(text, boolean) to authenticated;
revoke all on function public.comments_before_insert(), public.reports_after_insert() from public;
