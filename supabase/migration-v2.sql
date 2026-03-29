-- V2: Add recipes table for saved video-analyzed dishes
create table if not exists public.recipes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  recipe_name text not null,
  calories_per_100g integer not null,
  fat_per_100g numeric(6,1) not null default 0,
  protein_per_100g numeric(6,1) not null default 0,
  carbs_per_100g numeric(6,1) not null default 0,
  total_calories integer not null,
  total_fat_g numeric(6,1) not null default 0,
  total_protein_g numeric(6,1) not null default 0,
  total_carbs_g numeric(6,1) not null default 0,
  default_serving_g integer not null default 100,
  video_url text,
  video_title text,
  confidence_level text default 'medium',
  reasoning text,
  image_url text,
  created_at timestamptz default now() not null
);

-- Indexes
create index if not exists recipes_user_id_idx on public.recipes(user_id);

-- Row Level Security
alter table public.recipes enable row level security;

create policy "Users can view own recipes"
  on public.recipes for select
  using (auth.uid() = user_id);

create policy "Users can insert own recipes"
  on public.recipes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own recipes"
  on public.recipes for update
  using (auth.uid() = user_id);

create policy "Users can delete own recipes"
  on public.recipes for delete
  using (auth.uid() = user_id);
