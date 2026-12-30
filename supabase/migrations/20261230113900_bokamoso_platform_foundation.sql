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
  milestones jsonb not null de¶»§q«^