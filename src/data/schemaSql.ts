export const schemaSql = `-- =====================================================================
-- TUSEME Club workspace: database setup for Supabase
-- Run this whole script once: Supabase dashboard > SQL Editor > New query > Run.
-- It is safe to run again later (it will not delete any data).
-- =====================================================================

-- 1. PEOPLE AND ROLES ---------------------------------------------------
-- Everyone who signs up gets a profile. New accounts start as "pending"
-- until an administrator approves them (Article 3: membership is confirmed
-- by the Executive Committee).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'pending'
    check (role in ('pending','member','executive','secretary','treasurer','welfare','patron','admin')),
  member_id text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. HELPER FUNCTIONS USED BY THE SECURITY RULES -----------------------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'anon')
$$;

create or replace function public.my_key() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select member_id from public.profiles where id = auth.uid()), auth.uid()::text)
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() not in ('anon','pending')
$$;

create or replace function public.is_exec() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('executive','secretary','treasurer','welfare','admin')
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() = 'admin'
$$;

create or replace function public.can_view_money() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_exec() or public.my_role() = 'patron'
$$;

create or replace function public.can_manage_money() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('treasurer','admin')
$$;

create or replace function public.can_view_concerns() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('welfare','secretary','patron','admin')
$$;

-- 3. PROFILE SECURITY ---------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: admin update" on public.profiles;
create policy "profiles: admin update" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- 4. CLUB DATA TABLES ---------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['members','activities','tasks','announcements','transactions','budgets','settings'] loop
    execute format(
      'create table if not exists public.%I (id text primary key, data jsonb not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now())',
      t
    );
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists touch_%1$s on public.%1$I', t);
    execute format(
      'create trigger touch_%1$s before update on public.%1$I for each row execute function public.touch_updated_at()',
      t
    );
  end loop;
end $$;

-- Members, activities, announcements: every approved member can read,
-- executives can create / edit / delete.
do $$
declare t text;
begin
  foreach t in array array['members','activities','announcements','tasks'] loop
    execute format('drop policy if exists "read approved" on public.%I', t);
    execute format(
      'create policy "read approved" on public.%I for select to authenticated using (public.is_approved())',
      t
    );
    execute format('drop policy if exists "executives write" on public.%I', t);
    execute format(
      'create policy "executives write" on public.%I for all to authenticated using (public.is_exec()) with check (public.is_exec())',
      t
    );
  end loop;
end $$;

-- Tasks: the person a task is assigned to may also update it.
drop policy if exists "assignee updates own task" on public.tasks;
create policy "assignee updates own task" on public.tasks
  for update to authenticated
  using ((data ->> 'assigneeId') = public.my_key())
  with check ((data ->> 'assigneeId') = public.my_key());

-- Finances: executives and the patron can read, only the Treasurer
-- (and administrators) can write.
do $$
declare t text;
begin
  foreach t in array array['transactions','budgets'] loop
    execute format('drop policy if exists "read finance" on public.%I', t);
    execute format(
      'create policy "read finance" on public.%I for select to authenticated using (public.can_view_money())',
      t
    );
    execute format('drop policy if exists "treasurer writes" on public.%I', t);
    execute format(
      'create policy "treasurer writes" on public.%I for all to authenticated using (public.can_manage_money()) with check (public.can_manage_money())',
      t
    );
  end loop;
end $$;

-- Workspace branding: public to read (the sign-in page uses it), admins write.
drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5. CONFIDENTIAL SPEAK OUT CONCERNS -----------------------------------
-- Nobody can insert directly. Anyone, signed in or not, submits through
-- submit_concern() below. The submitter's identity is NEVER stored.
-- Only welfare coordinator, secretary, patron and admins can read them.
create sequence if not exists public.concern_ref_seq start 1049;

create table if not exists public.concerns (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  category text not null,
  message text not null,
  anonymous boolean not null default true,
  year text,
  status text not null default 'Received'
    check (status in ('Received','In review','Referred','Resolved')),
  submitted_at timestamptz not null default now()
);

alter table public.concerns enable row level security;

drop policy if exists "welfare team reads concerns" on public.concerns;
create policy "welfare team reads concerns" on public.concerns
  for select to authenticated using (public.can_view_concerns());

drop policy if exists "welfare team updates concerns" on public.concerns;
create policy "welfare team updates concerns" on public.concerns
  for update to authenticated
  using (public.can_view_concerns()) with check (public.can_view_concerns());

create or replace function public.submit_concern(
  p_category text,
  p_message text,
  p_anonymous boolean default true,
  p_year text default null
) returns text
language plpgsql security definer set search_path = public as $$
declare v_ref text;
begin
  if length(trim(coalesce(p_message, ''))) < 5 or length(p_message) > 2000 then
    raise exception 'Please write between 5 and 2000 characters.';
  end if;
  v_ref := 'TSM-' || nextval('public.concern_ref_seq');
  insert into public.concerns (ref, category, message, anonymous, year)
  values (v_ref, left(coalesce(p_category, 'Other'), 80), trim(p_message), coalesce(p_anonymous, true), left(p_year, 40));
  return v_ref;
end $$;

grant execute on function public.submit_concern(text, text, boolean, text) to anon, authenticated;

-- 6. RSVPS AND REACTIONS (any approved member) -------------------------
create or replace function public.toggle_rsvp(p_activity text) returns void
language plpgsql security definer set search_path = public as $$
declare
  k text := public.my_key();
  d jsonb;
  arr jsonb;
  going boolean;
begin
  if not public.is_approved() then
    raise exception 'Your account has not been approved yet.';
  end if;
  select data into d from public.activities where id = p_activity for update;
  if d is null then
    raise exception 'Activity not found.';
  end if;
  arr := coalesce(d -> 'rsvpedBy', '[]'::jsonb);
  going := arr @> to_jsonb(k);
  if going then
    arr := coalesce((select jsonb_agg(val) from jsonb_array_elements(arr) as v(val) where val <> to_jsonb(k)), '[]'::jsonb);
  else
    arr := arr || to_jsonb(k);
  end if;
  d := jsonb_set(d, '{rsvpedBy}', arr);
  d := jsonb_set(d, '{rsvps}', to_jsonb(greatest(0, coalesce((d ->> 'rsvps')::int, 0) + case when going then -1 else 1 end)));
  update public.activities set data = d where id = p_activity;
end $$;

create or replace function public.react_announcement(p_id text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_approved() then
    raise exception 'Your account has not been approved yet.';
  end if;
  update public.announcements
    set data = jsonb_set(data, '{reactions}', to_jsonb(coalesce((data ->> 'reactions')::int, 0) + 1))
    where id = p_id;
end $$;

grant execute on function public.toggle_rsvp(text) to authenticated;
grant execute on function public.react_announcement(text) to authenticated;

-- 7. LIVE UPDATES -------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['members','activities','tasks','announcements','transactions','budgets','concerns','settings'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception
      when duplicate_object then null;
      when undefined_object then null;
    end;
  end loop;
end $$;

-- Done. Next: sign up in the app, then make yourself an administrator with:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
`;

export const adminSql = (email: string) =>
  `update public.profiles set role = 'admin' where email = '${email.replace(/'/g, "''") || "you@example.com"}';`;
