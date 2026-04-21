-- Hunted Job Tracker — Supabase schema
-- Run this in Supabase SQL Editor once after creating the project.

create extension if not exists "pgcrypto";

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Basics
  company text not null,
  role text not null,
  platform text,                          -- linkedin, wellfound, otta, welcometothejungle, referral, direct, outreach, other
  job_url text,
  cv_version text,                        -- which CV variant used
  applied_date date not null default current_date,
  status text not null default 'applied', -- applied, screening, tech, take_home, final, offer, rejected, ghosted, withdrawn

  -- Requirements & match
  required_stack text[] default '{}',     -- ['react','nextjs','typescript',...]
  seniority text,                         -- mid, senior, staff, principal, lead
  match_score int check (match_score between 0 and 10),
  red_flags text,

  -- Compensation & location
  salary_min int,
  salary_max int,
  currency text default 'EUR',
  remote_policy text,                     -- remote, hybrid, onsite
  timezone text,
  remote_eu boolean default false,

  -- Follow-up
  notes text,
  next_action text,
  next_action_date date
);

create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_applied_date_idx on public.applications (applied_date desc);
create index if not exists applications_next_action_date_idx on public.applications (next_action_date);

-- Auto-bump updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_touch_updated_at on public.applications;
create trigger applications_touch_updated_at
  before update on public.applications
  for each row execute function public.touch_updated_at();

-- RLS: since this is a personal/private app with no auth and the repo is private,
-- we keep RLS disabled. If you later add auth, enable RLS and add policies.
alter table public.applications disable row level security;
