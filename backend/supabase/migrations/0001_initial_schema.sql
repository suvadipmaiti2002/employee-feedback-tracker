create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  email text not null unique,
  password_hash text,
  role text not null check (role in ('manager', 'employee')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete restrict,
  manager_id uuid not null references public.profiles(id) on delete restrict,
  review_month date not null check (extract(day from review_month) = 1),
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 1 and 2000),
  created_at timestamptz not null default now(),
  constraint reviews_one_per_employee_month unique (employee_id, review_month),
  constraint reviews_employee_role check (employee_id <> manager_id)
);

create index if not exists reviews_employee_month_idx on public.reviews (employee_id, review_month desc);
create index if not exists reviews_manager_month_idx on public.reviews (manager_id, review_month desc);

-- The Express API uses a private PostgreSQL connection string. Keep it server-only.
-- RLS still denies Data API access unless policies are added.
alter table public.profiles enable row level security;
alter table public.reviews enable row level security;

comment on table public.profiles is 'Application profiles and role assignments for the assignment demo.';
comment on table public.reviews is 'One monthly review per employee, with three 1-5 ratings and manager feedback.';
