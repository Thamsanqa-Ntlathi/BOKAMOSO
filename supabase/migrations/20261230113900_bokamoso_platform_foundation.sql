-- BOKAMOSO platform foundation
-- Apply after configuring Clerk as a Third-Party Auth provider in Supabase.
-- Clerk user IDs are stored as text (e.g. user_...); do not use UUID here.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.student_profiles (
  clerk_user_id text primary key,
  display_name text not null default '',
  grade text not null default '12' check (grade in ('11', '12', 'matriculated')),
  province text not null default '',
  interests jsonb not null default '[]'::jsonb,
  school_quintile text not null default 'unknown'
    check (school_quintile in ('q1-q3', 'q4-q5', 'private-or-other', 'unknown')),
  subjects jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_plans (
  clerk_user_id text primary key references public.student_profiles(clerk_user_id) on delete cascade,
  programme_ids jsonb not null default '[]'::jsonb,
  compare_ids jsonb not null default '[]'::jsonb,
  tvet_offering_ids jsonb not null default '[]'::jsonb,
  university_ids jsonb not null default '[]'::jsonb,
  tvet_colleges jsonb not null default '[]'::jsonb,
  career_ids jsonb not null default '[]'::jsonb,
  application_stages jsonb not null default '{}'::jsonb,
  milestones jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists student_profiles_set_updated_at on public.student_profiles;
create trigger student_profiles_set_updated_at
before update on public.student_profiles
for each row execute function public.set_updated_at();

drop trigger if exists student_plans_set_updated_at on public.student_plans;
create trigger student_plans_set_updated_at
before update on public.student_plans
for each row execute function public.set_updated_at();

alter table public.student_profiles enable row level security;
alter table public.student_plans enable row level security;

-- Supabase verifies the Clerk JWT signature through its configured third-party
-- auth provider. The JWT subject is the Clerk user ID.
drop policy if exists "Students can read their own profile" on public.student_profiles;
create policy "Students can read their own profile"
on public.student_profiles for select to authenticated
using (clerk_user_id = (select auth.jwt() ->> 'sub'));

drop policy if exists "Students can insert their own profile" on public.student_profiles;
create policy "Students can insert their own profile"
on public.student_profiles for insert to authenticated
with check (clerk_user_id = (select auth.jwt() ->> 'sub'));

drop policy if exists "Students can update their own profile" on public.student_profiles;
create policy "Students can update their own profile"
on public.student_profiles for update to authenticated
using (clerk_user_id = (select auth.jwt() ->> 'sub'))
with check (clerk_user_id = (select auth.jwt() ->> 'sub'));

drop policy if exists "Students can delete their own profile" on public.student_profiles;
create policy "Students can delete their own profile"
on public.student_profiles for delete to authenticated
using (clerk_user_id = (select auth.jwt() ->> 'sub'));

drop policy if exists "Students can read their own plan" on public.student_plans;
create policy "Students can read their own plan"
on public.student_plans for select to authenticated
using (clerk_user_id = (select auth.jwt() ->> 'sub'));

drop policy if exists "Students can insert their own plan" on public.student_plans;
create policy "Students can insert their own plan"
on public.student_plans for insert to authenticated
with check (clerk_user_id = (select auth.jwt() ->> 'sub'));

drop policy if exists "Students can update their own plan" on public.student_plans;
create policy "Students can update their own plan"
on public.student_plans for update to authenticated
using (clerk_user_id = (select auth.jwt() ->> 'sub'))
with check (clerk_user_id = (select auth.jwt() ->> 'sub'));

drop policy if exists "Students can delete their own plan" on public.student_plans;
create policy "Students can delete their own plan"
on public.student_plans for delete to authenticated
using (clerk_user_id = (select auth.jwt() ->> 'sub'));

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.student_profiles to authenticated;
grant select, insert, update, delete on public.student_plans to authenticated;
