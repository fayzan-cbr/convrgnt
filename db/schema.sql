-- Supabase schema for the startup simulation

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  current_year integer not null default 1,
  current_quarter integer not null default 1,
  cash numeric not null default 1000000,
  engineers integer not null default 4,
  sales_staff integer not null default 2,
  salary_pct integer not null default 100,
  price numeric not null default 10000,
  product_quality numeric not null default 50,
  status text not null default 'active',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists games_user_id_idx on public.games (user_id);

create table if not exists public.turns (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games (id) on delete cascade,
  year integer not null,
  quarter integer not null,
  cash numeric not null,
  revenue numeric not null,
  net_income numeric not null,
  engineers integer not null,
  sales_staff integer not null,
  salary_pct integer not null,
  price numeric not null,
  product_quality numeric not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists turns_game_id_year_quarter_idx
  on public.turns (game_id, year, quarter);

