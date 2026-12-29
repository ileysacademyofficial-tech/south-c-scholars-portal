-- Phase 5: enquiry checks in the database. Run once in the Supabase SQL Editor. Safe to run again,
-- and safe while the old (Netlify) site is still live: it accepts everything that site accepts.
--
-- Why: on static hosting the browser writes enquiries straight to Supabase, so the size and format limits
-- that the web server used to apply must live here, where nobody can skip them.

-- 1. Reject badly formed enquiries, and never trust the sender's date (the hourly limit counts by it).
--    The name sorts before enquiry_rate_limit on purpose: triggers run in alphabetical order.
create or replace function public.enquiry_guard()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.created_date := now();
  if new.type::text is null or new.type::text not in ('admission', 'visit', 'general')
    or char_length(coalesce(new.parent_name, '')) not between 2 and 120
    or char_length(coalesce(new.phone, '')) not between 7 and 30
    or char_length(coalesce(new.email, '')) > 120
    or (coalesce(new.email, '') <> '' and new.email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
    or char_length(coalesce(new.child_grade, '')) > 40
    or char_length(coalesce(new.preferred_date::text, '')) > 20
    or char_length(coalesce(new.message, '')) > 2000
  then
    raise exception 'invalid_enquiry';
  end if;
  return new;
end;
$$;
drop trigger if exists enquiry_guard on public."Enquiry";
create trigger enquiry_guard before insert on public."Enquiry"
  for each row execute function public.enquiry_guard();

-- 2. The hourly limits from phase2.sql, repeated so they are certainly in place:
--    at most 3 enquiries per phone number and 100 in total.
create or replace function public.enquiry_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public."Enquiry" where phone = new.phone and created_date > now() - interval '1 hour') >= 3 then
    raise exception 'too_many_enquiries';
  end if;
  if (select count(*) from public."Enquiry" where created_date > now() - interval '1 hour') >= 100 then
    raise exception 'too_many_enquiries';
  end if;
  return new;
end;
$$;
drop trigger if exists enquiry_rate_limit on public."Enquiry";
create trigger enquiry_rate_limit before insert on public."Enquiry"
  for each row execute function public.enquiry_rate_limit();

-- 3. For checking: every rule on the three tables. Visitors are "anon" (or "public"). Expect no anon SELECT,
--    UPDATE or DELETE on Enquiry, nothing for anon on MediaConsent, and row security true everywhere.
select c.relname as "table", c.relrowsecurity as row_security, p.policyname, p.cmd, p.roles, p.qual, p.with_check
from pg_class c
left join pg_policies p on p.schemaname = 'public' and p.tablename = c.relname
where c.relnamespace = 'public'::regnamespace and c.relname in ('Enquiry', 'Content', 'MediaConsent')
order by 1, 4, 3;
