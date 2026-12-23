-- Phase 4: editable website details (Admin > Website content > Site details).
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- What it does
--  1. Lets the Content table hold rows of kind 'setting' (one row per editable detail).
--  2. Makes sure each setting exists only once.
--  3. Resets the Content security rules to: EVERYONE can read published items, and ONLY
--     signed-in users whose app_metadata role is 'admin' can add, change or delete anything.
--     (The "raw_app_meta_data" role you set on the user appears in the login token as app_metadata.)

-- 1. Allow kind = 'setting' (drops any old CHECK list of kinds, or adds the value if kind is an enum type)
do $$
declare c record; t text;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public."Content"'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table public."Content" drop constraint %I', c.conname);
  end loop;
  select udt_name into t from information_schema.columns
    where table_schema = 'public' and table_name = 'Content' and column_name = 'kind';
  if t is not null and t not in ('text', 'varchar', 'bpchar') then
    execute format('alter type public.%I add value if not exists %L', t, 'setting');
  end if;
end $$;

-- 2. One row per setting
create unique index if not exists content_one_setting_per_key on public."Content" (title) where kind = 'setting';

-- 3. Security rules
alter table public."Content" enable row level security;

do $$
declare p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'Content' loop
    execute format('drop policy %I on public."Content"', p.policyname);
  end loop;
end $$;

-- Everyone (visitors included) can read published items. Items showing a learner still need valid consent.
create policy "content public read published" on public."Content"
  for select to anon, authenticated
  using (
    status = 'published'
    and (coalesce(identifies_learner, false) = false or public.consent_ok(consent_id))
  );

-- Admins can read everything (including drafts) and add, change and delete.
create policy "content admin all" on public."Content"
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
