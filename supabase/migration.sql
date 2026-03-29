-- Nutrition Tracker Database Schema
-- Run this in your Supabase SQL Editor

-- Enable Row Level Security
-- User Profiles table
create table if not exists public.user_profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  calorie_goal integer not null default 2000,
  diet_type text not null default 'Custom',
  fat_pct integer not null default 30,
  protein_pct integer not null default 35,
  carbs_pct integer not null default 35,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Meals table
create table if not exists public.meals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  meal_name text not null,
  calories integer not null,
  fat_g numeric(6,1) not null default 0,
  protein_g numeric(6,1) not null default 0,
  carbs_g numeric(6,1) not null default 0,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  source text not null default 'manual' check (source in ('manual', 'video')),
  video_url text,
  logged_at date not null default current_date,
  created_at timestamptz default now() not null
);

-- Indexes
create index if not exists meals_user_date_idx on public.meals(user_id, logged_at);
create index if not exists meals_user_id_idx on public.meals(user_id);

-- Row Level Security
alter table public.user_profiles enable row level security;
alter table public.meals enable row level security;

-- Policies for user_profiles
create policy "Users can view own profile"
  on public.user_profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on public.user_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on public.user_profiles for update
  using (auth.uid() = user_id);

-- Policies for meals
create policy "Users can view own meals"
  on public.meals for select
  using (auth.uid() = user_id);

create policy "Users can insert own meals"
  on public.meals for insert
  with check (auth.uid() = user_id);

create policy "Users can update own meals"
  on public.meals for update
  using (auth.uid() = user_id);

create policy "Users can delete own meals"
  on public.meals for delete
  using (auth.uid() = user_id);

-- Updated_at trigger for user_profiles
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_profile_updated
  before update on public.user_profiles
  for each row execute function public.handle_updated_at();
