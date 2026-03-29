export type DietType =
  | "Keto"
  | "Intermittent Fasting"
  | "Mediterranean"
  | "TDEE"
  | "Carnivore"
  | "Custom";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type MealSource = "manual" | "video" | "recipe";

export type WorkoutType = "cardio" | "strength" | "flexibility" | "sports" | "other";

export type Language = "en" | "ar";

export interface UserProfile {
  id: string;
  user_id: string;
  calorie_goal: number;
  diet_type: DietType;
  fat_pct: number;
  protein_pct: number;
  carbs_pct: number;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  muscle_mass_kg: number | null;
  fat_percentage: number | null;
  target_weight_kg: number | null;
  target_muscle_mass_kg: number | null;
  goal_weeks: number | null;
  suggested_calories: number | null;
  language: Language;
  created_at: string;
  updated_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  meal_name: string;
  calories: number;
  fat_g: number;
  protein_g: number;
  carbs_g: number;
  meal_type: MealType;
  source: MealSource;
  video_url: string | null;
  logged_at: string;
  created_at: string;
}

export interface Recipe {
  id: string;
  user_id: string;
  recipe_name: string;
  calories_per_100g: number;
  fat_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  total_calories: number;
  total_fat_g: number;
  total_protein_g: number;
  total_carbs_g: number;
  default_serving_g: number;
  video_url: string | null;
  video_title: string | null;
  confidence_level: string | null;
  reasoning: string | null;
  image_url: string | null;
  created_at: string;
}

export interface Workout {
  id: string;
  user_id: string;
  workout_name: string;
  workout_type: WorkoutType;
  duration_min: number;
  calories_burned: number;
  notes: string | null;
  logged_at: string;
  created_at: string;
}

export interface WeightLog {
  id: string;
  user_id: string;
  weight_kg: number;
  fat_percentage: number | null;
  muscle_mass_kg: number | null;
  notes: string | null;
  logged_at: string;
  created_at: string;
}

export interface VideoAnalysisResult {
  meal_name: string;
  calories: number;
  fat_g: number;
  protein_g: number;
  carbs_g: number;
  confidence_level: "low" | "medium" | "high";
  reasoning: string;
}

export interface MealEstimation {
  meal_name: string;
  calories: number;
  fat_g: number;
  protein_g: number;
  carbs_g: number;
  serving_size: string;
  notes: string;
}

export interface DailyStats {
  date: string;
  totalCalories: number;
  totalFat: number;
  totalProtein: number;
  totalCarbs: number;
  meals: Meal[];
}
