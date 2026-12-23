-- Video DNA Studio — initial schema (Supabase Postgres)
-- Run in Supabase SQL editor after creating the project.

create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  plan text not null default 'free' check (plan in ('free','creator','pro')),
  projects_used_this_month int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null default 'Untitled project',
  status text not null default 'uploaded'
    check (status in ('uploaded','queued','processing','analysing','generating','completed','failed')),
  source_key text,               -- R2 object key of original video
  source_size_bytes bigint,
  duration_seconds numeric,
  width int,
  height int,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  kind text not null check (kind in ('extract','analyse','generate')),
  status text not null default 'queued'
    check (status in ('queued','running','completed','failed')),
  attempts int not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create table if not exists dna_results (
  project_id uuid primary key references projects(id) on delete cascade,
  dna jsonb not null,
  dna_source text not null default 'ai' check (dna_source in ('ai','measured')),
  validation jsonb,
  package_key text,              -- R2 object key of generated ZIP
  created_at timestamptz not null default now()
);

create index if not exists idx_projects_user on projects(user_id, created_at desc);
create index if not exists idx_jobs_status on jobs(status, created_at);

alter table profiles enable row level security;
alter table projects enable row level security;
alter table dna_results enable row level security;

create policy "own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own projects" on projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own dna" on dna_results
  for select using (
    exists (select 1 from projects p where p.id = project_id and p.user_id = auth.uid())
  );
