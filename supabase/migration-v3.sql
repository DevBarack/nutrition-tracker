-- V3: Enhanced profile + Progress tracking

-- Add body metrics columns to user_profiles
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS gender text DEFAULT 'male',
  ADD COLUMN IF NOT EXISTS height_cm numeric(5,1),
  ADD COLUMN IF NOT EXISTS weight_kg numeric(5,1),
  ADD COLUMN IF NOT EXISTS muscle_mass_kg numeric(5,1),
  ADD COLUMN IF NOT EXISTS fat_percentage numeric(4,1),
  ADD COLUMN IF NOT EXISTS target_weight_kg numeric(5,1),
  ADD COLUMN IF NOT EXISTS target_muscle_mass_kg numeric(5,1),
  ADD COLUMN IF NOT EXISTS goal_weeks integer DEFAULT 12,
  ADD COLUMN IF NOT EXISTS suggested_calories integer,
  ADD COLUMN IF NOT EXISTS language text DEFAULT 'en';

-- Workouts table
CREATE TABLE IF NOT EXISTS public.workouts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  workout_name text NOT NULL,
  workout_type text NOT NULL DEFAULT 'cardio'
    CHECK (workout_type IN ('cardio', 'strength', 'flexibility', 'sports', 'other')),
  duration_min integer NOT NULL DEFAULT 30,
  calories_burned integer NOT NULL DEFAULT 0,
  notes text,
  logged_at date NOT NULL DEFAULT current_date,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Weight log table
CREATE TABLE IF NOT EXISTS public.weight_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  weight_kg numeric(5,1) NOT NULL,
  fat_percentage numeric(4,1),
  muscle_mass_kg numeric(5,1),
  notes text,
  logged_at date NOT NULL DEFAULT current_date,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS workouts_user_date_idx ON public.workouts(user_id, logged_at);
CREATE INDEX IF NOT EXISTS weight_logs_user_date_idx ON public.weight_logs(user_id, logged_at);

-- RLS for workouts
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own workouts"
  ON public.workouts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own workouts"
  ON public.workouts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own workouts"
  ON public.workouts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own workouts"
  ON public.workouts FOR DELETE USING (auth.uid() = user_id);

-- RLS for weight_logs
ALTER TABLE public.weight_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own weight logs"
  ON public.weight_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own weight logs"
  ON public.weight_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own weight logs"
  ON public.weight_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own weight logs"
  ON public.weight_logs FOR DELETE USING (auth.uid() = user_id);
