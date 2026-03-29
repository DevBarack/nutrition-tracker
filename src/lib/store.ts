import { create } from "zustand";
import { UserProfile, Meal, DailyStats, Recipe, Workout, WeightLog, Language } from "./types";

interface NutritionStore {
  user: { id: string; email: string } | null;
  setUser: (user: { id: string; email: string } | null) => void;

  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;

  lang: Language;
  setLang: (lang: Language) => void;

  todayMeals: Meal[];
  setTodayMeals: (meals: Meal[]) => void;
  addMeal: (meal: Meal) => void;
  removeMeal: (id: string) => void;

  recipes: Recipe[];
  setRecipes: (recipes: Recipe[]) => void;
  addRecipe: (recipe: Recipe) => void;
  removeRecipe: (id: string) => void;

  todayWorkouts: Workout[];
  setTodayWorkouts: (workouts: Workout[]) => void;
  addWorkout: (workout: Workout) => void;
  removeWorkout: (id: string) => void;

  weightLogs: WeightLog[];
  setWeightLogs: (logs: WeightLog[]) => void;
  addWeightLog: (log: WeightLog) => void;

  history: DailyStats[];
  setHistory: (history: DailyStats[]) => void;

  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useStore = create<NutritionStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),

  profile: null,
  setProfile: (profile) => set({ profile, lang: profile?.language ?? "en" }),

  lang: "en",
  setLang: (lang) => set({ lang }),

  todayMeals: [],
  setTodayMeals: (todayMeals) => set({ todayMeals }),
  addMeal: (meal) => set((s) => ({ todayMeals: [...s.todayMeals, meal] })),
  removeMeal: (id) => set((s) => ({ todayMeals: s.todayMeals.filter((m) => m.id !== id) })),

  recipes: [],
  setRecipes: (recipes) => set({ recipes }),
  addRecipe: (recipe) => set((s) => ({ recipes: [...s.recipes, recipe] })),
  removeRecipe: (id) => set((s) => ({ recipes: s.recipes.filter((r) => r.id !== id) })),

  todayWorkouts: [],
  setTodayWorkouts: (todayWorkouts) => set({ todayWorkouts }),
  addWorkout: (w) => set((s) => ({ todayWorkouts: [...s.todayWorkouts, w] })),
  removeWorkout: (id) => set((s) => ({ todayWorkouts: s.todayWorkouts.filter((w) => w.id !== id) })),

  weightLogs: [],
  setWeightLogs: (weightLogs) => set({ weightLogs }),
  addWeightLog: (log) => set((s) => ({ weightLogs: [...s.weightLogs, log] })),

  history: [],
  setHistory: (history) => set({ history }),

  isLoading: true,
  setIsLoading: (isLoading) => set({ isLoading }),
}));
