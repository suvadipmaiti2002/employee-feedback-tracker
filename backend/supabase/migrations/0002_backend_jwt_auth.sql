alter table public.profiles
  add column if not exists password_hash text;

-- The prototype uses backend-issued JWTs rather than Supabase Auth identities.
alter table public.profiles
  drop column if exists auth_user_id;
